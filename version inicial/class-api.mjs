// API compartida pel Worker (D1 + R2) i pel servidor Node (SQLite + fitxers).
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const fail=(status,message)=>{throw Object.assign(Error(message),{status})};
const need=(ok,status,message)=>{if(!ok)fail(status,message)};
const uuid=()=>crypto.randomUUID();
const hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',typeof b==='string'?new TextEncoder().encode(b):b))].map(x=>x.toString(16).padStart(2,'0')).join('');
const field=(s,max=120)=>{need(typeof s==='string'&&s.trim()&&s.length<=max,400,'Revisa els camps obligatoris i la longitud.');return s.trim()};
const info='id,owner,title,code,topic,author,revision,updated,sha,size,op';
async function body(req,limit=8192){
 need(req.headers.get('content-type')==='application/json',415,'Cal JSON.');
 const reader=req.body?.getReader(),decoder=new TextDecoder();let value='',total=0;
 if(reader)for(;;){
  const chunk=await reader.read();if(chunk.done)break;
  total+=chunk.value.byteLength;need(total<=limit,413,'Pujada massa gran. Redueix el document.');
  value+=decoder.decode(chunk.value,{stream:true})
 }
 try{return JSON.parse(value+decoder.decode())}catch{fail(400,'Pujada incompleta. Torna-ho a provar.')}
}
async function cleanFile(data){
 const filename=field(data.filename,240);
 need(/\.(pdf|docx|pptx|txt|md|markdown|png|jpe?g|webp)$/i.test(filename),400,'Format no admès.');
 const raw=data.raw,prefix='data:application/octet-stream;base64,';
 need(typeof raw==='string'&&raw.startsWith(prefix),400,'Falta l’original.');
 let bytes;
 try{bytes=Uint8Array.from(atob(raw.slice(prefix.length)),x=>x.charCodeAt(0))}catch{fail(400,'Fitxer incomplet.')}
 need(bytes.length&&bytes.length<=10*1024*1024,413,'Màxim de classe: 10 MiB.');
 const sha=await hash(bytes);need(data.sha===sha,400,'La còpia no coincideix amb l’original.');
 need(Array.isArray(data.parts)&&data.parts.length>0&&data.parts.length<=500,400,'Calen entre 1 i 500 apartats.');
 const parts=data.parts.map(p=>({title:field(p.title,300),body:typeof p.body==='string'?p.body:'',origin:String(p.origin||'').slice(0,200)}));
 need(parts.some(p=>p.body.trim()),400,'El document no té text.');
 return {sha,size:bytes.length,payload:{raw,filename,parts}}
}
function boardData(kind,p){
 need(p&&typeof p==='object',400,'Falten les dades.');
 const extract=(x,names)=>Object.fromEntries(names.split(' ').map(k=>[k,field(x?.[k],1500)]));
 const url=s=>{const v=field(s,700);need(/^https:\/\/[^\s]+$/i.test(v)&&URL.canParse(v)&&!new URL(v).username&&!new URL(v).password,400,'Cal una font HTTPS.');return v};
 if(kind==='date'){
  const {title,date}=extract(p,'title date');
  need(/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().startsWith(date),400,'Revisa la data.');
  return {date,title,code:p.code?field(p.code,30):''}
 }
 if(kind==='service'){
  const x=extract(p,'title who what contact how town via people needs');
  need(Object.values(x).every(v=>v.length<=700),400,'Redueix el text de la fitxa.');
  return {...x,sources:[['Font del servei',url(p.sources?.[0]?.[1])]]}
 }
 if(kind==='issue')return {...extract(p,'title description'),url:url(p.url)};
 need(kind==='question',400,'Tipus desconegut.');
 const x=extract(p,'ask level topic goal key quote code version source section');
 need(['Fàcil','Mitjana','Difícil'].includes(x.level)&&/^[a-f0-9]{64}$/.test(x.source)&&x.quote.length>=8&&Array.isArray(p.opts)&&p.opts.length===4,400,'Pregunta incompleta.');
 const opts=p.opts.map(o=>extract(o,'id label why'));
 need(new Set(opts.map(o=>o.id)).size===4&&new Set(opts.map(o=>o.label.toLowerCase())).size===4&&opts.some(o=>o.id===x.key),400,'Revisa les opcions i la clau.');
 return {...x,opts}
}
export async function classApi(req,env,identity=null){
 try{
 const url=new URL(req.url),path=url.pathname.slice('/class/'.length),post=req.method==='POST';
 need(req.method==='GET'||post,405,'Mètode no admès.');
 if(post)need(req.headers.get('origin')===url.origin,403,'Origen incorrecte.');
 const stmt=(sql,...params)=>env.DB.prepare(sql).bind(...params);
 const get=(sql,...params)=>stmt(sql,...params).first();
 const run=(sql,...params)=>stmt(sql,...params).run();
 const list=async(sql,...params)=>(await stmt(sql,...params).all()).results;
 if(path==='mode'&&!post)return json({mode:env.HOSTED?'site':'code'});
 const token=env.HOSTED?identity:req.headers.get('authorization')?.match(/^Bearer ([A-Za-z0-9_-]{20,128})$/)?.[1];
 need(token,401,'Accedeix al grup amb la teva invitació.');
 const key=await hash(token);
 let user=await get('SELECT id,name,role,active FROM member WHERE credential=?',key);
 // A Sites només s’admeten les identitats autenticades de l’espai privat.
 if(!user&&env.HOSTED&&post&&path==='join'){
  const name=field((await body(req)).name,60);
  const admin=await get("SELECT id FROM member WHERE role='admin'");
  if(!admin)need(env.SETUP_HASH&&await hash(req.headers.get('x-setup')||'')===env.SETUP_HASH,403,'La persona administradora ha d’activar el grup amb la clau inicial.');
  await run('INSERT OR IGNORE INTO member(id,credential,name,role) VALUES(?,?,?,?)',uuid(),key,name,admin?'member':'admin');
  user=await get('SELECT id,name,role,active FROM member WHERE credential=?',key)
 }
 need(user?.active,401,'Accés no vàlid o desactivat. Demana una invitació.');
 const admin=user.role==='admin';
 if(path==='board'&&!post){
  const items=await list("SELECT * FROM contribution WHERE status='approved' OR (status='pending' AND (owner=? OR ?=1)) ORDER BY updated DESC",user.id,Number(admin));
  return json({items:items.map(x=>({...x,content:JSON.parse(x.content)}))})
 }
 if(post&&path==='submit'){
  const {kind,content}=await body(req,32768),value=JSON.stringify(boardData(kind,content));
  const id=uuid();
  try{await run('INSERT INTO contribution(id,owner,author,kind,content,updated) VALUES(?,?,?,?,?,?)',id,user.id,user.name,kind,value,Date.now())}
  catch(e){if(/unique/i.test(e.message))fail(409,'Ja hi ha una proposta igual.');throw e}
  return json({id})
 }
 if(post&&path==='moderate'){
  const {id,action}=await body(req);
  need(action==='removed'||(admin&&action==='approved'),403,'Cal ser administrador per aprovar.');
  const result=await run("UPDATE contribution SET status=?,updated=? WHERE id=? AND status!='removed' AND (owner=? OR ?=1) AND (status='pending' OR ?='removed')",action,Date.now(),field(id),user.id,Number(admin),action);
  need(result.meta.changes,409,'No tens permís o aquesta proposta ja ha canviat. Actualitza el tauler.');
  return json({ok:true})
 }
 if(path==='list'||path==='join'){
  const docs=await list('SELECT '+info+' FROM material WHERE removed=0 ORDER BY updated DESC');
  return json({user,docs,members:admin?await list('SELECT id,name,role FROM member WHERE active=1'):[],mode:env.HOSTED?'site':'code'})
 }
 if(post&&path==='invite'){
  need(admin&&!env.HOSTED,403,'Només pot convidar l’administrador.');
  const name=field((await body(req)).name,60),code=uuid().replaceAll('-','');
  await run("INSERT INTO member(id,credential,name,role) VALUES(?,?,?,'member')",uuid(),await hash(code),name);
  return json({code,name})
 }
 if(post&&path==='revoke'){
  need(admin,403,'Només per a administració.');
  await run("UPDATE member SET active=0 WHERE id=? AND role='member'",field((await body(req)).id));return json({ok:true})
 }
 if(!post&&path==='download'){
  const doc=await get('SELECT '+info+',objectKey FROM material WHERE id=? AND removed=0',url.searchParams.get('id'));
  need(doc,404,'Material retirat. Actualitza la llista.');
  need(String(doc.revision)===url.searchParams.get('revision'),409,'Hi ha una versió més recent. Actualitza la llista.');
  const file=await env.BUCKET.get(doc.objectKey);
  need(file,409,'No s’ha pogut llegir aquesta versió. Actualitza i torna-ho a provar.');
  return new Response(file.body,{headers:{'Content-Type':'application/json','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
 }
 need(post&&(path==='upload'||path==='remove'),404,'Operació desconeguda.');
 const data=await body(req,path==='upload'?18*1024*1024:8192);
 const current=data.id?await get('SELECT * FROM material WHERE id=? AND removed=0',field(data.id)):null;
 if(data.id){
  need(current,409,'Aquest document ja no està disponible.');
  need(current.owner===user.id||(admin&&path==='remove'),403,'Només l’autor pot modificar aquesta aportació.');
 }
 if(path==='remove'){
  need(current,404,'Falta el document.');
  const result=await run('UPDATE material SET removed=1 WHERE id=? AND revision=? AND removed=0',current.id,data.revision);
  need(result.meta.changes,409,'La versió ha canviat. Actualitza abans de retirar-la.');
  await env.BUCKET.delete(current.objectKey);return json({ok:true})
 }
 const op=field(data.op),done=await get('SELECT '+info+' FROM material WHERE op=? AND owner=? AND removed=0',op,user.id);
 if(done)return json(done);
 need(current?current.revision===data.revision:data.revision===0,409,'Versió antiga. Actualitza la biblioteca abans de publicar.');
 const code=field(data.code,20),title=field(data.title,140),topic=field(data.topic,120);
 need(/^[A-Za-z0-9_-]+$/.test(code),400,'Mòdul no vàlid.');
 const {sha,size,payload}=await cleanFile(data);
 const duplicate=await get('SELECT id FROM material WHERE sha=? AND removed=0',sha);
 need(!duplicate||duplicate.id===current?.id,409,'Ja hi ha un document amb aquest contingut a la classe.');
 const objectKey=uuid(),id=current?.id||uuid(),revision=(current?.revision||0)+1;
 const fields=[title,code,topic,user.name,revision,Date.now(),sha,objectKey,size,op];
 await env.BUCKET.put(objectKey,JSON.stringify(payload));
 try{
  const result=current?
   await run('UPDATE material SET title=?,code=?,topic=?,author=?,revision=?,updated=?,sha=?,objectKey=?,size=?,op=? WHERE id=? AND revision=? AND removed=0',...fields,id,current.revision):
   await run('INSERT INTO material(title,code,topic,author,revision,updated,sha,objectKey,size,op,id,owner) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',...fields,id,user.id);
  need(result.meta.changes,409,'La versió ha canviat. Revisa la versió publicada.')
 }catch(err){
  const saved=await get('SELECT '+info+',objectKey FROM material WHERE op=? AND owner=? AND removed=0',op,user.id);
  if(saved?.objectKey!==objectKey)await env.BUCKET.delete(objectKey);
  if(saved){delete saved.objectKey;return json(saved)}
  if(/unique/i.test(err.message))fail(409,'Aquest document ja és a la classe.');throw err
 }
 if(current)await env.BUCKET.delete(current.objectKey);
 return json(await get('SELECT '+info+' FROM material WHERE id=?',id))
 }catch(err){return json({error:err.status?err.message:'No s’ha pogut completar l’operació. Conserva la còpia i torna-ho a provar.'},err.status||500)}
}
