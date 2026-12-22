// Títol i síntesi, després terme | definició | situació o pregunta.
const LESSONS=`
#Processos socials|Per analitzar la participació, observa què s’aprèn al grup, com es distribueixen els recursos i quines barreres hi ha. Una mateixa trajectòria pot canviar amb el temps.
Socialització|Procés d’aprenentatge de normes i maneres de relacionar-se dins d’una societat.|Una adolescent aprèn a demanar torn observant com ho fan les companyes de l’assemblea. Quin procés es veu en aquest aprenentatge?
Estratificació social|Ordenació social en capes amb accés desigual a poder i recursos.|Un informe estudia la jerarquia entre grups segons renda, prestigi i poder. Quina estructura analitza?
Mobilitat social|Canvi de posició dins l’estructura social al llarg de la vida o entre generacions.|Un estudi compara la posició ocupacional de filles i mares per saber si han canviat d’estrat. Què mesura?
Exclusió social|Procés en què s’acumulen barreres a la participació en diferents àmbits.|La pèrdua de feina coincideix amb dificultats d’habitatge i aïllament. Quin procés descriu l’acumulació d’aquestes barreres?
Inclusió social|Procés que facilita l’accés efectiu a drets, recursos i participació.|Un municipi elimina barreres d’accés i incorpora el veïnat a les decisions dels serveis. Quin procés vol afavorir?
#Desigualtat i vincles|Distingeix què es pensa, què se sent i què es fa. En analitzar els suports, identifica també qui sosté els vincles quotidians.
Estereotip|Imatge simplificada que atribueix un tret a tot un grup.|Quin nom rep una generalització sobre com són tots els membres d’un col·lectiu?
Prejudici|Valoració prèvia, sovint desfavorable, sense conèixer la persona.|Algú sent rebuig envers una candidata pel grup al qual l’associa abans de parlar-hi. Quina actitud expressa?
Discriminació|Tracte desigual injustificat que perjudica una persona o grup.|Es denega la inscripció a una activitat únicament per l’origen d’una família. Quin concepte descriu l’acció?
Xarxa de suport informal|Relacions d’ajuda quotidiana entre persones properes fora dels serveis professionals.|Amistats i veïnat s’organitzen per acompanyar una persona a fer gestions. Quina xarxa actua?
Xarxa de suport formal|Recursos i serveis organitzats amb funcions professionals definides.|Un equip municipal i un servei professional d’orientació coordinen l’atenció. Quin tipus de xarxa formen?
#Itinerari d’inserció|L’itinerari parteix de la persona i del mercat de treball. Separa l’anàlisi de necessitats de l’acord sobre què es farà i de la revisió posterior.
Diagnosi d’ocupabilitat|Valoració inicial de fortaleses, barreres i recursos per accedir a una feina.|En la primera entrevista es contrasten experiència, disponibilitat i dificultats de transport. Què s’està elaborant?
Objectiu professional|Ocupació o meta laboral que la persona es proposa assolir.|Després d’explorar opcions, la Júlia decideix que vol treballar d’auxiliar de biblioteca. Quin element ha concretat?
Pla d’acció|Acord sobre accions, terminis i responsables per avançar cap a la meta.|S’acorda qui revisarà el currículum, quan es farà el curs i en quina data es contactarà amb empreses. Què s’ha definit?
Prospecció empresarial|Contacte i anàlisi del teixit empresarial per detectar oportunitats i perfils sol·licitats.|Una tècnica visita cooperatives per conèixer futures vacants i requisits. Quina tasca duu a terme?
Seguiment de la inserció|Revisió de l’evolució després de la incorporació laboral per ajustar el suport.|Un mes després de començar la feina es revisa l’adaptació amb la persona contractada. Quina fase és?
#Treball amb suport|L’ajuda es pot situar en la persona, en el lloc de feina o en l’entorn laboral. Revisa qui la presta i si cal mantenir-ne la intensitat.
Anàlisi del lloc|Descripció de tasques, exigències i condicions d’una ocupació concreta.|Abans de proposar candidatures es documenten moviments, horaris i ritme d’una vacant. Què es fa?
Ajust persona-lloc|Comparació entre capacitats i preferències personals i exigències d’una vacant.|Es contrasten les habilitats d’en Nil i els seus interessos amb els requisits del magatzem. Què es valora?
Suport natural|Ajuda de l’entorn habitual, com la que ofereix un company del mateix equip.|Una companya del torn ensenya espontàniament on trobar el material. Quin suport ofereix?
Preparació laboral in situ|Entrenament guiat per un professional de suport al mateix lloc de feina.|La preparadora laboral practica amb la treballadora el procés de cobrament a la caixa real. Quina intervenció fa?
Retirada gradual del suport|Disminució planificada de l’ajuda a mesura que es consolida el domini de la tasca.|La persona ja fa les comandes sola. S’acorda passar de visites diàries a setmanals. Quina estratègia s’aplica?
#Vida a la llar|Abans de proposar canvis, identifica les relacions, les tasques, els recursos i les decisions que les persones volen compartir.
Genograma|Representació de l’estructura familiar i dels vincles entre generacions.|Quin instrument permet veure en un sol dibuix tres generacions i les relacions de parentiu?
Ecomapa|Representació dels vincles de la unitat de convivència amb serveis i xarxes externes.|Cal visualitzar les relacions de la llar amb el CAP, l’escola i el veïnat. Quin gràfic triaries?
Pressupost domèstic|Previsió d’ingressos i despeses d’una llar durant un període.|Es calcula si els diners previstos cobriran el lloguer i les compres del mes. Quin instrument es prepara?
Quadrant de tasques|Distribució explícita de responsabilitats domèstiques per persones i moments.|La llar vol consultar de qui és el torn de cuina cada vespre. Quin recurs ho concreta?
Acord de convivència|Pacte de normes compartides que orienten la vida en comú.|Les persones que comparteixen pis pacten com respectaran la intimitat i el descans. Què han establert?
#Suport a la convivència|Diferencia els recursos que ajuden una llar dels instruments que deixen constància de la intervenció. Acorda amb les persones quins canvis cal revisar.
Ajuda a domicili|Servei de suport personal o domèstic prestat presencialment a la llar.|Una professional es desplaça al pis per donar suport en la higiene i l’organització diària. Quin servei presta?
Teleassistència|Servei de connexió a distància amb una central per demanar i gestionar ajuda.|Una persona activa un penjoll que la posa en contacte amb una central d’atenció. Quin recurs utilitza?
Respir familiar|Suport temporal destinat a oferir descans a qui assumeix les cures habituals.|Una família sol·licita una substitució temporal de les cures per poder descansar. Quina és la finalitat específica del recurs?
Pla de treball familiar|Document que concreta objectius, actuacions i compromisos acordats amb la família.|Abans de començar es redacta què es vol millorar, qui hi participarà i com es revisarà. Quin document es crea?
Registre de seguiment|Anotació periòdica de fets i canvis observats durant la intervenció.|Després de cada visita s’anota què s’ha fet i quins canvis s’han observat. Quin instrument es manté al dia?
#Lectura del conflicte|Una demanda explícita pot respondre a diversos interessos. Abans de negociar, diferencia què demana cadascú, per què ho demana i quines sortides veu.
Posició|Petició explícita que una part defensa en el conflicte.|«Volem reservar tota la pista els dijous». Quin element del conflicte expressa aquesta demanda?
Interès|Motiu o necessitat que hi ha darrere d’una demanda.|Darrere de la petició de pista hi ha la necessitat de coincidir fora de l’horari laboral. Com anomenem aquest motiu?
Opció de solució|Proposta que es pot valorar conjuntament durant la negociació.|Durant una pluja d’idees apareix la proposta de compartir la sala per franges. Encara no s’ha acceptat. Què és?
Acord|Compromís que les parts accepten conjuntament.|Totes dues entitats accepten i assumeixen el calendari negociat. Què han assolit?
Alternativa externa|Possibilitat que una part pot executar si la negociació no prospera.|Si no hi ha pacte, una entitat pot fer servir el seu propi local sense dependre de l’altra. Què representa aquesta possibilitat?
#Eines de mediació|La persona mediadora facilita la comunicació. Les parts conserven la decisió sobre els compromisos. Tria cada tècnica segons la funció que ha de complir.
Pregunta oberta|Invitació a explicar la pròpia perspectiva amb amplitud.|«Com voldríeu que funcionés aquest espai compartit?» Quina tècnica convida a desenvolupar la resposta?
Paràfrasi|Retorn amb altres paraules del contingut d’una intervenció per comprovar-ne el sentit.|Després d’escoltar una demanda, la mediadora repeteix la mateixa idea amb paraules pròpies i en demana confirmació. Què fa?
Reflex emocional|Retorn de l’emoció percebuda per permetre que l’altra persona la confirmi o la matisi.|«Sembla que això us ha generat frustració, és així?» Quin recurs se centra en el sentiment?
Resum|Síntesi de diversos punts tractats al llarg de la conversa.|Abans de canviar de fase es recullen en tres idees les aportacions de tota la sessió. Quina tècnica s’utilitza?
Reformulació positiva|Transformació d’una acusació en una petició constructiva sense perdre la necessitat expressada.|«Mai avises» es transforma en «T’agradaria rebre un avís abans dels canvis». Quin recurs transforma el retret?
#Planificació educativa|En una activitat de suport convé separar el que ha d’aconseguir l’alumnat dels mitjans, les condicions i les evidències. L’equip educatiu orienta la intervenció.
Objectiu educatiu|Aprenentatge o capacitat que es vol assolir.|«Que l’alumne pugui demanar ajuda durant el treball en grup». Quin element de la planificació formula aquesta intenció?
Activitat d’aprenentatge|Tasca que es proposa per practicar una capacitat.|Es proposa representar en parelles una conversa per demanar ajuda. Quin component descriu el que farà l’alumnat?
Material de suport|Recurs concret que facilita l’accés o la participació en una tasca.|L’equip prepara targetes amb imatges per facilitar la tria de respostes. Què són aquestes targetes?
Temporalització|Distribució prevista de durades, moments i seqüència temporal.|S’estableixen deu minuts de preparació i dues rondes de cinc minuts. Què s’està concretant?
Indicador observable|Evidència concreta que permet valorar el progrés respecte a l’objectiu.|L’equip mesurarà el nombre de vegades que es demana ajuda espontàniament. Quin element ha definit?
#Seguiment educatiu|La utilitat d’un registre depèn de què vol saber l’equip. Separa presència, grau, freqüència i descripció de context abans de comunicar resultats.
Llista de control|Relació de conductes en què es marca si cadascuna apareix o no.|La graella només permet marcar sí o no al costat de cada pas de la rutina. Quin instrument és?
Escala de valoració|Instrument que situa una conducta en graus ordenats.|Es tria entre «mai», «de vegades», «sovint» i «sempre» per a cada ítem. Quin instrument s’utilitza?
Registre anecdòtic|Relat breu i contextualitzat d’un episodi significatiu.|S’anota amb detall un únic episodi inesperat al pati, el context i la resposta observada. Quin registre encaixa millor?
Recompte de freqüència|Anotació de cada aparició d’una conducta per obtenir-ne el total.|Cada vegada que es demana torn es fa una ratlla i al final se sumen. Quin mètode s’aplica?
Informe de seguiment|Síntesi de l’evolució durant un període per comunicar-la a l’equip pels canals previstos.|Al final del trimestre es reuneixen observacions de diverses sessions en un document per a la tutora. Quin producte es prepara?
#Aprendre una rutina|Graduar l’ajuda exigeix observar què fa la persona i respectar el seu ritme. Identifica si la intervenció mostra una acció, la divideix o en modifica les conseqüències.
Modelatge|Demostració d’una conducta perquè l’altra persona pugui observar-la i imitar-la.|Una professional mostra com es valida un bitllet i convida en Pau a imitar-la. Quina tècnica predomina?
Emmotllament|Reforç d’aproximacions cada cop més properes a la conducta final.|Per aprendre a signar, primer es valora un traç aproximat i després només formes cada vegada més precises. Quin procediment és?
Encadenament|Unió progressiva de passos diferents fins a completar una seqüència.|Es practica obrir l’aixeta, ensabonar-se, esbandir-se i eixugar-se fins a enllaçar els passos. Quina tècnica estructura la rutina?
Esvaïment|Retirada progressiva de pistes o ajudes quan augmenta el domini de la tasca.|La guia visual passa de deu imatges a cinc, després a dues i finalment es retira. Què descriu la reducció de pistes?
Generalització|Ús d’una habilitat apresa en persones, situacions o espais diferents dels d’entrenament.|Després de practicar una compra al taller, la persona fa servir l’habilitat en tres botigues noves. Què demostra?
#Capacitats cognitives|Una tasca quotidiana pot mobilitzar diverses capacitats. Per triar un suport convé precisar quina operació es vol observar en cada exercici.
Orientació temporal|Situació de la persona en el temps, com el dia, el mes o l’estació.|Quina capacitat s’explora en demanar en quin mes i any som?
Orientació espacial|Reconeixement de la ubicació pròpia i de les relacions entre llocs.|En una visita es pregunta en quin edifici i en quina planta ens trobem. Quina orientació es treballa?
Atenció selectiva|Selecció d’estímuls rellevants entre altres estímuls distractors.|En un full ple de formes es demana encerclar només els triangles entre figures semblants. Quina capacitat permet ignorar els distractors?
Memòria diferida|Recuperació d’informació apresa després d’un interval.|Es presenten tres paraules i, després d’una altra tasca, es demana recordar-les. Què es valora en recuperar-les?
Planificació|Anticipació i ordenació d’accions necessàries per assolir una meta.|Abans de sortir, la persona decideix en quin ordre farà les gestions per arribar a temps. Quina funció organitza els passos?
#Comunicació i suports|Una ajuda tècnica no determina la funció comunicativa. Observa si complementa o substitueix la parla, quin suport s’utilitza i com s’hi accedeix.
Funció augmentativa|Ús de recursos per complementar una parla que per si sola no cobreix totes les necessitats.|L’Aina parla i assenyala símbols per aclarir paraules que no s’entenen. Quina funció tenen els símbols respecte de la parla?
Funció alternativa|Ús d’una altra via en substitució de la parla per transmetre el missatge.|Durant una conversa, el missatge es transmet íntegrament mitjançant símbols en lloc de la parla. Quina funció compleix aquesta via?
Comunicació sense ajuda|Producció del missatge amb el propi cos sense haver d’emprar material extern.|Si classifiquem pel suport material, com descrivim una resposta feta només amb un gest del cap?
Comunicació amb ajuda|Producció del missatge mitjançant un suport extern com un plafó o un dispositiu.|Segons la necessitat de material extern, com classifiquem l’ús d’un plafó de fotografies?
Accés directe|Selecció immediata de l’element desitjat, per exemple assenyalant-lo amb el dit.|Quin mètode de selecció utilitza qui toca personalment la casella desitjada sense recórrer les altres?
#Disseny del SAAC|Parteix de les necessitats de comunicació en contextos reals. Diferencia els símbols del suport físic, del mètode de selecció i de la sortida del missatge.
Pictograma|Símbol gràfic dibuixat que representa un objecte, una acció o una idea.|Com s’anomena el dibuix convencional d’un got que representa la idea de beure?
Plafó de comunicació|Superfície on s’ordenen diversos símbols perquè es puguin escollir per comunicar-se.|En una làmina plastificada s’han distribuït trenta imatges en files. Com anomenem el conjunt físic?
Accés per escaneig|Presentació successiva de possibilitats fins que la persona confirma l’opció desitjada.|El sistema ressalta les caselles una a una i la persona confirma quan arriba a la triada. Quin mètode de selecció és?
Polsador|Dispositiu que permet activar una funció mitjançant una pulsació.|Per confirmar una tria, l’usuari prem un botó extern connectat a la tauleta. Quin component físic prem?
Síntesi de veu|Conversió automàtica de text en parla generada pel dispositiu.|La tauleta transforma una frase escrita de nou en una locució artificial. Quina tecnologia produeix el so?
#Recollida d’informació|La tècnica depèn del tipus de dades. Una conversa individual permet aprofundir, mentre que un procediment comú facilita comparar respostes.
Entrevista individual|Conversa guiada amb una persona per aprofundir en la seva experiència.|Una tècnica explora a soles amb una participant la seva trajectòria i adapta les preguntes al relat. Quina tècnica utilitza?
Qüestionari autoadministrat|Conjunt comú de preguntes que cada participant respon pel seu compte.|Dues-centes persones emplenen individualment el mateix formulari sense entrevistador. Quin instrument s’utilitza?
Observació directa|Registre de fets mentre passen en la situació estudiada.|Una observadora anota al pati quins espais s’ocupen durant l’esbarjo. Com obté les dades?
Anàlisi documental|Examen sistemàtic de documents ja existents.|L’equip estudia les memòries i actes dels darrers tres cursos. Quina tècnica aplica sobre aquestes fonts?
Grup de discussió|Conversa moderada que aprofita la interacció entre participants per explorar opinions.|Una moderadora convida sis veïns a contrastar experiències i analitza com construeixen el debat. Quina tècnica ha triat?
#Projecte i avaluació|Relaciona cada necessitat amb un canvi esperat, unes accions i una manera de valorar-les. Comprova a qui arriben els resultats i quines desigualtats poden quedar amagades.
Justificació|Argumentació de la necessitat i la pertinència del projecte a partir de la diagnosi.|Quin apartat explica per què convé actuar ara a partir de les necessitats detectades?
Objectiu específic|Canvi concret que el projecte pretén assolir en la població destinatària.|«Augmentar la participació de les famílies en les reunions del trimestre». Què expressa aquesta frase?
Metodologia|Conjunt de principis i maneres de treballar que guien la intervenció.|El projecte explica com es prendran decisions de forma participativa i com es treballarà en petits grups. Quin apartat desenvolupa?
Indicador de resultat|Mesura que dona evidència sobre el canvi aconseguit.|Per valorar el canvi es calcula la diferència entre el percentatge de famílies participants abans i després. Què és aquesta mesura?
Avaluació de procés|Revisió de la implementació per detectar desviacions i ajustar les activitats.|A mig projecte es revisa si les sessions es fan com s’havia previst i s’ajusta el format. Quin tipus d’avaluació és?
#Relació interpersonal|Escoltar implica atendre el missatge i comprovar-ne el sentit. En respondre, es pot defensar el propi límit alhora que es respecta l’altra persona.
Assertivitat|Expressió clara de necessitats i límits propis respectant els drets de l’altra persona.|«Avui no puc assumir aquest torn. Podem buscar una altra data?» Quina habilitat permet posar aquest límit respectuós?
Empatia|Comprensió de l’experiència i el punt de vista de l’altra persona.|La Laia intenta entendre com viu el canvi el seu company, encara que ella ho viuria diferent. Quina capacitat mobilitza?
Escolta activa|Atenció deliberada al missatge, amb verificació del que s’ha entès.|Una companya evita interrompre, demana aclariments i comprova si ha entès el relat. Quina estratègia segueix?
Autoregulació emocional|Gestió de les pròpies reaccions emocionals per ajustar la resposta.|En notar que s’irrita, un professional s’atura i regula el to abans de respondre. Què està practicant?
Retroacció descriptiva|Retorn concret sobre una conducta observada i el seu efecte.|«En projectar el calendari, el grup ha pogut comprovar els torns». Què ofereix qui comenta l’efecte d’aquesta acció?
#Grups i reunions|Una reunió útil requereix preparació, facilitació i registre. Per estudiar les relacions dins del grup es poden utilitzar altres instruments específics.
Ordre del dia|Relació prèvia dels punts que es tractaran en una reunió.|Quin document s’envia amb la convocatòria per avançar els assumptes que es debatran?
Acta|Document que deixa constància del que s’ha tractat i acordat durant una reunió.|Cal recuperar el text dels acords que es van adoptar a la reunió anterior. Quin document consultaries?
Moderació|Funció de conduir la conversa, distribuir torns i mantenir el focus.|Una persona recondueix el debat i dona pas a qui encara no ha parlat. Quina funció exerceix?
Sociograma|Representació gràfica de les eleccions i relacions entre membres d’un grup.|Es dibuixen fletxes que indiquen amb qui prefereix treballar cada membre. Quin gràfic en resulta?
Pluja d’idees|Tècnica per generar propostes ajornant la valoració fins a una fase posterior.|Durant cinc minuts s’anoten totes les propostes i se’n posposa la crítica. Quina dinàmica s’aplica?
#Alerta i cadena d’ajuda|En una emergència real, truca al 112 i segueix les indicacions professionals. El PAS ordena protecció, alerta i socors dins les competències pròpies. La cadena continua amb el trasllat especialitzat i l’atenció hospitalària.
Protecció de l’escena|Primera funció del PAS, orientada a evitar nous danys a qui ajuda, a l’entorn i a la persona afectada.|En un simulacre, el grup valora si hi ha perills per a qui s’acosta abans de prestar ajuda. Quin component del PAS practica?
Alerta als serveis|Activació de l’ajuda d’emergències a través del 112.|En una simulació, una companya fa la trucada al 112. Quina funció concreta del PAS representa?
Socors inicial|Ajuda inicial a la persona afectada dins dels propis coneixements i seguint les indicacions rebudes.|Després de protegir i avisar, quin component del PAS correspon a l’ajuda inicial dins les competències pròpies?
Trasllat especialitzat|Desplaçament assistit per recursos professionals cap al centre sanitari.|En l’esquema de la cadena d’ajuda, quin tram representa el trajecte assistit en ambulància cap a l’hospital?
Atenció hospitalària|Assistència que es presta al servei d’urgències de l’hospital.|A quina etapa de la cadena pertany l’assistència de l’equip d’urgències un cop la persona ha arribat a l’hospital?
#Suport psicològic inicial|En una situació d’estrès, escoltar i informar amb claredat pot ajudar a transmetre confiança. Evita promeses sobre l’evolució i diferencia les necessitats de la persona de la teva pròpia reacció.
Detecció de necessitats|Exploració de què preocupa la persona i quin suport necessita en aquell moment.|«Què és el que et preocupa més ara mateix?» Quina finalitat té aquesta pregunta d’exploració?
Validació emocional|Reconeixement respectuós del sentiment expressat sense jutjar-lo ni minimitzar-lo.|«Entenc que aquesta situació t’espanti». Quin recurs reconeix explícitament l’emoció?
Informació clara|Explicació breu i comprensible de fets coneguts, sense assegurar resultats incerts.|«Ja hem trucat al 112 i estem esperant l’ajuda». Quin recurs comunica un fet confirmat?
Autocontrol de qui ajuda|Regulació de la pròpia tensió per mantenir una comunicació serena.|La persona que ajuda detecta el seu nerviosisme i modera el ritme de veu. Quina habilitat aplica sobre si mateixa?
Comprovació de comprensió|Verificació que el missatge transmès s’ha entès correctament.|Després d’explicar una indicació, es demana a l’acompanyant que la repeteixi amb paraules pròpies. Quin és l’objectiu?
`.trim().split(/^#/m).filter(Boolean).map(block=>block.trim().split('\n').map(l=>l.split('|')));

// El tret decisiu del cas permet contrastar les alternatives.
const CLUES=`
l’aprenentatge de normes|la jerarquia de recursos|el canvi entre estrats|l’acumulació de barreres|l’accés efectiu a la participació
la generalització d’un tret|el rebuig previ|la denegació efectiva d’accés|l’ajuda del cercle proper|la intervenció de serveis professionals
la valoració de partida|l’ocupació desitjada|el repartiment de passos i terminis|la cerca d’oportunitats a les empreses|la revisió després de la incorporació
l’estudi de les exigències d’una vacant|el contrast entre persona i vacant|l’ajuda d’una companya del torn|l’entrenament professional al lloc real|la reducció de visites
la representació del parentiu|la connexió amb la comunitat|la previsió de diners|l’assignació dels torns|el pacte de normes comunes
l’atenció presencial a casa|la connexió amb la central|el descans de qui cuida|la previsió de compromisos|l’anotació posterior de canvis
la demanda formulada|el perquè de la demanda|la proposta encara oberta|l’acceptació mútua|la sortida independent de l’altra part
la invitació a explicar-se|el retorn del mateix contingut|la identificació del sentiment|la síntesi de diverses aportacions|la conversió del retret en petició
la capacitat que es vol assolir|la tasca que es farà|el recurs físic de suport|la distribució dels minuts|la mesura observable del progrés
la resposta binària|la graduació en categories|la narració d’un episodi|el total d’aparicions|la síntesi per a la tutoria
la imitació d’una demostració|l’aproximació progressiva a un traç|la unió de passos diferents|la reducció de pistes|la transferència a entorns nous
la ubicació en el calendari|la ubicació física|el filtratge de distractors|el record després d’un interval|l’anticipació de l’ordre d’accions
el complement de la parla|la substitució de la parla|l’absència de material extern|l’ús de material extern|la tria sense recorregut previ
el símbol dibuixat|la superfície sencera|la presentació successiva de caselles|el botó de confirmació|la generació de parla a partir de text
la conversa individual flexible|el formulari emplenat sense ajuda|el registre en el lloc dels fets|l’examen d’arxius previs|la interacció moderada del grup
la raó per intervenir|el canvi que es persegueix|la manera de treballar|la mesura del canvi assolit|la revisió de la implementació
l’expressió respectuosa del límit|la comprensió de la vivència aliena|la verificació atenta del relat|la gestió de la reacció pròpia|el comentari sobre l’efecte d’una conducta
la previsió de temes|la constància dels acords|la distribució dels torns de paraula|la representació dels vincles|la generació sense judici immediat
la prevenció de nous danys|l’activació del 112|l’ajuda inicial després de l’avís|el trajecte assistit|l’atenció a l’hospital
l’exploració de preocupacions|el reconeixement de la por|la comunicació d’un fet confirmat|la regulació del propi nerviosisme|la verificació del missatge rebut
`.trim().split('\n').map(l=>l.split('|'));
