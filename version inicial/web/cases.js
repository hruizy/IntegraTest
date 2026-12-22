'use strict';
const simulator=(()=>{
 const R=resources;
 // Situacions fictícies. Cada resposta descriu una conseqüència possible dins la simulació.
 const cases=[
 {id:'lloguer',place:'B',module:'0338',title:'El lloguer i el torn de tarda',story:'La Jana, de 42 anys, viu amb dos fills. Ha perdut la feina i no podrà pagar tot el lloguer aquest mes. Demana ajuda per buscar feina.',
 context:'Tinc una carta de la propietat sense obrir. El que més em preocupa és que hàgim de marxar. Puc treballar al matí.',
 support:'La meva germana pot recollir els nens dos dies a la setmana. Jo porto anys treballant en comerç.',
 risk:'Possible pèrdua de l’habitatge, ingressos insuficients i dificultats de conciliació. Cal aclarir terminis abans de prioritzar.',asset:'Experiència laboral i suport familiar parcial, subjecte a confirmació.',
 needs:['casa','diners','feina','familia'],tags:['W59','dona','infant'],goal:'Acordar una consulta d’habitatge aquesta setmana i registrar si ha estat possible contactar-hi.',change:'La cita d’habitatge coincideix amb una entrevista de feina.'},
 {id:'autonomia',place:'P',module:'0342',title:'Tornar al centre de dia',story:'En Jaume, de 74 anys, ha deixat d’anar al centre de dia. La seva filla vol resoldre el transport. Ell vol participar en la decisió.',
 context:'Tinc la plaça. Em costa pujar a l’autobús ordinari i necessito ajuda per fer el trajecte.',
 support:'Sé fer servir el telèfon. Una veïna ha dit que em pot acompanyar a la primera visita, si ho acordem.',
 risk:'La barrera de transport pot reduir la participació. Confirma quina ajuda vol en Jaume.',asset:'Decisió pròpia, ús del telèfon i possible suport veïnal.',
 needs:['autonomia'],tags:['transport','gran'],goal:'Comparar dues alternatives de desplaçament amb en Jaume abans de divendres i anotar la seva preferència.',change:'La ruta de transport té llista d’espera.'},
 {id:'itinerari',place:'T',module:'0338',title:'La primera feina de la Mar',story:'La Mar té 21 anys, una discapacitat reconeguda i poca experiència laboral. Vol una feina en una botiga. El seu entorn prefereix que faci un curs.',
 context:'Aprenc millor si veig les tasques pas a pas. Voldria provar una entrevista abans de decidir si faig el curs.',
 support:'He ajudat en una fira del poble. Em va anar bé tenir una llista de les tasques i una companya de referència.',
 risk:'Pressió de l’entorn i barreres en l’accés a l’entrevista. Evita decidir en nom de la Mar.',asset:'Preferències clares, experiència a la fira i suports que ja li han funcionat.',
 needs:['feina','estudi'],tags:['discap','jove'],goal:'Fer una entrevista simulada amb el suport escollit per la Mar en dues setmanes i revisar-ne dues tasques.',change:'La primera oferta té un horari incompatible amb el transport de tornada.'},
 {id:'acollida',place:'L',module:'0337',title:'Arribar a un municipi nou',story:'En Samir s’ha traslladat a Lloret i ha perdut l’allotjament temporal. Demana on es pot dutxar, aprendre català i fer tràmits.',
 context:'No tinc un lloc estable per dormir aquesta nit. Voldria saber primer quin recurs em pot atendre avui.',
 support:'Puc llegir missatges curts en català. Tinc contacte amb un amic de la zona i m’agradaria tornar a estudiar.',
 risk:'La manca d’allotjament requereix una valoració immediata de necessitats. Un servei diürn no resol la pernoctació.',asset:'Contacte de confiança i motivació per continuar aprenent.',
 needs:['basic','casa','acollida','estudi'],tags:['W19','migrant'],goal:'Contactar avui amb Serveis Socials amb el seu acord i registrar si hi ha una resposta per a aquesta nit.',change:'El centre de dia requereix derivació i encara no hi ha una cita assignada.'}
 ];
 const fieldsPlan=[['risk','Riscos i informació que falta'],['strength','Capacitats, vincles i factors de protecció'],['specific','S · Quina acció concreta vol fer la persona?'],['metric','M · Quin indicador es podrà observar?'],['support','A · Quins suports la fan assolible?'],['why','R · Per què és rellevant per a la persona?'],['when','T · En quin termini?'],['tasks','Acords, responsables i recursos necessaris'],['reason','Justifica la selecció de serveis i el circuit d’accés'],['follow','Seguiment, data de revisió i alternativa si falla el pla']];
 const stages=['Entrevista','Valoració','Objectiu SMART','Intervenció','Seguiment','Revisió'];
 const scenario=id=>cases.find(c=>c.id===id);
 const get=id=>db.simulations?.find(s=>s.id===id);
 const cur=()=>get($('#caseLab')?.dataset.id);
 const resource=id=>R.byId(id);
 function choices(c,s){
  if(s.step===0)return [
   ['Què t’agradaria resoldre primer?',c.context,'Una pregunta oberta permet concretar la demanda.',2],
   ['Què t’ha funcionat fins ara i amb qui comptes?',c.support,'Identifiques suports. Explora també la prioritat immediata.',2],
   ['Ja he triat un servei. Et va bé si hi truco?','Abans m’agradaria explicar què necessito.','Proposar la solució tan aviat pot deixar necessitats ocultes.',0]];
  if(s.step===3)return [
   ['Preparar el contacte amb la persona i acordar què es pot explicar','La persona tria com fer el primer contacte i accepta revisar-ne el resultat.','L’acompanyament respecta la decisió i permet pactar límits.',2],
   ['Fer totes les gestions sense consultar','La persona atura la gestió perquè vol saber què es compartirà.','Revisa l’acord abans de continuar. No pressuposis consentiment.',0],
   ['Oferir opcions accessibles i pactar una comprovació posterior','La persona prefereix intentar la gestió amb una pauta escrita.','La gestió autònoma és vàlida si hi ha suports suficients i un seguiment acordat.',2]];
  return [
   ['Donar el cas per tancat després de facilitar un telèfon','No hi ha constància que hagi pogut accedir al recurs.','Una derivació per si sola no acredita el resultat.',0],
   ['Revisar la barrera, acordar una alternativa i tornar a mesurar','La persona accepta provar un altre pas i fixa una data de retorn.','L’indicador permet comparar el resultat amb l’objectiu pactat.',2],
   ['Mantenir el servei triat i renegociar el termini amb suport provisional','La persona demana concretar el suport mentre espera.','Pot ser adequat si la necessitat queda coberta. Comprova la urgència.',1]]
 }
 const rubric=[['Valoració','Has distingit dades, aspectes pendents i factors protectors?'],['Objectiu','L’acció és específica, mesurable, assolible, rellevant i temporal?'],['Derivació','Has justificat el servei, el canal i les barreres d’accés?'],['Seguiment','Hi ha responsable, termini, indicador i alternativa?']];
 const keyFields=[[0,1],[2,3,4,5,6],[7,8],[9]];
 function evidence(s,i){return keyFields[i].every(n=>text(s.notes[fieldsPlan[n][0]]))&&(i!==2||s.links.length)}
 const decision=(s,c)=>choices(c,s)[s.decisions[s.step]];
 function response(c,s){
  const a=decision(s,c);
  return a?'<div class="response"><b>'+esc(a[0])+'</b><p>'+esc(a[1])+'</p><small>'+esc(a[2])+'</small></div>':
   '<div class="choices">'+choices(c,s).map(([label],i)=>btn('caseChoice',label,i)).join('')+'</div>'
 }
 const box=(s,start,end)=>fieldsPlan.slice(start,end).map(([key,title])=>area('sim_'+key,title,s.notes[key])).join('');
 function linked(s){
  return s.links.map(id=>resource(id)).filter(Boolean).map(r=>'<div class="between">'+btn('resource',r.title,r.id)+btn('detachCase','Treu',r.id)+'</div>').join('')||note('Encara no has seleccionat cap servei.')
 }
 function review(s,c){
  const decisions=[0,3,4].map(step=>decision({...s,step},c));
  const score=decisions.reduce((n,d)=>n+(d?.[3]||0),0);
  return '<h2>Retorn de la simulació</h2>'+note('Decisions del cas · '+score+'/6. Pauta de pràctica, sense valor acadèmic.')+
  decisions.map((a,i)=>'<p><b>'+stages[[0,3,4][i]]+' · '+a[3]+'/2</b> '+esc(a[2])+'</p>').join('')+
  '<h2>Compara el teu pla</h2>'+note(c.risk+' '+c.asset)+'<p>Exemple d’objectiu · '+esc(c.goal)+'</p>'+
  '<p>Autoavaluació del text. El programa comprova si s’han omplert els camps. Tu valores la qualitat del raonament.</p>'+
  rubric.map(([title,hint],i)=>detail(title+' · '+(evidence(s,i)?'Per contrastar':'Falten elements'),'<p>'+hint+'</p>'+
   keyFields[i].map(n=>'<p><b>'+fieldsPlan[n][1]+'</b><br>'+esc(s.notes[fieldsPlan[n][0]]||'Pendent')+'</p>').join('')+
   (i===2?'<p>'+s.links.map(id=>esc(resource(id)?.title)).join(' · ')+'</p>':'')+select('rubric_'+i,'La meva valoració',[['','Pendent'],['0','0 · Cal refer-ho'],['1','1 · Parcial'],['2','2 · Justificat']],s.ratings[i]),true)).join('')+
   '<h3 id="rubricTotal">'+selfMark(s)+'</h3>'+row(primary('caseReport','Crea l’informe editable',s.id),btn('casePlan','Crea el pla individualitzat',s.id),btn('fragment','Consulta el temari','u'+c.module+'0'))
 }
 const selfMark=s=>Object.keys(s.ratings).filter(i=>s.ratings[i]!=='').length===4?'Autoavaluació · '+Object.values(s.ratings).reduce((a,n)=>a+Number(n),0)+'/8':'Completa els quatre criteris';
 function stage(s,c){
  switch(s.step){
   case 0:return '<h2>Com obriries l’entrevista?</h2>'+response(c,s)+(decision(s,c)&&!s.extra?btn('askMore','Explora també la demanda i els suports'):'')+(s.extra?note(c.context+' '+c.support):'')+area('sim_interview','Què preguntaries a continuació?',s.notes.interview);
   case 1:return '<h2>Què saps i què falta confirmar?</h2>'+box(s,0,2);
   case 2:return '<h2>Defineix un objectiu amb la persona</h2>'+box(s,2,7);
   case 3:return '<h2>Prepara el pla i la derivació</h2>'+box(s,7,8)+primary('caseResources','Tria recursos del territori')+'<div id="caseLinks">'+linked(s)+'</div>'+box(s,8,9)+'<h3>Com faràs el primer contacte?</h3>'+response(c,s);
   case 4:return '<h2>Una nova circumstància</h2>'+note((s.decisions[3]===1?'Cal recuperar l’acord de la persona abans de continuar. ':'')+c.change)+response(c,s)+box(s,9,10);
   case 5:return review(s,c)
  }
 }
 pages.cases=id=>{
  const s=get(id);
  if(!s)return head('Pràctica · Situacions fictícies','Casos pràctics','Pren decisions, contrasta serveis del territori i porta el pla a Documents. Treballa només amb dades fictícies.')+
   '<div class="labGrid">'+cases.map(c=>'<article>'+row(tag(R.towns[c.place]),tag(c.module,'alt'))+'<h2>'+esc(c.title)+'</h2><p>'+esc(c.story)+'</p>'+primary('beginCase','Comença el cas',c.id)+'</article>').join('')+'</div>'+
   '<h2>Els meus intents</h2>'+(db.simulations||[]).map(t=>'<article class="between"><div><b>'+esc(scenario(t.case).title)+'</b><br>'+localDate(t.date)+' · '+stages[t.step]+'</div>'+btn('resumeCase',t.step===5?'Revisa':'Continua',t.id)+'</article>').join('')+(!db.simulations?.length?note('Quan comencis un cas, el podràs reprendre aquí.'): '');
  const c=scenario(s.case);
  return '<div id="caseLab" data-id="'+s.id+'">'+row(btn('nav','Tots els casos','cases'),tag(R.towns[c.place]),'<small id="caseStatus" role="status">Privat · Desat</small>')+
   head('Cas fictici · Pas '+(s.step+1)+' de 6',c.title,c.story)+'<div class="steps">'+stages.map((t,i)=>'<span '+(s.step===i?'aria-current="step"':'')+'>'+(i+1)+' · '+t+'</span>').join('')+'</div>'+
   (s.step?detail('Informació de l’entrevista',note(s.extra?c.context+' '+c.support:decision({...s,step:0},c)[1])+esc(s.notes.interview),s.step===1):'')+
   '<section>'+stage(s,c)+'</section>'+row(s.step?btn('casePrev','Anterior'):'',s.step<5?primary('caseNext','Continua'):btn('beginCase','Nou intent',s.case),btn('saveCase','Desa l’intent'))+'</div>'
 };
 let timer,dirty=false;
 async function flush(){
  clearTimeout(timer);if(!dirty)return;dirty=false;
  const el=$('#caseStatus');try{await save();if(el&&!dirty)el.textContent='Privat · Desat'}catch(e){if(el)el.textContent='No s’ha desat. Revisa el perfil.';throw e}
 }
 function init(){
  const lab=$('#caseLab');if(!lab)return;
  lab.oninput=e=>{
   const s=cur(),id=e.target.id;
   if(id.startsWith('sim_'))s.notes[id.slice(4)]=e.target.value;
   else if(id.startsWith('rubric_')){s.ratings[id.slice(7)]=e.target.value;$('#rubricTotal').textContent=selfMark(s)}else return;
   dirty=true;$('#caseStatus').textContent='Desant…';clearTimeout(timer);timer=setTimeout(()=>flush().catch(report),400)
  }
 }
 window.addEventListener('pagehide',()=>flush().catch(report));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush().catch(report)});
 async function refresh(s){dirty=true;await flush();go('cases',s.id)}
 act.beginCase=async id=>{const s={id:uid(),case:id,date:Date.now(),step:0,notes:{},decisions:{},links:[],ratings:{}};(db.simulations??=[]).unshift(s);await refresh(s)};
 act.resumeCase=id=>go('cases',id);
 act.saveCase=async()=>{await flush();await queue;notify('Intent desat al perfil.')};
 act.caseChoice=async n=>{const s=cur();s.decisions[s.step]=Number(n);await refresh(s)};
 act.askMore=async()=>{const s=cur();s.extra=true;await refresh(s)};
 act.caseNext=async()=>{const s=cur();check(![0,3,4].includes(s.step)||Number.isInteger(s.decisions[s.step]),'Tria una de les actuacions per veure’n el resultat.');s.step++;await refresh(s)};
 act.casePrev=async()=>{const s=cur();s.step--;await refresh(s)};
 act.caseResources=()=>{const s=cur(),c=scenario(s.case);directory.forCase(s.id,{town:c.place,areas:c.needs,tags:c.tags})};
 async function attach(id,rid){
  const s=get(id);if(!s.links.includes(rid)){s.links.push(rid);dirty=true;await flush();$('#caseLinks').innerHTML=linked(s)}
 }
 act.detachCase=async id=>{const s=cur();s.links=s.links.filter(x=>x!==id);await refresh(s)};

 const templates=[
  ['Fitxa d’entrevista inicial',['Motiu de la trobada i acord de participació','Demanda en paraules de la persona','Context, necessitats i suports','Preguntes obertes per aclarir','Acords i proper contacte'],['Pregunta','Resposta','Aspecte pendent']],
  ['Informe socioeducatiu',['Finalitat i destinatari','Fonts i límits de la informació','Situació descrita','Valoració professional i factors de protecció','Proposta acordada','Seguiment'],['Fet observat','Interpretació provisional','Font']],
  ['Registre d’observació',['Context, moment i objectiu','Criteris d’observació','Contrast posterior'],['Hora','Conducta observable','Context','Interpretació a contrastar']],
  ['Pla individualitzat d’intervenció',['Punt de partida i prioritats','Objectius SMART','Suports i compromisos','Revisió amb la persona'],['Objectiu','Acció','Responsable','Termini','Indicador']],
  ['Genograma familiar',['Codi fictici i llegenda de símbols','Generació dels avis i àvies','Generació intermèdia','Persona de referència, germans i descendents','Vincles significatius i canvis'],['Codi A','Vincle amb B','Codi B','Convivència']],
  ['Ecomapa de xarxes de suport',['Persona o nucli al centre','Xarxa propera','Recursos comunitaris','Relacions a reforçar'],['Agent','Suport','Direcció del vincle','Intensitat']],
  ['Sociograma',['Grup i pregunta de referència','Codis anònims','Vincles recíprocs i participació','Límits de la interpretació'],['Origen','Destí','Tipus de relació','Reciprocitat']],
  ['Matriu DAFO',['Objectiu de l’anàlisi','Factors interns i externs','Estratègia que es prioritza'],['Debilitats','Amenaces','Fortaleses','Oportunitats']],
  ['Cronograma d’activitats',['Període i fites','Responsables i dependències'],['Activitat','Responsable','Inici','Final','Estat']],
  ['Fitxa de derivació',['Motiu i prioritat','Acord de la persona i abast de la informació','Servei receptor i canal autoritzat','Acció sol·licitada','Retorn i responsable'],['Servei','Requisits','Primer contacte','Seguiment']],
  ['Rúbrica d’avaluació',['Activitat i evidències','Ponderació i criteris','Retorn formatiu'],['Criteri','Inicial','En procés','Assolit','Evidència']],
  ['Projecte social',['Diagnosi participativa','Destinataris i objectius','Metodologia i accessibilitat','Activitats i recursos','Pressupost i calendari','Avaluació i retorn'],['Acció','Cost','Responsable','Indicador']]
 ];
 const para=t=>'<p>'+esc(t||'Pendent de concretar').replaceAll('\n','<br>')+'</p>';
 function grid(cols){return '<table><tbody><tr>'+cols.map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr>'+('<tr>'+'<td><br></td>'.repeat(cols.length)+'</tr>').repeat(3)+'</tbody></table><p><br></p>'}
 async function documentOf(title,body){
  await flush();const item={id:uid(),title,updated:Date.now(),html:'<h1>'+esc(title)+'</h1>'+para('Exercici formatiu · Dades fictícies · '+localDate(Date.now()))+body};
  (db.documents??=[]).unshift(item);db.lasteditor=item.id;await save();go('editor',item.id)
 }
 function exportCase(s,i){
  const c=scenario(s.case),t=templates[i];
  return documentOf(t[0]+' · '+c.title,'<h2>Situació inicial</h2>'+para(c.story)+'<h2>Entrevista</h2>'+para(s.extra?c.context+' '+c.support:decision({...s,step:0},c)[1])+para(s.notes.interview)+
    fieldsPlan.map(([key,label])=>'<h2>'+label+'</h2>'+para(s.notes[key])).join('')+
    '<h2>Serveis per contrastar</h2>'+(s.links.map(resource).filter(Boolean).map(r=>'<h3>'+esc(r.title)+'</h3>'+para(R.plain(r))).join('')||para())+
    '<h2>Simulació i decisions</h2>'+[0,3,4].map(step=>{const a=decision({...s,step},c);return (step===4?para(c.change):'')+para(a[0]+' · '+a[1])}).join('')+grid(t[2]))
 }
 act.caseReport=id=>exportCase(get(id),1);
 act.casePlan=id=>exportCase(get(id),3);
 pages.tools=()=>head('Eines TIS · Treball personal','Plantilles professionals','Crea una còpia editable a Documents. Fes servir casos ficticis. Pots imprimir o exportar a DOCX des de l’editor.')+
 row(btn('nav','Els meus documents','editor'),btn('nav','Casos pràctics','cases'),btn('nav','Dibuixa un esquema','drawing'))+
 '<div class="labGrid">'+templates.map(([title,items],i)=>'<article>'+tag(['Acollida','Informe','Observació','Intervenció','Vincles','Vincles','Grup','Diagnosi','Planificació','Coordinació','Avaluació','Disseny'][i])+'<h2>'+title+'</h2><p>'+items.slice(0,2).join(' · ')+'</p>'+primary('makeTemplate','Crea el document',i)+'</article>').join('')+'</div>';
 act.makeTemplate=i=>{
  const [title,items,cols]=templates[i];
  return documentOf(title,items.map(t=>'<h2>'+t+'</h2><p>Escriu aquí…</p>').join('')+grid(cols)+([4,5,6].includes(+i)?para('Prepara el diagrama a Dibuix i afegeix-lo amb Insereix dibuix.'):''))
 };
 return {init,flush,attach,scenario,cases,templates}
})();

