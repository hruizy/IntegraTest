'use strict';
// Cada cas relaciona dos indicis amb dues parelles de termes del mateix glossari.
// Índexs des de zero: encert A, alternativa A, encert B, alternativa B.
const contrasts=[
 ['Un equip disposa d’una fotografia de les diferències de renda entre grups i d’una sèrie de dades sobre canvis d’estrat de mares a filles. Què ha de mesurar en cada conjunt de dades?',1,2,2,1,'la primera font mostra una jerarquia, sense seguir trajectòries','la segona compara posicions entre generacions'],
 ['En una entrevista es fa una valoració desfavorable abans de conèixer la candidata. Després se li denega el lloc injustificadament per pertànyer a un grup. Com classifiques la valoració i la decisió?',1,0,2,1,'es jutja la candidata per endavant','la decisió produeix un tracte desigual efectiu'],
 ['Una persona ja ha triat ocupació. Ara vol pactar qui farà cada tràmit i quan. Un mes després d’incorporar-se a la feina caldrà revisar els suports. Què cal preparar ara i després?',2,1,4,0,'cal concretar responsabilitats i terminis','la revisió es farà un cop iniciada la feina'],
 ['L’equip ja coneix les tasques de la vacant. Ha de valorar si encaixen amb les preferències de la candidata. Un cop contractada, una companya de torn l’ajuda de manera habitual. Què justifica cada decisió?',1,0,2,3,'cal comparar la persona i les exigències del lloc','l’ajuda prové d’una companya del mateix entorn'],
 ['La família vol representar quins serveis li donen suport i després distribuir les tasques de cuina entre persones i dies. Quins instruments responen als dos encàrrecs?',1,0,3,4,'es volen veure connexions externes','cal fer visible qui assumeix cada tasca i quan'],
 ['L’objectiu és que qui cuida pugui descansar uns dies. Ja hi ha un pla familiar i l’equip vol anotar els canvis observats cada setmana. Quin suport i quin instrument triaries?',2,1,4,3,'la necessitat és un descans temporal de qui cuida','es demanen anotacions periòdiques de fets'],
 ['Una entitat demana la sala cada tarda perquè necessita privacitat. L’altra proposa un espai alternatiu que encara han de debatre. Com classificaries la privacitat i la proposta?',1,0,2,3,'la privacitat motiva la demanda','la proposta encara no té l’acceptació de les parts'],
 ['Una mediadora vol verificar si ha entès el contingut de l’última intervenció. Després vol convertir una acusació en una petició. Quina tècnica convé en cada moment?',1,3,4,2,'cal retornar amb altres paraules un sol missatge','es vol preservar la necessitat i canviar la forma de demanar'],
 ['L’equip distingeix entre practicar una compra simulada i registrar si l’alumne tria l’import correcte. Quin paper té la simulació i quin té l’evidència registrada?',1,0,4,2,'la simulació és la tasca per aprendre','l’elecció observada permet valorar el progrés'],
 ['Cal saber quantes vegades es demana ajuda i, en un episodi concret, en quines circumstàncies es va demanar. Què permet respondre cada pregunta?',3,0,2,1,'es necessita un total i no només la presència','cal descriure el context d’un fet significatiu'],
 ['Per aprendre una rutina s’uneixen passos diferents. Quan la persona ja els domina es redueixen les pistes. Quines estratègies expliquen les dues decisions?',2,1,3,4,'s’enllacen passos d’una seqüència','l’ajuda disminueix a mesura que millora el domini'],
 ['En una estació plena de soroll, una persona distingeix l’avís rellevant. Al cap d’una hora recorda què deia sense tornar-lo a sentir. Què s’avalua en cada moment?',2,1,3,0,'cal filtrar estímuls competidors','es recupera el missatge després d’un interval'],
 ['Per completar frases orals, una persona assenyala amb el dit un símbol en un plafó. Com classifiques la funció respecte a la parla i la dependència de material?',0,1,3,2,'la persona manté la parla i la complementa','el plafó és un suport extern encara que faci servir el dit'],
 ['Les opcions es presenten una rere l’altra. La persona prem un botó quan apareix la desitjada. Quin és el mètode de selecció i quin és el dispositiu que confirma la tria?',2,3,3,2,'les opcions apareixen successivament','la pulsació activa la funció de confirmació'],
 ['Es vol estudiar com es formen les opinions en interacció i després contrastar-les amb actes antigues. Quines dues tècniques cal combinar?',4,0,3,2,'l’intercanvi entre participants és la dada buscada','les actes són informació ja existent'],
 ['Un projecte detecta desviacions durant l’execució i després calcula la proporció de participants que han assolit el canvi previst. Què correspon a cada moment?',4,3,3,1,'es revisa com s’estan aplicant les activitats','la proporció aporta una evidència mesurable del resultat'],
 ['En una conversa, una professional verifica amb l’altra persona el sentit del missatge. Després expressa un límit propi respectant els drets de l’altra. Què caracteritza cada intervenció?',2,1,0,3,'es comprova explícitament què s’ha entès','s’expressa un límit de manera respectuosa'],
 ['Un grup vol obtenir moltes propostes sense valorar-les de seguida i, en acabar, documentar els acords. Quina tècnica i quin document escolliries?',4,2,1,0,'s’ajorna la valoració per generar idees','es vol deixar constància del que s’ha acordat'],
 ['En revisar un simulacre, l’equip separa l’activació del 112 de l’assistència inicial dins de les competències pròpies. A quines funcions corresponen, respectivament?',1,0,2,3,'el contacte amb el 112 activa els serveis','l’ajuda inicial és diferent del desplaçament professional'],
 ['Una persona explica què sent i qui l’acompanya ho reconeix sense jutjar. Després de donar informació li demana que expliqui què ha entès. Quina funció té cada resposta?',1,0,4,2,'s’acull el sentiment que ja ha expressat','es verifica la comprensió del missatge']
];
// Quatre casos nous per glossari. Codi de quatre dígits en el mateix ordre que contrasts.
const additionalCases=`
0143 En un casal, la Jana aprèn les normes de torn del grup. El centre adapta després el sistema de vot per garantir-li veu en les decisions.
3140 Una família acumula obstacles d’habitatge, feina i relacions. Després, un programa li facilita accés real als serveis i espais veïnals.
2304 Una persona canvia d’estrat durant la vida laboral. En arribar al nou grup aprèn com s’hi negocien els desacords.
1302 Un estudi ordena grups segons el poder de decisió. Un altre observa com les criatures aprenen les normes de la comunitat.
0121 Una campanya atribueix un mateix tret a tot un col·lectiu. Una empresa exclou injustificadament d’una selecció les persones d’aquest grup.
3443 El veïnat acompanya una persona a les compres. Un servei professional organitza el suport tècnic.
1034 Abans de conèixer un alumne, el tutor ja el valora negativament. Fora del centre, les amistats li ofereixen ajuda diària.
4310 Una orientadora del servei municipal assessora la família. En revisar el cas detecta un judici previ desfavorable sobre el pare, sense cap decisió presa.
0312 En la primera trobada es valoren habilitats i barreres de la candidata. Ella concreta després a quina ocupació vol arribar.
3042 L’equip contacta amb empreses per identificar perfils demanats. Mesos més tard revisa els suports d’una treballadora ja incorporada.
0231 L’equip valora recursos i obstacles personals d’accés a la feina. Després consulta empreses del sector per buscar vacants.
1224 La persona tria com a meta treballar en una biblioteca. Tot seguit pacten responsable i data de cada tràmit.
0132 Abans de conèixer cap candidatura, l’equip descriu les exigències de la vacant. Durant la incorporació, una professional entrena la persona al lloc real.
3242 La preparadora practica amb l’empleat al seu lloc de feina. Quan domina la tasca, redueix progressivament les visites.
0123 L’empresa documenta els horaris i les tasques del lloc. Una companya del torn ajuda espontàniament amb el procediment.
1043 Es contrasten les preferències de la treballadora amb les condicions del lloc. En consolidar la tasca se li redueixen les visites de suport.
0123 Es vol representar el parentiu entre tres generacions. Després cal estimar si els ingressos del mes cobriran el lloguer i les compres.
4334 Primer es pacta una norma comuna sobre l’ordre a la cuina. Després s’assignen torns concrets de neteja.
1024 Cal visualitzar els vincles de la llar amb entitats del barri. També es vol preveure el balanç econòmic del trimestre.
0143 Una família dibuixa els vincles entre avis, pares i fills. Després pacta normes de privacitat aplicables a tothom.
0110 Es demana suport professional presencial per a la higiene a casa. Per als moments en què la persona està sola es preveu connexió amb una central d’ajuda.
3443 Abans de començar es pacten objectius i responsabilitats amb la família. Durant la intervenció s’anoten canvis cada setmana.
1201 Una central atén avisos a distància. A banda, una professional ajuda presencialment a mantenir la llar.
2034 Qui assumeix les cures necessita descansar un cap de setmana. La família i l’equip volen documentar les accions que es comprometen a fer.
0110 Una associació reclama tota la sala els dijous. Ho demana perquè necessita confidencialitat.
2432 Es posa sobre la taula compartir l’espai en torns, encara per valorar. Més tard, les dues parts accepten el calendari.
4232 Una entitat pot llogar un altre local pel seu compte si no hi ha pacte. Al final totes dues parts es comprometen a rotar els horaris.
1042 Darrere la petició d’un horari fix hi ha la necessitat de conciliar. Si no hi ha pacte, l’entitat pot traslladar l’activitat pel seu compte.
0121 La mediadora convida a explicar amb detall què ha passat. Després retorna la tristesa que percep perquè la persona la pugui matisar.
3141 La mediadora sintetitza les aportacions de totes dues parts. Tot seguit transforma un retret en una demanda viable.
2101 El professional contrasta si ha percebut bé la frustració. Després obre la conversa demanant com veu la persona tot el procés.
1031 Primer es retorna amb altres paraules un únic missatge per verificar-lo. Després s’integren els diversos punts de la sessió.
0121 Es vol que l’alumna aprengui a orientar-se sola. Per facilitar la pràctica, se li ofereix un plànol tàctil.
3140 Es reserven deu minuts per a cada estació. S’anota si l’alumne identifica la sortida sense ajuda.
0112 La fita és aprendre a demanar ajuda. Es proposa assajar una conversa amb una companya.
2134 Per participar en el joc es disposa de targetes visuals. La sessió es divideix en dos blocs de vint minuts.
0310 Un full marca si la conducta apareix o no. Un altre diferencia quatre graus d’autonomia.
2342 Cal descriure un episodi amb el context en què passa. Després es prepara una síntesi trimestral per a la tutoria.
1330 Es classifica la intensitat del suport en tres graus. Per separat, se sumen les peticions d’ajuda del dia.
0143 Es registra només si cada conducta ha aparegut. Es vol comunicar l’evolució del trimestre a l’equip.
0112 La professional mostra com fer un traç perquè l’imitin. Després reforça intents cada cop més semblants al traç final.
3042 Es redueixen les pistes per fer una compra. La persona fa servir l’habilitat en una botiga diferent de la d’entrenament.
2010 S’enllacen les accions per preparar la motxilla. En un exercici de grafisme es reforcen aproximacions successives al traç desitjat.
0243 La persona imita una demostració al centre. Més endavant fa servir la mateixa habilitat en un altre espai.
0110 Cal situar la visita en el mes actual. Després cal situar-se dins l’edifici en relació amb la sortida.
4123 Abans de sortir, la persona ordena mentalment els passos del trajecte. Al carrer destria el senyal rellevant entre anuncis.
3410 Després d’una hora, la persona recupera de memòria una consigna. A continuació indica on és respecte de la plaça.
0341 Es comprova si sap en quina estació de l’any es troba. Després se li demana anticipar l’ordre dels preparatius d’una sortida.
1023 Per substituir del tot la parla s’empren gestos corporals. Valora la funció i la dependència de material.
0143 Una persona amplia el que pot dir oralment i tria el símbol desitjat amb un sol toc. Identifica la funció i la manera de seleccionar.
1032 Una persona transmet tot el missatge en lloc de parlar mitjançant un dispositiu. Valora la funció i la dependència de material.
3201 El sistema requereix un plafó físic. Es fa servir per completar frases que la persona pronuncia. Valora el suport i la funció.
0110 Cal redissenyar el dibuix que representa «beure» i després reorganitzar tota la superfície on s’ordenen els símbols.
3242 Es vol confirmar la tria amb un botó físic. Un cop escrit el text, cal que el dispositiu el pronunciï.
1023 Es canvia la superfície que conté tots els símbols. Es decideix presentar les diferents opcions successivament fins que la persona en confirmi una.
0341 Es crea un dibuix per representar una acció. Un dispositiu transforma en parla el text corresponent.
0410 Cal aprofundir en l’experiència d’una persona en una conversa guiada. Després tothom emplenarà pel seu compte el mateix formulari.
2332 Es registren els torns mentre té lloc una assemblea. Després es revisen sistemàticament les actes anteriors.
1423 Cada participant respon un formulari sense ajuda. L’equip contrasta les respostes observant què passa durant el taller.
0441 Es vol explorar a fons un testimoni en privat. En una altra sessió, es vol analitzar com canvien els arguments en una conversa moderada entre iguals.
0113 La diagnosi mostra una necessitat i cal argumentar per què convé actuar. Després es concreta el canvi que s’espera en les participants.
2143 S’acorden els principis que guiaran els tallers. Durant el curs es revisen desviacions en l’execució per ajustar les activitats.
1331 El projecte es proposa augmentar l’autonomia. En acabar, l’equip mesura el percentatge de persones que ja fan soles la tasca.
0221 Cal defensar la pertinència del projecte a partir de la diagnosi. També cal decidir quin enfocament de treball guiarà l’equip.
1230 La professional comprèn la perspectiva de l’altra persona. Després regula la seva pròpia irritació abans de respondre.
3040 La professional regula la pròpia tensió. Després descriu quina interrupció ha observat i quin efecte ha tingut sobre el grup.
0412 Una persona defensa respectuosament el seu dret a una pausa. A la tornada, es posa en el lloc de la companya per comprendre la seva vivència.
2141 Es verifica amb la companya què volia dir. Després se li explica quina conducta concreta s’ha observat i l’efecte sobre la reunió.
0124 Abans de la reunió es distribueix la llista de punts. Durant la sessió una persona reparteix els torns.
3142 S’estudien gràficament les eleccions entre membres. Després es volen generar propostes ajornant la valoració.
2010 Una persona manté el debat centrat i reparteix la paraula. Una altra deixa constància dels acords.
0131 Cal anticipar els temes de la sessió. A banda, es vol representar qui escull qui dins del grup.
0112 En la revisió d’un simulacre se separa la prevenció de nous danys de l’activació del 112.
3243 En un registre cal distingir el trajecte assistit al centre sanitari de l’atenció rebuda al servei d’urgències hospitalari.
1232 Un informe descriu la trucada al 112 i, més tard, el trajecte en ambulància amb l’equip professional.
2043 En el relat es diferencia l’ajuda inicial després de l’avís de l’assistència rebuda més tard al servei d’urgències de l’hospital.
0131 Qui acompanya pregunta què preocupa més ara mateix. Després regula el propi nerviosisme per mantenir una conversa serena.
2142 Es comunica un fet confirmat amb paraules senzilles. Després es verifica què ha entès la persona.
1024 Es reconeix la por que la persona ha expressat, sense jutjar-la. A continuació se li explica un fet confirmat sense fer promeses.
3104 La professional regula la pròpia tensió. A continuació explora què preocupa la persona i quin suport necessita.
`.trim().split('\n').map((line,i)=>{
 const [a,x,b,y]=[...line.slice(0,4)].map(Number),clues=CLUES[Math.floor(i/4)];
 return [line.slice(5)+' Quins conceptes corresponen als dos elements, en aquest ordre?',a,x,b,y,'la dada decisiva és '+clues[a],'cal identificar '+clues[b]]
});
function levelItems(d,p,j) {
 const [[topic,summary],...terms]=LESSONS[j];
 const lines=terms.map(([label,def])=>label+' · '+def);
 if(d.id!=='it'+d.code||d.version!=='IT-1.0'||p.body!==[summary,...lines].join('\n\n'))return [];
 const common={doc:d.id,part:p.id,code:d.code,version:d.version,topic,state:'active',issues:'',public:true,review:'IntegraTest · pràctica orientativa'};
 const easy=terms.map(([term,def],k)=>({...common,id:p.id+'easy'+k,level:'Fàcil',goal:'Identificar '+term,ask:'Quin concepte correspon a aquesta definició? «'+def+'»',quote:lines[k],key:'e'+k,
  opts:terms.map(([label,why],n)=>({id:'e'+n,label,why:why+(n===k?' És la definició citada.':' Aquesta definició correspon a un altre concepte del glossari.')})).filter((_,n)=>n!==(k+3)%5)}));
 return easy.concat([contrasts[j],...additionalCases.slice(j*4,j*4+4)].map(([ask,a,x,b,y,first,second],n)=>{
 check(a!==x&&b!==y&&a!==b);
 const opts=[[a,b],[x,b],[a,y],[x,y]].map(([i,k],n)=>({
  id:'d'+n,label:terms[i][0]+' i '+terms[k][0],
  why:(i===a?'Primer indici correcte':'Primer indici incorrecte')+', perquè '+first+'. '+lines[i]+' '+(k===b?'Segon indici correcte':'Segon indici incorrecte')+', perquè '+second+'. '+lines[k]
 }));
 return {...common,id:p.id+'case'+(n||''),level:'Difícil',goal:'Justificar les dues decisions en ordre',ask,quote:lines.slice(Math.min(a,b),Math.max(a,b)+1).join('\n\n'),opts,key:'d0'}
 }))
}
function addLevels(profile){
 if(profile.levelsVersion>=2)return false;
 const ids=new Set(profile.bank.map(q=>q.id));
 MAP.slice(0,10).forEach(({code},i)=>{
  const d=profile.docs.find(d=>d.id==='it'+code&&d.code===code);
  for(const k of [0,1]){
   const p=d?.parts.find(p=>p.id==='u'+code+k);
   if(p)for(const q of levelItems(d,p,2*i+k)){
    if(profile.levelsVersion===1&&!/case[1-4]$/.test(q.id))continue;
    if(ids.has(q.id)||profile.bank.some(t=>t.part===q.part&&t.ask===q.ask))continue;
    validQ(q,profile.docs);profile.bank.push(q)
   }
  }
 });
 profile.levelsVersion=2;return true
}
