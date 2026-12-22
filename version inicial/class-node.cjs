const {DatabaseSync}=require('node:sqlite'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
module.exports=function openGroup(dir,adminKey,origin){
 if(!/^[A-Za-z0-9_-]{20,128}$/.test(adminKey||''))throw Error('Cal una IT_ADMIN_KEY aleatòria de 20 a 128 caràcters.');
 dir=path.resolve(dir);
 if(dir.startsWith(path.resolve(__dirname,'web')))throw Error('Desa les dades fora de web/.');
 fs.mkdirSync(dir,{recursive:true});
 const db=new DatabaseSync(path.join(dir,'classe.sqlite'));
 db.exec(fs.readFileSync(path.join(__dirname,'0000_class.sql'),'utf8'));
 db.exec(fs.readFileSync(path.join(__dirname,'0001_board.sql'),'utf8'));
 const digest=crypto.createHash('sha256').update(adminKey).digest('hex');
 db.prepare("INSERT INTO member(id,credential,name,role) VALUES('admin',?,'Administració','admin') ON CONFLICT(id) DO UPDATE SET credential=excluded.credential").run(digest);
 const env={
  DB:{prepare(sql){const stmt=db.prepare(sql);return {bind:(...args)=>({
   first:()=>stmt.get(...args),all:()=>({results:stmt.all(...args)}),run:()=>({meta:stmt.run(...args)})
  })}}},
  BUCKET:{
   async put(id,data){await fs.promises.writeFile(path.join(dir,id),data,{flag:'wx'})},
   async get(id){return {body:await fs.promises.readFile(path.join(dir,id))}},
   async delete(id){await fs.promises.rm(path.join(dir,id),{force:true})}
  }
 };
 return async(req,res)=>{
  const {classApi}=await import('./class-api.mjs');
  const request=new Request(origin+req.url,{method:req.method,headers:req.headers,...(req.method==='POST'?{body:req,duplex:'half'}:{})});
  const response=await classApi(request,env);
  res.writeHead(response.status,Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()))
 }
}
