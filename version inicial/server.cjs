// Node 22+ · sense paquets npm
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.join(__dirname,'web'),publicOrigin=process.env.IT_CLASS_ORIGIN;
if(publicOrigin&&(!publicOrigin.startsWith('https://')||new URL(publicOrigin).origin!==publicOrigin||!process.env.IT_CLASS_DIR))throw Error('Cal l’origen HTTPS exacte i IT_CLASS_DIR.');
const origin=publicOrigin||'http://127.0.0.1:4173',host=new URL(origin).host;
const group=process.env.IT_CLASS_DIR?require('./class-node.cjs')(process.env.IT_CLASS_DIR,process.env.IT_ADMIN_KEY,origin):null;
const server=http.createServer(async(req,res)=>{
 const send=(n,b,type='text/plain')=>{res.writeHead(n,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; style-src-attr 'unsafe-hashes' 'sha256-+17AcPK/e5AtiK52Z2vnx3uG3BMzyzRr4Qv5UQsEbDU=' 'sha256-N90MKmRow2DpYEVeqcc3uc8pOUsS4Rg4sNmkau1k0xQ=' 'sha256-RVUzT5WQgKUiRfwfZ5/d8nxqNBcGWoYqAQp72N/cCqE=' 'sha256-Rilei2X8YIvp5aIpDmT37tsxcdGrjZEFgUGyS7TE4t0='; connect-src 'self' data:; worker-src 'self' blob:; img-src 'self' blob: data:; frame-ancestors 'none'; base-uri 'none'"});res.end(b)};
 if(req.headers.host!==host)return send(403,'Host incorrecte');
 try{
 if(req.url.startsWith('/class/')){
  if(!group)return send(404,'Grup no configurat.');
  return await group(req,res)
 }
 if(publicOrigin&&(req.url==='/generate'||req.url.startsWith('/manual/')))return send(404,'Funció només del servidor local.');
 if(req.method==='POST'&&req.url==='/generate'){
 if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403,'Accés denegat');
 let body='';req.setEncoding('utf8');for await(const s of req){body+=s;if(body.length>140000)return send(413,'Redueix el nombre de fragments.')}
 let {provider,model,order,data}=JSON.parse(body),local=provider==='local';
 const {IT_ENDPOINT,IT_MODEL,IT_KEY}=process.env;
 if(local&&!model)return send(400,'Indica el model local.');
 if(!local&&(!IT_ENDPOINT||!IT_MODEL||!IT_KEY||new URL(IT_ENDPOINT).protocol!=='https:'))return send(400,'Configura IT_ENDPOINT (HTTPS), IT_MODEL i IT_KEY al servidor abans de generar.');
 const r=await fetch(local?'http://127.0.0.1:11434/api/chat':IT_ENDPOINT,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',...(!local?{Authorization:'Bearer '+IT_KEY}:{})},body:JSON.stringify({model:local?model:IT_MODEL,stream:false,messages:[{role:'system',content:order},{role:'user',content:data}]}),signal:AbortSignal.timeout(180000)});
 if(!r.ok)return send(502,'El proveïdor ha rebutjat la petició. Comprova configuració i límits.');
 const result=await r.json();let content=local?result.message?.content:result.choices?.[0]?.message?.content;
 return content?send(200,content):send(502,'Resposta incompatible.')
 }
 if(req.method==='GET'&&/^\/manual\/\d{4}$/.test(req.url)){
 const url=require('./manuals.json')[req.url.slice(-4)];
 if(!url)return send(404,'Manual desconegut');
 const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(60000)});
 if(!r.ok||!r.headers.get('content-type')?.includes('pdf'))return send(502,'Comprova la disponibilitat a l’IOC.');
 const bytes=Buffer.from(await r.arrayBuffer());
 if(bytes.length>20971520||bytes.subarray(0,5).toString()!=='%PDF-')return send(422,'Revisa el format o la mida.');
 res.writeHead(200,{'Content-Type':'application/pdf','Cache-Control':'no-store','Content-Disposition':'attachment'});res.end(bytes);return
 }
 if(req.method!=='GET')return send(405,'Mètode no admès');
 const file=req.url==='/'?'index.html':req.url.slice(1);
 if(!/^(lib\/)?[a-zA-Z0-9._-]+$/.test(file))return send(404,'No trobat');
 const type={'.zip':'application/zip','.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'}[path.extname(file)];
 if(!type||!fs.existsSync(path.join(root,file)))return send(404,'No trobat');
 send(200,fs.readFileSync(path.join(root,file)),type)
 }catch{send(500,'No s’ha pogut connectar o interpretar la resposta. Revisa el servei i el model.')}
});
server.listen(4173,'127.0.0.1',()=>console.log('IntegraTest · '+origin+'/ · Ctrl+C per aturar'));
module.exports=server;
