'use strict';
const directory=(()=>{
 const R=resources, towns=R.towns;
 let context=null, target='',base='B';
 const reset=()=>{context=null;target='';base='B'};
 const known=()=>db.localServices||[];
 const stars=()=>db.savedServices||[];
 const favorite=id=>stars().find(x=>x.id===id);
 const matches=(id,folder)=>folder==='*'?!!favorite(id):favorite(id)?.folder===folder;
 const folderNames=()=>[...new Set(stars().map(x=>x.folder))].sort();
 const filter=()=>'<div class="resShelf">'+select('resFolder','Les meves carpetes',[['','Tot el directori'],['*','★ Tots els favorits'],...folderNames()])+btn('editService','+ Afegeix un recurs')+btn('serviceList','Revisa la vigència')+'</div>';
 const tools=()=>'<div class="resActions">'+row(primary('orient','Orienta una situació'),btn('mapArea','Mapa i distàncies'),btn('nav','Practica amb un cas','cases'))+'<div id="resRoute"></div></div>';
 const verify=r=>{
  const last=db.verified?.[r.id]||r.date||(r.doc?Date.parse('2026-11-08'):Date.parse('2026-12-18'));
  return (r.personal?note('Aportació sense validació institucional. Confirma la font.'): '')+
    (db.verified?.[r.id]?note('Revisió personal · '+localDate(last)):'')+
    (Date.now()-last>180*864e5?warn('Fa més de sis mesos de la revisió. Confirma les dades.'): '')+
    (db.serviceIssues?.[r.id]?warn('Avís personal pendent · '+db.serviceIssues[r.id]):'')
 };
 const actions=r=>'<hr>'+row(btn('keepService',favorite(r.id)?'★ '+favorite(r.id).folder:'☆ Desa als favorits',r.id),
  btn('flagService','Comunica una incidència',r.id),btn('verifyService','He contrastat la font',r.id),
  r.personal?btn('editService','Edita la còpia',r.id):'',r.personal?btn('suggestService','Proposa al grup',r.id):'',
  context?btn('returnRoute','Torna a l’orientació'):'',target?primary('addCaseService','Afegeix al cas',r.id):'');
 function update(){
  if(page==='resources'){
   const f=val('resFolder');$('.resShelf').outerHTML=filter();$('#resFolder').value=f;R.init()
  }
 }
 act.keepService=id=>{
  const old=favorite(id);show(head('Favorits','Desa en una carpeta',R.byId(id).title)+
  field('folderName','Nom de la carpeta',old?.folder||'Per consultar','text','list="folders" maxlength="60"')+'<datalist id="folders">'+folderNames().map(f=>'<option value="'+esc(f)+'"></option>').join('')+'</datalist>'+
  row(primary('saveService','Desa',id),old?btn('forgetService','Treu dels favorits',id):''))
 };
 async function keep(id,folder){
  db.savedServices=stars().filter(s=>s.id!==id);if(folder)db.savedServices.push({id,folder});
  await save();update();act.resource(id)
 }
 act.forgetService=id=>keep(id);
 act.saveService=id=>{const f=val('folderName');check(f&&f!=='*','Escriu un nom de carpeta.');return keep(id,f)};
 act.flagService=id=>show(head('Incidència','Què cal revisar?',R.byId(id).title)+
  area('issueText','Explica què ha canviat, sense dades personals',db.serviceIssues?.[id])+row(primary('saveIssue','Anota al perfil',id),btn('sendIssue','Proposa una esmena al grup',id)));
 act.saveIssue=async id=>{check(val('issueText'),'Indica quin camp cal revisar.');(db.serviceIssues??={})[id]=val('issueText');await save();act.resource(id)};
 act.sendIssue=id=>{check(val('issueText'),'Escriu una proposta.');community.propose('issue',{title:R.byId(id).title,description:val('issueText'),url:R.byId(id).sources[0][1]})};
 act.verifyService=async id=>{
  if(!confirm('Has contrastat les dades amb la font o el servei? Es desarà la data en aquest perfil i es tancarà l’avís personal.'))return;
  (db.verified??={})[id]=Date.now();if(db.serviceIssues)delete db.serviceIssues[id];await save();act.resource(id)
 };
 act.serviceList=()=>{
  const rows=R.all().filter(r=>r.alert||verify(r)||r.personal);
  show(head('Seguiment','Revisa la vigència','Avisos del recull, incidències personals, aportacions i fitxes de més de sis mesos. El recordatori es calcula localment.')+
   (rows.map(r=>detail(r.title,verify(r)+(r.alert?warn(r.alert):'')+btn('resource','Comprova la fitxa',r.id))).join('')||note('Cap avís pendent.')))
 };
 const safeUrl=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}};
 const valid=r=>r&&[r.title,r.who,r.what,r.how,r.contact].every(v=>text(v)&&v.length<=700)&&Object.hasOwn({...towns,CAT:'Catalunya'},r.town)&&
  Object.hasOwn(R.people,r.people)&&Object.hasOwn(R.needs,r.needs)&&Object.hasOwn(R.access,r.via)&&Array.isArray(r.sources)&&r.sources.length===1&&text(r.sources[0]?.[0])&&text(r.sources[0]?.[1])&&safeUrl(r.sources[0][1]);
 act.editService=id=>{
  const x=known().find(s=>s.id===id)||{};
  show(head('Privat · Recursos',id?'Edita la fitxa':'Nou recurs','Utilitza només informació pública de serveis. La font ha de ser HTTPS.')+
   field('locTitle','Nom del servei',x.title)+fields(select('locTown','Àmbit',Object.entries({...towns,CAT:'Catalunya'}),x.town||val('resTown')),
   select('locVia','Primer contacte',Object.entries(R.access),x.via),select('locPeople','Col·lectiu principal',Object.entries(R.people),x.people||'tothom'),
   select('locNeed','Necessitat',Object.entries(R.needs),x.needs))+field('locWho','A qui s’adreça?',x.who)+field('locWhat','Què ofereix?',x.what)+
   field('locHow','Primer pas',x.how)+field('locContact','Contacte públic',x.contact)+field('locUrl','Font HTTPS',x.sources?.[0][1],'url')+
   primary('storeService','Desa al perfil',id))
 };
 async function addService(r,id='',fromGroup=false){
  check(valid(r),'Completa tots els camps (màxim 700 caràcters) i revisa la font HTTPS.');
  const item={...r,id:id||uid(),personal:true,date:Date.now(),fromGroup};
  check(!known().some(s=>s.id!==id&&norm(s.title)===norm(r.title)&&s.town===r.town),'Ja tens aquesta fitxa al perfil. Edita-la des de Recursos.');
  db.localServices=[item,...known().filter(s=>s.id!==id)];if(db.verified)delete db.verified[item.id];await save();if(page!=='resources')go('resources');else update();act.resource(item.id)
 }
 act.storeService=id=>addService({title:val('locTitle'),who:val('locWho'),what:val('locWhat'),contact:val('locContact'),how:val('locHow'),town:val('locTown'),via:val('locVia'),people:val('locPeople'),needs:val('locNeed'),sources:[['Font del servei',val('locUrl')]]},id);
 act.suggestService=id=>{
  const {title,who,what,contact,how,town,via,people,needs,sources}=R.byId(id);
  community.propose('service',{title,who,what,contact,how,town,via,people,needs,sources})
 };
 // Coordenades aproximades dels nuclis urbans. Fonts a FONTS.md.
 const coords={B:[41.6742,2.7904],L:[41.6999,2.8457],P:[41.65969,2.74747],T:[41.69914,2.71888],I:[41.6276,2.6889],M:[41.64662,2.74135],S:[41.63333,2.71667],C:[41.618,2.6678],A:[41.5819,2.54936],G:[41.9831,2.8249],R:[41.54211,2.4445]};
 function distance(a,b){
  const [x,y]=coords[a],[u,v]=coords[b],r=Math.PI/180;
  return 12742*Math.asin(Math.sqrt(Math.sin((x-u)*r/2)**2+Math.cos(x*r)*Math.cos(u*r)*Math.sin((y-v)*r/2)**2))
 }
 const offices=town=>R.entries.find(r=>r.kind==='social'&&r.town===town);
 act.mapArea=()=>{
  base=(page==='resources'?val('resTown'):'')||base;
  show(head('Mapa municipal','Serveis Socials de referència','Toca un punt o tria el municipi d’origen. Distància aproximada en línia recta entre nuclis urbans. El marcador representa el municipi, no la porta del servei.')+
  select('mapBase','Origen',Object.entries(towns),base)+'<div id="geoPanel"></div>');
  $('#mapBase').onchange=()=>plot(val('mapBase'));plot(base)
 };
 function plot(code){
  base=code;$('#mapBase').value=code;
  const order=Object.keys(coords).sort((a,b)=>distance(base,a)-distance(base,b));
  const xy=t=>[(coords[t][1]-2.41)*1050,35+(42-coords[t][0])*1400];
  const [x,y]=xy(base);
  const mark=t=>{const [a,b]=xy(t);return '<g data-town="'+t+'"><path stroke="#78aca0" stroke-dasharray="4 7" d="M'+x+' '+y+' L'+a+' '+b+'"/><circle cx="'+a+'" cy="'+b+'" r="8" fill="'+(base===t?'#c45326':'#114c43')+'" stroke="white" stroke-width="2"/><title>'+towns[t]+'</title></g>'};
  const tags={B:[448,448],L:[420,421],P:[402,485],T:[290,414],I:[168,557],M:[377,625],S:[390,580],C:[135,593],A:[62,516],G:[268,60],R:[54,700]};
  const label=t=>{const [a,b]=xy(t),[u,v]=tags[t];return '<g data-town="'+t+'"><path stroke="#41645b" d="M'+a+' '+b+' L'+u+' '+(v-6)+'"/><text x="'+u+'" y="'+v+'" fill="#123d36" font-size="16" stroke="#eef8f3" stroke-width="5" paint-order="stroke" text-anchor="middle" font-weight="700">'+towns[t]+'</text></g>'};
  $('#geoPanel').innerHTML='<div class="geo"><svg aria-label="Esquema territorial, nord a dalt" viewBox="0 0 530 730"><rect width="530" height="730" rx="20" fill="#eef8f3"/><text x="30" y="46" font-size="18">↑ N</text>'+order.map(label).join('')+order.slice().reverse().map(mark).join('')+'</svg><div>'+
   order.map(t=>'<div class="between">'+btn('townOffice',towns[t],t)+'<b>'+(base===t?'Origen':distance(base,t).toFixed(1).replace('.',',')+' km')+'</b></div>').join('')+'</div></div>'+
   btn('chooseTown','Cerca recursos a '+towns[base],base)+'<p class="sub">Esquema local · GeoNames (CC BY 4.0) i Latitude.to. Per trobar l’adreça, obre la fitxa de la llista.</p>';
  $('#geoPanel svg').onclick=e=>{let t=e.target.closest('[data-town]');if(t)plot(t.dataset.town)}
 }
 act.townOffice=t=>act.resource(offices(t).id);
 act.chooseTown=t=>{modal.close();act.clearFilters();$('#resTown').value=t;R.render()};

 const rules=[
 ['proteccio',/violen|maltract|agress|abus |assetja|bully|amenac|perill|discrimin/,'Protecció i seguretat','W04 W03 W06 W42 W44 W53 W07 W08 W09 W10'],
 ['basic',/sense (?:sostre|casa|llar)|menjar|aliments|alimentaci|fam\b|higien|dutxa|necessitats basiques/,'Necessitats bàsiques','W19 W66 W63 W64 W69'],
 ['casa',/pis\b|lloguer|deute|desnon|llar|casa|sostre|habitatge|hipoteca/,'Habitatge','W21 W22 W23 W24 W25 W59 W68'],
 ['energia',/factur|llum|aigua|tall de|electricitat|gas\b/,'Subministraments','W26 W60'],
 ['diners',/diners|ingress|recursos economic|atur|ajuts|pensio|sense feina|precar|no (?:pot|puc) pagar|prestaci/,'Ingressos i prestacions','W61 W62 sepe'],
 ['mental',/salut mental|angoixa|ansietat|depress|psicolog|suicid/,'Salut mental','W02 W32 W33 W50 W36 W37'],
 ['addiccions',/addic|adiccio|drog|alcohol|consum|ludopat/,'Consums i addiccions','W34 W35 W51 W52'],
 ['acollida',/immigr|migrad|residencia|papers|padro|asil|refugi|nouving|estranger|arrelament/,'Acollida i tràmits','W15 W16 W17 W18 W79 W72 W46'],
 ['igualtat',/lgb|lgt|trans\b|homof|racis|xenof|discrimin/,'Igualtat','W11 W12 W13 W14 W41 W40'],
 ['autonomia',/discap|mobilitat|depend|cuidad|autonom|autis|cadira|adaptat|accessib|gent gran|solitud|soledat|gran de |avi\b|avia\b/,'Autonomia i acompanyament','W27 W28 W55 W56 W57 W58 W54 W76 W77 W73 W74 W75'],
 ['familia',/fills?|filles?|infant|menors?|crian|monoparental|familia|nens?|nena/,'Família i criança','W49 W30 W31 W70 W71'],
 ['feina',/feina|treball|ocupacio|atur|laboral|aturad|curriculum|contract/,'Ocupació','slo jovocup sil sioas marpi W78 W80 socbl socma borsa feina W79 W47'],
 ['estudi',/estudi|formaci|escola|aprendre|idiom|catala|cursos?|abandon/,'Formació','cfa adults cat jov fp tria ioc W47 W48']
 ];
 function analyse(text,town){
  const words=norm(text), areas=rules.filter(([,re])=>re.test(words)).map(([k])=>k);
  return {town:town||Object.keys(towns).find(k=>(' '+words+' ').includes(' '+norm(towns[k]).replace(/ de mar$/,'')+' '))||'',areas,
   tags:[[/discap|mobilitat|diversitat funcional/,'discap'],[/jove|adolescen/,'jove'],[/dona|mare|noia|masclist|violencia de genere/,'dona'],[/infant|menor|escola|nena|fills|filles/,'infant'],[/monoparental|mare sola|pare sol/,'mono'],[/nombrosa/,'nombrosa'],[/extutelat/,'extutelat'],[/sord/,'sord'],[/ceguesa|cec/,'cec'],[/autis|tea\b/,'W73'],[/sense (?:sostre|llar|casa)/,'W19'],[/asil|refugi/,'W46'],[/lloguer|hipoteca|desnon/,'W59'],[/solitud|soledat/,'W54'],[/transport/,'transport'],[/preso|penitenciar/,'preso'],[/integracio|migrad|papers|estranger|residencia|nouving/,'migrant']].filter(([re])=>re.test(words)).map(([,s])=>s)}
 }
 function options(ctx,k){
  const local=ctx.town, pref=rules.find(t=>t[0]===k)?.[3].split(' ')||[];
  const required={W78:'discap',W79:'migrant',W47:'preso',W57:'discap',W56:'discap',W19:'W19',W07:'dona',W08:'dona',W09:'dona',W10:'dona',W48:'extutelat',W70:'mono',W71:'nombrosa',W30:'infant',W31:'infant',W03:'infant',W33:'infant',W44:'infant',W53:'gran',W37:'jove',W73:'W73',W46:'W46',W74:'sord',W75:'cec',W06:'dona',W04:'dona'};
  const relevant=r=>!required[r.id]||ctx.tags.includes(required[r.id]);
  return R.all().filter(r=>relevant(r)&&r.kind!=='social'&&
   (!['jovocup','jov','tast','pfi'].includes(r.kind)||ctx.tags.includes('jove'))&&
   (!['sioas','marpi','moli'].includes(r.kind)||ctx.tags.includes('discap')||ctx.areas.includes('mental'))&&(!local||r.town==='CAT'||r.town==='ES'||r.town.includes(local))&&
   (r.personal&&r.needs.split(' ').includes(k)||pref.includes(r.id)||pref.includes(r.kind)))
   .map(r=>[r,(r.town===local?17:0)+(pref.includes(r.kind||r.id)?30-pref.indexOf(r.kind||r.id):0)+
    ctx.tags.reduce((n,t)=>n+(r.id===t?100:r.people.split(' ').includes(t)?18:norm(r.title).includes(t)?55:0),0)])
   .sort((a,b)=>b[1]-a[1]).map(([r])=>r).filter((r,i,rows)=>rows.findIndex(x=>x.group===r.group)===i).slice(0,3)
 }
 function route(ctx){
  const display=r=>'<div class="routeItem"><div>'+tag(R.where(r))+'<h3>'+esc(r.title)+'</h3><p>'+esc(r.who)+'</p><small>'+esc(r.how)+'</small></div>'+row(btn('resource','Fitxa',r.id),target?btn('addCaseService','Al cas',r.id):btn('pickResource','Selecciona',r.id))+'</div>';
  const items=rules.filter(([k])=>ctx.areas.includes(k));
  return (ctx.areas.includes('proteccio')?warn('Si hi ha perill immediat, truca al 112. Comprova primer que sigui segur parlar.'): '')+
   (ctx.town?'<h2>Primera valoració · '+towns[ctx.town]+'</h2>'+display(offices(ctx.town)):note('Tria un municipi per situar el primer contacte.'))+
   items.map(([k,,title],i)=>'<section><h2>'+(i+1)+' · '+title+'</h2><p class="sub">Opcions vinculades a «'+esc(R.needs[k])+'». Revisa a qui s’adrecen abans de triar.</p>'+(options(ctx,k).map(display).join('')||note('Consulta Serveis Socials. Cap coincidència específica.'))+'</section>').join('')+
   note('Acorda amb la persona el següent pas i la data de seguiment. Confirma la cobertura i els requisits. L’ordre és orientatiu.')
 }
 act.orient=()=>{
  target='';context=null;
  show(head('Cerca guiada','Què està passant?','Descriu només la situació, sense noms, adreces ni dades identificatives. El text es processa al dispositiu i no es desa.')+
  select('orientTown','Municipi', [['','Detecta’l al text'],...Object.entries(towns)],val('resTown'))+
  area('orientText','Situació breu')+btn('orientExample','Prova un exemple')+primary('orientDetect','Identifica necessitats')+
  '<p class="sub">Detecció per paraules clau. Pot no interpretar negacions o urgències. En perill immediat, 112.</p>')
 };
 act.orientExample=()=>{$('#orientText').value='Dona amb dos fills, sense feina i amb dificultats per pagar el lloguer a Blanes.'};
 act.orientDetect=()=>{
  const x=analyse(val('orientText'),val('orientTown'));context=x;
  show(head('Confirma el que cal treballar','Revisa les necessitats','Marca o desmarca les prioritats. No es decideix l’accés a cap prestació.')+
   select('confirmTown','Municipi',[['','Tria un municipi'],...Object.entries(towns)],x.town)+
   '<div class="routeTags">'+rules.map(([k,,label])=>toggle('area_'+k,label,x.areas.includes(k))).join('')+'</div>'+row(btn('orient','Torna a començar'),primary('orientApply','Mostra el recorregut')))
 };
 act.orientApply=()=>{
  context.town=val('confirmTown');check(context.town,'Tria un municipi.');context.areas=rules.filter(([k])=>checked('area_'+k)).map(x=>x[0]);
  modal.close();$('#resTown').value=context.town;R.render();
  $('#resRoute').innerHTML=row(btn('returnRoute','Reobre la proposta de serveis'),btn('removeRoute','Tanca l’orientació'));act.returnRoute()
 };
 act.removeRoute=()=>{context=null;$('#resRoute').innerHTML=''};
 act.returnRoute=()=>{show(head('Orientació local','Proposta per contrastar','Les opcions es basen en el municipi, les necessitats confirmades i les coincidències de perfil.')+(target?field('findInCase','Altres recursos del municipi i serveis generals','','search','placeholder="Cerca per nom o necessitat" autocomplete="off"')+'<div id="caseHits"></div>':'')+route(context)+(target?btn('close','Torna al cas'):row(primary('selection','Revisa la selecció'),btn('close','Torna al directori'))));
  if(target)$('#findInCase').oninput=()=>{
   const q=val('findInCase');const hits=q?R.find({q,town:context.town}).slice(0,12):[];
   $('#caseHits').innerHTML=hits.map(([r])=>row(btn('resource',r.title,r.id),btn('addCaseService','Al cas',r.id))).join('')||(q?note('Cap coincidència.'):'')
  }
 };
 function forCase(id,ctx){target=id;context=ctx;act.returnRoute()}
 act.addCaseService=async id=>{if(target&&page==='cases'){await simulator.attach(target,id);modal.close();notify('Recurs afegit al pla.')}};
 function leave(){context=null;target='';if($('#body'))$('#body').replaceChildren()}
 return {reset,leave,tools,filter,matches,verify,actions,analyse,options,forCase,valid,addService,distance}
})();

