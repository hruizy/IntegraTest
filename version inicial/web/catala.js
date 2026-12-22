'use strict';
// Lector local del subconjunt FLAG long + SFX del diccionari general 3.0.9.
// Conserva els fitxers originals, els crèdits i la llicència dins de ca.zip.
let lexicon,writing;
function resetWriting(){writing={value:'',undo:[],ignored:new Set(),issues:[],analysed:false}}
const canon=s=>s.normalize('NFC').replaceAll('’',"'").replaceAll('ŀ','l·').toLocaleLowerCase('ca');
const termsCA=['SAAC','CFGS','PI','TIS','SCC','socioeducatiu','socioeducativa','socioeducatius','socioeducatives','sociolaboral','sociolaborals','psicosocial','psicosocials','ecomapa','ecomapes','genograma','genogrames','sociograma','sociogrames','teleassistència','interseccionalitat','autodeterminació','pictograma','pictogrames','hola','adeu','soc','coeducació','acompanyament','apoderament','empoderament','accessibilitat','diversitat','funcional','inclusió','col·lectiu','qüestionari'];
async function loadCatalan(){
 const res=await fetch('./lib/ca.zip');check(res.ok,'No es pot obrir el diccionari local.');
 const zip=await JSZip.loadAsync(await res.arrayBuffer());
 const [aff,dic]=await Promise.all(['ca.aff','ca.dic'].map(f=>zip.file(f).async('string')));
 const rules=new Map(),words=new Set(termsCA.map(canon)),forbidden=new Set();
 for(const line of aff.split(/\r?\n/)){
  if(!line.startsWith('SFX '))continue;
  const [,flag,cut,put,condition]=line.split(/\s+/);
  if(!condition||cut==='Y'||cut==='N')continue;
  const tail=put.split('/')[0];
  if(!/^[a-zàèéíïòóúüç·0]+$/i.test(tail))continue;
  if(!rules.has(flag))rules.set(flag,[]);
  rules.get(flag).push({cut:cut==='0'?0:cut.length,tail:tail==='0'?'':tail,test:new RegExp(condition+'$')})
 }
 const entries=dic.split(/\r?\n/);check(entries.length>210000&&rules.size>20,'Recursos de català incomplets.');
 for(let n=1;n<entries.length;n++){
  if(n%15000===0)await new Promise(r=>setTimeout(r,0));
  const [base,flags='']=entries[n].split('/');
  if(!/^[a-zàèéíïòóúüç·]+$/.test(base))continue;
  if(flags.includes('ZZ')){forbidden.add(base);continue}
  words.add(base);
  for(let i=0;i<flags.length;i+=2){
   const endings=rules.get(flags.slice(i,i+2));if(!endings)continue;
   for(const r of endings)if(r.test.test(base))words.add(base.slice(0,base.length-r.cut)+r.tail)
  }
 }
 for(const word of forbidden)words.delete(word);
 return {words,zip}
}
const commonCA=new Map(Object.entries({
 aixo:'això',allo:'allò',aqui:'aquí',alla:'allà',tambe:'també',pero:'però',perque:'perquè',despres:'després',dema:'demà',catala:'català',gracies:'gràcies',holaa:'hola',necesito:'necessito',necesita:'necessita',necesitats:'necessitats',necesari:'necessari',necesària:'necessària',nessecito:'necessito',nesessito:'necessito',famila:'família',familia:'família',families:'famílies',integracio:'integració',integrasió:'integració',integraciò:'integració',educacio:'educació',intervencio:'intervenció',ambit:'àmbit',atencio:'atenció',dificil:'difícil',facil:'fàcil',examens:'exàmens',ortografiaa:'ortografia',colectiu:'col·lectiu',collectiu:'col·lectiu',collaboració:'col·laboració',colaboració:'col·laboració',colaboracio:'col·laboració',collaboracio:'col·laboració',collegi:'col·legi',colegi:'col·legi',questio:'qüestió',questions:'qüestions',questionari:'qüestionari',atensió:'atenció',comunicacio:'comunicació',inclusio:'inclusió',insercio:'inserció',mediacio:'mediació',socail:'social',probléma:'problema',avuy:'avui',ambdos:'ambdós',análisi:'anàlisi',textes:'textos',aquets:'aquests',avans:'abans',había:'havia',escriurer:'escriure',vui:'vull',español:'espanyol',pagina:'pàgina',diferencia:'diferència',ortografic:'ortogràfic',ortografica:'ortogràfica',questió:'qüestió',dificils:'difícils',facils:'fàcils',asociació:'associació',associacio:'associació',necesitat:'necessitat',colaborador:'col·laborador',colaborar:'col·laborar',collaborar:'col·laborar',explicacio:'explicació',aixi:'així',documentacio:'documentació',participacio:'participació'
}));
function suggestionsCA(word,words){
 const found=new Set();
 const offer=s=>{if(s!==word&&words.has(s))found.add(s)};
 if(commonCA.has(word))offer(commonCA.get(word));
 if(word.length>32)return [...found];
 const accents={a:'à',e:'èé',i:'íï',o:'òó',u:'úü',c:'ç'};
 for(let i=0;i<word.length;i++){
  const a=word.slice(0,i),b=word.slice(i+1);
  for(const ch of accents[norm(word[i])]||'')offer(a+ch+b);
  if(word[i]==='l')offer(a+'l·l'+b);
  if(word.slice(i,i+2)==='ll')offer(a+'l·l'+b.slice(1))
 }
 const sameLetters=[...found].filter(s=>norm(s)===norm(word));
 if(sameLetters.length)return sameLetters.slice(0,4);
 if(commonCA.has(word)&&found.has(commonCA.get(word)))return [commonCA.get(word)];
 for(let i=0;i<=word.length&&found.size<6;i++){
  const a=word.slice(0,i),b=word.slice(i+1);
  offer(a+b);if(i+1<word.length)offer(a+word[i+1]+word[i]+b.slice(1));
  for(const c of 'easirtocnlumdpgvfbqjwxyzhàèéïíòóúüç·'){
   offer(a+c+b);offer(a+c+word.slice(i))
  }
 }
 return [...found].slice(0,4)
}
function analyseCA(value,words,personal){
 const issues=[],protectedRanges=[],known=new Set(personal),cache=new Map();
 for(const m of value.matchAll(/https?:\/\/\S+|\S+@\S+\.\S+/giu))protectedRanges.push([m.index,m.index+m[0].length]);
 function flag(start,raw,type,reason,choices,dictionary=false){
  if(protectedRanges.some(([a,b])=>start>=a&&start<b))return;
  const alternatives=choices.map(s=>/^\p{Lu}/u.test(raw)?s.charAt(0).toUpperCase()+s.slice(1):s);
  issues.push({start,end:start+raw.length,raw,type,reason,alternatives,dictionary})
 }
 for(const [re,type,reason,replace] of [
  [/\bhi han(?=\s+(?:moltes?|molts?|una?|dues|dos|diverses|diversos|persones|alumnes|problemes|casos)\b)/giu,'Gramàtica','En l’ús existencial formal es recomana la forma impersonal en singular.',()=>'hi ha'],
  [/\b(?:tinc|tens|tenim|teniu|tenen) que(?= \p{L}+(?:ar|er|ir|re)\b)/giu,'Gramàtica','Per expressar obligació, revisa la perífrasi «haver de».',s=>({tinc:'he',tens:'has',tenim:'hem',teniu:'heu',tenen:'han'})[canon(s.split(' ')[0])]+' de'],
  [/(?<=\b(?:això|aixo|allò|allo|aquest|aquesta|ell|ella) )es(?= (?:un|una|el|la|molt|important|fàcil|difícil|correcte)\b)/giu,'Gramàtica','Si és el verb ser, escriu «és» amb accent.',()=>'és'],
  [/\b(?:de|a|per) (?:el|els)(?=\s+\p{Ll})/giu,'Gramàtica','Revisa la contracció de la preposició i l’article.',s=>({'de el':'del','de els':'dels','a el':'al','a els':'als','per el':'pel','per els':'pels'})[canon(s)]],
  [/\b(?:(?:la|de) (?:educació|atenció|autonomia|acció|avaluació|orientació|escola|alumna)|de (?:integració|inclusió|intervenció|equip|alumne))(?!\p{L})/giu,'Ortografia','Revisa l’apòstrof davant d’aquest mot.',s=>(canon(s).startsWith('la ')?'l’':'d’')+s.split(' ')[1]],
  [/(\p{L}{2,})[ \t]+\1(?!\p{L})/giu,'Repetició','Comprova si la repetició és intencionada.',s=>s.split(/\s/)[0]],
  [/[ \t]+[,.;:!?]/gu,'Puntuació','El signe se sol escriure enganxat al mot anterior.',s=>s.at(-1)],
  [/[,;:!?](?=\p{L})/gu,'Puntuació','Normalment cal deixar un espai després del signe.',s=>s+' '],
  [/(?<=\p{Ll})\.(?=\p{Lu})/gu,'Puntuació','Separa les frases amb un espai.',()=>'. '],
  [/[ \t]{2,}(?=\p{L})/gu,'Puntuació','Revisa l’espai doble.',()=>' ']
 ])for(const m of value.matchAll(re))flag(m.index,m[0],type,reason,[replace(m[0])]);
 for(const m of value.matchAll(/[\p{L}\p{M}]+(?:·[\p{L}\p{M}]+)*/gu)){
  const raw=m[0],word=canon(raw);
  if(word.length<2||known.has(word)||words.has(word)||/^\p{Lu}{2,}/u.test(raw))continue;
  if(/^\p{Lu}/u.test(raw)&&!commonCA.has(word)&&value.trim()!==raw)continue;
  if(!cache.has(word))cache.set(word,suggestionsCA(word,words));
  const opts=cache.get(word);
  flag(m.index,raw,'Ortografia',opts[0]&&norm(opts[0])===norm(word)?'Revisa l’accent o la dièresi.':'Forma no reconeguda. Pot ser un nom propi, una variant o un terme especialitzat.',opts,true)
 }
 return issues.sort((a,b)=>a.start-b.start||b.end-a.end)
}

