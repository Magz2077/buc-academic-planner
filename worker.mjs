const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}
const json=(obj,status=200)=>Response.json(obj,{status,headers})
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname
 if(path!='/api'){
  const file=path==='/'?'/index.html':path
  if(!Object.hasOwn(assets,file))return new Response('Not found',{status:404})
  const mime={html:'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',png:'image/png',txt:'text/plain'}
  return new Response(Uint8Array.from(atob(assets[file]),c=>c.charCodeAt(0)),{headers:{...headers,'Content-Type':mime[file.split('.').pop()]}})
 }
 const uid=req.headers.get('oai-authenticated-user-id'),email=req.headers.get('oai-authenticated-user-email')
 if(!uid||!email)return json({error:'Sign in required'},401)
 if(req.method!=='POST'||req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='application/json')return json({error:'Invalid request'},403)
 const {action,payload={},rev,user}=await req.json()
 if(action!=='session'&&user!==uid)return json({error:'Account changed. Reload this page.'},403)
 const db=env.DB,sql=(q,...args)=>db.prepare(q).bind(...args)
 const ownerEmail=env.PLANNER_OWNER?.trim().toLowerCase()
 if(ownerEmail&&email.toLowerCase()===ownerEmail)await sql('INSERT OR IGNORE INTO owner_binding(id,uid) VALUES(1,?)',uid).run()
 const admin=!!await sql('SELECT id FROM owner_binding WHERE uid=?',uid).first()
 if(action==='register'){
  const name=String(payload.name||'').trim().slice(0,70)
  if(!name)return json({error:'Enter your name'},400)
  await sql('INSERT OR IGNORE INTO advisors(id,name) VALUES(?,?)',uid,name).run()
 }
 const a=await sql('SELECT name,records,rev FROM advisors WHERE id=?',uid).first()
 if(action==='session'||action==='register'){
  if(!a)return json({user:uid,email,admin})
  const c=await db.prepare('SELECT body,rev FROM shared_terms WHERE id=1').first()
  return json({user:uid,email,admin,name:a.name,records:JSON.parse(a.records),rev:a.rev,calendar:c?JSON.parse(c.body):null,calendarRev:c?.rev||0})
 }
 if(!a)return json({error:'Register first'},403)
 if(action==='schedule'&&!admin)return json({error:'Administrator only'},403)
 if(!['schedule','records'].includes(action))return json({error:'Unknown action'},400)
 const value=JSON.stringify(payload)
 if(new TextEncoder().encode(value).length>1800000)return json({error:'Account storage limit reached. Changes were not saved.'},413)
 let result
 if(action==='records'&&Array.isArray(payload)){
  result=await sql('UPDATE advisors SET records=?,rev=rev+1 WHERE id=? AND rev=?',value,uid,rev).run()
 }else if(action==='schedule'&&admin&&payload.terms&&typeof payload.active==='string'){
  result=rev===0?await sql('INSERT OR IGNORE INTO shared_terms(id,body,rev) VALUES(1,?,1)',value).run():await sql('UPDATE shared_terms SET body=?,rev=rev+1 WHERE id=1 AND rev=?',value,rev).run()
 }else return json({error:'Invalid data'},400)
 return result.meta.changes?json({rev:rev+1}):json({error:'Another tab saved changes. Reload before editing.'},409)
}}
