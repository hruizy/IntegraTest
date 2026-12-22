'use strict';
const drawingTool=(()=>{
 const W=1200,H=800;
 const modes={pen:'Llapis',erase:'Goma',line:'Línia',arrow:'Fletxa',rect:'Rectangle',ellipse:'Cercle',text:'Text',select:'Selecciona',pan:'Mou el llenç'};
 let canvas,work,images,tool,gesture,selected,back,forward,zoom,waiting;
 const html=()=>'<div class="tools" role="group" aria-label="Eines de dibuix">'+Object.entries(modes).map(([v,t])=>btn('drawMode',t,v)).join('')+
  field('ink','Color','#006554','color')+field('weight','Gruix',5,'range','min="1" max="40"')+'<output id="thick">5 px</output></div>'+
  '<div class="tools">'+btn('drawUndo','Desfés')+btn('drawRedo','Refés')+btn('textEdit','Edita text')+btn('removeObject','Elimina selecció')+
  btn('drawPhoto','Importa imatge')+'<input type="file" id="drawImage" accept="image/png,image/jpeg,image/webp" hidden>'+
  btn('lessZoom','Allunya')+'<output id="zoomLevel"></output>'+btn('moreZoom','Apropa')+btn('fitCanvas','Ajusta')+btn('emptyCanvas','Neteja')+'</div>'+
  '<p id="drawHelp" class="sub"></p><div class="canvasWrap"><canvas id="board" width="'+W+'" height="'+H+'" tabindex="0" aria-label="Llenç. En mode de selecció, prem Tab per arribar a la llista d’elements i utilitza les fletxes al llenç per moure la selecció."></canvas></div>'+
  '<div class="filebar">'+select('objectList','Elements',[])+row(primary('exportWork','Desa PNG'),btn('sendDrawing','Insereix als apunts'))+'</div>';
 function valid(o){
  return o&&Object.hasOwn(modes,o.kind)&&!['select','pan'].includes(o.kind)&&[o.x,o.y,o.w,o.h,o.width].every(n=>Number.isFinite(n)&&Math.abs(n)<100000)&&
   /^#[\da-f]{6}$/i.test(o.color)&&(!['pen','erase'].includes(o.kind)||Array.isArray(o.points)&&o.points.length&&o.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))&&(o.kind!=='text'||text(o.text))
   ||!!(o&&o.kind==='image'&&[o.x,o.y,o.w,o.h].every(Number.isFinite)&&typeof o.src==='string'&&studio.raster.test(o.src))
 }
 function bounds(o){return {x:Math.min(o.x,o.x+o.w),y:Math.min(o.y,o.y+o.h),w:Math.abs(o.w),h:Math.abs(o.h)}}
 function paint(ctx,o,assets){
  const {x,y,w,h,kind}=o;
  ctx.save();ctx.translate(x,y);ctx.strokeStyle=ctx.fillStyle=kind==='erase'?'white':o.color;ctx.lineWidth=o.width||1;ctx.lineJoin=ctx.lineCap='round';ctx.beginPath();
  if(kind==='image'){const img=assets.get(o.src);if(img)ctx.drawImage(img,0,0,w,h)}
  else if(kind==='pen'||kind==='erase'){
   ctx.moveTo(0,0);for(const p of o.points)ctx.lineTo(...p);
   if(o.points.length<2)ctx.lineTo(.1,0);ctx.stroke()
  }else if(kind==='rect')ctx.strokeRect(0,0,w,h);
  else if(kind==='ellipse'){ctx.ellipse(w/2,h/2,Math.abs(w/2),Math.abs(h/2),0,0,Math.PI*2);ctx.stroke()}
  else if(kind==='text'){
   const lines=o.text.split('\n'),step=h/lines.length;
   ctx.font='600 '+Math.max(1,step*.8)+'px system-ui';ctx.textBaseline='top';
   lines.forEach((s,i)=>ctx.fillText(s,0,i*step,w))
  }else{
   ctx.moveTo(0,0);ctx.lineTo(w,h);
   if(kind==='arrow'){const a=Math.atan2(h,w),len=Math.min(Math.hypot(w,h)*.55,20+o.width*2);
    for(const delta of [-.5,.5]){ctx.moveTo(w,h);ctx.lineTo(w-Math.cos(a+delta)*len,h-Math.sin(a+delta)*len)}
   }
   ctx.stroke()
  }
  ctx.restore()
 }
 function paintAll(c,doc,assets){
  const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,W,H);for(const o of doc.objects)paint(ctx,o,assets)
 }
 const scale=()=>W/canvas.getBoundingClientRect().width;
 const active=()=>work.objects[selected];
 function render(){
  paintAll(canvas,work,images);
  const o=active();if(!o||tool!=='select')return;
  const {x,y,w,h}=bounds(o),ctx=canvas.getContext('2d'),s=scale();
  ctx.save();ctx.strokeStyle='#1742cc';ctx.fillStyle='white';ctx.lineWidth=2*s;ctx.setLineDash([6*s,5*s]);
  ctx.strokeRect(x-2*s,y-2*s,w+4*s,h+4*s);ctx.setLineDash([]);
  ctx.fillRect(x+w-7*s,y+h-7*s,14*s,14*s);ctx.strokeRect(x+w-7*s,y+h-7*s,14*s,14*s);ctx.restore()
 }
 function refresh(){
  $('#objectList').innerHTML='<option value="-1">Cap selecció</option>'+work.objects.map((o,i)=>'<option value="'+i+'">'+(i+1)+' · '+esc(o.kind==='text'?o.text.slice(0,40):modes[o.kind]||'Imatge')+'</option>').join('');
  $('#objectList').value=String(selected);
  for(const [k,v] of Object.entries({drawUndo:!back.length,drawRedo:!forward.length,removeObject:!active(),textEdit:active()?.kind!=='text'}))$('[data-action='+k+']').disabled=v;
  render()
 }
 function mode(k,idx=-1){
  tool=k;selected=idx;
  for(const b of $$('[data-action=drawMode]'))b.setAttribute('aria-pressed',String(b.dataset.id===tool));
  canvas.style.cursor=k==='select'?'move':k==='pan'?'grab':'crosshair';
  $('#drawHelp').textContent=k==='pan'?'Desplaça la vista amb el dit o el ratolí quan hagis ampliat el llenç.':k==='select'?'Arrossega un element o el quadrat blau per canviar-ne la mida. Al llenç, usa les fletxes per moure’l.':k==='text'?'Toca el punt on vols escriure.':k==='erase'?'La goma pinta en blanc. Per treure un element sencer, selecciona’l i prem Elimina selecció.':k==='ellipse'?'Arrossega per dibuixar un cercle. Amb Selecciona també pots fer-ne una el·lipse.':'Arrossega per dibuixar. Pots moure i redimensionar cada element amb Selecciona.';
  refresh()
 }
 function commit(before){
  back.push(before);if(back.length>45)back.shift();forward=[];studio.change();refresh()
 }
 function undo(from,to){
  if(!from.length||gesture)return;
  to.push(work.objects);work.objects=from.pop();selected=-1;studio.change();refresh()
 }
 function point(e){
  const r=canvas.getBoundingClientRect();return [Math.max(0,Math.min(W,Math.round((e.clientX-r.left)*W/r.width))),Math.max(0,Math.min(H,Math.round((e.clientY-r.top)*H/r.height)))]
 }
 function hit(o,x,y){
  const b=bounds(o),pad=6*scale()+(o.width||0)/2;
  if(x<b.x-pad||x>b.x+b.w+pad||y<b.y-pad||y>b.y+b.h+pad)return false;
  if(['image','text','rect','ellipse'].includes(o.kind))return true;
  const pts=o.points||[[0,0],[o.w,o.h]];
  return pts.some(([a,b],i)=>{
   const [c,d]=pts[i+1]||[a,b],dx=c-a,dy=d-b,u=x-o.x-a,v=y-o.y-b;
   const t=Math.max(0,Math.min(1,(u*dx+v*dy)/(dx*dx+dy*dy||1)));return Math.hypot(u-dx*t,v-dy*t)<=pad
  })
 }
 function start(e){
  if(gesture||!e.isPrimary||e.button!==0)return;
  const [x,y]=point(e);canvas.focus({preventScroll:true});
  if(tool==='pan'){
   const wrap=canvas.parentElement;
   gesture={action:'pan',id:e.pointerId,x:e.clientX,y:e.clientY,left:wrap.scrollLeft,top:wrap.scrollTop};
   canvas.setPointerCapture(e.pointerId);return
  }
  if(tool==='text'){waiting={x,y};editText();return}
  const before=work.objects.slice();
  let action='draw';
  if(tool==='select'){
   const b=active()&&bounds(active());
   if(b&&Math.hypot(x-b.x-b.w,y-b.y-b.h)<15*scale())action='resize';
   else{
    selected=before.findLastIndex(o=>hit(o,x,y));refresh();if(!active())return;action='move'
   }
   work.objects[selected]=structuredClone(active())
  }else{
   const o={kind:tool,x,y,w:0,h:0,color:val('ink'),width:+val('weight')};
   if(tool==='pen'||tool==='erase')o.points=[[0,0]];
   selected=work.objects.push(o)-1
  }
  gesture={before,x,y,action,id:e.pointerId};canvas.setPointerCapture(e.pointerId);render()
 }
 function move(e){
  if(!gesture||gesture.id!==e.pointerId)return;
  if(gesture.action==='pan'){
   canvas.parentElement.scrollTo(gesture.left+gesture.x-e.clientX,gesture.top+gesture.y-e.clientY);return
  }
  const [x,y]=point(e),g=gesture,dx=x-g.x,dy=y-g.y,o=active(),old=g.before[selected];
  if(g.action==='move'){
   const b=bounds(old);
   o.x=old.x+Math.max(-b.x,Math.min(W-b.x-b.w,dx));o.y=old.y+Math.max(-b.y,Math.min(H-b.y-b.h,dy))
  }else if(g.action==='resize'){
   const b=bounds(old),w=Math.max(5,Math.min(W-b.x,b.w+dx)),h=Math.max(5,Math.min(H-b.y,b.h+dy));
   o.w=old.w<0?-w:w;o.h=old.h<0?-h:h;
   o.x=b.x+Math.max(0,-o.w);o.y=b.y+Math.max(0,-o.h);
   if(o.points)o.points=old.points.map(([u,v])=>[(old.x-b.x+u)*w/(b.w||1)+b.x-o.x,(old.y-b.y+v)*h/(b.h||1)+b.y-o.y])
  }else if(o.points){
   if(dx!==o.points.at(-1)[0]||dy!==o.points.at(-1)[1])o.points.push([dx,dy])
  }else{
   o.w=dx;o.h=dy;
   if(tool==='ellipse'){const diameter=Math.min(Math.abs(dx),Math.abs(dy));o.w=Math.sign(dx)*diameter;o.h=Math.sign(dy)*diameter}
  }
  render()
 }
 function stop(e){
  if(!gesture||gesture.id!==e.pointerId)return;
  if(e.type==='pointerup')move(e);
  const {before,action}=gesture;gesture=null;if(action==='pan')return;
  const o=active();
  if(action==='draw'&&o.points){
   let l=0,r=0,t=0,b=0;for(const [x,y] of o.points){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
   o.x+=l;o.y+=t;o.w=r-l;o.h=b-t;o.points=o.points.map(([x,y])=>[x-l,y-t])
  }else if(action==='draw'&&!o.w&&!o.h){work.objects=before;selected=-1;refresh();return}
  if(action==='draw')selected=-1;
  commit(before)
 }
 function editText(o){
  show(head('Dibuix','Quadre de text','Escriu una línia per idea. Arrossega el quadrat blau per ajustar la mida.')+area('boxText','Text',o?.text||'')+field('boxSize','Mida',o?Math.round(o.h/o.text.split('\n').length*.8):36,'number','min="10" max="180"')+primary('placeText','Aplica'));$('#boxText').focus()
 }
 act.textEdit=()=>{waiting=null;editText(active())};
 act.placeText=()=>{
  const text=val('boxText'),size=+val('boxSize');check(text&&size>=10&&size<=180,'Escriu el text i tria una mida de 10 a 180.');
  const before=work.objects.slice(),lines=text.split('\n'),ctx=canvas.getContext('2d');ctx.font='600 '+size+'px system-ui';
  const w=Math.min(W,lines.reduce((max,t)=>Math.max(max,ctx.measureText(t).width+5),20)),h=Math.min(H,lines.length*size*1.25);
  const {x,y}=waiting||active(),i=waiting?before.length:selected;
  work.objects[i]={kind:'text',x:Math.min(x,W-w),y:Math.min(y,H-h),w,h,color:waiting?val('ink'):active().color,width:1,text};
  modal.close();mode('select',i);commit(before)
 };
 act.drawMode=k=>mode(k);
 act.drawUndo=()=>undo(back,forward);act.drawRedo=()=>undo(forward,back);
 act.removeObject=()=>{if(!active())return;const before=work.objects.slice();work.objects.splice(selected,1);selected=-1;commit(before)};
 act.emptyCanvas=()=>{if(work.objects.length&&confirm('Vols netejar el llenç? Pots desfer aquesta acció.')){const before=work.objects;selected=-1;work.objects=[];commit(before)}};
 function magnify(percent){
  zoom=Math.max(50,Math.min(percent,400));canvas.style.width=zoom+'%';$('#zoomLevel').textContent=zoom+' %';render()
 }
 act.moreZoom=()=>magnify(zoom+25);act.lessZoom=()=>magnify(zoom-25);act.fitCanvas=()=>magnify(100);
 act.drawPhoto=()=>$('#drawImage').click();
 async function importPhoto(e){
  const file=e.target.files[0],item=work;if(!file)return;e.target.value='';
  try{
   const {src,w,h}=await studio.picture(file),img=await studio.image(src);if(item!==work)return;
   images.set(src,img);const fit=Math.min(W/w,H/h),before=work.objects.slice();
   work.objects.unshift({kind:'image',src,w:w*fit,h:h*fit,x:(W-w*fit)/2,y:(H-h*fit)/2});
   mode('select',0);commit(before);notify('Imatge al fons. Tria el llapis per dibuixar-hi.')
  }catch(err){report(err)}
 }
 async function load(d){
  const map=new Map();
  for(const o of d.objects)if(o.kind==='image'&&!map.has(o.src))map.set(o.src,await studio.image(o.src));
  return map
 }
 async function output(item){
  const c=document.createElement('canvas');c.width=W;c.height=H;
  paintAll(c,item,await load(item));return c
 }
 const png=async item=>(await output(item)).toDataURL('image/png');
 async function blob(){const c=await output(work);return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('No s’ha pogut crear el PNG.')),'image/png'))}
 act.sendDrawing=async()=>{
  await studio.flush();show(head('Insereix una còpia','Tria els apunts','El dibuix s’afegirà al final del document com a imatge.')+row(primary('appendDrawing','+ Document nou','new'),...(db.documents||[]).map(d=>btn('appendDrawing',d.title,d.id))))
 };
 act.appendDrawing=async id=>{
  const src=await png(work);let d=db.documents?.find(x=>x.id===id);
  if(!d){d={id:uid(),title:work.title,html:''};(db.documents??=[]).unshift(d)}
  d.html+='<p><img src="'+src+'" alt="'+esc(work.title)+'"></p><p><br></p>';d.updated=Date.now();
  await save();go('editor',d.id)
 };
 function init(item){
  work=item;images=new Map();canvas=$('#board');back=[];forward=[];selected=-1;gesture=null;
  canvas.onpointerdown=start;canvas.onpointermove=move;canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=stop;
  $('#drawImage').onchange=importPhoto;$('#objectList').onchange=e=>{mode('select',Number(e.target.value));canvas.focus()};
  $('#weight').oninput=e=>$('#thick').textContent=e.target.value+' px';
  canvas.onkeydown=e=>{
   if(gesture)return;
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();return e.shiftKey?act.drawRedo():act.drawUndo()}
   if(!active())return;
   if(e.key==='Delete')return act.removeObject();
   const step=e.shiftKey?10:1,delta={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];if(!delta)return;
   e.preventDefault();const before=work.objects.slice(),o=active(),b=bounds(o);
   work.objects[selected]={...o,x:o.x+Math.max(-b.x,Math.min(W-b.x-b.w,delta[0])),y:o.y+Math.max(-b.y,Math.min(H-b.y-b.h,delta[1]))};commit(before)
  };
  magnify(100);mode('pen');load(item).then(map=>{if(work===item){for(const [k,v] of map)images.set(k,v);render()}}).catch(report)
 }
 function destroy(){canvas=work=images=gesture=back=forward=null}
 return {valid,html,init,destroy,blob,png}
})();
