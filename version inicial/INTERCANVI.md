# Intercanvi local v1

## Recursos i privacitat

El directori forma part de l’aplicació. Les consultes, els filtres i la selecció temporal queden fora de les còpies de perfil, els paquets de preguntes i el grup classe. El full que es pot copiar o desar conté les fitxes seleccionades, incloses les fonts i els avisos. Revisa’l abans de compartir-lo. El contingut pot revelar necessitats sensibles encara que no hi consti cap nom. Tingues cura dels fitxers, la impressora i el porta-retalls si el dispositiu és compartit.

## Preguntes

Objecte JSON UTF-8 amb una matriu questions. El fitxer que genera «Exporta per a ChatGPT» conté la instrucció, els identificadors i les dades que pots usar. A l’exemple, els identificadors corresponen a la primera guia. Per importar-lo des de l’examen tria 0337, Processos socials. També es pot importar des del banc sense el filtre d’examen.

```json
{"questions":[{
  "doc":"it0337","part":"u03370","version":"IT-1.0","code":"0337",
  "topic":"Processos socials","goal":"Distingir canvi de posició i jerarquia",
  "level":"Mitjana","ask":"Quin concepte exigeix comparar la posició social en dos moments diferents?",
  "quote":"Canvi de posició dins l’estructura social al llarg de la vida o entre generacions.",
  "opts":[
    {"id":"a","label":"Socialització","why":"Descriu com s’aprenen normes, sense exigir cap canvi d’estrat."},
    {"id":"b","label":"Mobilitat social","why":"Cal observar com varia la posició dins l’estructura."},
    {"id":"c","label":"Estratificació social","why":"Permet descriure la jerarquia en un moment determinat."},
    {"id":"d","label":"Inclusió social","why":"Se centra en l’accés i la participació, que no exigeixen canviar d’estrat."}
  ],"key":"b"
}]}
```

D’1 a 200 preguntes. Els camps són obligatoris. Les quatre opcions han de tenir identificadors i textos diferents. key identifica una opció i no la seva posició. level admet Fàcil, Mitjana o Difícil. quote ha de ser literal, d’almenys vuit caràcters. El sistema assigna l’ID de pregunta en importar. Es comproven claus, versió, referència, textos, selecció quan s’importa des d’un examen i similitud lèxica dels enunciats. Una coincidència de Jaccard de 0,85 o més entre conjunts de paraules normalitzades impedeix la importació. Si falla una pregunta es rebutja el lot. La revisió conceptual és humana.

## Paquets

```json
{"format":"IntegraTest/1","type":"backup","data":{},"sha256":"..."}
```

sha256 és l’empremta hexadecimal de la representació UTF-8 de JSON.stringify(data), sense espais afegits. Comprova la integritat accidental, no autentica el remitent. No obris paquets de procedència dubtosa.

- backup conté schema 1, rev, settings, modules, docs, bank, plans, flags, repeat, history, conflicts i opcionalment session. Cada doc conserva parts, metadades, índex i, per als originals importats, raw com a URL de dades base64 i extracted. hash es calcula sobre els bytes originals o, quan no hi ha fitxer, sobre JSON.stringify(parts). Es restaura en un perfil nou.
- share conté modules, docs i bank. Només s’exporten documents explícitament marcats i preguntes actives autoritzades. Inclou el text íntegre dels documents seleccionats, metadades d’autoria, llicència i referències. No inclou els fitxers binaris, les notes, les marques, els noms de perfil, els resultats ni les claus. Les preguntes noves tornen a quedar pendents. S’ometen preguntes semblants. Si un document coincideix en ID i difereix en contingut, s’atura la fusió.
- Les sessions conserven l’ordre d’opcions, les claus, els enunciats, les referències a versions, les respostes, les anul·lacions i la puntuació. No hi ha migració automàtica entre esquemes futurs.

La implementació de referència és a web/core.js i web/app.js.

## Compatibilitat de la versió 1.1

El format de paquet i l’esquema local continuen a 1. En importar des del preparador, el lot ha de respectar el màxim demanat, la dificultat concreta si s’ha triat, el tema del banc si està filtrat i els apartats inclosos. «Mitjà» es desa com a Mitjana per compatibilitat. Les instruccions admeten una llista buida quan el material no justifica preguntes. La interfície avisa i no incorpora cap element en aquest cas. Les preguntes procedents del generador, del JSON o d’un paquet compartit queden pendents de revisió humana. El formulari manual permet confirmar la revisió durant la creació.

- El perfil pot contenir levelsVersion i dictionary. El primer indica si ja s’han afegit els exercicis dels tres nivells. El segon és una llista privada de termes personals. Cap dels dos camps forma part dels paquets share.
- Un pla pot desar topic per restringir les preguntes a un tema del banc. Els plans antics sense aquest camp no filtren per tema.
- En la primera revisió d’un resultat es desa original amb l’intent complet. changes conserva cada decisió, la pregunta prèvia, el motiu, la data i les puntuacions anterior i posterior. result continua reflectint la nota actual. La restauració verifica tant la puntuació original com l’actual. Els canvis s’apliquen a l’intent seleccionat, amb reconstrucció del repàs de la pregunta afectada. La suspensió de la versió coincident al banc impedeix continuar utilitzant-la fins a la revisió personal.
- Els esborranys del corrector i la seva pila de canvis viuen en memòria i queden fora de les còpies. Els documents, resultats, incidències i termes personals es conserven a la còpia privada.

