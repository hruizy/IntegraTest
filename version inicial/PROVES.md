# IntegraTest 2.0.0 · Proves del 18/12/2026

Windows, Node, Brave Chromium i Playwright. Perfils i dades ficticis. Les seccions següents a aquesta versió són històriques. Els scripts de prova es mantenen a la carpeta de treball.

| Execució | Resultat observat |
|---|---|
| v2-test.cjs i v2-test.cjs --file | Passades en PWA reoberta amb servidor aturat i HTML portàtil amb la xarxa desconnectada al navegador. Orientació de l’exemple de Blanes, absència de tres serveis inadequats, onze orígens al mapa, accés a Girona, carpeta, alta i avís personal. |
| Mateixos scripts, casos | Quatre recorreguts amb eleccions diferents. Cas de Blanes amb objectiu, cerca local, servei d’habitatge, rúbrica 6/6 i autoavaluació 8/8, informe editable i descàrrega DOCX. Els altres recorreguts proven opcions de 0/6 i enllaços a transport, inserció i centre de dia. Les dotze plantilles s’han obert a l’editor amb títol i taula. |
| Mateixos scripts, estudi i dades | Targeta, resposta oberta, agenda, pràctica adaptativa del 0338 amb pas de nivell després d’encertar i simulacre amb temporitzador. Després de tancar i reobrir, s’han recuperat l’intent, la rúbrica, els documents, l’historial, els recursos i l’agenda. Validació i lectura del paquet de còpia del perfil. Comprovació d’amplada a 360, 768 i 1280 píxels. |
| resources-test.cjs i variant --file | Inventari de 216 fitxes i 168 resultats agrupats. Obertura de totes les fitxes, enllaços de contacte generats, guies, 30 itineraris, filtres, TXT, composició per imprimir, PDF de Chromium i pràctica. |
| group-test.cjs | Tres sessions de navegador sobre el servidor Node local. Quatre tipus de proposta, membres sense permís d’aprovació, invisibilitat abans de moderar, aprovació, importació pendent al banc, recurs i agenda, retirada i revocació. També càrrega interrompuda, represa, reinici de SQLite, filtres de tema i mòdul, versions, permisos, DOCX i PNG. |
| pwa-test.cjs --v14 | Actualització local de la PWA 1.4.0 a 2.0.0. Mateixos identificador de perfil, historial de prova, empremtes i 300 preguntes. Nova cau i reobertura sense xarxa. |
| tests.cjs | Proves generals de banc, citacions, importació, escassetat, correcció, pausa, barreja, anul·lació, puntuació, privacitat, còpies, restauració i vistes estretes. |
| qr-test.py | Les matrius QR de dues URL de 20 i 106 bytes coincideixen mòdul a mòdul amb ReportLab en mode byte, versió 5-L i màscara 0. |
| classe-site | Compilació local amb 35 recursos i comprovació de sintaxi del Worker. Cap publicació ni prova de base remota. |

Incidències corregides durant les proves. El perfil temporal inicial de la PWA va esgotar el temps de preparació de la cau. Les execucions en perfils nous al directori de treball han passat. La prova d’administració tancava tard el diàleg del tauler. S’ha corregit la seqüència i s’ha repetit. S’han restringit coincidències massa àmplies en l’orientació i s’ha retirat una categoria redundant del cas de transport.

Abast pendent. No s’han fet proves en un telèfon físic, trucades, una prova pilot d’aula, una lectura de QR amb càmera o un desplegament a internet. Les proves de navegador no validen la qualitat professional de les derivacions ni substitueixen una revisió docent.

# IntegraTest 1.4.0 · Proves del 18/12/2026

Executades amb Node, Brave Chromium i Playwright a Windows, amb perfils de prova independents. Els scripts són a l’arrel del projecte de treball. La resta del document recull versions anteriors.

