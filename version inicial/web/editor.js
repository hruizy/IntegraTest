'use strict';
const editorTool=(()=>{
 let paper,work,caret,delay,generation=0,issues=[],ignored,composing,found,query,revision=0;
 const tools=[['bold','Negreta'],['italic','Cursiva'],['underline','Subratllat'],['justifyLeft','Esquerra'],['justifyCenter','Centra'],['justifyRight','Dreta'],['justifyFull','Justifica'],['insertUnorderedList','Vinyetes'],['insertOrderedList','Numeració'],['undo','Desfés'],['redo','Refés']];
 const html=()=>'<div class="tools" role="group" aria-label="Format">'+
   select('blockType','Estil',[['p','Paràgraf'],['h1','Títol 1'],['h2','Títol 2'],['h3','Títol 3']])+
   select('letterSize','Lletra',[8,10,12,14,18,24,36].map((s,i)=>[String(i+1),s+' pt']),'3')+
   tools.map(([k,t])=>btn('format',t,k)).join('')+
   btn('addLink','Enllaç')+btn('addTable','Taula')+btn('addPicture','Imatge')+btn('fromDrawing','Insereix dibuix')+btn('findText','Cerca i substitueix')+'</div>'+
   '<input type="file" id="photoFile" accept="image/png,image/jpeg,image/webp" hidden><input type="file" id="wordInput" accept=".docx" hidden>'+
   '<div class="desk"><div id="paper" role="textbox" aria-label="Text dels apunts" aria-multiline="true" lang="ca" contenteditable="true" spellcheck="false" autocorrect="off" autocomplete="off"></div>'+
   '<aside class="proof"><h2>Català</h2><small>Revisió local · Ortografia i regles limitades de gramàtica i puntuació.</small>'+
   toggle('liveProof','Revisa mentre escric',true)+'<p id="proofStatus" role="status"></p><div id="proofList"></div></aside></div>'+
   '<div class="tools">'+btn('openWord','Importa DOCX')+btn('exportWork','Desa DOCX')+btn('printNotes','Imprimeix o desa en PDF')+'<small id="wordTotal"></small></div>'+
   detail('Com es desen els apunts?',note('El desament és automàtic al perfil. Enganxa text sense format i insereix imatges amb el botó Imatge. La importació crea un document nou. DOCX conserva el text i el format bàsic. Les llistes poden passar a text, i els estils, els salts de pàgina i les imatges complexes poden canviar. Per crear un PDF, tria Desa com a PDF a la finestra d’impressió si el dispositiu ho permet.'));
 // Reconstrueix el contingut en una plantilla inert. Només s'admeten recursos locals.
 function safe(html){
  const tpl=document.createElement('template');const source=typeof html==='string'?tpl.content:html;
  if(source===tpl.content)tpl.innerHTML=html;
  const tags=new Set('p div h1 h2 h3 b i u em strong br a font ul ol li table tbody thead tfoot tr td th img'.split(' '));
  function serialize(n){
   if(n.nodeType===3)return esc(n.data);
   if(n.nodeType!==1)return '';
   const t=n.localName,content=[...n.childNodes].map(serialize).join('');
   if(t==='span'){
    let s=content;
    if(n.style.fontWeight==='bold'||+n.style.fontWeight>=600)s='<b>'+s+'</b>';
    if(n.style.fontStyle==='italic')s='<i>'+s+'</i>';
    if(n.style.textDecorationLine.includes('underline'))s='<u>'+s+'</u>';
    const pt=['x-small','small','medium','large','x-large','xx-large','xxx-large'].indexOf(n.style.fontSize);
    return pt<0?s:'<font size="'+(pt+1)+'">'+s+'</font>'
   }
   if(!tags.has(t))return content;
   if(t==='br')return '<br>';
   if(t==='img')return studio.raster.test(n.getAttribute('src'))?'<img alt="'+esc(n.getAttribute('alt'))+'" src="'+n.getAttribute('src')+'">':'';
   let attrs='',a=n.style?.textAlign||n.getAttribute('style')?.match(/(?:^|;)\s*text-align:\s*(\w+)/i)?.[1]||n.getAttribute('align');
   if(['left','center','right','justify'].includes(a))attrs+=' align="'+a+'"';
   if(t==='a'){const href=n.getAttribute('href');if(!studio.safeLink(href))return content;attrs+=' href="'+esc(href)+'" rel="noreferrer noopener"'}
   if(t==='font'&&/^[1-7]$/.test(n.size))attrs+=' size="'+n.size+'"';
   return '<'+t+attrs+'>'+content+'</'+t+'>'
  }
  const clean=[...source.childNodes].map(serialize).join('');tpl.innerHTML=clean;return tpl
 }
 function remember(){
  const s=getSelection();if(!s.rangeCount||!paper||!paper.contains(s.anchorNode)||!paper.contains(s.focusNode))return;
  caret=s.getRangeAt(0).cloneRange();
  for(const [cmd] of tools.slice(0,9))$('#main [data-id="'+cmd+'"]').setAttribute('aria-pressed',String(document.queryCommandState(cmd)));
  const tag=document.queryCommandValue('formatBlock').toLowerCase(),size=document.queryCommandValue('fontSize');
  $('#blockType').value=/^h[123]$/.test(tag)?tag:'p';$('#letterSize').value=/^[1-7]$/.test(size)?size:'3'
 }
 function use(range){
  paper.focus({preventScroll:true});const s=getSelection();s.removeAllRanges();
  if(!range||!paper.contains(range.commonAncestorContainer)){range=document.createRange();range.selectNodeContents(paper);range.collapse(false)}
  s.addRange(range);caret=range.cloneRange()
 }
 function command(name,arg,range=caret){
  use(range);document.execCommand(name,false,arg);remember();changed()
 }
 // Posicions absolutes del cursor i blocs separats per a la revisió.
 function chunks(){
  const blocks=[];let total=0,b;
  function walk(n){
   if(n.nodeType===3){
    if(!b){b={start:total,text:'',nodes:[]};blocks.push(b)}
    b.nodes.push({node:n,start:total});b.text+=n.data;total+=n.length;return
   }
   const separate=n.matches('div,p,h1,h2,h3,br,li,td,th,img');
   if(separate)b=null;
   for(const c of n.childNodes)walk(c);
   if(separate)b=null
  }
  walk(paper);return blocks
 }
 function interval(nodes,start,end){
  const at=(p,tail)=>{
   const e=nodes.find(x=>p>=x.start&&(tail?p<=x.start+x.node.length:p<x.start+x.node.length))||nodes.at(-1);
   return [e.node,Math.max(0,Math.min(p-e.start,e.node.length))]
  };
  if(!nodes.length)return;
  const r=document.createRange();r.setStart(...at(start,false));r.setEnd(...at(end,true));return r
 }
 function offset(node,pos){
  const r=document.createRange();r.selectNodeContents(paper);r.setEnd(node,pos);return r.toString().length
 }
 function replace(item,value){
  const r=item.range;check(r.toString()===item.raw&&paper.contains(r.commonAncestorContainer),'El text ha canviat. Torna a cercar-lo.');
  const pos=caret&&paper.contains(caret.commonAncestorContainer)?[offset(caret.startContainer,caret.startOffset),offset(caret.endContainer,caret.endOffset)]:null;
  command(value?'insertText':'delete',value,r);
  if(pos){
   const shift=x=>x<=item.start?x:x>=item.end?x+value.length-item.raw.length:item.start+value.length;
   use(interval(chunks().flatMap(b=>b.nodes),...pos.map(shift)))
  }
 }
 function clearMarks(){CSS.highlights?.delete('problem')}
 function schedule(){
  clearTimeout(delay);clearMarks();issues=[];$('#proofList').replaceChildren();const id=++generation;
  if(!checked('liveProof')){$('#proofStatus').textContent='Revisió en pausa.';return}
  if(!paper.textContent.trim()){$('#proofStatus').textContent='Escriu per començar.';return}
  $('#proofStatus').textContent='Revisant…';delay=setTimeout(async()=>{
   try{
    const {words}=await(lexicon??=loadCatalan());if(id!==generation)return;
    const items=[],blocks=chunks();let startTime=performance.now();
    for(const b of blocks){
     for(const q of analyseCA(b.text,words,personalWords())){
      if(/^\p{Lu}/u.test(q.raw)&&q.dictionary&&!commonCA.has(canon(q.raw)))continue;
      const start=b.start+q.start,end=b.start+q.end,key=JSON.stringify([start,q.raw,q.type]);
      if(!ignored.has(key))items.push({...q,start,end,key,range:interval(b.nodes,start,end)});
      if(items.length>=100)break
     }
     if(items.length>=100)break;
     if(performance.now()-startTime>12){await new Promise(r=>setTimeout(r,0));if(id!==generation)return;startTime=performance.now()}
    }
    issues=items;
    if(CSS.highlights)CSS.highlights.set('problem',new Highlight(...items.map(q=>q.range)));
    $('#proofStatus').textContent=items.length?(items.length===100?'Primers 100':items.length)+' avisos · tria un mot per situar-lo.':'Cap avís amb les regles locals.';
    $('#proofList').innerHTML=items.map((q,i)=>'<div class="issue">'+btn('locateIssue',q.raw,i)+' <small>'+esc(q.type)+'</small><p>'+esc(q.reason)+'</p>'+row(...q.alternatives.map((s,k)=>primary('applyIssue','Accepta «'+s+'»',i+'-'+k)),btn('ignoreIssue','Ignora',i),q.dictionary?btn('learnIssue','Afegeix al diccionari',i):'')+'</div>').join('')
   }catch(e){if(id===generation){lexicon=null;$('#proofStatus').textContent='No s’ha pogut obrir el diccionari local. Torna a activar la revisió.'}}
  },430)
 }
 function changed(){
  if(composing)return;
  const markup=paper.querySelector('[style]')?safe(paper).innerHTML:paper.innerHTML;
  if(work.html!==markup){work.html=markup;revision++;studio.change()}
  $('#wordTotal').textContent=(paper.textContent.match(/\p{L}+/gu)||[]).length+' mots';schedule()
 }
 act.format=id=>command(id);
 act.locateIssue=i=>{const r=issues[i].range;use(r);window.scrollBy(0,r.getBoundingClientRect().top-innerHeight/2)};
 act.applyIssue=id=>{const [i,k]=id.split('-'),q=issues[i];replace(q,q.alternatives[k])};
 act.ignoreIssue=i=>{ignored.add(issues[i].key);schedule();use(caret)};
 act.learnIssue=async i=>{const word=canon(issues[i].raw);if(!personalWords().includes(word))(db.dictionary??=[]).push(word);schedule();use(caret);await save()};
 act.addLink=()=>show(head('Insereix','Enllaç')+field('linkLabel','Text',caret?.toString())+field('linkUrl','Adreça HTTPS o mailto:','https://')+primary('insertLink','Insereix'));
 act.insertLink=()=>{const url=val('linkUrl');check(studio.safeLink(url),'Escriu un enllaç HTTPS o mailto: vàlid.');modal.close();command('insertHTML','<a rel="noopener noreferrer" href="'+esc(url)+'">'+esc(val('linkLabel')||url)+'</a>')};
 act.addTable=()=>show(head('Insereix','Taula')+fields(field('nRows','Files',3,'number','min="1" max="30"'),field('nCols','Columnes',2,'number','min="1" max="10"'))+primary('insertTable','Insereix'));
 act.insertTable=()=>{
  const r=+val('nRows'),c=+val('nCols');check(Number.isInteger(r)&&r>=1&&r<=30&&Number.isInteger(c)&&c>=1&&c<=10,'Tria entre 1 i 30 files i entre 1 i 10 columnes.');
  modal.close();command('insertHTML','<table><tbody>'+('<tr>'+'<td><br></td>'.repeat(c)+'</tr>').repeat(r)+'</tbody></table><p><br></p>')
 };
 function insertImage(src,alt){command('insertHTML','<img alt="'+esc(alt)+'" src="'+src+'"><br>')}
 act.addPicture=()=>$('#photoFile').click();
 act.fromDrawing=()=>show(head('Insereix una còpia','Els meus dibuixos','Els canvis posteriors del dibuix no alteraran el document.')+
  row(...(db.drawings||[]).map(d=>btn('pasteDrawing',d.title,d.id)),btn('nav','Ves a Dibuix','drawing')));
 act.pasteDrawing=async id=>{const d=db.drawings.find(x=>x.id===id),src=await drawingTool.png(d);modal.close();insertImage(src,d.title)};
 act.findText=()=>{
  found=null;show(head('Dins del document','Cerca i substitueix','Cerca literal dins de cada paràgraf. Respecta les majúscules.')+
   field('needle','Cerca',caret?.toString())+field('replacement','Substitueix per')+'<div id="match"></div>'+row(primary('nextMatch','Cerca següent'),btn('substitute','Substitueix aquesta')));
  $('#needle').oninput=()=>{found=null;$('#match').textContent=''};$('#needle').focus()
 };
 act.nextMatch=()=>{
  query=val('needle');check(query,'Escriu el text que vols trobar.');const hits=[];
  for(const b of chunks()){
   for(let i=0;(i=b.text.indexOf(query,i))!==-1;i+=query.length){
    const start=b.start+i,end=start+query.length;
    hits.push({start,end,range:interval(b.nodes,start,end),raw:query,context:esc(b.text.slice(Math.max(0,i-35),i))+'<mark>'+esc(query)+'</mark>'+esc(b.text.slice(i+query.length,i+query.length+35)),rev:revision})
   }
  }
  const index=Math.max(0,hits.findIndex(h=>h.start>=(found?.end||0)));found=hits[index];
  $('#match').innerHTML=found?'<p>'+(index+1)+' de '+hits.length+' · '+found.context+'</p>':note('Cap coincidència.')
 };
 act.substitute=()=>{check(found&&found.rev===revision,'Cerca una coincidència abans de substituir.');const v=$('#replacement').value;modal.close();replace(found,v);notify('Canvi aplicat. Pots desfer-lo.')};
 act.openWord=()=>$('#wordInput').click();
 act.printNotes=async()=>{await Promise.all([...paper.querySelectorAll('img')].map(img=>img.decode()));window.print()};
 async function pick(e){
  const f=e.target.files[0],item=work;if(!f)return;e.target.value='';
  try{
   if(e.target.id==='wordInput'){
    notify('Obrint una còpia del DOCX…');const html=await wordFile.read(f);if(work!==item)return;
    await studio.flush();if(work!==item)return;
    const d={id:uid(),title:f.name.replace(/\.docx$/i,'')||'Document',html};db.documents.unshift(d);go('editor',d.id);notify('Còpia importada. Comprova els estils, les llistes i les imatges.')
   }else{const {src}=await studio.picture(f);if(work===item)insertImage(src,f.name)}
  }catch(err){report(err)}
 }
 function init(item){
  work=item;paper=$('#paper');caret=found=null;ignored=new Set();composing=false;
  paper.replaceChildren(safe(work.html).content);paper.oninput=changed;
  paper.oncompositionstart=()=>{composing=true};paper.oncompositionend=()=>{composing=false;changed()};
  paper.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))};
  paper.ondrop=e=>e.preventDefault();paper.onclick=e=>{if(e.target.closest('a'))e.preventDefault()};
  document.addEventListener('selectionchange',remember);$('#liveProof').onchange=schedule;
  for(const el of $$('.workspace .tools button'))el.onmousedown=e=>e.preventDefault();
  $('#blockType').onchange=e=>command('formatBlock',e.target.value);
  $('#letterSize').onchange=e=>command('fontSize',e.target.value);
  $('#photoFile').onchange=$('#wordInput').onchange=pick;
  changed()
 }
 function destroy(){document.removeEventListener('selectionchange',remember);clearTimeout(delay);generation++;clearMarks();paper=work=caret=found=null;issues=[]}
 async function blob(){await Promise.all([...paper.querySelectorAll('img')].map(i=>i.decode()));const root=document.createElement('div');root.append(safe(paper).content);await Promise.all([...root.querySelectorAll('img')].map(img=>img.decode()));return wordFile.write(root)}
 return {html,init,destroy,blob}
})();
