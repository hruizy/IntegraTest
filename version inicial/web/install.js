'use strict';
let installEvent,cacheState=location.protocol==='file:'?'HTML local':'Preparant l’accés sense xarxa…';
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function updateAvailability(){
 $('#status').textContent=!navigator.onLine&&cacheState==='Preparat sense xarxa'?'Sense xarxa · Preparat':(navigator.onLine?'':'Sense xarxa · ')+cacheState;
 const label=$('#installHelp');if(label)label.textContent=installed()?'Aplicació instal·lada':'Instal·la l’aplicació';
 if($('#installNow'))$('#installNow').hidden=installed()||!installEvent
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;updateAvailability()});
window.addEventListener('appinstalled',()=>{installEvent=null;notify('IntegraTest s’ha instal·lat.');updateAvailability()});
act.installGuide=()=>{
 show(head('IntegraTest · 2n','Afegeix la icona','Obre l’enllaç al navegador habitual. Si ets dins d’una aplicació de missatges, obre’l al navegador del dispositiu.')+
 note(cacheState)+
 '<button class="primary" data-action="installApp" id="installNow" hidden>Instal·la ara</button>'+
 (installed()?note('Ja has obert l’aplicació des de la icona.'):'')+
 '<h3>Android · Chrome</h3><p>Obre el menú de tres punts. Tria «Instal·la» o «Afegeix a la pantalla d’inici» i confirma.</p>'+
 '<h3>iPhone i iPad · Safari</h3><p>Toca «Comparteix», després «Afegeix a la pantalla d’inici». Si apareix «Obre com a app web», activa-ho i toca «Afegeix».</p>'+
 '<h3>Ordinador · Chrome o Edge</h3><p>Busca la icona d’instal·lació a la barra d’adreces. A Chrome també pot aparèixer a «Desa i comparteix». A Edge cerca «Aplicacions» dins del menú d’eines i tria instal·lar el lloc.</p>'+
 '<p>Si no apareix l’opció, desa un marcador. Les opcions depenen del sistema i del navegador.</p>'+
 note('Obre la icona una vegada amb internet, entra al grup si cal i espera «Preparat sense xarxa». Descarrega els documents que vulguis. Algunes instal·lacions tenen un espai de dades propi. Fes una còpia del perfil a Dades abans de canviar de navegador o dispositiu.')+
 row(btn('nav','Entra al grup','classroom'),btn('nav','Còpia del perfil','settings')));
 updateAvailability()
};
act.installApp=async()=>{
 if(!installEvent)return act.installGuide();
 const e=installEvent;installEvent=null;updateAvailability();await e.prompt();
 const choice=await e.userChoice;if(choice.outcome==='accepted')modal.close()
};
async function prepareOffline(){
 for(const event of ['offline','online'])window.addEventListener(event,()=>{
  updateAvailability();
  if(page==='classroom'&&!modal.open&&!busy){
   if(!navigator.onLine)go('classroom');
   else $('#classStatus').innerHTML=note('Torna a haver-hi xarxa. Actualitza la llista i revisa les pujades pendents.')
  }
 });
 updateAvailability();
 if(location.protocol==='file:')return;
 if(!('serviceWorker' in navigator)){cacheState='Aquest navegador no permet preparar la cau';updateAvailability();return}
 try{
  const sw=navigator.serviceWorker;
  if(sw.controller)sw.addEventListener('controllerchange',()=>{cacheState='Actualització disponible · torna a obrir quan acabis';updateAvailability()});
  const reg=await sw.getRegistration()||await sw.register('./sw.js');
  const timeout=ms=>new Promise((_,no)=>setTimeout(()=>no(Error('Cau pendent')),ms));
  const ready=await Promise.race([sw.ready,timeout(18000)]);
  const channel=new MessageChannel();
  const reply=new Promise(ok=>channel.port1.onmessage=e=>ok(e.data));
  ready.active.postMessage('offline-status',[channel.port2]);
  const full=await Promise.race([reply,timeout(5000)]);
  cacheState=full?'Preparat sense xarxa':'Cau incompleta · torna a connectar-te';
  const noticeUpdate=()=>{if(reg.waiting){cacheState='Actualització disponible · tanca i torna a obrir';updateAvailability()}};
  reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',()=>setTimeout(noticeUpdate,0)));
  noticeUpdate();
  if(navigator.onLine&&sw.controller)reg.update().catch(()=>{})
 }catch{cacheState='Cau pendent · obre amb internet'}
 updateAvailability()
}