| Prova | Resultat de la versió 1.4.0 |
|---|---|
| resources-test.cjs i variant --file | Passades en PWA reoberta amb servidor aturat i en HTML portàtil. Navegador en mode sense connexió. 210 identificadors únics, 162 resultats agrupats, 130 fitxes del DOCX amb 203 referències i 80 d’ampliació. S’han obert totes les fitxes i comprovat el primer pas, el contacte, els enllaços telefònics de nou dígits amb espais i el recompte de fonts a la interfície. |
| Filtres i recorreguts | Passats els cinc municipis amb combinacions de col·lectiu i necessitat, canal i procedència, termes sense accents, sinònims, telèfon, absència de resultats, ampliació de la llista i línies d’ajuda. Els 30 itineraris tenen enllaços a fitxes existents del seu municipi. Obert el primer de Palafolls. Comprovats el canvi de guia de l’IOC, l’avís de termini passat i l’avís de discrepància de Palafolls. |
| Contactes i full | Corregida l’omissió de telèfons que comencen per 8. La primera trucada de la fitxa d’El Kaliu apunta al 872 224 600 de l’OAC 360 Social. S’ha descarregat i llegit un TXT de dues fitxes. S’ha interceptat la crida a imprimir i comprovat el full amb estils d’impressió i un PDF generat per Chromium. |
| Navegació i privacitat | Sense desbordament horitzontal de la pàgina a 360, 390, 768, 1024 i 1280 píxels. Tabulació del cercador al municipi i tancament amb Esc. En sortir i tornar, selecció buida i dades del perfil idèntiques. Cap petició externa observada durant la consulta. Temari i pràctica ràpida disponibles. |
| pwa-test.cjs --v13 | Actualització real de 1.3.0 a 1.4.0 sobre el mateix origen local. Coincideixen perfil, historial de l’intent de prova, empremtes dels documents i les 300 preguntes. Memòria cau nova, reobertura sense xarxa, consulta de Recursos i revisió del resultat. |
| tests.cjs | Passats banc, cites, importació i selecció d’apartat, escassetat, opcions repetides, correcció, pausa, barreja, anul·lació, puntuació, pràctica sense connexió, còpies, intercanvi, perfils, restauració i deu vistes a 390 píxels. |

En una primera prova de variants de l’IOC, el selector intentava reobrir la mateixa guia de Blanes. S’ha corregit la prova per obrir la de Lloret i verificar les dues dates. No s’han fet trucades, enviaments, tràmits, proves amb impressora física ni verificacions de disponibilitat en temps real. Tampoc s’ha verificat el porta-retalls de tots els navegadors ni s’ha publicat el servei a internet. Les comprovacions d’enllaços generats no certifiquen la vigència de les pàgines externes.

# IntegraTest 1.3.0 · Proves del 16/12/2026

Windows, Node i Brave Chromium amb Playwright. Proves amb perfils sintètics independents. Les seccions anteriors a la versió 1.3.0 es conserven al final com a registre històric. Les dades de 220 preguntes o un cas difícil per apartat corresponen a versions anteriors.

## Banc i progrés

| Prova | Resultat de la versió 1.3.0 |
|---|---|
| levels-test.cjs | Els 20 glossaris tenen cinc casos difícils amb cinc parelles correctes diferents. Les definicions de totes les claus consten a la citació. Els 220 registres de 1.2.1, inclosa una edició i una suspensió de prova, s’han mantingut. Repetir la migració no crea duplicats. Un glossari alterat ha quedat exclòs de l’ampliació. |
| topics-test.cjs | Processos socials, Lectura del conflicte i Relació interpersonal. Nou recorreguts de cinc preguntes amb els tres nivells. En cada intent, 3 encerts, un error i una omissió amb penalització de 0,25 han donat 5,50 sobre 10. |
| Selecció i correcció | 45 preguntes amb quatre opcions diferents, clau comparada amb una llista de respostes prevista, citació literal, explicacions i font consultables. Barreja verificada per identificador. En la darrera passada, 32 de les 45 claus han canviat de posició. En demanar vuit difícils se n’han ofert cinc amb avís. S’ha rebutjat l’inici amb el mòdul 0179 sense banc. |
| Recuperació | Nou intents recuperats després de tancar. Desè test de nivell mitjà sobre Lectura del conflicte completat i corregit amb el pla desat sense connexió. |
| tests.cjs i study-test.cjs | 300 preguntes amb validació estructural, revisió i autoria manual, perímetre de selecció, modes, repetició, pausa, contrast, canvi de clau, anul·lació, recàlcul, conservació de l’original, importació, còpia i perfils. Corrector independent i diccionari personal verificats. |

Els casos nous parteixen dels glossaris propis. Les proves de programació no acrediten la dificultat empírica ni la revisió pedagògica dels 100 casos. Les 45 preguntes recorregudes amb el navegador són una mostra de tres temes. El pla i les síntesis continuen sent provisionals.

## Eines personals i treball sense xarxa

