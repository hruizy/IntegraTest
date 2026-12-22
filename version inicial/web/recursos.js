'use strict';
// Directori de consulta. La cerca i la selecció viuen només en aquesta vista.
const resources=(()=>{
 const towns={B:'Blanes',L:'Lloret de Mar',P:'Palafolls',T:'Tordera',I:'Pineda de Mar',M:'Malgrat de Mar',S:'Santa Susanna',C:'Calella',A:'Arenys de Mar',G:'Girona',R:'Mataró'};
 const people={
  infant:'Infància i adolescència',jove:'Joves',extutelat:'Joves tutelats i extutelats',adult:'Persones adultes',gran:'Gent gran',
  familia:'Famílies',cures:'Persones cuidadores',discap:'Persones amb discapacitat',ment:'Persones amb necessitats de salut mental',
  consum:'Persones amb addiccions',dona:'Dones',lgbti:'Persones LGBTIQ+',migrant:'Persones migrades i nouvingudes',refugi:'Persones refugiades o sol·licitants d’asil',
  victima:'Víctimes de violència o delicte',llar:'Persones sense llar o en risc de perdre-la',vulnerable:'Persones en risc de pobresa',
  atur:'Persones en atur',treball:'Persones ocupades',empresa:'Emprenedoria i empreses',reinsercio:'Persones en centres penitenciaris o educatius',tothom:'Població general'
 };
 const needs={
  general:'Primera atenció social',basic:'Alimentació, higiene i necessitats bàsiques',casa:'Habitatge i sensellarisme',energia:'Pobresa energètica',diners:'Prestacions i ajuts',
  feina:'Ocupació i inserció laboral',estudi:'Estudis i formació',llengua:'Idiomes i alfabetització',digital:'Competències digitals',empresa:'Emprenedoria',
  autonomia:'Autonomia, dependència i accessibilitat',companyia:'Soledat i acompanyament',familia:'Família i criança',convivencia:'Convivència i mediació',acollida:'Acollida i estrangeria',
  drets:'Orientació jurídica i drets',igualtat:'Igualtat i no-discriminació',proteccio:'Protecció davant la violència',salut:'Salut i desenvolupament',mental:'Salut mental',addiccions:'Addiccions i consums',
  gestio:'Tràmits i atenció ciutadana',urgent:'Emergències i línies de suport'
 };
 const access={directe:'Contacte directe',cita:'Cita prèvia',valoracio:'Valoració inicial',derivacio:'Via equip de referència',tel:'Atenció telefònica',web:'Consulta al web'};
 // Col·lectius, necessitats i primer canal recomanat per tipus de fitxa del recull.
 const kinds={
  slo:['atur adult treball','feina'],borsa:['atur treball','feina'],socbl:['atur treball','feina gestio','cita'],socma:['atur treball','feina gestio','cita'],
  feina:['atur treball','feina','web'],cido:['atur treball','feina','web'],cidoportal:['atur treball','feina','web'],
  jovocup:['jove atur','feina estudi'],jov:['infant jove','estudi feina'],tast:['jove','estudi feina'],
  sil:['discap ment vulnerable atur jove','feina'],sioas:['discap ment atur','feina'],moli:['ment atur','feina'],marpi:['discap atur','feina'],
  curs:['adult atur treball','estudi feina'],socform:['atur adult treball','estudi feina','web'],campus:['tothom','estudi digital','web'],
  cfa:['adult','estudi llengua'],fp:['jove adult','estudi'],cat:['migrant refugi adult','llengua estudi'],idioma:['adult jove','llengua estudi'],
  digital:['adult','estudi digital'],examen:['adult treball atur','digital'],actic:['adult treball atur','digital','web'],adults:['adult gran migrant','llengua digital estudi'],
  tria:['jove adult familia','estudi','web'],ioc:['adult jove treball','estudi','web'],fpca:['adult treball atur','estudi feina','web'],
  continua:['treball adult','estudi feina','web'],fundae:['treball empresa','estudi feina','web'],efundae:['treball atur adult','estudi digital','web'],
  empresa:['empresa','empresa feina'],bib:['tothom jove adult','estudi digital'],oac:['tothom','gestio'],sepe:['atur','diners gestio','web'],
  social:['tothom vulnerable familia llar gran cures discap','general basic diners','valoracio'],mentor:['adult','estudi digital'],pfi:['jove','estudi feina']
 };
 const shared=new Set('socbl socma feina cidoportal moli sil socform sepe tria ioc fpca continua fundae efundae actic'.split(' '));
 const offices=[...recullRows,...webServices].filter(r=>r.kind==='social');
 const reviewed='18/12/2026';
 const alias={
  general:'serveis socials basics treballadora social assistent social benestar social SBAS',basic:'menjar alimentacio higiene necessitats basiques pobresa',
  casa:'pis habitatge vivienda',energia:'factures aigua llum gas electricitat subministraments',
  feina:'buscar feina treball empleo insercio laboral desocupats',estudi:'formacio formacion estudiar estudis cursos',digital:'informatica ordinador internet bretxa digital',
  diners:'prestacio prestacions ajuts ajudes ingressos subsidis',llengua:'idiomes llengues',gestio:'tramits gestions',acollida:'estrangeria immigracio nouvinguts',igualtat:'discriminacio',
  familia:'families pares mares fills criança',cures:'cuidador cuidadora cuidadors cuidadores familiar dependent',companyia:'solitud soledat aillament acompanyament sol sola',
  victima:'victimes',proteccio:'maltractament violencia abus',dona:'dona dones mujer mujeres',infant:'infancia infantil infants nens nenes nen nena menor menors adolescents adolescencia',
  jove:'joves joventut juvenil jovenes',gran:'avis avies persones grans gent gran gentgran tercera edat mayores ancians',adult:'adults adultes',extutelat:'tutelats extutelats extutelades extutelat emancipacio',
  migrant:'immigrant immigrants migrades migrants migrats nouvingudes nouvinguda immigrant immigracio',refugi:'asil refugiats refugiades refugiat refugiada refugi',lgbti:'lgtbi lgtbiq lgbt lgtb lgbtiq lgbti trans transgenere bisexual homosexual gai lesbianes queer',
  atur:'aturats aturades atur desocupacio paro',ment:'salut mental trastorn mental',discap:'discapacitat discapacitats diversitat funcional discapacitat discapacidad',
  consum:'addiccio addiccions drogues drogodependencies consum',reinsercio:'preso presos presons interns reinsercio penitenciaria',vulnerable:'pobresa vulnerabilitat exclusio social',
  llar:'risc residencial',autonomia:'autonomia dependencia accessibilitat',urgent:'emergencia urgencia emergencies urgencies'
 };
 const specific={
  W03:'abusos infantils maltractament infantil ciberbullying',W04:'violencia genere dones violencia masclista maltractada maltractades agressio sexual',W06:'violencia genere dones violencia masclista maltractada maltractades agressio sexual',W19:'sensellarisme sense sostre carrer dutxa aliments menjar bugaderia higiene sensehabitatge',W21:'lloguer',W22:'lloguer',W24:'lloguer',W68:'lloguer',
  W23:'desnonaments desnonament lloguer hipoteca',W25:'ajuts lloguer',W30:'aliments menjar',W31:'aliments menjar',W32:'ansietat depressio trastorn',W33:'ansietat depressio trastorn infantil',
  W34:'droga alcohol drogues toxicomania',W35:'droga alcohol drogues toxicomania',W38:'infantil atencio precoc retard desenvolupament logopedia',
  W41:'racisme xenofobia origen etnia poble gitano antigitanisme islamofobia',W43:'tracta explotacio',W44:'assetjament infantil bullying escolar',W48:'extutelats emancipacio habitatge',
  W51:'alcohol droga drogues toxicomania',W52:'ludopatia videojocs pantalles alcohol drogues',W59:'hipoteca desnonament desnonaments lloguer deutes',W60:'tall aigua llum gas',
  W63:'aliments menjar roba pobresa',W66:'aliments menjar fam rebost banc aliments',W69:'aliments menjar roba pobresa',W70:'monomarental mare sola pare sol',
  W72:'sensehabitatge sense papers sense domicili fix irregular padro empadronar empadronament sensellarisme',W73:'autista autistes tea neurodiversitat',W74:'sordesa sord sords discapacitat auditiva',W75:'ceguesa cec cecs baixa visio',
  W76:'discapacitat fisica mobilitat reduida cadira rodes',W77:'discapacitat fisica cadira rodes',W78:'discapacitat fisica',W79:'sense papers irregular permis treball',W80:'atur llarga durada majors 45 anys'
 };
 const toWords=x=>x.split(' ');
 const list=(text,defs)=>toWords(text).map(k=>defs[k]);
 const national=r=>r.town==='CAT'||r.town==='ES';
 const coverage=r=>national(r)?(r.town==='CAT'?'Catalunya':'Tot l’Estat'):r.town==='BLPTI'?'Blanes, Lloret, Palafolls, Tordera i Pineda':r.town==='PTI'?'Alt Maresme':r.town==='BL'?'Blanes i Lloret':r.town==='PT'?'Palafolls i Tordera':towns[r.town];
 const docRows=recullRows.map(r=>{
  const [p,n,a='directe']=kinds[r.kind];
  const entry={...r,people:p,needs:n,via:a,doc:true,group:shared.has(r.kind)?r.kind:r.id};
  if(r.kind==='sil')entry.extra=['ASPRONIS · Orientació i inserció de joves','https://www.aspronis.com/formacio-i-insercio/orientacio-i-insercio/'];
  if(r.kind==='social'){
   entry.check=resourceCheck[r.town];
   if(r.town==='P'){
    entry.contact='937 620 824 · serveissocials@palafolls.cat';
    entry.alert='El recull i el web municipal indiquen punts diferents. Confirma la ubicació abans de desplaçar-t’hi.'
   }
  }
  return entry
 });
 const enrich=r=>{
  const area=national(r)?coverage(r):[...r.town].map(x=>towns[x]).join(' ');
  const primary=norm([r.title,area,r.id].join(' '));
  const terms=toWords(r.needs+' '+r.people).map(k=>alias[k]||'').join(' ');
  const labels=[...list(r.people,people),...list(r.needs,needs),access[r.via]].join(' ');
  const keyText=norm([specific[r.id],r.what,r.who].join(" "));
  const text=norm([primary,keyText,r.kind==='social'?'sensehabitatge aliments menjar':'',r.contact,r.how,r.note,labels,terms,(r.contact.match(/\d{3} \d{3} \d{3}/g)||[]).join('·').replaceAll(' ','')].join(' '));
  return {...r,primary,keyText,text,group:r.group||r.id}
 };
 const entries=[...docRows,...webServices].map(enrich);
 const all=()=>entries.concat((typeof db!=='undefined'&&db?.localServices||[]).map(enrich));
 const byId=id=>all().find(r=>r.id===id);
 const count=new Set(entries.map(r=>r.group)).size;
 const guide=r=>towns[r.town]+' · fitxa '+r.id.slice(1)+' · '+(r.town==='B'?'05':'08')+'/11/2026';
 const where=r=>r.doc?'Guia de '+towns[r.town]:coverage(r);
 const srcLabel=r=>r.personal?(r.fromGroup?'Classe · còpia local':'Fitxa personal')+' · '+localDate(r.date):r.doc?'Recull · '+guide(r):'Web consultat el '+reviewed;
 const sourceLink=([label,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">'+esc(label)+' ↗</a>';
 const refs=r=>r.sources.map(([label,url],i)=>sourceLink([r.sources.some(([other],j)=>other===label&&i!==j)?'Font '+(i+1)+' · '+label:label,url])).join(' · ')+(r.extra?'<br>Ampliació web · '+sourceLink(r.extra):'');
 function contacts(str){
  const pattern=/[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?<!\d)(?:[6789]\d{2} \d{3} \d{3}|116 111|112|061|024|012|020)(?!\d)/gi;
  let html='',end=0;
  for(const m of str.matchAll(pattern)){
   const t=m[0],digits=t.replaceAll(' ','');
   const href=t.includes('@')?'mailto:'+t:'tel:'+(digits.length===9?'+34':'')+digits+(digits==='024'?'?oai_link_source=model_response_hotline':'');
   html+=esc(str.slice(end,m.index))+'<a href="'+esc(href)+'">'+esc(t)+'</a>';end=m.index+t.length
  }
  return html+esc(str.slice(end))
 }
 function queryWords(s){
  const words=norm(s).replace(/\b(?:sense papers|sin papeles)\b/g,'irregular').replace(/\badicc/g,'addicc').replace(/\b(?:treball|feina) amb suport\b/g,'suport laboral').replace(/\b(?:alquiler)\b/g,'lloguer').replace(/\b(?:sense sostre|sense llar|sense casa|sin techo)\b/g,'sensehabitatge')
   .replace(/\b(?:violencia de genere|violencia masclista|violencia domestica)\b/g,'violencia dona')
   .replace(/\b(?:gent gran|persones grans)\b/g,'gentgran').replace(/\b(?:telefon|contacte|busco|necessito|vull|persona|persones|una|uns|amb|de|les|els|als|al|en|la|el|per|un|que|del|dels|pel|pels|a|o|i|d|l)\b/g,' ');
  return words.split(/\s+/).filter(Boolean)
 }
 function find(filters){
  const words=queryWords(filters.q);
  const hits=[];
  for(const r of all()){
   if(filters.folder&&!directory.matches(r.id,filters.folder))continue;
   if(filters.town&&!national(r)&&!r.town.includes(filters.town))continue;
   if(filters.person&&!toWords(r.people).includes(filters.person))continue;
   if(filters.need&&!toWords(r.needs).includes(filters.need))continue;
   if(filters.via&&r.via!==filters.via)continue;
   if(filters.source&&filters.source!==(r.personal?'local':r.doc?'doc':'web'))continue;
   if(!words.every(w=>(' '+r.text).includes(' '+w)))continue;
   let score=words.reduce((n,w)=>n+((' '+r.primary).includes(' '+w)?60:0)+((' '+r.keyText).includes(' '+w)?26:0),0);
   if(words.length&&r.primary.includes(norm(filters.q)))score+=85;
   if(r.kind==='social'&&words.includes('sensehabitatge'))score+=40;
   if(words.length&&r.via==='tel'&&r.needs.includes('urgent'))score+=55;
   if(words.length===1&&words[0]==='sensehabitatge'&&r.id==='W19')score+=90;
   if(norm(filters.q)===norm(r.id))score+=1000;
   if(r.kind==='social'&&(!filters.person||filters.person==='tothom')&&!filters.need&&!words.length)score+=80;
   if(r.kind==='social'&&filters.need&&filters.need!=='general')score-=15;
   if(filters.town&&r.town===filters.town)score+=35;
   if(['marpi','sil','sioas','moli'].includes(r.kind)&&(filters.need==='feina'||words.includes('feina')||words.includes('laboral')))score+=48;
   if(!national(r))score+=4;
   if(r.via==='tel'&&filters.need==='urgent')score+=50;
   hits.push({r,score})
  }
  const groups=new Map();
  for(const {r} of hits.sort((a,b)=>b.score-a.score||a.r.title.localeCompare(b.r.title,'ca'))){
   if(!groups.has(r.group))groups.set(r.group,[]);
   groups.get(r.group).push(r)
  }
  return [...groups.values()]
 }
 const picked=new Set();
 let shown=12;
 function leave(){
  picked.clear();
  if($('#notice').textContent.includes('a la selecció temporal'))$('#notice').textContent=''
 }
 const options=(map,all)=>[['',all],...Object.entries(map)];
 const controls=()=>({q:val('resText'),town:val('resTown'),person:val('resPerson'),need:val('resNeed'),via:val('resVia'),folder:val('resFolder'),source:val('resSource')});
 const presets=[['basic','Necessitats bàsiques'],['feina','Feina'],['casa','Habitatge'],['mental','Salut mental'],['proteccio','Violències'],['acollida','Acollida'],['autonomia','Autonomia']];
 pages.resources=()=>{
  picked.clear();shown=12;
  return '<div class="directory"><div class="between"><div><div class="kicker">Orientació i derivació social</div><h1>Recursos</h1></div>'+
   row(btn('resourceGuide','Com orientar la derivació'),'<button data-action="selection" id="resBasket">Selecció (0)</button>')+'</div>'+
   '<p class="sub">Onze municipis, serveis comarcals i recursos generals. El cercador funciona al dispositiu. Evita escriure dades personals.</p>'+
   directory.tools()+
   '<div class="resSafety"><strong>Perill immediat? <a href="tel:112">Truca al 112</a></strong><span>Salut · <a href="tel:061">061</a></span><span>Infància · <a href="tel:116111">116 111</a></span><span>Violència masclista · <a href="tel:900900120">900 900 120</a></span>'+btn('urgentLines','Veure línies d’ajuda')+'</div>'+
   '<section class="finder" aria-label="Cercador de recursos"><div class="between"><label for="resText">Què necessita la persona?</label>'+btn('clearFilters','Neteja els filtres')+'</div>'+
   '<input id="resText" type="search" autocomplete="off" spellcheck="false" placeholder="Prova amb «feina discapacitat», «lloguer» o «SAI»">'+
   '<div class="resFilters">'+select('resTown','Municipi de referència',options(towns,'Tots els municipis'))+select('resPerson','Col·lectiu',options(people,'Tots els col·lectius'))+select('resNeed','Necessitat',options(needs,'Totes les necessitats'))+'</div>'+
   '<div class="resQuick">'+presets.map(([k,t])=>btn('filterNeed',t,k)).join('')+'</div>'+
   '<details id="moreFilters"><summary>Canal d’accés i procedència</summary>'+fields(select('resVia','Primer contacte recomanat',options(access,'Tots els canals')),select('resSource','Procedència',[['','Totes les fonts'],['doc','Recull original'],['web','Ampliació web'],['local','Afegides al perfil']]))+'</details></section>'+
   directory.filter()+'<div id="socialStart"></div><div id="resInfo" aria-live="polite"></div><div id="resCards"></div><div id="resMore"></div>'+
   '<p class="sub">Recull de novembre de 2026 · '+recullRows.length+' fitxes. Ampliació web del '+reviewed+' · '+webServices.length+' fitxes. Les coincidències entre guies s’agrupen. Confirma els requisits, la disponibilitat i la zona d’atenció.</p></div>'
 };
 const pickBtn=r=>'<button aria-label="Selecciona la fitxa de '+esc(r.title)+'" data-action="pickResource" data-id="'+r.id+'" aria-pressed="'+picked.has(r.id)+'">'+(picked.has(r.id)?'✓ A la selecció':'+ Selecciona')+'</button>';
 function card(group){
  const r=group[0],multi=group.length>1;
  return '<article class="service" data-resource="'+r.id+'">'+row(tag(multi?group.length+' guies locals':where(r)),tag(access[r.via],'alt'))+
   '<h3>'+esc(r.title)+'</h3><p>'+esc(r.what)+'</p><p class="sub">'+esc(r.who)+'</p>'+
   '<div class="resFoot"><small>'+esc(multi?'Recull · tria la guia a la fitxa':r.personal?srcLabel(r):r.doc?'Recull · '+r.id:'Ampliació web')+(r.check?' · Telèfon contrastat':'')+(r.alert?' · ⚠ Cal confirmar':'')+'</small>'+
   row(primary('resource','Obre la fitxa',r.id),pickBtn(r))+'</div></article>'
 }
 // Itineraris de les cinc guies. Els enllaços mantenen la versió de cada municipi.
 function paths(town){
  const local=docRows.filter(r=>r.town===town);
  const routes=[
   ['Buscar feina','Consulta el servei local per preparar candidatures i el SOC per gestionar la demanda. Revisa les ofertes i, si escau, les prestacions.',town==='B'?'socbl slo feina sepe':'slo socbl socma borsa feina cidoportal sepe'],
   ['Reprendre els estudis','Demana orientació segons l’edat i els estudis previs. Compara vies d’accés i comprova quins desplaçaments exigeix la formació a distància.','cfa adults tria ioc'],
   ['Orientar una persona jove','Comença pel punt de joventut. Pregunta pels programes de formació i feina, els límits d’edat i si cal estar inscrit al SOC.','jov jovocup tast pfi'],
   ['Formar-se mentre es treballa','Consulta l’oferta de formació contínua i les opcions de formació a l’empresa.',town==='B'?'continua fundae digital examen efundae':'continua fundae fpca'],
   town==='B'?['Acreditar experiència','Prepara justificants de feina i formació. Consulta les competències que es poden acreditar i què caldria completar.','fpca']:
    ['Emprendre','Explica la idea al servei empresarial del territori. Prepara una previsió de despeses i ingressos i consulta convocatòries vigents.','empresa'],
   ['Superar barreres d’accés','Pregunta pel suport disponible per a la inserció, els tràmits o l’accés digital. Si hi ha necessitats socials, demana una valoració.','sil sioas marpi moli social oac bib']
  ];
  return '<details class="resPaths"><summary>Itineraris de feina i formació · '+towns[town]+'</summary>'+
   '<p class="sub">Adaptació del recull local. Tria un objectiu i obre les fitxes recomanades, independentment dels altres filtres.</p>'+
   routes.map(([title,text,kinds])=>'<details><summary>'+title+'</summary><p>'+text+'</p>'+row(...toWords(kinds).map(k=>local.find(x=>x.kind===k)).filter(Boolean).map(r=>btn('resource',r.id+' · '+r.title,r.id)))+'</details>').join('')+'</details>'
 }
 function render(){
  const f=controls(),results=find(f);
  for(const b of $$('.resQuick button'))b.setAttribute('aria-pressed',String(f.need===b.dataset.id));
  const office=offices.find(x=>x.town===f.town);
  $('#socialStart').innerHTML=office?'<div class="resLocal"><div><strong>Primer contacte a '+esc(towns[f.town])+'</strong><br><small>Si no saps per on començar, demana una valoració a Serveis Socials.</small></div>'+btn('resource','Contacta amb Serveis Socials',office.id)+'</div>'+('BLPTI'.includes(f.town)?paths(f.town):''):'';
  const n=results.length,rows=results.flat().length;
  $('#resInfo').innerHTML='<h2 tabindex="-1">'+n+(n===1?' resultat':' resultats')+(rows>n?' · '+rows+' fitxes':'')+'</h2><p class="sub">'+(f.town?'S’hi inclouen serveis de referència fora del municipi i canals generals. ':'')+(f.via?esc(access[f.via])+' · ':'')+(f.source?(f.source==='web'?'Ampliació web':f.source==='local'?'Afegides al perfil':'Recull original'):'')+'</p>';
  $('#resCards').innerHTML=n?results.slice(0,shown).map(card).join(''):'<div class="emptyResources"><h3>No hi ha coincidències amb aquests filtres</h3><p>Prova una paraula més general o treu un filtre. Pot haver-hi serveis que encara no constin al directori.</p>'+btn('clearFilters','Torna a començar')+'</div>';
  $('#resMore').innerHTML=shown<n?btn('moreResources','Mostra’n més ('+(n-shown)+' pendents)'):'';
  $('#resBasket').textContent='Selecció ('+picked.size+')'
 }
 function init(){
  $('#resFolder').onchange=()=>{shown=12;render()};const el=$('.finder');el.oninput=()=>{shown=12;render()};render()
 }
 act.clearFilters=()=>{for(const e of $$('.finder input,.finder select,#resFolder'))e.value='';shown=12;render();$('#resText').focus()};
 act.filterNeed=k=>{$('#resNeed').value=val('resNeed')===k?'':k;shown=12;render()};
 act.urgentLines=()=>{act.clearFilters();$('#resNeed').value='urgent';render();$('#resInfo h2').focus()};
 act.moreResources=()=>{const i=shown;shown+=12;render();$$('#resCards article')[i].querySelector('button').focus()};
 const linksFor=r=>r.check?'<p>Telèfon municipal contrastat el '+reviewed+' · '+sourceLink(r.check)+'</p>':'';
 const steps=r=>'<div class="nextStep"><h3>Primer pas</h3><p>'+esc(r.how)+'</p><strong>'+contacts(r.contact)+'</strong></div>';
 const metadata=r=>'<h3>A qui s’adreça?</h3><p>'+esc(r.who)+'</p><h3>Què ofereix?</h3><p>'+esc(r.what)+'</p>'+(r.note?note(r.note):'');
 function openCard(id){
  const r=byId(id),variants=entries.filter(x=>x.group===r.group&&x.id!==r.id);
  show('<div class="resDetail">'+row(tag(where(r)),tag(access[r.via],'alt'))+'<h2>'+esc(r.title)+'</h2><small>'+esc(srcLabel(r))+'</small>'+
   (variants.length?detail('Altres guies del recull per a aquest servei',row(...variants.map(x=>btn('resource',towns[x.town]+' · '+x.id,x.id)))):'')+
   (r.alert?warn(r.alert):'')+directory.verify(r)+steps(r)+metadata(r)+
   '<h3>Fonts i vigència</h3><p>'+refs(r)+'</p>'+linksFor(r)+
   '<p class="sub">Confirma requisits, adreça, places i horaris. Els enllaços externs necessiten internet. Cap acció de la fitxa envia dades del cas.</p>'+
   row(page==='resources'?pickBtn(r):'',btn('copyResource','Copia la fitxa',r.id),page==='resources'?btn('selection','Revisa la selecció'):'')+directory.actions(r)+'</div>')
 }
 act.resource=openCard;
 act.pickResource=id=>{
  picked.has(id)?picked.delete(id):picked.add(id);
  for(const b of $$('[data-action=pickResource][data-id="'+id+'"]')){
   b.textContent=picked.has(id)?'✓ A la selecció':'+ Selecciona';b.setAttribute('aria-pressed',String(picked.has(id)))
  }
  $('#resBasket').textContent='Selecció ('+picked.size+')';
  notify(picked.size+(picked.size===1?' fitxa':' fitxes')+' a la selecció temporal.')
 };
 const plain=r=>[r.title,where(r)+' · '+access[r.via],r.who,r.what,r.alert,r.how,r.contact,r.note,srcLabel(r),...r.sources.map(x=>x[1]),r.check?.[1],r.extra?.[1]].filter(Boolean).join('\n');
 const selected=()=>[...picked].map(byId);
 function sheet(){return ['IntegraTest · Recursos','Confirma l’accés i la disponibilitat amb cada servei. En cas de perill immediat, truca al 112.',...selected().map(plain)].join('\n\n')}
 act.copyResource=async id=>{
  const s=id?plain(byId(id)):sheet();
  try{await navigator.clipboard.writeText(s);const ok=document.createElement('p');ok.setAttribute('role','status');ok.textContent='Text copiat.';$('#body').append(ok);setTimeout(()=>ok.remove(),2200)}
  catch{show(area('manualCopy','Selecciona i copia el text',s));$('#manualCopy').select()}
 };
 act.selection=()=>{
  show(head('Full d’orientació','Selecció temporal','Només inclou fitxes de serveis. La selecció es buida quan surts de Recursos. Desa-la abans de marxar.')+
   (picked.size?row(primary('saveSelection','Desa en TXT'),btn('copyResource','Copia el full'),btn('printSelection','Imprimeix o desa en PDF'))+selected().map(r=>'<article><h3>'+esc(r.title)+'</h3>'+esc(where(r))+'<p>'+contacts(r.contact)+'</p>'+row(btn('resource','Revisa la fitxa',r.id),btn('unpick','Treu',r.id))+'</article>').join(''):note('Selecciona una o més fitxes per preparar un full de recursos.')))
 };
 act.unpick=id=>{act.pickResource(id);act.selection()};
 act.saveSelection=()=>download('Recursos-IntegraTest.txt',sheet());
 act.printSelection=()=>{
  const print=document.createElement('div');print.id='resPrint';print.textContent=sheet();document.body.append(print);modal.close();
  window.addEventListener('afterprint',()=>print.remove(),{once:true});window.print()
 };
 act.resourceGuide=()=>show(head('Recursos','Abans de derivar')+
  '<ol><li>Acorda amb la persona què necessita i quin pas vol fer. Pregunta per barreres de mobilitat, idioma o accessibilitat.</li><li>Filtra pel municipi de referència, la necessitat i, si escau, el col·lectiu. La guia municipal pot incloure un servei d’un altre municipi.</li><li>Confirma amb el servei l’àrea de cobertura, requisits, cost, horaris, llista d’espera i si cal una derivació professional.</li><li>Prepara una selecció de contactes i acorda el seguiment. Utilitza els protocols del centre i els canals autoritzats per tractar dades personals.</li></ol>'+
  note('El cercador orienta. No valora l’elegibilitat, no tramita cites ni envia derivacions.')+
  '<h3>Procedència</h3><p>'+esc(recullInfo.file)+' · 130 fitxes, consultades a les guies el 5 i el 8 de novembre de 2026. Els telèfons dels cinc serveis socials municipals s’han contrastat el '+reviewed+'. La resta de dades del recull mantenen la data original.</p><p>'+webServices.length+' fitxes afegides a partir de fonts municipals, organismes públics i entitats. Revisió documental del '+reviewed+'. Les categories i el primer canal recomanat són orientatius. No s’ha fet comprovació telefònica.</p>'+
  '<p>La cerca i la selecció no es desen al perfil. Els fitxers descarregats i el porta-retalls queden fora de l’aplicació.</p>');
 return {init,leave,find,count,entries,all,byId,towns,needs,people,access,plain,render,where,steps,refs,srcLabel}
})();
