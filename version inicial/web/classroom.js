'use strict';
let group={},groupEpoch=0;
function resetGroup(){group={};groupEpoch++;community.reset()}
const classKey=()=> 'integra-grup-'+pid;
const queueForGroup=()=>db.classQueue||[];
const classLocal=id=>db.docs.filter(d=>d.group?.id===id&&d.group.origin===location.origin);
const localVersion=m=>classLocal(m.id).find(d=>d.group.revision===m.revision);
const remoteDoc=id=>group.docs?.find(m=>m.id===id);
const classAccount=()=>group.user||db.classAccount?.origin===location.origin&&db.classAccount;
async function requestGroup(path,data,token=localStorage.getItem(classKey()),setup){
 const response=await fetch('./class/'+path,{method:data?'POST':'GET',cache:'no-store',redirect:'error',
 headers:{...(data?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{}),...(setup?{'X-Setup':setup}:{})},
 body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(60000)
 }).catch(()=>{throw Error('Sense accés al servidor. Els documents locals continuen disponibles.')});
 if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Aquest servidor no té el grup configurat o cal tornar a iniciar sessió.');
 const result=await response.json();
 check(response.ok,result.error||'No s’ha pogut accedir al grup.');return result
}
function groupLogin(mode){
 return '<section><h2>Entra al grup</h2>'+(mode==='site'?
 field('memberName','Nom que veurà el grup','','text','maxlength="60"')+detail('Primera activació de l’administrador',field('setupKey','Clau inicial','','password')):
 field('memberCode','Codi personal d’invitació','','password','autocomplete="off"')+note('Demana el teu codi a la persona administradora. Desa’l per entrar des d’un altre dispositiu.'))+primary('joinGroup','Entra al grup')+'</section>'
}
pages.classroom=()=>head('2n · Integració social','Grup classe','Comparteix només els materials que triïs. Els resultats, les anotacions i el diccionari són personals.')+
 '<div id="classStatus" role="status"></div><div id="classAccount"></div><div id="outbox"></div><div id="classList"></div>'+
 '<section><h2>Desats al dispositiu</h2>'+localDownloads()+'</section>';