S’han executat `node studio-test.cjs` i `node studio-test.cjs --file`. En el primer recorregut s’ha instal·lat la memòria cau, tancat el navegador i aturat el servidor abans de reobrir. En el segon s’ha obert directament l’HTML. Tots dos amb la connexió del context de navegador desactivada. No s’han detectat peticions de l’aplicació a tercers.

- **Documents**. Desament automàtic del nom i del text. Recuperació d’un títol centrat, negreta, cursiva, subratllat i mida. Detecció durant l’escriptura, acceptació, escriptura al cursor després de corregir, desfer i refer, ignorar, diccionari, cerca i substitució. Nom propi i SAAC sense avís al text de prova. S’han inserit un enllaç, una taula, una imatge i un dibuix. Llista amb vinyetes recuperada en tornar a l’editor. Còpia privada afegida al Temari.
- **DOCX i PDF**. Exportació, lectura de l’arxiu amb comprovació CRC i reimportació com a document nou. Comprovació independent amb python-docx del text, l’alineació centrada, la negreta, la cursiva, el subratllat, la mida de 14 punts, una taula de tres files i dues imatges. PDF creat amb el motor d’impressió de Chromium i llegit amb pypdf, dues pàgines amb text i dues imatges en total. No s’ha utilitzat una impressora física ni s’ha completat el diàleg del sistema. Sense validació directa amb Microsoft Word.
- **Dibuix**. Imatge de fons, llapis, línia, cercle, fletxa, goma, rectangle i quadre de text creat amb un toc emulat. Moviment, redimensionament, desfer, refer, zoom, desplaçament, cancel·lació i confirmació de neteja. Comparació dels objectes després de reobrir, edició del text, PNG de 1.200 × 800 i inserció als apunts.
- **Cali**. Toc, animació, moviment reduït emulat, desactivació del moviment, missatges reduïts, ocultació persistent, recuperació des de Dades, resposta a una errada en pràctica i al final de sessió. Revisió de l’amplada del document i el llenç a 390, 768 i 1.250 píxels CSS.
- **Còpia**. Validació d’un perfil amb documents i dibuixos mitjançant el mateix mecanisme de còpia i lectura, i comprovació que el paquet de temari no inclou aquestes col·leccions.

## Grup i actualització

- **group-test.cjs**. Servidor Node local, SQLite i fitxers persistents. Tres sessions independents. S’ha verificat que un document i un dibuix es mantenen privats abans de confirmar i que un segon membre descarrega la còpia després de publicar. Comprovades la transcripció i la visualització del PNG. També s’han provat els permisos, la represa de pujada, els duplicats, les versions, els conflictes, la retirada, la revocació, el test des d’un apartat descarregat sense connexió i la conservació de la nota personal i el resultat.
- **pwa-test.cjs** amb la versió 1.1 i amb `--previous` per a la 1.2.1. Actualització a 1.3.0, identificadors antics, historial, empremtes, manifest, icones i guia. Reobertura sense xarxa amb el servidor aturat. Una passada des de 1.1 va superar el límit de 14 segons en obrir. S’ha repetit amb 30 segons de marge i ha finalitzat correctament. El temps de càrrega depèn de l’equip.
- **smoke.cjs**. Text de les mostres PDF, DOCX, PPTX, Markdown i TXT inspeccionat a les dues edicions.
- **portable-test.cjs**. Represa de la sessió després de tancar el navegador i lectura d’un PDF local sense xarxa.
- **classe-site**. S’ha reconstruït el Worker amb 27 recursos i se n’ha comprovat la sintaxi. Cap publicació HTTPS ni prova d’accés per internet. No s’han verificat credencials, D1 ni R2 remots.

## Incidències i reproducció

S’han corregit una pèrdua d’alineació en recuperar documents i una referència incorrecta al mostrar els materials descarregats. Per als estils de l’editor s’han permès les empremtes de quatre declaracions d’alineació, mantenint la resta de restriccions. S’han repetit les proves afectades amb resultat correcte.

Els guions .cjs, els exemples sample.* i les versions de referència per a les migracions són al directori de treball, al costat de la carpeta IntegraTest. Cal Node, Playwright amb BRAVE definit a l’executable Chromium i els ports 4173 i 4174 disponibles. Executa els guions de prova per separat. Els perfils de prova són temporals. El paquet de distribució conté l’aplicació i la documentació.

No s’han provat telèfons físics, instal·lació de la icona al sistema, altres motors de navegador, lector de pantalla, documents Word avançats, models d’IA, ús simultani intensiu ni pèrdua d’alimentació. El corrector local no és gramatical complet.

