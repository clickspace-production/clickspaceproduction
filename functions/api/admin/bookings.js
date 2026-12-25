import {verifySession} from './session.js';
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function onRequestGet({request,env}) {
 if(!await verifySession(request,env)) return reply({error:'Unauthorized'},401);
 try {const page=Math.max(0,Math.min(100000,Number(new URL(request.url).searchParams.get('page'))||0));const {results}=await env.DB.prepare('SELECT booking_id,customer_name,mobile,email,service,event_date,location,budget,requirements,status,created_at FROM bookings ORDER BY created_at DESC LIMIT 51 OFFSET ?').bind(Math.floor(page)*50).all();return reply({bookings:results.slice(0,50),more:results.length>50});}catch(e){console.error('Bookings:',e.name);return reply({error:'Database unavailable'},503);}
}
export async function onRequestPost({request,env}) {
 if(request.headers.get('Origin')!==new URL(request.url).origin) return reply({error:'Forbidden'},403);
 if(!await verifySession(request,env)) return reply({error:'Unauthorized'},401);
 try {const raw=await request.text();if(raw.length>2048)return reply({error:'Invalid request'},400);const {booking_id,status}=JSON.parse(raw);if(typeof booking_id!=='string'||booking_id.length>100||!['Pending','Confirmed','Completed','Cancelled'].includes(status))return reply({error:'Invalid request'},400);const r=await env.DB.prepare('UPDATE bookings SET status=? WHERE booking_id=?').bind(status,booking_id).run();return reply({success:true,changed:r.meta.changes});}catch{return reply({error:'Update failed'},500);}
}
