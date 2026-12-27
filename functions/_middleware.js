export async function onRequest(context) {
 const response = await context.next();
 const headers = new Headers(response.headers);
 headers.set('X-Content-Type-Options','nosniff');
 headers.set('Referrer-Policy','strict-origin-when-cross-origin');
 headers.set('X-Frame-Options','DENY');
 const path = new URL(context.request.url).pathname;
 if(path.startsWith('/api/') || path.startsWith('/admin')) headers.set('Cache-Control','no-store');
 if(path.startsWith('/admin') || path.startsWith('/api/')) headers.set('X-Robots-Tag','noindex, nofollow');
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}