'use strict';
// Cada fitxer editable viu amb el seu perfil. Una publicació és una còpia independent.
const studio=(()=>{
 let work,tool,pending,stamp=0,dirty=false,failed=false;
 const list=k=>k==='editor'?(db.documents??=[]):(db.drawings??=[]);
 const current=()=>work;
 const filename=(w,ext)=>w.title.replace(/[\\/:*?"<>|]/g,'-').slice(0,120)+'.'+ext;
 const raster=/^data:image\/(?:jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/;
 const safeLink=s=>{try{return /^https:\/\/|^mailto:/i.test(s)&&['https:','mailto:'].includes(new URL(s).protocol)}catch{return false}};
 async function image(src){
  check(raster.test(src),'Cal una imatge PNG, JPEG o WebP.');
  const img=new Image();img.src=src;await img.decode();check(img.naturalWidth*img.naturalHeight<=40000000,'Imatge massa gran.');return img
 }
 async function picture(file){
  check(file.size<=10*1024*1024,'Màxim 10 MiB per imatge.');
  const src=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)});
  const img=await image(src),canvas=document.createElement('canvas'),s=Math.min(1,1800/Math.max(img.width,img.height));
  canvas.width=Math.max(1,Math.round(img.width*s));canvas.height=Math.max(1,Math.round(img.height*s));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
  return {src:canvas.toDataURL(file.type==='image/jpeg'?'image/jpeg':'image/png',.9),w:canvas.width,h:canvas.height}
 }
 function status(msg){if($('#autoSave'))$('#autoSave').textContent=msg}
 function change(){
  work.updated=Date.now();dirty=true;stamp++;status('Canvis pendents…');
  clearTimeout(pending);pending=setTimeout(()=>flush().catch(report),350)
 }
 async function flush(){
  clearTimeout(pending);if(!dirty)return;
  if(failed)throw Error('El perfil ha canviat o falta espai. Exporta una còpia abans de sortir.');
  dirty=false;const n=stamp,item=work;status('Desant…');
  try{await save();if(item===work&&n===stamp)status('Desat al dispositiu')}
  catch(e){if(item===work){failed=true;dirty=true;status('No s’ha desat. Exporta una còpia.')}throw e}
 }
 function leave(){
  if(!work)return;
  if(failed&&!confirm('Hi ha canvis sense desar. Si surts es perdran. Vols sortir igualment?'))return false;
  if(!failed)flush().catch(report);
  tool.destroy();work=tool=null;dirty=failed=false
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)flush().catch(report)});
 window.addEventListener('pagehide',()=>{if(dirty)flush().catch(report)});
 function shell(k,id){
  const doc=k==='editor',items=list(k);
  tool=doc?editorTool:drawingTool;
  work=items.find(x=>x.id===id)||(!id&&items.find(x=>x.id===db['last'+k]))||(!id&&items[0]);
  if(!work){
   work={id:uid(),title:(doc?'Apunts ':'Esquema ')+(items.length+1),...(doc?{html:''}:{objects:[]})};
   items.unshift(work);dirty=true
  }
  if(db['last'+k]!==work.id){db['last'+k]=work.id;dirty=true}
  return '<div class="workspace"><div class="between"><div><div class="kicker">Privat · '+esc(db.settings.name)+'</div><h1>'+(doc?'Documents':'Dibuix')+'</h1></div>'+
   row(tag('Disponible sense xarxa'),' <small id="autoSave" role="status">Desat al dispositiu</small>')+'</div>'+
   '<div class="filebar">'+select('workList',doc?'Els meus documents':'Els meus dibuixos',items.map(x=>[x.id,x.title]),work.id)+
   field('workTitle','Nom',work.title,'text','maxlength="120"')+row(btn('newWork',doc?'+ Document':'+ Dibuix'),btn('saveWork','Desa'),btn('libraryWork','Copia a Temari'),btn('shareWork','Comparteix amb la classe'))+'</div>'+
   tool.html()+'</div>'
 }
 function init(){
  if(!work)return;
  $('#workList').onchange=async e=>{const id=e.target.value;try{await flush();go(page,id)}catch(err){e.target.value=work.id;report(err)}};
  $('#workTitle').oninput=e=>{
   work.title=e.target.value.trim()||'Sense títol';$('#workList').selectedOptions[0].textContent=work.title;change()
  };
  $('#workTitle').onblur=e=>e.target.value=work.title;
  if(dirty)change();tool.init(work)
 }
 pages.editor=id=>shell('editor',id);pages.drawing=id=>shell('drawing',id);
 act.newWork=async()=>{await flush();go(page,'new')};
 act.saveWork=async()=>{await flush();await queue;if(!failed)notify('Desat al dispositiu.')};
 act.shareWork=()=>prepareCopy(true);
 act.libraryWork=()=>prepareCopy(false);
 async function prepareCopy(share){
  if(share&&(!classAccount()||location.protocol==='file:')){
   show(head('Còpia per al grup','Cal entrar al grup classe',location.protocol==='file:'?'Per compartir obre la PWA del centre i puja el fitxer exportat.':'Entra al grup i torna a obrir el teu treball per compartir-ne una còpia.')+row(btn('nav','Grup classe','classroom'),btn('exportWork',page==='editor'?'Desa DOCX':'Desa PNG')));return
  }
  await flush();const doc=page==='editor';
  show(head(share?'Grup classe':'Temari privat','Prepara una còpia de «'+work.title+'»','Conservaràs l’original editable al teu perfil. '+(share?'Abans de publicar podràs revisar la còpia a Temari.':'Podràs afegir preguntes sobre aquesta versió des del preparador de tests.'))+
   (doc?note('Es copiaran el DOCX complet, les imatges i el text dels apunts.'):area('description','Descriu o transcriu l’esquema',work.objects.filter(o=>o.kind==='text').map(o=>o.text).join('\n')))+
   primary('snapshot','Revisa la còpia',share?'class':'private'))
 };
 act.snapshot=async target=>{
  const doc=page==='editor',blob=await tool.blob();
  if(target==='class')check(blob.size<=10*1024*1024,'La còpia supera 10 MiB. Redueix les imatges abans de compartir.');
  const d=await extract(new File([blob],filename(work,doc?'docx':'png')));
  if(!doc){check(val('description'),'Cal una descripció per poder estudiar l’esquema.');d.parts[0].body=val('description');d.warnings=[]}
  d.extracted=structuredClone(d.parts);
  Object.assign(d,{title:work.title,code:'0337',version:String(1+db.docs.filter(t=>t.title===work.title).length),offerAfter:target==='class'});
  preview=d;go('preview')
 };
 act.exportWork=async()=>download(filename(work,page==='editor'?'docx':'png'),await tool.blob());
 return {current,change,flush,leave,init,image,picture,raster,safeLink}
})();
