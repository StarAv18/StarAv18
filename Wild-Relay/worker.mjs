const answer=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store'}})
export async function rooms(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return answer({},405)
 const raw=await req.text()
 if(raw.length>14000)return answer({},413)
 const {op,code,key,data}=JSON.parse(raw)
 if(!/^[A-Z2-9]{7}$/.test(code)||!/^\w{32}$/.test(key))return answer({},400)
 const now=Date.now(), expires=now+1200000
 const sql=(q,...a)=>db.prepare(q).bind(...a)
 if(op==='create'){
  await sql('DELETE FROM rooms WHERE expires<=?',now).run()
  const row=await sql('INSERT OR IGNORE INTO rooms(code,host,expires) VALUES(?,?,?) RETURNING code',code,key,expires).first()
  return answer(row||{},row?200:409)
 }
 if(op==='join'){
  const row=await sql('UPDATE rooms SET guest=? WHERE code=? AND expires>? AND (guest IS NULL OR guest=?) RETURNING offer',key,code,now,key).first()
  return answer(row||{},row?200:409)
 }
 if(op==='leave'){
  await sql('DELETE FROM rooms WHERE code=? AND (host=? OR guest=?)',code,key,key).run()
  return answer({})
 }
 const body=JSON.stringify(data??null)
 let row
 if(op==='offer'||op==='answer'){
  const role=op==='offer'?'host':'guest'
  row=await sql('UPDATE rooms SET '+op+'=? WHERE code=? AND '+role+'=? AND expires>? RETURNING code',body,code,key,now).first()
 }else if(op==='signal'){
  row=await sql('SELECT guest IS NOT NULL AS joined, CASE WHEN host=? THEN answer ELSE offer END AS s FROM rooms WHERE code=? AND (host=? OR guest=?) AND expires>?',key,code,key,key,now).first()
 }else if(op==='h'||op==='g'){
  const host=op==='h'
  row=await sql('UPDATE rooms SET '+op+'=? WHERE code=? AND '+(host?'host':'guest')+'=? AND expires>? RETURNING '+(host?'g':'h')+' AS packet',body,code,key,now).first()
 }
 return answer(row||{},row?200:404)
}
export default {async fetch(req,env){
 const path=new URL(req.url).pathname.slice(1)||'index.html'
 if(path==='room'){
  try{return await rooms(req,env.DB)}catch{return answer({error:'Room unavailable'},503)}
 }
 if(!Object.hasOwn(assets,path))return new Response('Not found',{status:404})
 const [type,b64]=assets[path]
 return new Response(Uint8Array.from(atob(b64),ch=>ch.charCodeAt(0)),{headers:{'content-type':type,'cache-control':path.endsWith('webp')||path.endsWith('ttf')?'public,max-age=86400':'no-cache'}})
}}
