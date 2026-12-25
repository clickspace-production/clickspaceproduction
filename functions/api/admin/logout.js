export async function onRequestPost({request}) {
 if(request.headers.get('Origin')!==new URL(request.url).origin)return Response.json({error:'Forbidden'},{status:403});
 return Response.json({success:true},{headers:{'Cache-Control':'no-store','Set-Cookie':'__Host-cs_admin=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0'}});
}
