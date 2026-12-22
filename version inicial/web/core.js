'use strict';
const DATE='2026-12-15',uid=()=>crypto.randomUUID(),norm=x=>x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\d]+/gu,' ').trim();
const check=(v,msg='Format no vàlid')=>{if(!v)throw Error(msg)};
const unique=a=>new Set(a).size===a.length, text=x=>typeof x==='string'&&x.trim().length>0;
const hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',typeof b==='string'?new TextEncoder().encode(b):b))].map(x=>x.toString(16).padStart(2,'0')).join('');
const idok=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,90}$/.test(x)&&!(x in Object.prototype);
const difficulties=['Fàcil','Mitjana','Difícil'];
function shuffle(arr){
 const a=arr.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
function similar(a,b){
 const s=new Set(norm(a).split(' ')),t=new Set(norm(b).split(' '));
 return [...s].filter(x=>t.has(x)).length/new Set([...s,...t]).size>=.85
}
function validQ(q,docs){
 const d=docs.find(d=>d.id===q.doc),s=d?.parts.find(x=>x.id===q.part);
 check(idok(q.id)&&s&&[q.ask,q.goal,q.quote,q.topic].every(text)&&d.code===q.code&&d.version===q.version,'Falten camps o la font no correspon a la versió indicada.');
 check(q.quote.trim().length>=8&&s.body.includes(q.quote),'El fragment de suport ha de ser literal i pertànyer a l’apartat.');
 check(difficulties.includes(q.level)&&Array.isArray(q.opts)&&q.opts.length===4,'Cal una dificultat vàlida i quatre opcions.');
 check(q.opts.every(o=>idok(o.id)&&text(o.label)&&text(o.why))&&unique(q.opts.map(o=>o.id))&&unique(q.opts.map(o=>norm(o.label)))&&q.opts.filter(o=>o.id===q.key).length===1,'Opcions repetides, clau ambigua o justificacions incompletes.');
 check(!q.opts.some(o=>/^(totes|cap|todas|ninguna) (les|las|de)/i.test(o.label)),'Revisa les opcions globals.');
}
async function seed(){
 let docs=[],bank=[];
 for(const [i,m] of MAP.entries()){
 const parts=[{id:'map'+m.code,title:'Mapa curricular · '+m.code,body:m.name+'\n'+m.hours+' h al centre · '+m.work+' h a l’empresa\n'+(m.ra.length?'Síntesi dels mínims estatals. Mostra del criteri a de cada RA. Font F'+m.src+' · '+SOURCES[m.src][0]+'\n\n'+m.ra.map(([r,a],j)=>'RA '+(j+1)+' · '+r+'\nCriteri a) '+a).join('\n\n'):'Contingut i criteris pendents de la programació del centre.')+(m.units.length?'\n\nBlocs IOC (orientatius)\n'+m.units.join('\n'):'')}];
 if(CASES[i]){const [title,scenario,analysis]=CASES[i];parts.push({id:'cas'+m.code,title:'Cas guiat · '+title,body:scenario+'\n\nProposta de raonament\n'+analysis})}
 const d={id:'it'+m.code,code:m.code,title:m.name,parts,version:'IT-1.0',author:'IntegraTest',date:DATE,license:'CC BY 4.0 · síntesi pròpia',refs:m.refs,public:true,tags:'CFGS · SCC0',unit:'Guia de repàs'};
 for(const [j,block] of LESSONS.slice(i*2,i*2+2).entries()){
 const [[title,summary],...terms]=block;
 const p={id:'u'+m.code+j,title,body:summary+'\n\n'+terms.map(([label,def])=>label+' · '+def).join('\n\n')};parts.push(p);
 terms.forEach(([term,def,ask],k)=>{
 const clue=CLUES[i*2+j][k];const opts=terms.map(([label,why],n)=>({id:'c'+n,label,why:n===k?def+' La dada clau és '+clue+'.':why+' Aquí es demana identificar '+clue+'.'})).filter((_,n)=>n!==(k+2)%5);
 bank.push({id:p.id+'q'+k,ask,opts,key:'c'+k,goal:'Reconèixer i distingir «'+term+'»',topic:title,level:'Mitjana',doc:d.id,part:p.id,code:d.code,version:d.version,quote:term+' · '+def,state:'active',issues:'',review:'Original · validació estructural',public:true})
 })
 }
 d.hash=await hash(JSON.stringify(parts));indexDoc(d);docs.push(d)
 }
 bank.forEach(q=>validQ(q,docs));
 return {schema:1,rev:0,docs,bank,modules:MAP.map(m=>({...m,alias:'',year:''})),plans:[],history:[],flags:[],repeat:{},conflicts:[],settings:{name:'Estudiant',centre:'',year:'2026-2027',plan:'Catalunya · SCC0 · desplegament 2024 (provisional)',size:100}}
}
function indexDoc(d){d.index=d.parts.map(p=>norm([d.title,d.tags,d.unit,d.code,p.title,p.body].join(' ')))}
function score(s){
 const items=s.qs.filter(q=>!s.void.includes(q.id)),n=items.length;
 const ok=items.filter(q=>s.answers[q.id]===q.key).length,blank=items.filter(q=>!s.answers[q.id]).length,fail=n-ok-blank;
 return {ok,fail,blank,n,grade:n?Math.max(s.plan.floor,10*(ok-fail*s.plan.penalty)/n).toFixed(2):'—'}
}
function eligible(db,p){
 const selected=new Set(p.parts.map(t=>t.id)),blocked=new Set(db.conflicts.filter(c=>!c.resolution).flatMap(c=>c.ids));
 return db.bank.filter(q=>q.state==='active'&&!blocked.has(q.part)&&!p.excluded.includes(q.part)&&
 (!p.codes.length||p.codes.includes(q.code))&&(p.general||(p.expand&&q.doc==='it'+q.code&&(!p.codes.length?p.parts.some(t=>db.docs.find(d=>d.parts.some(a=>a.id===t.id))?.code===q.code):true))||selected.has(q.part))&&
 (!p.topic||q.topic===p.topic)&&(p.level==='Totes'||q.level===p.level)&&(!p.review|| (p.review==='flags'?db.flags.includes(q.id):p.review==='errors'?db.repeat[q.id]?.wrong:db.repeat[q.id]?.due<=Date.now())))
}
function draw(db,p){
 const pool=eligible(db,p),groups=new Map(),res=[];
 for(const q of shuffle(pool)){
 let g=groups.get(q.part);if(!g){let t=p.parts.find(t=>t.id===q.part);g={q:[],used:0,w:t?.w||1,extra:!p.general&&!t};groups.set(q.part,g)}
 g.q.push(q)
 }
 while(res.length<p.count){
 const g=[...groups.values()].filter(g=>g.q.length).sort((a,b)=>a.used/a.w-b.used/b.w)[0];if(!g)break;
 const q=structuredClone(g.q.pop());g.used++;q.extra=g.extra;q.opts=shuffle(q.opts);res.push(q)
 }
 return shuffle(res)
}
function validateDB(x){
 check(x.schema===1&&[x.docs,x.bank,x.modules,x.plans,x.history,x.flags,x.conflicts].every(Array.isArray)&&x.repeat&&text(x.settings?.name)&&Number.isFinite(x.settings.size));
 for(let a of [x.docs,x.bank,x.modules,x.plans])check(unique(a.map(o=>o.id||o.code)),'Identificador duplicat');
 check(x.modules.every(m=>idok(m.code)&&text(m.name)&&Number.isFinite(m.hours)&&Number.isFinite(m.work)&&Array.isArray(m.ra)&&Array.isArray(m.refs)));
 const all=x.docs.flatMap(d=>d.parts);check(unique(all.map(p=>p.id))&&all.every(p=>idok(p.id)&&text(p.title)&&typeof p.body==='string'));
 x.docs.forEach(d=>check(idok(d.id)&&text(d.title)&&text(d.version)&&x.modules.some(m=>m.code===d.code)&&Array.isArray(d.refs)&&d.refs.every(i=>Number.isInteger(i)&&SOURCES[i])&&d.parts.length&&(!d.raw||/^data:application\/octet-stream;base64,[\w+/=]+$/.test(d.raw))));
 x.bank.forEach(q=>{validQ(q,x.docs);check(['active','pending','hold','retired'].includes(q.state))});
 for(let p of [...x.plans,...x.history.map(s=>s.plan),...(x.session?[x.session.plan]:[])])check(idok(p.id)&&Array.isArray(p.codes)&&p.parts.every(t=>all.some(a=>a.id===t.id)&&t.w>0)&&Array.isArray(p.excluded)&&Number.isFinite(p.penalty)&&Number.isFinite(p.floor)&&Number.isInteger(p.count)&&p.count>0&&Number.isFinite(p.minutes));
 for(const key of ['documents','drawings'])if(x[key]!==undefined){
  const items=x[key];
  check(Array.isArray(items)&&unique(items.map(w=>w.id))&&items.every(w=>idok(w.id)&&text(w.title)&&(key==='documents'?typeof w.html==='string':Array.isArray(w.objects)&&w.objects.every(o=>drawingTool.valid(o)))),'Revisa els documents i dibuixos de la còpia.')
 }
 if(typeof simulator!=='undefined')validateExtras(x);
 check(x.dictionary===undefined||(Array.isArray(x.dictionary)&&x.dictionary.every(text)),'Diccionari personal no vàlid.');
 const completed=x.history.flatMap(s=>s.original?[s,s.original]:[s]);
 for(const s of x.history)if(s.original)check(Array.isArray(s.changes)&&s.changes.every(c=>s.qs[c.index]&&text(c.reason)&&c.before&&c.after),'Registre de revisions incomplet.');
 for(let s of [...completed,...(x.session?[x.session]:[])]){check(s.qs.length&&s.qs[s.at]&&Array.isArray(s.void)&&s.answers);s.qs.forEach(q=>validQ(q,x.docs));if(completed.includes(s)){const v=score(s);check(Object.keys(v).every(k=>s.result[k]===v[k]),"Puntuació inconsistent.")}}
 check(Object.entries(x.repeat).every(([k,r])=>idok(k)&&Number.isInteger(r.streak)&&Number.isFinite(r.due)));check(x.conflicts.every(c=>Array.isArray(c.ids)&&c.ids.every(id=>all.some(a=>a.id===id))));
}
async function envelope(type,data){
 return {format:'IntegraTest/1',type,data,sha256:await hash(JSON.stringify(data))}
}
async function unbox(obj){
 check(obj?.format==='IntegraTest/1'&&['backup','share'].includes(obj.type)&&obj.sha256===await hash(JSON.stringify(obj.data)),'El paquet és incomplet, incompatible o ha canviat.');
 if(obj.type==='backup')validateDB(obj.data);
 else check(Array.isArray(obj.data.docs)&&Array.isArray(obj.data.bank)&&Array.isArray(obj.data.modules));
 for(let d of obj.data.docs){
 check(!d.raw||obj.type==="backup","Els paquets compartits no poden incloure originals.");check(d.hash===await hash(d.raw?await (await fetch(d.raw)).arrayBuffer():JSON.stringify(d.parts)),'Empremta incorrecta de '+d.title)
 }
 obj.data.docs.forEach(indexDoc);return obj.data
}
function toData(buf){return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(new Blob([buf],{type:'application/octet-stream'}))})}
async function extract(file){
 check(file.size>0&&file.size<=20*1024*1024,'Fitxer buit o de més de 20 MiB.');
 const buf=await file.arrayBuffer(),raw=await toData(buf),digest=await hash(buf),ext=file.name.split('.').pop().toLowerCase(),parts=[],warnings=[];
 function add(title,body){if(!body.trim())warnings.push(title+' sense text. Pot requerir OCR.');if(/\uFFFD|\t.*\t| {5}|\|.*\|/.test(body))warnings.push(title+' · comprova caràcters, taules i ordre.');parts.push({id:uid(),title,body,origin:title})}
 if(ext==='pdf'){
 const pdf=await import('./lib/pdf.min.mjs');pdf.GlobalWorkerOptions.workerSrc='./lib/pdf.worker.min.mjs';
 const doc=await pdf.getDocument({data:new Uint8Array(buf),isEvalSupported:false,useSystemFonts:true}).promise;
 check(doc.numPages<=500,'Màxim 500 pàgines.');warnings.push('PDF · revisa columnes, taules i ordre de lectura.');
 try{for(let n=1;n<=doc.numPages;n++){
 const pg=await doc.getPage(n);const c=await pg.getTextContent();add('Pàgina '+n,c.items.map(t=>(t.str||'')+(t.hasEOL?'\n':' ')).join('').trim());pg.cleanup()
 }}finally{await doc.destroy()}
 }else if(['docx','pptx'].includes(ext)){
 const zip=await JSZip.loadAsync(buf);const word=ext==='docx';
 const names=Object.keys(zip.files).filter(f=>word?f==='word/document.xml':/^ppt\/slides\/slide\d+\.xml$/.test(f)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
 check(names.length&&names.length<=500&&names.reduce((n,f)=>n+zip.files[f]._data.uncompressedSize,0)<40000000,'Fitxer Office no admès o massa gran.');
 for(const f of names){
 const xml=await zip.file(f).async('string');check(!/<!DOCTYPE/i.test(xml));
 const doc=new DOMParser().parseFromString(xml,'application/xml');check(!doc.querySelector('parsererror'),'XML malmès');
 if(doc.getElementsByTagNameNS('*','tbl').length)warnings.push('Taula detectada. Revisa les files i les columnes.');
 let lines=[...doc.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','t')].map(t=>t.textContent).join(''));
 if(word){let chunks=[''];for(let l of lines){if(chunks.at(-1).length+l.length>2400&&chunks.at(-1))chunks.push('');chunks[chunks.length-1]+=l+'\n'}chunks.forEach((c,i)=>add('Bloc '+(i+1),c.trim()))}
 else add('Diapositiva · '+f.split('/').pop(),lines.join('\n'))
 }
 }else if(['txt','md','markdown'].includes(ext)){
 let str=new TextDecoder().decode(buf);if(str.includes('�')){warnings.push('Possible codificació antiga. Revisa els accents.');str=new TextDecoder('windows-1252').decode(buf)}
 str.split(/(?=^#{1,6}\s)|\f/m).forEach((b,i)=>add(b.match(/^#+\s+(.+)/)?.[1]||'Apartat '+(i+1),b.trim()))
 }else if(['png','jpg','jpeg','webp'].includes(ext)){warnings.push('Imatge sense OCR integrat. Transcriu-la abans de desar.');add('Imatge','')}
 else throw Error('Format desconegut. Utilitza PDF, DOCX, PPTX, TXT, MD o imatge.');
 return {raw,hash:digest,filename:file.name,title:file.name,parts,warnings}
}
