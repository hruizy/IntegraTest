'use strict';
const cali=(()=>{
 const art='./cali.png';
 const messages={
  home:['Soc la Cali. Què et ve de gust repassar?','Pots reprendre el fil des dels tests desats.'],
  cases:['Tria una pregunta oberta i dona espai a la resposta.','Què voldria decidir la persona del cas?'],
  tools:['Pots adaptar cada plantilla a l’encàrrec.'],
  coach:['Gira una targeta després d’intentar recordar-ne la resposta.'],
  resources:['Pots preparar un full de contactes amb les fitxes que seleccionis.','Abans de derivar, confirma el primer pas amb el servei.'],
  library:['Obre un apartat per practicar només aquell contingut.','A Temari pots cercar una paraula dins dels apunts.'],
  classroom:['Les anotacions personals es queden al teu perfil.','Descarrega una còpia per llegir-la sense xarxa.'],
  prepare:['Som-hi! Una pregunta cada vegada.','Pots començar amb un test curt.'],
  quiz:['Pren-te un moment per llegir totes les opcions.','Pots marcar una pregunta per tornar-hi després.'],
  mistake:['Aquest error ens dona una pista de què podem repassar.','La citació et pot ajudar a distingir les opcions.','Pots tornar a practicar aquesta pregunta des de Resultats.'],
  editor:['Les idees ja van agafant forma.','Un títol per apartat et pot ajudar a ordenar els apunts.'],
  drawing:['Fem espai a les idees!','Amb una fletxa pots connectar dos conceptes.'],
  finish:['Bona feina. També et pots regalar una pausa.','Sessió acabada! Pots tornar als resultats quan vulguis.'],
  pet:['Gràcies per la carícia!','Quin caliu!','Una abraçada de capibara.'],
  catala:['Revisa el sentit de la frase abans d’acceptar un canvi.'],
  progress:['Des dels resultats pots repetir les preguntes fallades.']
 };
 let last={},owner,timeout,previous='',lastView='',mistakeAt=0;
 function speak(key,force=false){
  const out=$('#calitext'),list=key==='coach'&&coach.tip()?[coach.tip()]:messages[key];
  if(!out||!list||(!force&&(db.settings.caliQuiet||previous===key)))return;
  if(key==='mistake'&&Date.now()-mistakeAt<15000)return;
  if(key==='mistake')mistakeAt=Date.now();
  previous=key;const i=((last[key]??-1)+1)%list.length;last[key]=i;out.textContent=list[i]
 }
 function render(k){
  if(owner!==pid){owner=pid;last={};previous='';lastView='';mistakeAt=0}
  const el=$('#cali');clearTimeout(timeout);el.hidden=!!db.settings.caliHide;el.className=db.settings.caliStill?'still':'';
  el.innerHTML=el.hidden?'':'<button id="pet" aria-label="Fes una carícia a la Cali"><img src="'+art+'" alt="Cali, la capibara"><span aria-hidden="true">♥</span></button><span id="calitext">Cali</span><button data-action="caliOptions" aria-label="Preferències de la Cali">⋯</button>';
  if(el.hidden)return;
  if(lastView!==k)speak(k);
  lastView=k;
  $('#pet').onclick=()=>{
   clearTimeout(timeout);speak('pet',true);el.classList.remove('hug');void el.offsetWidth;el.classList.add('hug');
   timeout=setTimeout(()=>el.classList.remove('hug'),1100)
  }
 }
 act.caliOptions=()=>show(head('Preferències del perfil','La Cali','La capibara d’IntegraTest et fa companyia sense enviar dades.')+
   toggle('quiet','Redueix els missatges a les carícies',db.settings.caliQuiet)+toggle('still','Desactiva les animacions',db.settings.caliStill)+toggle('hideCali','Amaga la Cali',db.settings.caliHide)+note('Pots tornar a mostrar-la des de Dades. Es respecta el moviment reduït del dispositiu.')+primary('saveCali','Desa les preferències'));
 act.saveCali=async()=>{
  Object.assign(db.settings,{caliHide:checked('hideCali'),caliQuiet:checked('quiet'),caliStill:checked('still')});
  await save();modal.close();render(page)
 };
 return {render,speak}
})();
