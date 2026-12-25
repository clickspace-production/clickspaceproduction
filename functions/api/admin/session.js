export async function verifySession(request, env) {
  try {
    if (!env.ADMIN_SESSION_SECRET) return false;

    const cookie = request.headers.get("Cookie") || "";

    const match = cookie.match(
      /(?:^|;\s*)__Host-cs_admin=([^;]+)/
    );

    if (!match) return false;

    const parts = match[1].split(".");
    if (parts.length !== 3) return false;

    const [id, expiry, signature] = parts;

    if (!/^[0-9a-f-]{36}$/i.test(id) ||
        !/^\d{10}$/.test(expiry) ||
        !/^[0-9a-f]{64}$/i.test(signature))
      return false;

    const now = Math.floor(Date.now() / 1000);

    if (Number(expiry) <= now ||
        Number(expiry) > now + 3600)
      return false;

    const enc = new TextEncoder();

    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(env.ADMIN_SESSION_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const bytes = Uint8Array.from(
      signature.match(/.{2}/g),
      hex => parseInt(hex, 16)
    );

    return await crypto.subtle.verify(
      "HMAC",
      key,
      bytes,
      enc.encode(id + "." + expiry)
    );

  } catch {
    return false;
  }
}

export async function onRequestGet({ request, env }) {
  const authenticated = await verifySession(request, env);

  return Response.json(
    { authenticated },
    {
      status: authenticated ? 200 : 401,
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}
