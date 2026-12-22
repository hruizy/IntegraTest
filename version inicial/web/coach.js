'use strict';
const coach=(()=>{
 const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
 const allMods=()=>[['','Tots els mòduls'],...mods()];
 const cards=()=>db.cardProgress||{};
 const agenda=()=>db.agenda||[];
 const pending=()=>Object.values(cards()).filter(x=>x.due<=Date.now()).length;
 function stats(){
  const rows=new Map();
  for(const s of db.history)for(const q of s.qs){
   if(s.void.includes(q.id))continue;
   const k=q.part,a=rows.get(k)||{topic:q.topic,code:q.code,id:k,n:0,ok:0};
   a.n++;if(s.answers[q.id]===q.key)a.ok++;rows.set(k,a)
  }
  return [...rows.values()].sort((a,b)=>a.ok/a.n-b.ok/b.n||b.n-a.n)
 }
 function tip(){
  const weak=stats()[0];return due()?'Tens '+due()+' preguntes per repassar avui.':pending()?'Tens '+pending()+' targetes de repàs pendents.':weak&&weak.ok<weak.n?'Un tema per repassar és «'+weak.topic+'».':''
 }
 function chart(){
  return stats().map(a=>'<div class="skill"><div><strong>'+esc(a.topic)+'</strong><br><small>'+esc(a.code)+' · '+a.ok+' de '+a.n+' encerts</small></div><progress value="'+a.ok+'" max="'+a.n+'" aria-label="Encerts de '+esc(a.topic)+'"></progress>'+btn('studyPart','Practica',a.id)+'</div>').join('')||note('Acaba un test per veure el primer gràfic.')
 }
 function dates(){
  const list=agenda().concat(db.plans.filter(p=>p.date).map(p=>({...p,plan:true,title:p.name}))).sort((a,b)=>a.date.localeCompare(b.date));
  return list.map(a=>'<div class="between"><div>'+tag(a.date,a.date<today()?'alt':'')+' '+esc(a.title)+' · '+esc(a.code||'')+'</div>'+row(a.plan?btn('loadPlan','Obre el test',a.id):btn('removeEvent','Treu',a.id),!a.plan&&!a.shared?btn('suggestDate','Proposa al grup',a.id):'')+'</div>').join('')||note('Afegeix un examen o lliurament. També hi apareixen els tests amb data.')
 }
 pages.coach=()=>head('Estudi personal','Què em convé repassar?',tip()||'Comença amb targetes o prepara un simulacre.')+
  '<div class="labGrid"><section><h2>Repàs espaiat</h2>'+row(tag(due()+' preguntes per avui'),tag(pending()+' targetes pendents'))+
  '<p>Les preguntes fallades tornen l’endemà. Les targetes tenen un calendari propi.</p>'+row(due()?primary('review','Repassa avui','due'):'',btn('nav','Historial','progress'))+'</section>'+
  '<section><h2>Agenda</h2>'+btn('newEvent','+ Examen o lliurament')+dates()+'</section></div>'+
  '<section><h2>Prepara una sessió</h2>'+fields(select('coachCode','Mòdul',allMods()),select('coachPart','Apartat',[['','Tots']]),field('coachCount','Quantitat',8,'number','min="1" max="60"'))+
  '<p id="coachAvailable" role="status"></p>'+row(primary('smartStart','Test adaptatiu'),btn('flash','Targetes'),btn('flashDue','Targetes pendents'),btn('written','Resposta oberta'))+
  detail('Com es trien les preguntes?','La pràctica adaptativa prioritza els errors, els repassos pendents i els temes amb menys encerts. Comença segons l’historial i reordena les preguntes encara no vistes segons cada resposta i els nivells disponibles. Les targetes i les respostes obertes són d’autoavaluació i no canvien la nota dels tests.')+
  '<h3>Simulacre d’examen</h3>'+fields(select('mockLevel','Dificultat',['Totes',...difficulties]),field('mockMinutes','Minuts',15,'number','min="1" max="180"'))+btn('mock','Comença amb temps')+'</section>'+
  '<section><h2>Encerts per apartat</h2>'+chart()+'</section>'+
  detail('Respostes obertes desades · '+(db.essays||[]).length,(db.essays||[]).map(x=>detail(localDate(x.at)+' · '+x.ask,'<p>'+esc(x.answer)+'</p>'+note(x.quote)+tag(x.rating))).join('')||note('Cap resposta desada.'));
 function planOf(){
  const p=defaults(),code=val('coachCode'),key=val('coachPart');
  return {...p,count:Number(val('coachCount')),level:'Totes',general:!key,parts:key?[{id:key,w:1}]:[],codes:code?[code]:[]}
 }
 function init(){
  const update=()=>{$('#coachAvailable').textContent=eligible(db,planOf()).length+' preguntes actives de tots els nivells'};
  const populate=()=>{
   const code=val('coachCode'),ids=[...new Set(db.bank.filter(q=>active(q)&&(!code||q.code===code)).map(q=>q.part))];
   $('#coachPart').innerHTML='<option value="">Tots</option>'+ids.map(id=>'<option value="'+esc(id)+'">'+esc(byPart(id).code+' · '+part(id).title)+'</option>').join('');update()
  };
  $('#coachCode').onchange=populate;$('#coachPart').onchange=update;populate()
 }
 function prepare(mock=false){
  const p=planOf();check(Number.isInteger(p.count)&&p.count>0&&p.count<=60,'Tria entre 1 i 60 preguntes.');
  if(mock){p.minutes=Number(val('mockMinutes'));p.level=val('mockLevel');check(Number.isInteger(p.minutes)&&p.minutes>=1&&p.minutes<=180,'Indica entre 1 i 180 minuts.')}
  return p
 }
 act.mock=()=>{const p=prepare(true);check(eligible(db,p).length>=p.count,'Falten preguntes per al nivell seleccionat. Redueix la quantitat o canvia el nivell.');return start({...p,name:'Simulacre cronometrat'},'exam')};
 function adaptive(p){
  const pool=shuffle(eligible(db,p)),history=stats().filter(x=>pool.some(q=>q.part===x.id)),weights=new Map(history.map(x=>[x.id,1-x.ok/x.n]));
  check(pool.length>=p.count,'Només hi ha '+pool.length+' preguntes disponibles. Redueix la quantitat o amplia la selecció.');
  const rate=history.length?history.reduce((a,b)=>a+b.ok,0)/history.reduce((a,b)=>a+b.n,0):.6;
  const level=rate<.5?0:rate>=.8?2:1,used=new Map(),res=[];
  for(let i=0;i<p.count;i++){
   const target=i%3===0?level:(level+(i%3))%3;
   function weight(q){
    const t=db.repeat[q.id];
    return 3*(t?.wrong?1:0)+(t?.due<=Date.now()?2:0)+(weights.get(q.part)||0)*2-(used.get(q.part)||0)*.4-2*Math.abs(difficulties.indexOf(q.level)-target)
   }
   const q=pool.splice(pool.reduce((best,q,j)=>weight(q)>weight(pool[best])?j:best,0),1)[0];used.set(q.part,(used.get(q.part)||0)+1);
   res.push({...structuredClone(q),opts:shuffle(structuredClone(q.opts))})
  }
  return res
 }
 act.smartStart=()=>start({...prepare(),name:'Pràctica adaptativa',adaptive:true},'practice');
 function adapt(s){
  if(!s.plan.adaptive)return;
  const q=s.qs[s.at],next=s.at+1,seen=s.seen||[];
  if(!s.qs[next]||s.void.includes(q.id)||seen.includes(s.qs[next].id))return;
  const target=Math.min(2,Math.max(0,difficulties.indexOf(q.level)+(s.answers[q.id]===q.key?1:-1)));
  const diff=x=>Math.abs(difficulties.indexOf(x.level)-target);
  let best=next;
  for(let i=next+1;i<s.qs.length;i++)if(!seen.includes(s.qs[i].id)&&!s.void.includes(s.qs[i].id)&&diff(s.qs[i])<diff(s.qs[best]))best=i;
  [s.qs[next],s.qs[best]]=[s.qs[best],s.qs[next]]
 }
 let deck=[],at=0,mode='';
 function lesson(kind){
  const p=prepare();mode=kind;at=0;
  deck=shuffle(eligible(db,p)).filter(q=>kind!=='due'||cards()[q.id]?.due<=Date.now())
   .sort((a,b)=>(cards()[a.id]?.due||0)-(cards()[b.id]?.due||0)).slice(0,p.count);
  check(deck.length,'No hi ha preguntes disponibles en aquesta selecció.');showCard()
 }
 function showCard(){
  if(at===deck.length){go('coach');notify('Sessió acabada · '+at+' respostes.');return}
  const q=deck[at],open=mode==='essay';
  show(head((open?'Pregunta oberta':'Targeta')+' · '+(at+1)+' de '+deck.length,q.ask,q.code+' · '+q.topic+' · '+q.level)+
  (open?area('essayAnswer','Escriu i justifica la resposta'):note('Intenta respondre abans de girar la targeta.'))+
  primary('revealCard',open?'Contrasta amb la font':'Gira la targeta')+'<div id="cardBack"></div>')
 }
 act.flash=()=>lesson('flash');act.flashDue=()=>lesson('due');act.written=()=>lesson('essay');
 act.revealCard=()=>{
  const q=deck[at],o=q.opts.find(x=>x.id===q.key);
  if(mode==='essay')check(val('essayAnswer'),'Escriu una resposta abans de consultar el model.');
  $('#cardBack').innerHTML='<h3>'+esc(o.label)+'</h3><p>'+esc(o.why)+'</p>'+note(q.quote)+'<p>'+esc(byDoc(q.doc).title+' · '+part(q.part).title+' · '+q.version)+'</p>'+
   '<h3>'+(mode==='essay'?'Valora la teva resposta i desa-la':'Quan la vols tornar a veure?')+'</h3>'+row(btn('rateCard','Cal repassar · 1 dia','0'),btn('rateCard','Parcial · 2 dies','1'),primary('rateCard','Assolit · '+delay(q.id,2)+' dies','2'));
  $('[data-action=revealCard]').hidden=true
 };
 const delay=(id,n)=>n===2?[4,8,16,30][Math.min(cards()[id]?.streak||0,3)]:n+1;
 act.rateCard=async v=>{
  const q=deck[at],n=Number(v);
  if(mode==='essay'){
   check(val('essayAnswer'),'Revisa la resposta.');
   (db.essays??=[]).unshift({ask:q.ask,quote:q.quote,answer:val('essayAnswer'),rating:['Cal repassar','Parcial','Assolit'][n],at:Date.now()})
  }
  (db.cardProgress??={})[q.id]={streak:n===2?(cards()[q.id]?.streak||0)+1:0,due:Date.now()+delay(q.id,n)*864e5};
  await save();at++;showCard()
 };
 act.newEvent=()=>show(head('Agenda privada','Examen o lliurament')+field('evTitle','Títol')+field('evDate','Data',today(),'date')+select('evCode','Mòdul',allMods())+primary('addEvent','Desa a l’agenda'));
 act.addEvent=async()=>{check(val('evTitle')&&val('evDate'),'Indica un títol i una data.');(db.agenda??=[]).push({id:uid(),title:val('evTitle'),date:val('evDate'),code:val('evCode')});await save();go('coach')};
 act.removeEvent=async id=>{if(confirm('Vols treure aquesta data del teu calendari?')){db.agenda=agenda().filter(x=>x.id!==id);await save();go('coach')}};
 act.suggestDate=id=>{const {date,title,code}=agenda().find(x=>x.id===id);community.propose('date',{date,title,code})};
 return {init,tip,adaptive,adapt}
})();