La lògica nova es distribueix també entre web/levels.js, web/results.js i web/catala.js.


## Biblioteca del grup · versió 1.2.1

La PWA utilitza /class/ al mateix origen. El servei manté la identitat, el rol, el catàleg i els originals amb text revisat. El navegador envia només els camps de publicació, l’original i els apartats. Cada pujada té un identificador d’operació op i una revisió de partida. Les revisions s’escriuen amb comprovació atòmica, un fitxer nou i un índex únic d’empremtes SHA-256 actives. El reintent d’una operació ja publicada retorna la confirmació si encara és la vigent. Una revisió desfasada requereix intervenció explícita.

Una descàrrega comprova l’empremta dels bytes, crea identificadors locals d’apartat i desa la procedència a group amb origen, document i revisió. El text revisat pot ser diferent de l’extracció inicial. Les notes personalNote, la cua classQueue, el nom del compte classAccount i els documents descarregats formen part de la còpia privada, no del paquet share ni d’altres publicacions. El codi d’accés es desa separadament per perfil i origen i no forma part de la còpia. En restaurar o canviar d’origen cal identificar-se de nou. La cua no s’envia automàticament.

El procediment manual de paquets continua disponible. Marcar un document com a exportable a Temari no el publica a la classe. Consulta GRUP-CLASSE.md per a la configuració i les diferències entre les dues opcions de servidor.


## Documents i dibuixos de la versió 1.3.0

El registre privat continua amb esquema 1. Admet les col·leccions opcionals documents i drawings, la darrera selecció de cada eina i les preferències de la Cali. En obrir un document es reconstrueix el format amb etiquetes permeses i imatges locals. La còpia de perfil inclou aquests camps, la representació editable, el diccionari i els resultats. El paquet d’intercanvi de temari els exclou. L’historial de desfer de cada eina és temporal.

1. Entra al grup de la PWA. Obre el document o dibuix. Prem **Comparteix amb la classe** i revisa la còpia DOCX o PNG. En un esquema, completa la descripció o transcripció, ja que el test utilitza el text. No hi ha OCR.
2. Revisa els apartats, el mòdul, el títol i la versió. **Desa a la biblioteca** crea un original personal independent a Temari, fins i tot si després cancel·les la publicació. L’editor continua conservant el projecte privat.
3. Revisa el fitxer que es publicarà, el tema i el permís. Cap edició del text extret elimina dades del DOCX o PNG original. Si cal ocultar res, cancel·la i prepara un original nou. Només en confirmar es publica o s’afegeix la còpia a la cua. Si es vol actualitzar una aportació anterior, tanca aquesta finestra i, a **Grup classe**, tria **Publica una versió nova** sobre l’aportació i selecciona la nova còpia de Temari.

Al fitxer portàtil es pot exportar el DOCX o PNG per pujar-lo a la PWA. El grup no rep l’historial de treball, els altres projectes ni els resultats. La descàrrega distribueix una còpia, sense coedició en directe.


## Propostes de classe i perfil · 2.0.0

El tauler usa la mateixa identitat que la biblioteca privada. Les quatre modalitats són pregunta, data, recurs i esmena. L’autor veu la previsualització i confirma l’enviament. La proposta pendent és visible per a l’autor i l’administració. Només administració l’aprova. L’autor i administració la poden retirar. Les propostes retirades queden marcades a la base del servidor i desapareixen del tauler. Les còpies locals es mantenen.

- La pregunta inclou l’enunciat, les opcions, les justificacions, la clau i la citació amb l’empremta del document. El fitxer i els resultats no formen part de la proposta. Abans d’importar-la cal tenir la mateixa font local, el codi, l’apartat i la citació verificables. Es rebutgen duplicats i queda pendent de revisió personal.
- Els recursos porten dades públiques i font HTTPS. Les esmenes no alteren el directori original. Revisa-les abans de donar per bona cap dada. Obre els enllaços només si reconeixes la font.
- Les dates de classe es copien a l’agenda personal a petició de l’alumne. Comprova les modificacions al tauler.
- El tauler requereix connexió. Si es talla durant una proposta, torna a consultar el tauler abans de repetir l’enviament. No utilitza la cua dels documents.
- La còpia completa del perfil inclou intents simulats, esborranys desats, documents, carpetes, serveis propis, avisos, agenda, repassos i respostes obertes. No hi ha xifrat del perfil. Els paquets de preguntes i materials no exporten aquests nous camps personals. Una còpia creada amb 2.0.0 s’ha de restaurar amb aquesta versió o una versió compatible.

