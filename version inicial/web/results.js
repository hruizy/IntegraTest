'use strict';
function percent({ok,n}){
 return n?(100*ok/n).toLocaleString('ca-ES',{maximumFractionDigits:1})+' %':'Sense dades'
}
function summary(s){
 const {ok,fail,blank,n,grade}=s.result;
 return '<section class="grade"><div class="stat">'+esc(grade)+' / 10</div>'+
 row(tag(percent(s.result)+' d’encerts'),tag(ok+' encerts'),tag(fail+' errors','alt'),tag(blank+' en blanc'),tag((s.qs.length-n)+' anul·lades'))+
 note(n?'10 × ('+ok+' − '+fail+' × '+s.plan.penalty+') / '+n+' · mínim '+s.plan.floor+'. Les anul·lades queden fora del càlcul.':'Sense preguntes vàlides. No hi ha nota.')+'</section>'
}
function breakdown(s,key,title){
 const groups=new Map();
 for(const q of s.qs){
  const k=key(q);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(q)
 }
 return '<h3>'+title+'</h3>'+table([title,'Encerts','Errors','En blanc','Anul·lades','% encert'],[...groups].map(([k,qs])=>{
  const r=score({...s,qs});return [esc(k),r.ok,r.fail,r.blank,qs.length-r.n,percent(r)]
 }))
}
function evolution(){
 const sessions=db.history.filter(s=>s.result.n);
 if(sessions.length<2)return '';
 return '<section><h2>Evolució dels últims intents</h2><p class="sub">Variació en punts percentuals respecte a l’intent anterior amb la mateixa selecció, dificultat i mode. Les preguntes poden variar.</p>'+
 table(['Test','Nivell','Encerts','Canvi','Nota'],sessions.slice(0,10).map((s,i)=>{
  const scope=({mode,plan:p})=>JSON.stringify([mode,p.general,p.expand,p.topic||'',p.level,p.review||'',p.retry||false,[...p.codes].sort(),p.general?[]:p.parts.map(t=>[t.id,t.w]).sort(),[...p.excluded].sort()]);
  const key=scope(s),prev=sessions.slice(i+1).find(t=>scope(t)===key);
  const change=prev?100*(s.result.ok/s.result.n-prev.result.ok/prev.result.n):null;
  return [btn('result',localDate(s.end)+' · '+s.plan.name,db.history.indexOf(s)),esc(s.plan.level),percent(s.result),prev?(change>0?'+':'')+change.toFixed(1)+' pp':'Primer intent',esc(s.result.grade)]
 }))+'</section>'
}
function correction(s,original=false){
 return summary(s)+breakdown(s,q=>q.code+' · '+q.topic,'Tema')+breakdown(s,q=>q.level,'Dificultat')+
 '<h2>Respostes i fonts</h2>'+s.qs.map((q,j)=>{
 const answer=s.answers[q.id],status=s.void.includes(q.id)?'Anul·lada':!answer?'En blanc':answer===q.key?'Encert':'Error';
 return detail((j+1)+'. '+status+(q.extra?' · Ampliació':'')+' · '+q.ask,
 note('La teva resposta · '+(q.opts.find(o=>o.id===answer)?.label||'En blanc'))+
 explain(q,answer)+(original?'':btn('inspect','Revisa aquesta pregunta',j)))
 }).join('')
}
const wrongItems=s=>s.qs.filter(q=>!s.void.includes(q.id)&&s.answers[q.id]&&s.answers[q.id]!==q.key);
pages.result=i=>{
 indices=Number(i);const s=db.history[i];
 return head((s.mode==='exam'?'Examen':'Pràctica')+' · '+new Date(s.end).toLocaleString('ca-ES'),s.plan.name,'Resultat orientatiu de pràctica.')+
 row(wrongItems(s).length?primary('retry','Repeteix les fallades ('+wrongItems(s).length+')'):'',btn('print','Imprimeix el test','test'),btn('print','Imprimeix el solucionari','key'),btn('nav','Tots els resultats','progress'))+
 (s.original?'<section><h2>Registre de revisions</h2>'+s.changes.map(c=>note(new Date(c.time).toLocaleString('ca-ES')+' · Pregunta '+(c.index+1)+' · '+c.decision+' · '+c.reason+' · Nota '+c.before.grade+' → '+c.after.grade+' · Vàlides '+c.before.n+' → '+c.after.n)).join('')+detail('Consulta l’intent original · '+s.original.result.grade+'/10',correction(s.original,true))+'</section>':'')+correction(s)
};
act.retry=async()=>{
 check(!db.session,'Acaba la sessió en pausa abans de repetir les fallades.');
 const s=db.history[indices],items=wrongItems(s);
 const qs=structuredClone(items.filter(q=>active(byQ(q.id)||{})&&!blocked(q.part)&&!byQ(q.id)?.issues));
 check(qs.length,'Preguntes suspeses o bloquejades. Revisa-les al banc.');
 if(qs.length<items.length&&!confirm('Hi ha preguntes suspeses. Vols practicar les '+qs.length+' disponibles?'))return;
 for(const q of qs)q.opts=shuffle(q.opts);
 db.session={qs:shuffle(qs),plan:{...structuredClone(s.plan),id:uid(),retry:true,name:'Errors · '+s.plan.name,count:qs.length,minutes:0},mode:'practice',at:0,answers:{},void:[],left:null};
 await save();go('quiz')
};
function contrast(q){
 const d=byDoc(q.doc),p=part(q.part),index=d.parts.indexOf(p);
 const raw=d.extracted?.[index],found=d.version===q.version&&p.body.includes(q.quote),conflict=blocked(q.part);
 const matches=q.opts.filter(o=>norm(o.label).length>2&&(' '+norm(q.quote)+' ').includes(' '+norm(o.label)+' '));
 const conclusion=conflict?'Hi ha una contradicció oberta. Resol-la abans de validar la resposta.':
 !found?'La cita no es pot confirmar en aquesta versió. Revisa si cal anul·lar la pregunta.':
 raw&&!raw.body.includes(q.quote)?'La cita apareix al text revisat, però no coincideix amb l’extracció inicial. Consulta el fitxer original.':
 matches.length===1&&matches[0].id===q.key?'La cita conté literalment l’opció marcada com a correcta. Cal comprovar si les altres també es poden defensar.':
 matches.length===1?'La cita esmenta una altra opció. Comprova la clau i el context.':
 'La cita coincideix amb l’apartat. La coincidència textual no determina quina opció és correcta.';
 const pos=p.body.indexOf(q.quote);
 return head(d.title+' · '+q.version+' · '+p.title,'Revisa aquesta pregunta')+'<h2>'+esc(q.ask)+'</h2>'+
 '<h3>Conclusió del contrast literal</h3>'+note(conclusion)+
 '<div class="text evidence">'+(pos<0?esc(p.body):esc(p.body.slice(0,pos))+'<mark>'+esc(q.quote)+'</mark>'+esc(p.body.slice(pos+q.quote.length)))+'</div>'+
 (raw?detail('Extracció inicial · '+(raw.origin||raw.title),'<pre>'+esc(raw.body)+'</pre>'):'')+
 (d.raw?btn('original','Desa l’original per comprovar-lo',d.id):'')+
 detail('Opcions i justificacions',q.opts.map(o=>note((o.id===q.key?'Clau actual · ':'')+o.label+' · '+o.why)).join(''),true)
}
act.inspectPractice=()=>{
 const q=db.session.qs[db.session.at];
 show(contrast(q)+note('Pots suspendre la pregunta ara o revisar la clau al resultat final.')+btn('issue','Comunica el dubte i anul·la-la',q.id))
};
act.inspect=i=>{
 const s=db.history[indices],q=s.qs[i];
 show(contrast(q)+
 '<h3>Revisió personal</h3>'+area('reasonReview','Explica el dubte i la conclusió després de llegir la font')+
 note('L’avís es desa en aquest perfil. Si anul·les o canvies la clau, se suspèn la mateixa versió al banc per revisar-la. Només es recalcula aquest intent.')+
 row(btn('record','Desa el comentari',i),s.void.includes(q.id)?'':btn('invalidate','Anul·la la pregunta',i))+
 detail('Corregeix la clau i les explicacions',select('newKey','Resposta correcta',q.opts.map(o=>[o.id,o.label]),q.key)+
 q.opts.map((o,j)=>area('whyReview'+j,esc(o.label),o.why)).join('')+
 toggle('confirmKey','He comprovat la resposta única i les quatre justificacions amb la font. Si estava anul·lada tornarà a puntuar.')+primary('rekey','Aplica i recalcula',i)))
};
act.record=i=>revise(+i,'Comentari');
act.invalidate=i=>revise(+i,'Anul·lada');
act.rekey=i=>revise(+i,'Correcció');
async function revise(index,decision){
 const s=db.history[indices],q=s.qs[index],before=s.result,reason=val('reasonReview');
 check(reason,'Escriu el motiu de la revisió.');
 const next=structuredClone(q);
 if(decision==='Correcció'){
  check(!blocked(q.part)&&checked('confirmKey'),'Resol els conflictes i confirma la verificació.');
  next.key=val('newKey');next.review='Revisió personal de l’intent';
  next.opts.forEach((o,j)=>{o.why=val('whyReview'+j)});
  if(q.key!==next.key)check(next.opts.every((o,j)=>![q.key,next.key].includes(o.id)||o.why!==q.opts[j].why),'Actualitza les explicacions de la clau anterior i de la nova.');
  validQ(next,db.docs)
 }
 if(!s.original)s.original=structuredClone(s);
 if(decision==='Anul·lada'&&!s.void.includes(q.id))s.void.push(q.id);
 if(decision==='Correcció'){s.void=s.void.filter(id=>id!==q.id);s.qs[index]=next}
 const live=byQ(q.id);
 if(decision!=='Comentari'&&live?.state==='active'&&live.ask===q.ask&&live.key===q.key&&live.part===q.part&&live.opts.every(o=>q.opts.some(t=>o.id===t.id&&o.label===t.label&&o.why===t.why))){
  live.state='hold';live.issues=reason
 }
 s.result=score(s);
 (s.changes??=[]).push({index,decision,reason,before,after:s.result,time:Date.now(),previous:q});
 if(decision!=='Comentari')rebuildRepeat(q.id);
 await save();go('result',indices);notify('Revisió desada · '+before.grade+' → '+s.result.grade)
}
function rebuildRepeat(id){
 delete db.repeat[id];
 for(const s of [...db.history].reverse()){
  const q=s.qs.find(t=>t.id===id);if(!q||s.void.includes(id))continue;
  trackAnswer(s,q)
 }
}
function trackAnswer(s,q){
 const wrong=s.answers[q.id]!==q.key,streak=wrong?0:(db.repeat[q.id]?.streak||0)+1;
 db.repeat[q.id]={wrong,streak,due:s.end+86400000*[1,2,4,8,16,30][Math.min(5,streak)]}
}