function localDownloads(){
 const docs=db.docs.filter(d=>d.group);
 return docs.length?docs.map(d=>detail(d.title+' · '+d.version+' · '+d.author,
 row(btn('studyDoc','Prepara un test',d.id),btn('personalNote','Anotació privada',d.id),btn('original','Desa l’original',d.id))+
 pngPreview(d)+d.parts.map(p=>detail(p.title,fragment(p)+btn('studyPart','Practica aquest apartat',p.id))).join(''))).join(''):note('Quan descarreguis materials de classe els trobaràs aquí i a Temari.')
}
function renderOutbox(){
 const jobs=queueForGroup();
 $('#outbox').innerHTML=jobs.length?'<section><h2>Pujades pendents · '+jobs.length+'</h2>'+jobs.map(j=>note(j.title+' · '+(j.error||'Pendent de confirmació'))+row(btn('retryUpload','Torna-ho a provar',j.op),btn('discardUpload','Retira de la cua',j.op))).join('')+'</section>':''
}
async function refreshGroup(){
 const epoch=++groupEpoch,alive=()=>page==='classroom'&&epoch===groupEpoch;
 renderOutbox();
 const status=t=>{if(alive())$('#classStatus').innerHTML=note(t)};
 const account=classAccount();
 if(location.protocol==='file:'){status('Fitxer portàtil. Obre l’enllaç web privat de classe per publicar i descarregar.');return}
 $('#classAccount').innerHTML=row(btn('refreshGroup','Actualitza la biblioteca'),account?btn('offer','Comparteix apunts locals'):'',account?btn('leaveGroup','Desconnecta'):'');
 if(!navigator.onLine){status('Sense xarxa. Pots estudiar les còpies desades i deixar una pujada pendent.');return}
 status('Consultant la biblioteca de classe…');
 try{
  const {mode}=await requestGroup('mode');
  if(!alive())return;
  group.mode=mode;
  if(mode==='code'&&!localStorage.getItem(classKey())){$('#classAccount').innerHTML=groupLogin(mode);status('Grup privat · Accés amb invitació');return}
  const data=await requestGroup('list');
  if(!alive())return;
  group=data;const admin=group.user.role==='admin';
  status(group.user.name+' · '+(admin?'Administració':'Membre')+' · '+data.docs.length+' aportacions');
  $('#classAccount').innerHTML=row(primary('offer','Comparteix apunts locals'),btn('classUpload','Puja un fitxer nou'),btn('refreshGroup','Actualitza'),btn('openBoard','Tauler i calendari'),btn('classLink','Enllaç i QR'),btn('leaveGroup','Desconnecta'))+
   (admin?detail('Gestiona el grup',mode==='code'?field('inviteName','Nom del company o companya','','text','maxlength="60"')+btn('inviteMember','Crea una invitació'):note('Convida els companys des dels permisos privats del lloc. Cada persona ha d’entrar amb el seu compte.')+
    '',false):'');
  if(admin)$('#classAccount details').insertAdjacentHTML('beforeend',group.members.filter(m=>m.role!=='admin').map(m=>row(esc(m.name),btn('revokeMember','Desactiva l’accés',m.id))).join(''));
  $('#classList').innerHTML='<section><h2>Biblioteca compartida</h2>'+fields(field('classSearch','Cerca per títol, tema o autor'),select('classUnit','Unitat o tema',[['','Totes'],...[...new Set(group.docs.map(d=>d.topic))].sort()]),select('classModule','Mòdul',[['','Tots'],...mods()]),select('classFilter','Mostra',[['','Tot el grup'],['mine','Les meves aportacions'],['new','Per descarregar'],['updated','Amb actualitzacions']]))+'<div id="shared"></div></section>';
  listGroup()
 }catch(err){
  if(!alive())return;
  status(err.message);if(group.mode)$('#classAccount').innerHTML=groupLogin(group.mode)+btn('refreshGroup','Actualitza')
 }
}
function listGroup(){
 const query=norm(val('classSearch')),code=val('classModule'),f=val('classFilter');
 $('#shared').innerHTML=group.docs.map(m=>{
  const copy=localVersion(m),mine=group.user.id===m.owner,old=classLocal(m.id).length>0;
  if(val('classUnit')&&m.topic!==val('classUnit')||code&&m.code!==code||!norm([m.title,m.topic,m.author].join(' ')).includes(query)||f==='mine'&&!mine||f==='new'&&copy||f==='updated'&&(!old||copy))return '';
  return '<article>'+row(tag(m.code),tag('Versió '+m.revision),tag(copy?'Desat al dispositiu':old?'Actualització disponible':m.revision>1?'Actualitzat · en línia':'Nou al dispositiu · en línia',copy?'':'alt'))+
   '<h3>'+esc(m.title)+'</h3><p>'+esc(m.topic)+' · '+esc(m.author)+' · '+localDate(m.updated)+' · '+Math.ceil(m.size/1024)+' KiB</p>'+
   row(copy?primary('studyDoc','Prepara un test',copy.id):primary('getShared',old?'Descarrega la nova versió':'Descarrega',m.id),
   copy?btn('fragment','Llegeix',copy.parts[0].id):'',mine?btn('offer','Publica una versió nova',m.id):'',mine||group.user.role==='admin'?btn('removeShared','Retira del grup',m.id):'')+'</article>'
 }).join('')||note('Cap aportació amb aquests filtres.')
}
document.addEventListener('input',e=>{if(e.target.matches('#classSearch,#classFilter,#classModule,#classUnit'))listGroup()});
act.refreshGroup=()=>go('classroom');
act.joinGroup=async()=>{
 const code=$('#memberCode')?val('memberCode'):'';
 const result=await requestGroup('join',{name:$('#memberName')?val('memberName'):''},code,$('#setupKey')?val('setupKey'):'');
 if(code)localStorage.setItem(classKey(),code);
 db.classAccount={...result.user,origin:location.origin};await save();go('classroom')
};
act.leaveGroup=async()=>{
 localStorage.removeItem(classKey());delete db.classAccount;resetGroup();await save();
 if(location.protocol==='https:'&&document.querySelector('meta[name=sites-auth]'))location.assign('/signout-with-chatgpt');
 else go('classroom')
};
act.inviteMember=async()=>{
 const result=await requestGroup('invite',{name:val('inviteName')});go('classroom');
 show(head('Invitació personal',result.name,'Facilita el codi només a aquesta persona. Qualsevol persona amb el codi pot utilitzar el seu accés.')+
 field('newCode','Codi personal',result.code,'text','readonly')+btn('copyInvite','Copia el codi'))
};
act.copyInvite=async()=>{const el=$('#newCode');el.select();try{await navigator.clipboard.writeText(el.value);notify('Codi copiat.')}catch{el.focus()}};
act.revokeMember=async id=>{if(confirm('Desactives aquest accés? Les còpies ja descarregades es conserven.')){await requestGroup('revoke',{id});go('classroom')}};
act.classUpload=()=>go('upload','class');
act.offer=(id='',docId='')=>{
 const current=remoteDoc(id),account=classAccount();
 check(account,'Entra al grup abans de compartir.');
 const docs=db.docs.filter(d=>d.raw&&!d.group&&MAP.some(m=>m.code===d.code));
 if(!docs.length){show(head('Grup classe','Afegeix apunts personals','Primer cal importar i revisar un document.')+primary('classUpload','Puja un fitxer nou'));return}
 const d=docs.find(d=>d.id===docId)||docs[0];
 show(head('Grup classe',current?'Actualitza «'+current.title+'»':'Comparteix apunts', 'Autor de l’aportació · '+account.name)+
 select('pubDoc','Còpia personal',docs.map(t=>[t.id,t.title+' · '+t.version]),d.id)+field('pubTitle','Títol',current?.title||d.title)+
 select('pubModule','Mòdul',mods().filter(([code])=>MAP.some(m=>m.code===code)),current?.code||d.code)+field('pubTopic','Tema',current?.topic||d.unit||d.parts[0].title)+
 warn('La classe podrà veure el fitxer original complet i el text revisat de tots els apartats. Màxim 10 MiB. No incloguis dades de persones ateses.')+
 toggle('pubConsent','He revisat el contingut i tinc permís per compartir-lo amb la classe.')+
 primary('enqueue',navigator.onLine?'Publica al grup':'Desa com a pendent',id))
};
document.addEventListener('change',e=>{
 if(e.target.id!=='pubDoc')return;
 const d=byDoc(val('pubDoc'));$('#pubTitle').value=d.title;$('#pubModule').value=d.code;$('#pubTopic').value=d.unit||d.parts[0].title;$('#pubConsent').checked=false
});
act.enqueue=async id=>{
 const d=byDoc(val('pubDoc')),m=remoteDoc(id),account=classAccount();
 check(account&&(!id||m?.owner===account.id),'Torna a entrar al grup.');
 check(val('pubTitle')&&val('pubTopic')&&checked('pubConsent'),'Completa el títol i el tema i confirma el permís.');
 check(d.raw.length<14*1024*1024,'El fitxer supera el màxim de classe de 10 MiB.');
 const job={op:uid(),id,revision:m?.revision||0,doc:d.id,owner:account.id,origin:location.origin,title:val('pubTitle'),topic:val('pubTopic'),code:val('pubModule')};
 check(!queueForGroup().some(j=>j.doc===job.doc&&j.id===id),'Ja hi ha una pujada pendent per a aquesta còpia.');
 (db.classQueue??=[]).push(job);await save();modal.close();
 if(navigator.onLine)await act.retryUpload(job.op);else go('classroom')
};
act.retryUpload=async op=>{
 const job=queueForGroup().find(t=>t.op===op),d=byDoc(job.doc);
 check(job.origin===location.origin&&classAccount()?.id===job.owner,'Entra amb el perfil que va preparar la pujada.');
 try{
  const {id,revision,title,topic,code}=job;
  const result=await requestGroup('upload',{op,id,revision,title,topic,code,filename:d.filename,sha:d.hash,raw:d.raw,parts:d.parts.map(({title,body,origin})=>({title,body,origin}))});
  check(result?.id,'Comprova la versió publicada.');
  db.classQueue=queueForGroup().filter(j=>j.op!==op);
  notify('Publicat al grup · versió '+result.revision)
 }catch(e){job.error=e.message;notify('Pujada pendent. Revisa la cua.')}
 await save();go('classroom')
};
act.discardUpload=async op=>{
 if(!confirm('Retires la pujada pendent? La còpia personal es conserva.'))return;
 db.classQueue=queueForGroup().filter(j=>j.op!==op);await save();renderOutbox()
};
act.removeShared=async id=>{
 const m=remoteDoc(id);
 if(!confirm('Retires «'+m.title+'» de la classe? Es conservaran les còpies personals ja descarregades.'))return;
 await requestGroup('remove',{id,revision:m.revision});go('classroom')
};
act.getShared=async id=>{
 const m=remoteDoc(id);
 if(localVersion(m))return;
 const data=await requestGroup('download?id='+encodeURIComponent(id)+'&revision='+m.revision);
 check(mod(m.code)&&/^data:application\/octet-stream;base64,[\w+/=]+$/.test(data.raw),'Mòdul o fitxer no vàlid.');
 const file=new File([await (await fetch(data.raw)).blob()],data.filename);
 const original=await extract(file);check(original.hash===m.sha,'L’original no coincideix amb l’empremta.');
 const parts=data.parts.map(p=>({id:uid(),title:p.title,body:p.body,origin:p.origin}));
 const d={...original,extracted:original.parts,parts,id:uid(),title:m.title,version:'Classe v'+m.revision,author:m.author,code:m.code,
 unit:m.topic,tags:'Grup classe',date:new Date(m.updated).toISOString().slice(0,10),public:false,license:'Ús intern · grup classe',refs:[],group:{origin:location.origin,id,revision:m.revision}};
 indexDoc(d);db.docs.unshift(d);await save();go('classroom');
 show(head('Desat al dispositiu',d.title,'Llegeix els apartats o prepara un test. Si no hi ha preguntes, podràs escriure’n o importar-ne.')+
 row(primary('studyDoc','Prepara un test',d.id),btn('personalNote','Anotació privada',d.id))+
 pngPreview(d)+parts.map(p=>detail(p.title,fragment(p)+btn('studyPart','Practica aquest apartat',p.id))).join(''))
};
act.personalNote=id=>show(head('Només en aquest perfil',byDoc(id).title)+area('privateNote','Anotació personal',byDoc(id).personalNote)+primary('saveNote','Desa l’anotació',id));
act.saveNote=async id=>{byDoc(id).personalNote=val('privateNote');await save();modal.close();notify('Anotació desada al dispositiu.')};
