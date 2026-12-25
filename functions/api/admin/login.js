export async function onRequestPost({ request, env }) {
  const reply = (data, status, headers = {}) =>
    Response.json(data, {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...headers
      }
    });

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

    const raw = await request.text();

    if (raw.length > 4096)
      return reply({ error: "Invalid request" }, 400);

    const { password, token } = JSON.parse(raw);

    if (typeof password !== "string" ||
        password.length > 256 ||
        typeof token !== "string" ||
        token.length > 2048)
      return reply({ error: "Invalid credentials" }, 401);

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

    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );

    const bits = await crypto.subtle.deriveBits({
      name: "PBKDF2",
      salt: enc.encode(env.ADMIN_PASSWORD_SALT),
      iterations: 600000,
      hash: "SHA-256"
    }, key, 256);

    const hash = Array.from(new Uint8Array(bits))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");

    const expected = env.ADMIN_PASSWORD_HASH;

    if (expected.length !== hash.length ||
        !crypto.subtle.timingSafeEqual(
          enc.encode(hash),
          enc.encode(expected)
        ))
      return reply({ error: "Invalid credentials" }, 401);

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
    console.error(
      "Admin login error:",
      error.name,
      error.message
    );

    return reply({ error: "Login unavailable" }, 500);
  }
}