---

# Proves de la versió 1.2.1 · 16/12/2026

Windows, Node 24.24.0, Playwright i Brave Chromium en mode sense finestra. Perfils i documents sintètics independents. Les proves següents s’han executat amb l’aplicació del projecte. No s’han utilitzat dades personals del grup. Resultat de l’última passada de cada guió: codi de sortida 0.

## Fase 1 · Tests abans i després dels canvis

| Tema i apartat | Fàcil, pràctica | Mitjà, examen | Difícil, examen |
|---|---|---|---|
| Processos socials · u03370 | 5 preguntes · 5,50 | 5 preguntes · 5,50 | 1 disponible · 10 |
| Lectura del conflicte · u03400 | 5 preguntes · 5,50 | 5 preguntes · 5,50 | 1 disponible · 10 |
| Relació interpersonal · u00170 | 5 preguntes · 5,50 | 5 preguntes · 5,50 | 1 disponible · 10 |

**topics-test.cjs**. Selecció des del preparador, resposta per botons, finalització, consulta de les explicacions, citacions i obertura dels fragments. Es van contrastar els enunciats amb els tres glossaris i les claus amb una llista de conceptes esperada. Els fàcils reconeixen definicions. Els mitjans apliquen un concepte en una situació. Els difícils distingeixen dues decisions ordenades: estratificació i mobilitat, interès i opció de solució, escolta activa i assertivitat. S’han verificat quatre opcions diferents, una única clau, presència de les justificacions i pertinença a la font local. No s’ha fet validació docent.

- 33 preguntes en nou recorreguts. De les 33, 25 claus han canviat de posició a l’última passada i totes han mantingut la resposta prevista. La xifra pot variar per l’atzar.
- En els tests de cinc preguntes s’han introduït 3 encerts, 1 error i 1 omissió amb penalització de 0,25. Nota 5,50 sobre 10. En els difícils s’han demanat cinc i només se n’ha ofert una, amb avís. El mòdul 0179 sense banc ha impedit començar.
- Recuperació dels nou resultats després de tancar el navegador. Desena sessió amb una selecció desada de Lectura del conflicte, 5 preguntes mitjanes completades i corregides sense connexió.
- Incidència de programació corregida abans d’ampliar l’aplicació: faltava el control per reiniciar la selecció si no existia cap pla desat. Repetició correcta. Limitació de contingut: un únic cas difícil per apartat i alguns indicis molt explícits als mitjans. No s’han detectat dues respostes defensables als 33 exemples revisats. No es pot extrapolar aquest judici a les aportacions particulars.

## Fase 2 · Grup classe

**group-test.cjs**. Servidor HTTP amb SQLite i fitxers en directori de prova, tres contextos de navegador, un d’administració i dos de membres. Proves completades de creació de codis, pujada interrompuda artificialment abans de l’arribada al servidor, reobertura i reintent, reinici del servei sobre el mateix directori i consulta des del segon membre. S’ha filtrat per autor i mòdul, descarregat la còpia, desat una anotació privada i seleccionat un sol apartat. El segon apartat no figurava al text per al model. S’ha escrit una pregunta, desat la selecció i obtingut un 10 sense xarxa després de recarregar.

S’ha comprovat el rebuig de duplicats, de revisions desfasades, de l’accés anònim, de l’eliminació aliena i de l’accés després de la revocació. La versió nova ha conservat la nota personal i el text de l’intent de la versió anterior. L’administrador ha retirat el document i les dues còpies locals han continuat disponibles. Dues incidències del guió, un selector que apuntava a un botó ocult i un text esperat diferent de l’avís de duplicat, es van ajustar abans de repetir la prova.

El Worker de classe-site s’ha compilat i s’ha executat el gestor localment per comprovar els recursos de l’índex, el rebuig sense identitat i el mode de grup amb una identitat de prova. **No hi ha desplegament verificat ni prova entre dispositius per internet**. El repositori de publicació no s’ha pogut resoldre per DNS. La prova anterior entre usuaris correspon al servidor Node en local. Queden pendents HTTPS remot, identitat allotjada, D1, R2 i càrrega concurrent real.

## Fase 3 · Instal·lació i regressió