pages.catala=()=>head('Eines d’escriptura','Corrector de català','Revisió local. El text es queda en aquesta pestanya i no modifica els apunts.')+
 row(tag('Ortografia · català general'),tag('Puntuació bàsica'),tag('Gramàtica limitada','alt'))+
 '<div class="editor"><section><label for="draft">Escriu o enganxa el text</label><textarea id="draft" lang="ca" spellcheck="false" autocorrect="off" autocomplete="off" placeholder="Prova amb «Aixo es una prova de català»…">'+esc(writing.value)+'</textarea>'+
 '<p class="sub" id="wordCount"></p>'+row(primary('analyse','Revisa el text'),btn('undoText','Desfés'),btn('copyText','Copia el text'))+
 '<div id="reading"></div></section><section><h2>Suggeriments</h2><p role="status" id="spellStatus"></p><div id="suggestions"></div></section></div>'+
 detail('Diccionari personal · només en aquest perfil',field('newTerm','Terme')+btn('addTerm','Afegeix al diccionari')+'<div id="terms"></div>')+
 detail('Què es comprova sense connexió?',note('Lèxic general de Softcatalà 3.0.9 amb un lector propi de sufixos i vocabulari del cicle. Es revisen les paraules per separat. Els noms en majúscula es tracten amb cautela. Pot ometre errors o marcar formes correctes.')+
 note('Regles puntuals de puntuació, repeticions, «hi ha», obligació i alguns usos de «és». La revisió gramatical completa no està inclosa. Revisa sempre el sentit abans d’acceptar.')+
 btn('lexFiles','Desa el diccionari i la llicència'))
