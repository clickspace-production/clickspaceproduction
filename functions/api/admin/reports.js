import {verifySession} from './session.js';
export async function onRequestGet({request,env}) {
 const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
 if(!await verifySession(request,env))return reply({error:'Unauthorized'},401);
 try {
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS studio_bills (id INTEGER PRIMARY KEY AUTOINCREMENT, booking_id TEXT NOT NULL, kind TEXT NOT NULL, payload TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)').run();
 const bookings=(await env.DB.prepare('SELECT booking_id,customer_name,mobile,email,service,event_date,location,budget,requirements,status,created_at FROM bookings ORDER BY created_at DESC').all()).results;
 const bills=(await env.DB.prepare('SELECT * FROM studio_bills ORDER BY id DESC').all()).results.map(r=>({...r,payload:JSON.parse(r.payload)}));
 let content=null;
 try {const row=await env.DB.prepare('SELECT value FROM studio_content WHERE id=1').first(); if(row)content=JSON.parse(row.value);} catch(e){if(!String(e.message).includes('no such table'))throw e;}
 return reply({bookings,bills,content,exported_at:new Date().toISOString()});
 }catch{return reply({error:'Reports unavailable'},503)}
}