- **pwa-test.cjs**. S’ha servit la còpia 1.1 des de copia-1.1.zip, creat un intent, canviat al codi 1.2.1 i reobert el perfil. En un primer recorregut es mostrava encara la versió antiga. S’ha ajustat l’activació en acabar la instal·lació i el guió espera explícitament l’estat activat. Repetició correcta amb el mateix perfil, historial, empremtes de documents i mida del banc. Comprovació del manifest, les dues icones, la guia i l’amplada d’Inici i Grup classe a 360, 768 i 1280 px. S’ha aturat el servidor, desactivat la xarxa del context i reobert l’aplicació i els resultats.
- **tests.cjs**. 220 preguntes, validació i importació amb citació, correcció, pausa, represa sense xarxa, còpies, intercanvi, perfils i deu vistes a 390 px.
- **study-test.cjs**. Tres nivells, canvi de tema, examen, repetició, autoria, revisió, anul·lació, recàlcul, perfil antic i corrector en les dues edicions.
- **portable-test.cjs**. HTML sense xarxa, represa i PDF local. **smoke.cjs**. Text extret de PDF, DOCX, PPTX, Markdown i TXT inspeccionat en les dues edicions.

Per repetir, executa cada fitxer .cjs de prova amb Node des de l’arrel, d’un en un, amb Playwright disponible i BRAVE configurat. Deixa lliures els ports 4173 i 4174. Els guions creen perfils temporals. L’estat sense xarxa es força amb setOffline(true). No s’ha comprovat la instal·lació física de la icona, la pantalla d’arrencada del sistema operatiu, l’ús en telèfons reals, Safari, Firefox, un lector de pantalla, models de generació ni la resistència a fallades de disc o interrupcions arbitràries durant l’escriptura.

# Proves de la versió 1.1 · 16/12/2026

Execució a Windows amb Node 24.24.0, Playwright 1.62.1 i Brave Chromium en mode sense finestra. Perfils de prova independents, mostres sintètiques i cap clau ni model. S’han executat els quatre guions des de l’arrel del projecte. Cal tenir Playwright accessible a Node, definir BRAVE amb la ruta de l’executable i deixar lliure el port 4173. Executa els guions d’un en un.

| Guió | Resultat de l’última execució |
|---|---|
| node smoke.cjs | Codi de sortida 0. Inspecció dels textos extrets en les dues edicions. PDF amb dues pàgines amb contingut i una de buida amb avís, DOCX amb avís de taula, PPTX, Markdown amb dues seccions i TXT amb accents. |
| node tests.cjs | Codi 0. 220 enunciats diferents, distribució 100/100/20, validació de claus, opcions i citacions, hores del pla, selecció estricta, avís d’insuficiència, importació JSON i rebuig de duplicats d’opció. Correcció immediata, font, represa sense xarxa i examen amb 1 encert, 1 error, 1 omissió, 1 anul·lació i 0,25 de penalització (2,50/10). Cerca, pràctica, perfils, restauració de còpia, intercanvi, rebuig d’empremta alterada i nou vistes sense desbordament horitzontal a 390 px. |
| node portable-test.cjs | Codi 0. HTML local sense xarxa, resposta i correcció recuperades després de tornar a obrir el navegador, importació PDF en fred. |
| node study-test.cjs | Codi 0. Perfil simulat amb banc anterior de 100 preguntes, marca i suspensió conservades. Canvi de tema, tres nivells de 0337, abast i citacions, solució diferida a l’examen, repetició de fallades, autoria manual a partir d’apunts, pla desat, reobertura i revisió d’intents. Clau deliberadament errònia corregida de 0 a 10, anul·lació posterior sense preguntes vàlides i original intacte. Verificació de la còpia amb revisions. En ambdues edicions sense xarxa, ortografia de mot i text, accent, puntuació, gramàtica parcial, activació amb Enter, acceptació, ignorar, desfer i afegir un terme. Persistència del terme a la PWA. Quatre vistes a 360, 768 i 1280 px. Cap petició HTTP externa observada a les pàgines provades. |

La desconnexió es va simular amb setOffline(true) al context del navegador i es va comprovar navigator.onLine. La PWA es va obrir primer amb el servidor local per preparar la cau. L’HTML es va obrir directament sense xarxa. A la primera prova de la PWA el perfil al directori temporal del sistema no va completar la instal·lació de la cau. S’ha repetit amb perfils nous a l’arrel del projecte, amb límit d’espera explícit. No s’ha aïllat la causa del primer bloqueig. En la prova de compatibilitat una pregunta mitjana suspesa deixa nou disponibles en aquell mòdul. Es comprova que continua suspesa.

