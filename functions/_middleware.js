export async function onRequest(context) {
 const response = await context.next();
 const headers = new Headers(response.headers);
 headers.set('X-Content-Type-Options','nosniff');
 headers.set('Referrer-Policy','strict-origin-when-cross-origin');
 headers.set('X-Frame-Options','DENY');
 headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 headers.set('Strict-Transport-Security','max-age=31536000');
 headers.set('Content-Security-Policy',"base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'");
 const path = new URL(context.request.url).pathname;
 if(path.startsWith('/api/') || path.startsWith('/admin')) headers.set('Cache-Control','no-store');
 if(path.startsWith('/admin') || path.startsWith('/api/')) headers.set('X-Robots-Tag','noindex, nofollow');
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}