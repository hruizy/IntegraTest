'use strict';
const community=(()=>{
 const names={question:'Banc de preguntes',date:'Calendari de classe',issue:'Esmenes de recursos',service:'Serveis proposats'};
 let items=[],draft=null;
 const item=id=>items.find(x=>x.id===id);
 function preview(kind,p){
  if(kind==='question')return '<h3>'+esc(p.ask)+'</h3>'+row(tag(p.code),tag(p.topic),tag(p.level))+'<ol>'+p.opts.map(o=>'<li>'+esc(o.label)+(p.key===o.id?' ✓':'')+' · '+esc(o.why)+'</li>').join('')+'</ol>'+note(p.quote)+'<small>'+esc(p.section)+' · '+esc(p.version)+' · '+esc(p.goal)+'<br>SHA-256 · '+esc(p.source)+'</small>';
  if(kind==='date')return '<h3>'+esc(p.title)+'</h3>'+row(tag(p.date),tag(p.code||'Grup'));
  if(kind==='issue')return '<h3>'+esc(p.title)+'</h3>'+note(p.description)+'<p>'+esc(p.url)+'</p>';
  return '<h3>'+esc(p.title)+'</h3>'+row(tag(resources.towns[p.town]||p.town),tag(resources.needs[p.needs]),tag(resources.people[p.people]),tag(resources.access[p.via]))+['who','what','how','contact'].map(k=>'<p>'+esc(p[k])+'</p>').join('')+'<p>'+esc(p.sources[0][1])+'</p>'
 }
 function propose(kind,content){
  const u=classAccount();
  if(!u||location.protocol==='file:'||!navigator.onLine){show(head('Grup classe','Cal entrar al grup amb connexió','Conserva la proposta al perfil. Torna a obrir-la des de la PWA de classe quan tinguis connexió.')+btn('nav','Grup classe','classroom'));return}
  draft={kind,content};
  show(head('Proposta · '+u.name,names[kind],'Revisa les dades que rebrà l’administració del grup. Un cop aprovades seran visibles per a la classe amb el teu nom.')+
   preview(kind,content)+toggle('boardOK','Tinc permís per compartir el contingut i he comprovat que no conté dades de persones ateses.')+primary('submitBoard','Envia a revisió'))
 }
 act.suggestQuestion=id=>{
  const q=byQ(id),d=byDoc(q.doc),{ask,topic,quote,goal,code,version,level,opts,key}=q;
  propose('question',{ask,topic,quote,goal,code,version,level,opts:opts.map(({id,label,why})=>({id,label,why})),key,source:d.hash,section:part(q.part).title})
 };
 act.submitBoard=async()=>{check(draft&&checked('boardOK'),'Confirma el permís abans d’enviar.');await requestGroup('submit',draft);draft=null;modal.close();notify('Proposta enviada. Pendent de moderació.')};
 act.openBoard=async()=>{
  const epoch=groupEpoch,{items:rows}=await requestGroup('board');
  if(epoch!==groupEpoch)return;
  items=rows;
  const admin=group.user.role==='admin';
  show(head('Espai privat','Tauler i calendari','Envia preguntes des de Banc, dates des d’Estudi i fitxes o incidències des de Recursos. Només administració pot aprovar-les.')+
   btn('openBoard','Actualitza el tauler')+Object.entries(names).map(([k,title])=>{
    const list=items.filter(x=>x.kind===k);
    if(k==='date')list.sort((a,b)=>a.content.date.localeCompare(b.content.date));
    return '<section><h2>'+title+' · '+list.length+'</h2>'+list.map(x=>'<article data-board="'+k+'">'+
     row(tag(x.status==='pending'?'En revisió':'Aprovada'),tag(x.author,'alt'))+preview(k,x.content)+
     row(x.status==='pending'&&admin?primary('approveItem','Aprova',x.id):'',
      admin||group.user.id===x.owner?btn('removeItem',x.status==='pending'?'Descarta':'Retira',x.id):'',
      x.status==='approved'&&k!=='issue'?btn('keepItem',k==='question'?'Importa per revisar':k==='date'?'Copia a l’agenda':'Copia a Recursos',x.id):'')+'</article>').join('')+'</section>'
   }).join(''))
 };
 act.approveItem=async id=>{if(confirm('Has contrastat el contingut? Es publicarà per a tota la classe.')){await requestGroup('moderate',{id,action:'approved'});await act.openBoard()}};
 act.removeItem=async id=>{if(confirm('Retires la proposta? Les còpies personals es mantindran.')){await requestGroup('moderate',{id,action:'removed'});await act.openBoard()}};
 act.keepItem=async id=>{
  const {kind,content:p,status}=item(id);check(status==='approved','Pendent de revisió.');
  if(kind==='service')return directory.addService(p,'',true);
  if(kind==='date'){
   check(!db.agenda?.some(x=>x.shared===id),'Ja ho tens a l’agenda.');
   (db.agenda??=[]).push({...p,id:uid(),shared:id});await save();go('coach');return
  }
  const d=db.docs.find(d=>d.code===p.code&&d.hash===p.source&&d.parts.some(x=>x.title===p.section&&x.body.includes(p.quote)));
  const section=d?.parts.find(x=>x.title===p.section&&x.body.includes(p.quote));
  check(d&&section&&!blocked(section.id),'Cal la mateixa font local amb l’apartat i la citació verificables. Descarrega primer el material i revisa possibles conflictes.');
  const q=cleanQ({...p,doc:d.id,part:section.id,version:d.version});validQ(q,db.docs);
  check(!db.bank.some(x=>similar(x.ask,q.ask)),'Ja hi ha una pregunta igual o molt semblant al banc local.');
  db.bank.unshift(q);await save();filter='';go('bank','pending')
 };
 function reset(){items=[];draft=null}
 return {propose,reset}
})();

// Les extensions de profil són facultatives per admetre les còpies antigues.
function validateExtras(x){
 const list=k=>{const a=x[k]??[];check(Array.isArray(a)&&a.every(s=>s&&idok(s.id))&&unique(a.map(s=>s.id)),'Revisa el camp '+k);return a};
 const local=list('localServices');
 check(local.every(r=>directory.valid(r)&&r.personal===true&&Number.isFinite(r.date)&&!resources.entries.some(e=>r.id===e.id)&&!r.doc&&!r.extra&&!r.check&&!r.group));
 const exists=id=>resources.entries.some(e=>e.id===id)||local.some(e=>e.id===id);
 check(list('savedServices').every(r=>text(r.folder)&&exists(r.id)));
 check(list('agenda').every(e=>text(e.title)&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)));
 check(list('simulations').every(s=>simulator.scenario(s.case)&&Number.isInteger(s.step)&&s.step>=0&&s.step<=5&&s.notes&&s.ratings&&s.decisions&&
  [0,3,4].every(n=>s.step<=n||[0,1,2].includes(s.decisions[n]))&&Array.isArray(s.links)&&s.links.every(exists)));
 check(Array.isArray(x.essays??[])&&(x.essays||[]).every(e=>[e.answer,e.quote,e.ask,e.rating].every(text)));
 check(Object.entries(x.cardProgress||{}).every(([k,r])=>idok(k)&&Number.isInteger(r.streak)&&Number.isFinite(r.due)));
}