act.lexFiles=async()=>download('ca.zip',await (await fetch('./lib/ca.zip')).blob());
act.copyPart=id=>{
 if(writing.value&&!confirm('Substitueixes l’esborrany del corrector per una còpia del fragment?'))return;
 resetWriting();writing.value=part(id).body;go('catala')
};
const personalWords=()=>db.dictionary||[];
function showTerms(){
 $('#terms').innerHTML=row(...personalWords().map((t,i)=>btn('removeTerm','Elimina «'+t+'»',i)))
}
function initWriting(){
 const el=$('#draft');el.value=writing.value;showTerms();
 el.addEventListener('input',()=>{
  writing.value=el.value;writing.issues=[];writing.analysed=false;writing.ignored.clear();writing.undo=[];renderWriting()
 });
 renderWriting()
}
function renderWriting(){
 const {value,issues,analysed}=writing;
 $('#wordCount').textContent=(value.match(/[\p{L}·]+/gu)||[]).length+' paraules · '+value.length+' caràcters';
 $('[data-action=undoText]').disabled=!writing.undo.length;
 $('#spellStatus').textContent=!analysed?'Prem «Revisa el text» per començar.':issues.length?issues.length+' possibles incidències. Revisa-les una a una.':'Cap suggeriment pendent. La revisió és parcial.';
 $('#suggestions').innerHTML='';$('#reading').innerHTML='';
 if(!issues.length)return;
 const q=issues[0];let cursor=0,html='';
 for(const issue of issues){
  if(issue.start<cursor)continue;
  html+=esc(value.slice(cursor,issue.start))+'<mark>'+esc(issue.raw)+'</mark>';cursor=issue.end
 }
 $('#reading').innerHTML=detail('Text amb les incidències marcades','<div class="text">'+html+esc(value.slice(cursor))+'</div>',true);
 const alternatives=q.alternatives.map((s,i)=>primary('applyText','Accepta «'+s.replace(/^ +| +$/g,'␣')+'»',i));
 $('#suggestions').innerHTML=tag(q.type)+'<p class="text">'+esc(value.slice(Math.max(0,q.start-50),q.start))+'<mark>'+esc(q.raw)+'</mark>'+esc(value.slice(q.end,q.end+50))+'</p><p>'+esc(q.reason)+'</p>'+
 row(...alternatives)+'<hr>'+row(btn('ignoreText','Ignora aquest cas'),q.dictionary?btn('addTerm','Afegeix «'+q.raw+'» al diccionari','current'):'',btn('locate','Ves al text'))
}
const issueId=q=>q.start+':'+q.raw+':'+q.type;
async function reviewText(){
 const el=$('#draft'),current=writing;
 $('#spellStatus').textContent='Consultant el diccionari local…';
 try{
  const {words}=await (lexicon??=loadCatalan());
  if(current!==writing||el!==$('#draft'))return;
  writing.issues=analyseCA(writing.value,words,personalWords()).filter(q=>!writing.ignored.has(issueId(q)));
  writing.analysed=true;renderWriting()
 }catch(e){lexicon=null;$('#spellStatus').textContent='No s’ha pogut completar la revisió.';throw e}
}
act.analyse=async()=>{check(writing.value.trim(),'Escriu o enganxa un text.');writing.ignored.clear();await reviewText()};
act.locate=()=>{const q=writing.issues[0],el=$('#draft');el.focus();el.setSelectionRange(q.start,q.end)};
function focusSuggestion(){
 const target=$('#suggestions button')||$('[data-action=analyse]');
 target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'})
}
act.ignoreText=()=>{writing.ignored.add(issueId(writing.issues.shift()));renderWriting();focusSuggestion()};
act.applyText=async i=>{
 const q=writing.issues[0],s=q.alternatives[i],v=writing.value;
 check(v.slice(q.start,q.end)===q.raw,'El text ha canviat. Torna a revisar-lo.');
 writing.undo.push({value:v,ignored:new Set(writing.ignored)});
 if(writing.undo.length>60)writing.undo.shift();
 $('#draft').value=writing.value=v.slice(0,q.start)+s+v.slice(q.end);
 await reviewText();focusSuggestion()
};
act.undoText=async()=>{
 const last=writing.undo.pop();if(!last)return;
 Object.assign(writing,last);$('#draft').value=writing.value;await reviewText()
};
act.addTerm=async id=>{
 const term=canon(id==='current'?writing.issues[0].raw:val('newTerm'));
 check(/^[\p{L}·]+$/u.test(term),'Afegeix una paraula sense espais.');
 if(!personalWords().includes(term)){(db.dictionary??=[]).push(term);await save()}
 $('#newTerm').value='';showTerms();if(writing.analysed)await reviewText();notify('Terme desat al perfil.')
};
act.removeTerm=async i=>{db.dictionary.splice(+i,1);await save();showTerms();if(writing.analysed)await reviewText()};
act.copyText=async()=>{
 try{await navigator.clipboard.writeText(writing.value);notify('Text copiat.')}
 catch{$('#draft').select();notify('Text seleccionat. Utilitza l’ordre de copiar del dispositiu.')}
};