## Límits de les comprovacions actuals

No s’han provat proveïdors ni models reals, baixades dels manuals, dispositius físics, instal·lació al sistema, altres navegadors, lectors de pantalla, impressió, portapapers del sistema, càrregues exhaustives o quotes. No s’ha utilitzat cap perfil personal real. L’exactitud de totes les decisions pedagògiques, la detecció d’ambigüitats i la qualitat lingüística no queden certificades per aquests guions. Els resultats següents són històrics.

# Proves de la versió 1.0

Execució local del 15/12/2026 amb Node 24.24.0, Playwright 1.62.1 i Brave Chromium 159 en mode sense finestra a Windows. Sense compte, model ni claus. Els fitxers són mostres sintètiques de formats reals, sense informació d’alumnat.

## Resultats observats

| Prova | Resultat |
|---|---|
| Banc inicial | 100 enunciats diferents, quatre opcions i clau correcta amb justificació i fragment local. 2.000 h i 515 h d’empresa. |
| PDF | Es van extreure els dos textos i es va assenyalar la tercera pàgina buida. Provada la importació en fred des de l’HTML sense xarxa. |
| DOCX, PPTX, TXT, Markdown | Extracció de paràgrafs, avís de taula a Word, text de diapositiva, accents i dos apartats Markdown en les dues edicions. |
| Abast | Importació de sample.md, selecció de la primera secció i absència de la marca EXCLOS de la segona a les dades preparades per al model. Avís de material insuficient. |
| Validació | Rebuig d’opcions repetides, admissió de JSON amb citació literal, activació després de revisió i correcció immediata amb accés a la font. |
| Examen | Opcions barrejades. Un encert, un error amb penalització de 0,25, una omissió i una anul·lada. Nota observada 2,50 sobre 10. |
| Persistència PWA | Tancament complet del context persistent del navegador, reobertura amb la xarxa desactivada a Playwright, comprovació de navigator.onLine fals, represa a la tercera pregunta, cerca i pràctica nova. |
| HTML portàtil | Obertura amb el context sense xarxa, pràctica i pausa. Nova instància del navegador amb el mateix perfil, resposta i correcció recuperades. |
| Perfils i còpies | Un perfil nou va començar amb zero intents. Paquet compartit sense text privat, originals ni progrés. Importació del paquet, rebuig d’una còpia amb empremta alterada i restauració de 3 intents, 18 documents i 101 preguntes. |
| Pantalla estreta | A 390 × 844, les set vistes principals no van desbordar horitzontalment la pàgina. |

## Incidències resoltes

Es va corregir un tancament sintàctic a la vista curricular. La primera prova d’anul·lació enviava un avís buit i no suspenia la pregunta. Es va corregir el guió perquè indiqués un motiu. En repetir els recorreguts es va detectar que una acció immediata podia coincidir amb un desament. Es van bloquejar temporalment els botons durant les accions i es va comprovar l’índex després de cada avanç. L’última passada dels guions va acabar sense error.

## Pendent o fora de l’abast comprovat

- Generació amb un proveïdor o model real i verificació semàntica de les seves respostes. Es va provar la preparació de dades i el retorn amb JSON escrit per a la prova.
- Baixada del manual des del servidor local amb sortida a internet. La xarxa del procés no resolia ioc.xtec.cat. No s’han fet descàrregues de pagament ni instal·lacions de models.
- Instal·lació des del menú del sistema, telèfon físic, Safari, Firefox, lector de pantalla, impressió física, comprovació visual del solucionari, esgotament de quota, interrupcions durant escriptura, temporitzador llarg i càrrega amb molts manuals.
- OCR integrat, detecció general de contradiccions semàntiques i verificació automàtica de respostes múltiples defensables. No són funcions disponibles.
- Revisió docent del banc, correspondència completa amb el currículum català consolidat i verificació de tots els criteris.

## Reproducció

Els guions de prova es troben al costat de la carpeta IntegraTest dins del ZIP. Des de l’arrel descomprimida, amb Node, Playwright i BRAVE definit amb la ruta de l’executable Chromium de prova, executa per separat `node smoke.cjs`, `node tests.cjs` i `node portable-test.cjs`. Deixa lliure el port 4173. Es creen perfils temporals independents al directori de treball. S’inclouen les mostres i el generador fixtures.py per si cal regenerar-les amb reportlab, python-docx i python-pptx. Aquestes eines de prova no són necessàries per estudiar.
