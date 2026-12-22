'use strict';
// Subconjunt WordprocessingML per intercanviar apunts. No executa macros ni resol enllaços externs.
const wordFile=(()=>{
 const ns='http://schemas.openxmlformats.org/',office=ns+'officeDocument/2006/relationships',xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',mime='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
 const sizes=[0,8,10,12,14,18,24,36],header='xmlns:w="'+ns+'wordprocessingml/2006/main"';
 const size=pt=>sizes.slice(1).reduce((a,b)=>Math.abs(a-pt)<Math.abs(b-pt)?a:b);
 const clean=t=>esc(t.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,''));
 function write(root){
  const zip=new JSZip(),rels=[];
  const relations=items=>xml+'<Relationships xmlns="'+ns+'package/2006/relationships">'+items.join('')+'</Relationships>';
  function rel(type,path,external=false){
   const id='rId'+(rels.length+1);
   rels.push('<Relationship Id="'+id+'" Type="'+office+'/'+type+'" Target="'+clean(path)+'"'+(external?' TargetMode="External"':'')+'/>');return id
  }
  zip.file('_rels/.rels',relations(['<Relationship Id="rId1" Type="'+office+'/officeDocument" Target="word/document.xml"/>']));
  zip.file('[Content_Types].xml',xml+'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="'+mime+'.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
  rel('styles','styles.xml');
  zip.file('word/styles.xml',xml+'<w:styles '+header+'>'+[1,2,3].map(i=>'<w:style w:type="paragraph" w:styleId="Heading'+i+'"><w:name w:val="heading '+i+'"/><w:pPr><w:outlineLvl w:val="'+(i-1)+'"/></w:pPr><w:rPr><w:b/><w:sz w:val="'+[0,40,32,28][i]+'"/></w:rPr></w:style>').join('')+'</w:styles>');
  function picture(n){
   const ext=n.src.startsWith('data:image/jpeg')?'jpeg':'png',i=rels.length,path='media/image'+i+'.'+ext;
   zip.file('word/'+path,n.src.split(',')[1],{base64:true});
   const id=rel('image',path),ratio=Math.min(1,570/(n.naturalWidth||570),800/(n.naturalHeight||300));
   const dim='cx="'+Math.round((n.naturalWidth||570)*9525*ratio)+'" cy="'+Math.round((n.naturalHeight||300)*9525*ratio)+'"';
   return '<w:r><w:drawing><wp:inline><wp:extent '+dim+'/><wp:docPr id="'+i+'" name="Imatge '+i+'" descr="'+clean(n.alt)+'"/><a:graphic><a:graphicData uri="'+ns+'drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+i+'" name="Imatge"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+id+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext '+dim+'/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'
  }
  function inline(n,props=''){
   if(n.nodeType===3)return '<w:r><w:rPr>'+props+'</w:rPr><w:t xml:space="preserve">'+clean(n.data).replace(/\n/g,'</w:t><w:br/><w:t xml:space="preserve">')+'</w:t></w:r>';
   if(n.tagName==='IMG')return picture(n);
   if(n.tagName==='BR')return '<w:r><w:br/></w:r>';
   props+=({B:'<w:b/>',STRONG:'<w:b/>',I:'<w:i/>',EM:'<w:i/>',U:'<w:u w:val="single"/>',A:'<w:u w:val="single"/><w:color w:val="006554"/>'})[n.tagName]||'';
   if(n.tagName==='FONT')props+='<w:sz w:val="'+(2*sizes[n.size])+'"/>';
   const content=[...n.childNodes].map(x=>inline(x,props)).join('');
   return n.tagName==='A'?'<w:hyperlink r:id="'+rel('hyperlink',n.href,true)+'">'+content+'</w:hyperlink>':content
  }
  function paragraph(n,runs){
   const align=n?.getAttribute('align'),h=n?.tagName?.match(/^H([123])$/)?.[1];
   return '<w:p><w:pPr>'+(h?'<w:pStyle w:val="Heading'+h+'"/>':'')+(align?'<w:jc w:val="'+(align==='justify'?'both':align)+'"/>':'')+'</w:pPr>'+runs+'</w:p>'
  }
  function blocks(node){
   let result='',runs='';
   function finish(){if(runs)result+=paragraph(node,runs);runs=''}
   for(const n of node.childNodes){
    if(n.nodeType!==1||!n.matches('p,div,h1,h2,h3,ol,ul,table')){runs+=inline(n);continue}
    finish();
    if(n.matches('ol,ul'))result+=[...n.children].map((li,i)=>paragraph(li,inline(document.createTextNode(n.tagName==='OL'?(i+1)+'. ':'• '))+inline(li))).join('');
    else if(n.tagName==='TABLE'){
     const borders=['top','bottom','left','right','insideH','insideV'].map(k=>'<w:'+k+' w:val="single" w:sz="4"/>').join('');
     result+='<w:tbl><w:tblPr><w:tblBorders>'+borders+'</w:tblBorders></w:tblPr><w:tblGrid>'+[...n.rows[0]?.cells||[]].map(()=>'<w:gridCol/>').join('')+'</w:tblGrid>'+[...n.rows].map(tr=>'<w:tr>'+[...tr.cells].map(td=>'<w:tc>'+(blocks(td)||'<w:p/>')+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>'
    }else result+=n.querySelector('p,div,ul,ol,table,h1,h2,h3')?blocks(n):paragraph(n,inline(n))
   }
   finish();return result
  }
  zip.file('word/document.xml',xml+'<w:document '+header+' xmlns:r="'+office+'" xmlns:wp="'+ns+'drawingml/2006/wordprocessingDrawing" xmlns:a="'+ns+'drawingml/2006/main" xmlns:pic="'+ns+'drawingml/2006/picture"><w:body>'+blocks(root)+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:body></w:document>');
  zip.file('word/_rels/document.xml.rels',relations(rels));
  return zip.generateAsync({type:'blob',compression:'DEFLATE',mimeType:mime})
 }
 async function read(file){
  check(file.size<=20*1024*1024&&/\.docx$/i.test(file.name),'Cal un DOCX de fins a 20 MiB.');
  const zip=await JSZip.loadAsync(await file.arrayBuffer());let remaining=40000000;
  async function entry(path,fmt){
   const f=zip.file(path);check(f&&(remaining-=f._data.uncompressedSize)>=0,'DOCX incomplet o massa gran.');
   return f.async(fmt)
  }
  async function parse(path){
   const text=await entry(path,'string');check(!/<!DOCTYPE/i.test(text));
   const doc=new DOMParser().parseFromString(text,'application/xml');check(!doc.querySelector('parsererror'),'XML malmès.');return doc
  }
  const doc=await parse('word/document.xml'),rels=new Map(),pics=new Map(),path='word/_rels/document.xml.rels';
  if(zip.file(path))for(const r of (await parse(path)).documentElement.children)rels.set(r.getAttribute('Id'),r.getAttribute('Target'));
  const all=(n,k)=>Array.from(n.getElementsByTagNameNS('*',k)),first=(n,k)=>all(n,k)[0],attr=(n,k='val')=>n&&[...n.attributes].find(a=>a.localName===k)?.value;
  for(const n of all(doc,'blip')){
   const id=attr(n,'embed'),name=rels.get(id);if(pics.has(id)||!/^media\/[\w.-]+\.(png|jpe?g)$/i.test(name))continue;
   const data=await entry('word/'+name,'base64');pics.set(id,'data:image/'+(/png$/i.test(name)?'png':'jpeg')+';base64,'+data)
  }
  function format(n){
   const k=n.localName;
   if(k==='t')return esc(n.textContent);
   if(k==='br')return '<br>';if(k==='tab')return '    ';
   if(k==='drawing'){const src=pics.get(attr(first(n,'blip'),'embed'));return src?'<img alt="'+esc(attr(first(n,'docPr'),'descr')||'Imatge')+'" src="'+src+'">':'[Imatge no admesa]'}
   if(!['body','p','hyperlink','r','tbl','tr','tc','sdt','sdtContent','ins'].includes(k))return '';
   let content=[...n.children].map(format).join('');
   const tag={tbl:'table',tr:'tr',tc:'td'}[k];if(tag)return '<'+tag+'>'+content+'</'+tag+'>';
   if(k==='r'){
    for(const key of ['b','i','u']){const el=first(n,key);if(el&&!['false','0','none'].includes(attr(el)))content='<'+key+'>'+content+'</'+key+'>'}
    const pt=Number(attr(first(n,'sz')))/2;if(pt>0)content='<font size="'+sizes.indexOf(size(pt))+'">'+content+'</font>'
   }
   if(k==='hyperlink'){const href=rels.get(attr(n,'id'));if(studio.safeLink(href))content='<a href="'+esc(href)+'">'+content+'</a>'}
   if(k==='p'){
    const h=attr(first(n,'pStyle'))?.match(/^(?:heading|ttol|ttulo|title|títol|título)\s*([123])$/i)?.[1],t=h?'h'+h:'p';
    let a=attr(first(n,'jc'));if(a==='both')a='justify';
    return '<'+t+(['left','center','right','justify'].includes(a)?' align="'+a+'"':'')+'>'+(first(n,'numPr')?'• ':'')+(content||'<br>')+'</'+t+'>'
   }
   return content
  }
  const body=first(doc,'body');check(body,'Falta el cos del document.');const html=format(body);
  check(html,'Sense contingut compatible.');return html
 }
 return {read,write}
})();
