[9:12 PM, 12/23/2026] ~......: <!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>ClickSpace | Admin Login</title>

<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>

<style>
* { box-sizing: border-box; }

body {
  margin: 0;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle, #005C55, #101414 75%);
  font-family: Arial, sans-serif;
  color: #F7F9F8;
}

.card {
  width: 92%;
  max-width: 420px;
  padding: 32px;
  background: #101414;
  border: 1px solid #008F83;
  border-radius: 18px;
  box-shadow: 0 15px 50px #0008;
  text-align: center;
}

img {
  width: 180px;
  max-width: 100%;
}

h2 { margin-bottom: 8px; }

p {
  color: #aab8b6;
  font-size: 14px;
}

input, button {
  width: 100%;
  padding: 14px;
  margin: 12px 0;
  border-radius: 8px;
  font-size: 16px;
}

input {
  background: #1c2424;
  color: white;
  border: 1px solid #536663;
}

button {
  background: #008F83;
  color: white;
  border: none;
  cursor: pointer;
  font-weight: bold;
}

button:disabled {
  opacity: 0.5;
  cursor: wait;
}

.cf-turnstile {
  display: flex;
  justify-content: center;
  margin: 12px 0;
}

#message {
  overflow-wrap: anywhere;
}

footer {
  margin-top: 22px;
  color: #8b9997;
  font-size: 12px;
}
</style>
</head>

<body>

<div class="card">
  <img src="/logo.png" alt="ClickSpace">

  <h2>Admin Login</h2>
  <p>Secure Booking Management</p>

  <form id="loginForm">

    <input
      type="password"
      id="password"
      placeholder="Enter admin password"
      aria-label="Admin password"
      autocomplete="current-password"
      maxlength="256"
      required
    >

    <div
      class="cf-turnstile"
      data-sitekey="0x4AAAAAAG8gxioXH_yXOBJ1"
      data-action="admin_login"
      data-theme="dark"
      data-size="flexible">
    </div>

    <button id="loginBtn" type="submit">
      Secure Login
    </button>

    <p id="message" role="status"></p>

  </form>

  <footer>
    ClickSpace Creative Production House
    <br>
    An initiative by Dileep Studio
  </footer>
</div>

<script>
const form = document.getElementById("loginForm");
const message = document.getElementById("message");
const button = document.getElementById("loginBtn");

form.addEventListener("submit", async function(e) {
  e.preventDefault();

  const token = new FormData(form)
    .get("cf-turnstile-response");

  if (!token) {
    message.textContent = "Please complete verification.";
    return;
  }

  button.disabled = true;
  message.textContent = "Signing in...";

  try {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "same-origin",
      body: JSON.stringify({
        password: document.getElementById("password").value,
        token: token
      })
    });

    const result = await response.json();

    if (response.ok && result.success) {
      message.style.color = "#45d6a0";
      message.textContent = "Login successful.";
      document.getElementById("password").value = "";
    } else {
      message.style.color = "#ff7777";
      message.textContent = result.error || "Login failed.";
    }

  } catch {
    message.style.color = "#ff7777";
    message.textContent = "Connection error. Try again.";
  } finally {
    button.disabled = false;

    if (window.turnstile) {
      window.turnstile.reset();
    }
  }
});
</script>

</body>
</html>
[9:20 PM, 12/23/2026] ~......: export async function onRequestPost({ request, env }) {
  const reply = (data, status, headers = {}) =>
    Response.json(data, {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...headers
      }
    });

  let stage = "initialization";

  try {
    if (request.headers.get("Origin") !== new URL(request.url).origin)
      return reply({ error: "Forbidden" }, 403);

    if (!env.ADMIN_PASSWORD_HASH ||
        !env.ADMIN_PASSWORD_SALT ||
        !env.ADMIN_SESSION_SECRET ||
        !env.TURNSTILE_SECRET_KEY)
      return reply({ error: "Admin setup incomplete" }, 503);

    if (!request.headers.get("Content-Type")?.includes("application/json"))
      return reply({ error: "Invalid request" }, 415);

    stage = "request_validation";

    const raw = await request.text();

    if (raw.length > 4096)
      return reply({ error: "Invalid request" }, 400);

    const { password, token } = JSON.parse(raw);

    if (typeof password !== "string" ||
        password.length > 256 ||
        typeof token !== "string" ||
        token.length > 2048)
      return reply({ error: "Invalid credentials" }, 401);

    stage = "turnstile_verification";

    const verification = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({
          secret: env.TURNSTILE_SECRET_KEY,
          response: token
        })
      }
    );

    const check = await verification.json();

    if (!check.success ||
        check.hostname !== new URL(request.url).hostname ||
        check.action !== "admin_login")
      return reply({ error: "Verification failed" }, 403);

    const enc = new TextEncoder();

    stage = "password_key_import";

    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );

    stage = "password_hash_derivation";

    const bits = await crypto.subtle.deriveBits({
      name: "PBKDF2",
      salt: enc.encode(env.ADMIN_PASSWORD_SALT),
      iterations: 600000,
      hash: "SHA-256"
    }, key, 256);

    const hash = Array.from(new Uint8Array(bits))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");

    stage = "password_comparison";

    const expected = env.ADMIN_PASSWORD_HASH;

    if (expected.length !== hash.length ||
        !crypto.subtle.timingSafeEqual(
          enc.encode(hash),
          enc.encode(expected)
        ))
      return reply({ error: "Invalid credentials" }, 401);

    stage = "session_creation";

    const expires = Math.floor(Date.now() / 1000) + 3600;

    const payload = crypto.randomUUID() + "." + expires;

    const signingKey = await crypto.subtle.importKey(
      "raw",
      enc.encode(env.ADMIN_SESSION_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );

    const signature = await crypto.subtle.sign(
      "HMAC",
      signingKey,
      enc.encode(payload)
    );

    const signed = Array.from(new Uint8Array(signature))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");

    return reply({ success: true }, 200, {
      "Set-Cookie":
        "__Host-cs_admin=" + payload + "." + signed +
        "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=3600"
    });

  } catch (error) {
    console.error("Admin login error:", stage, error.name);

    return reply({
      error: "Login unavailable",
      diagnostic: stage
    }, 500);
  }
}
