export async function verifySession(request, env) {
  try {
    const token = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)__Host-cs_admin=([^;]+)/)?.[1];
    if (!token || !env.ADMIN_SESSION_SECRET) return false;
    const m = token.match(/^([0-9a-f-]{36})\.(\d{10})\.([0-9a-f]{64})$/i);
    if (!m || Number(m[2]) <= Date.now()/1000 || Number(m[2]) > Date.now()/1000+3660) return false;
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw',enc.encode(env.ADMIN_SESSION_SECRET),{name:'HMAC',hash:'SHA-256'},false,['verify']);
    return await crypto.subtle.verify('HMAC',key,Uint8Array.from(m[3].match(/../g),x=>parseInt(x,16)),enc.encode(m[1]+'.'+m[2]));
  } catch(e) { console.error('Session verification:',e.name); return false; }
}
export async function onRequestGet({request,env}) {
 const authenticated=await verifySession(request,env);
 return Response.json({authenticated},{status:authenticated?200:401,headers:{'Cache-Control':'no-store'}});
}
