# Fonts d’IntegraTest

> Document de la versió 2.0.0, conservat per la traçabilitat de les fonts. Les rutes `web/` i les ordres `node …` es refereixen a aquella versió, que no és en aquest repositori. El recull de 130 fitxes tampoc no hi és.

## Recursos per a la derivació social · 18/12/2026

El directori és independent del banc de preguntes i del pla d’estudis.

- **Recull aportat**. Recull_recursos_Blanes_Lloret_Palafolls_Tordera_Pineda_2026.docx. 30 fitxes de Blanes (5/11/2026), 26 de Lloret de Mar, 24 de Palafolls, 26 de Tordera i 24 de Pineda de Mar (8/11/2026). Es conserven 203 referències de les fitxes, amb repeticions. Les inicials B, L, P, T i I identifiquen la guia i el número indica la posició original. A cada municipi hi ha sis itineraris orientatius adaptats del final de la guia, amb enllaços a fitxes locals. El text i l’ordre d’alguns passos s’han resumit o ajustat.
- **Ampliació web**. Les fitxes W01 a W86 inclouen una síntesi pròpia i els enllaços de cada servei. S’ha consultat documentació d’ajuntaments, consells comarcals, Generalitat, organismes estatals i entitats. Es poden obrir les fonts des de la fitxa o consultar-les a [serveis.json](src/content/serveis.json). Hi ha 105 URL diferents en aquesta ampliació comptant també els contrastos municipals i l’enllaç de suport d’ASPRONIS.
- **Exemples de fonts**. [El Kaliu de Lloret](https://www.lloret.cat/ca/seccions/benestar-i-familia2/serveis-especialitzats-datencio-social/centre-de-dia-201cel-kaliu201d), [transport adaptat de la Selva](https://benestar.selva.cat/TA.php), [transport adaptat del Maresme](https://www.ccmaresme.cat/el-servei-de-transport-adaptat/), [inserció laboral de MIFAS](https://www.mifas.cat/ca/integracio-laboral/), [orientació d’ASPRONIS](https://www.aspronis.com/formacio-i-insercio/orientacio-i-insercio/) i [assessorament d’AMIC](https://www.associacioamic.cat/estrangeria/).
- **Abast del contrast**. S’han comparat amb els webs municipals els telèfons principals de Serveis Socials dels cinc municipis. Hi ha avisos quan s’han detectat adreces discordants, convocatòries antigues, terminis vençuts o afectacions temporals. El recull conserva la seva data inicial. La revisió és documental, sense trucades, verificació de places ni comprovació exhaustiva de tots els enllaços del recull. Confirma la vigència abans de derivar.
- **Classificació**. [resources.ts](src/domain/resources.ts) conté agrupacions, sinònims i criteris d’orientació. Un recurs pot tenir més d’una guia i atendre més d’un col·lectiu. El municipi identifica la guia o l’àrea de referència, que pot remetre a un altre terme municipal. La classificació i els itineraris no són un dictamen d’accés. El catàleg és una instantània parcial, sense actualització automàtica.
- **Manteniment**. recull.js conté les dades extretes i l’empremta SHA-256 de l’original. Al projecte de treball, recull.py requereix python-docx i el DOCX original. Les posicions estan adaptades a aquesta edició. Si es canvia l’original, revisa també els codis, les categories, els terminis i els itineraris. Després actualitza la memòria cau de la PWA i regenera la versió portàtil amb `node portable.cjs` des de la carpeta de l’aplicació.
- **Drets**. El DOCX original no forma part del paquet. El directori inclou text del recull facilitat per l’usuari. No s’hi ha identificat una llicència oberta de redistribució. Les llicències dels manuals de l’IOC no s’estenen al directori. Abans d’una publicació externa comprova els permisos del recull i les condicions de les fonts.

## Ampliació territorial i pràctica · Versió 2.0.0

El directori integra les 130 fitxes del recull i 86 d’ampliació. Les noves fitxes W81 a W86 remeten a informació municipal de [Malgrat de Mar](https://www.ajmalgrat.cat/el-municipi/194-adreces-i-telefons/punts-datencio-al-ciutada/1774-departament-daccio-social-i-ciutadania.html?lang=ca), [Santa Susanna](https://www.stasusanna.cat/ca/ajuntament/atencio-ciutadana/atencio-telefonica), [Calella](https://www.calella.cat/ciutat/guia-del-municipi/equipaments/1518-area-de-politica-social.html), [Arenys de Mar](https://arenysdemar.cat/telefons), [Girona](https://web.girona.cat/ssocials/atencio-social) i [Mataró](https://www.mataro.cat/sites/guia-acollida/benestar-social). Consulta documental del 18/12/2026. Alguns directoris tenen una data d’edició anterior. Confirma la seu i l’equip que correspon a la persona abans de desplaçar-t’hi.

El mapa esquemàtic és original. Les coordenades de referència s’han arrodonit o adaptat a partir de [GeoNames](https://www.geonames.org/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) i Latitude.to. El càlcul esfèric aproxima la distància entre dos punts de referència municipals. No informa sobre rutes, temps, disponibilitat, transport o accessibilitat física.

- GeoNames · [Palafolls](https://www.geonames.org/postal-codes/ES/08389), [Tordera](https://www.geonames.org/3107955/tordera.html), [Malgrat de Mar](https://www.geonames.org/3117636/malgrat-de-mar.html), [Santa Susanna](https://www.geonames.org/3109680/santa-susanna.html), [Arenys de Mar](https://www.geonames.org/3129661/arenys-de-mar.html) i [Mataró](https://www.geonames.org/postal-codes/1510198).
- Latitude.to · [Blanes](https://latitude.to/map/es/spain/cities/blanes), [Lloret de Mar](https://latitude.to/map/es/spain/cities/lloret-de-mar), [Pineda de Mar](https://latitude.to/map/es/spain/cities/pineda-de-mar), [Calella](https://latitude.to/map/es/spain/cities/calella) i [Girona](https://latitude.to/map/es/spain/cities/girona).

Els quatre nous casos, opcions, conseqüències, pautes, criteris d’autoavaluació i plantilles són exercicis ficticis d’IntegraTest. Parteixen de les guies de repàs de context social, inserció, autonomia i metodologia. Les respostes simulades no són prediccions. No substitueixen protocols, valoracions professionals ni criteris del professorat. El simulador consulta fitxes reals del directori. Les targetes i preguntes obertes presenten preguntes actives sense mostrar d’entrada les opcions. La referència és la del banc local.

## Mapa curricular i fonts · 15/12/2026

Àmbit provisional de Catalunya, CFPS SCC0. La fitxa de la Generalitat del 9/12/2026 dona 1.485 hores al centre i 515 a l’empresa. Les hores de cada mòdul provenen del quadre de les orientacions, pàgines 2 i 3, contrastat amb el pla de l’IOC. El curs concret no es pressuposa. OPT és una clau interna. No és un codi oficial.

El RD 1074/2012 estableix el títol. L’apartat d’anàlisi del BOE registra la derogació d’un annex el 2020 i les modificacions de 2023 i 2024. Per als mòduls actualitzats es fa servir el RD 289/2023. El RD 500/2024 canvia l’estructura i la denominació del projecte i dona caràcter orientatiu als continguts bàsics. El RD 659/2023 aporta els mòduls comuns. El currículum de 2017, DOGC 7420, CVE-DOGC-A-17205055-2017, s’ha consultat en còpia oficial allotjada a TodoFP. La fitxa s’ha localitzat a través de Govern Obert. Els camps dinàmics de vigència i traçabilitat del Portal Jurídic no han mostrat el contingut. No es pot certificar el consolidat català ni totes les instruccions posteriors. F10 és una orientació de 2024. No s’han convertit les UF a RA ni s’han equiparat FOL/EIE amb IPE.

## Cobertura local

Hi ha 17 fitxes locals, 16 casos guiats, 20 apartats de repàs amb glossari i 300 preguntes de pràctica en un perfil nou. La versió 1.3.0 del 16/12/2026 inclou 100 preguntes de definicions, 100 d’aplicació i 100 casos difícils de doble decisió. Cada glossari aporta cinc preguntes per nivell. Dels casos difícils, 20 provenen de la versió 1.1 i 80 són nous. Les situacions són exemples didàctics propis. Les claus i les alternatives s’han construït a partir de les definicions i els indicis de web/bank.js, amb una comprovació literal abans d'afegir cada cas. S’ha contrastat el contingut nou amb les definicions IT-1.0 de cada apartat, sense ampliar la cobertura curricular ni actualitzar la verificació externa de 2026. La dificultat és una classificació didàctica sense calibratge ni validació docent. Cada pregunta té una font immediata dins del glossari local. Les referències externes corresponen al mòdul i no certifiquen literalment cada exemple. Les vinculacions RA i criteris s’ofereixen com a síntesi orientativa dels mínims estatals, separada del banc.

| Codi | Mòdul | Centre | Empresa | RA / CA de mostra | Preguntes | Base RA |
|---|---|---:|---:|---:|---:|---|
| 0337 | Context de la intervenció social | 99 | 33 | 5 / 5 | 22 | F7 |
| 0338 | Inserció sociolaboral | 132 | 66 | 5 / 5 | 22 | F7 |
| 0339 | Atenció a les unitats de convivència | 99 | 33 | 6 / 6 | 22 | F7 |
| 0340 | Mediació comunitària | 99 | 53 | 4 / 4 | 22 | F7 |
| 0341 | Suport a la intervenció educativa | 66 | 66 | 4 / 4 | 22 | F7 |
| 0342 | Promoció de l'autonomia personal | 99 | 99 | 7 / 7 | 22 | F6 |
| 0343 | Sistemes augmentatius i alternatius de comunicació | 99 | 33 | 5 / 5 | 22 | F7 |
| 0344 | Metodologia de la intervenció social | 66 | 66 | 5 / 5 | 22 | F6 |
| 0017 | Habilitats socials | 66 | 66 | 5 / 5 | 22 | F7 |
| 0020 | Primers auxilis | 66 | 0 | 4 / 4 | 22 | F6 |
| 0179 | Anglès professional | 66 | 0 | 5 / 5 | 0 | F9 |
| 1665 | Digitalització aplicada als sectors productius | 33 | 0 | 6 / 6 | 0 | F9 |
| 1708 | Sostenibilitat aplicada al sistema productiu | 33 | 0 | 6 / 6 | 0 | F9 |
| 1709 | Itinerari personal per a l'ocupabilitat I | 99 | 0 | 5 / 5 | 0 | F9 |
| 1710 | Itinerari personal per a l'ocupabilitat II | 66 | 0 | 5 / 5 | 0 | F9 |
| 0345 | Projecte intermodular d'Integració social | 198 | 0 | 4 / 4 | 0 | F6 |
| OPT | Mòdul professional optatiu | 99 | 0 | 0 / 0 | 0 | Centre |

Falten els criteris més enllà de la lletra a, les concrecions del centre i el banc de mòduls comuns, projecte i optativa. El M05 antic només orienta el vocabulari dels sistemes amb i sense ajuda, recollits a 0343. Els recursos EDI són de mòduls compartits. Els índexs de l’IOC no determinen la distribució del vostre cicle.

## Inventari

40 referències localitzades, amb verificació parcial del PJUR. Cap manual curricular extern íntegre al paquet. 6 PDF amb llicència consultada i opció de baixada individual, pendents de descàrrega. No s’han pogut obrir els PDF complets 0337, 0342 i 0020 des del lector web. S’han emprat índexs i seccions accessibles. La descàrrega directa del 0341 des de l’entorn d’execució va fallar en resoldre el servidor IOC. Les fitxes locals mostren els identificadors i SHA-256 propis. No s’atribueixen empremtes a documents no descarregats. s/d indica versió sense confirmar.

| ID | Organisme, document i URL | Versió | Ús o drets |
|---|---|---|---|
| F0 | [XTEC · Família de serveis socioculturals](https://xtec.gencat.cat/ca/curriculum/professionals/fp/titolsloe/servsocioculturals/) | 02.03.2026 | Consulta sense reproducció íntegra |
| F1 | [Generalitat · Fitxa SCC0](https://www.gencat.cat/ensenyament/eac/pdf/CFPS____SCC0_CA.pdf) | 09.12.2026 | Consulta sense reproducció íntegra |
| F2 | [IOC · Pla d’estudis](https://ioc.xtec.cat/educacio/grups-moduls/integracio-social/) | s/d | Consulta sense reproducció íntegra |
| F3 | [IOC · Repositori](https://ioc.xtec.cat/educacio/recursos/) | s/d | Consulta sense reproducció íntegra |
| F4 | [IOC · Context](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0337_/web/fp_iso_m0337_htmlindex/index.html) | 02.2025 | Consulta sense reproducció íntegra |
| F5 | [IOC · Suport educatiu](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0341_/web/fp_iso_m0341_htmlindex/index.html) | 09.2025 | Consulta sense reproducció íntegra |
| F6 | [BOE · RD 1074/2012, annex I i anàlisi](https://www.boe.es/eli/es/rd/2012/07/13/1074) | 2012 + anàlisi | Disposició legal · art. 13 TRLPI |
| F7 | [BOE · RD 289/2023, modificació de l’annex I](https://www.boe.es/eli/es/rd/2023/04/18/289) | 2023 | Disposició legal · art. 13 TRLPI |
| F8 | [BOE · RD 500/2024, mòduls i projecte](https://www.boe.es/eli/es/rd/2024/05/21/500) | 2024 | Disposició legal · art. 13 TRLPI |
| F9 | [BOE · RD 659/2023, annexos V, VII, VIII i X](https://www.boe.es/buscar/act.php?id=BOE-A-2023-16889) | consolidat consultat | Disposició legal · art. 13 TRLPI |
| F10 | [Departament · Orientacions SCC0, §6 i §8](https://repositori.educacio.gencat.cat/bitstream/handle/20.500.12694/6126/orientacions_centres_educatius_organitzar_cicle_formatiu_grau_superior_integracio_social.pdf?isAllowed=y&sequence=1#page=2) | 240419 | Consulta sense reproducció íntegra |
| F11 | [DOGC 7420 · ENS/162/2017 via TodoFP · històric](https://www.todofp.es/dam/jcr%3A92a1859d-89cd-495a-8cf7-f8d46bd0385f/cat_integracion-social.pdf#page=1) | 26.07.2017 | Disposició legal · art. 13 TRLPI |
| F12 | [Canal Salut · Primers auxilis, PAS](https://canalsalut.gencat.cat/ca/salut-a-z/p/primers-auxilis/) | s/d | Consulta sense reproducció íntegra |
| F13 | [IOC · Glossari 0337](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0337_/web/fp_iso_m0337_htmlindex/glossari.html) | s/d | Consulta sense reproducció íntegra |
| F14 | [IOC · Inserció sociolaboral](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0338_/web/fp_iso_m0338_htmlindex/index.html) | June 2026 | Consulta sense reproducció íntegra |
| F15 | [IOC · Glossari 0338](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0338_/web/fp_iso_m0338_htmlindex/glossari.html) | s/d | Consulta sense reproducció íntegra |
| F16 | [IOC · Atenció a les unitats de convivència](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0339_/web/fp_iso_m0339_htmlindex/index.html) | de setembre 2025 | Consulta sense reproducció íntegra |
| F17 | [IOC · Glossari 0339](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0339_/web/fp_iso_m0339_htmlindex/glossari.html) | s/d | Consulta sense reproducció íntegra |
| F18 | [IOC · Mediació comunitària](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0340_/web/fp_iso_m0340_htmlindex/index.html) | August 2026 | Consulta sense reproducció íntegra |
| F19 | [IOC · Glossari 0340](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0340_/web/fp_iso_m0340_htmlindex/glossari.html) | s/d | Consulta sense reproducció íntegra |
| F20 | [IOC · Glossari 0341](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0341_/web/fp_iso_m0341_htmlindex/glossari.html) | s/d | Consulta sense reproducció íntegra |
| F21 | [IOC · Promoció de l'autonomia personal](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0342_/web/fp_iso_m0342_htmlindex/index.html) | October 2025 | Consulta sense reproducció íntegra |
| F22 | [IOC · Glossari 0342](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0342_/web/fp_iso_m0342_htmlindex/glossari.html) | s/d | Consulta sense reproducció íntegra |
| F23 | [IOC · Sistemes augmentatius i alternatius de comunicació · antic M05, només suport temàtic](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m05_/web/fp_iso_m05_htmlindex/resultats.html) | s/d | Consulta sense reproducció íntegra |
| F24 | [IOC · Glossari M05 antic](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m05_/web/fp_iso_m05_htmlindex/glossari.html) | s/d | Consulta sense reproducció íntegra |
| F25 | [IOC · Metodologia de la intervenció social](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0344_/web/fp_iso_m0344_htmlindex/index.html) | September 2026 | Consulta sense reproducció íntegra |
| F26 | [IOC · Glossari 0344](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0344_/web/fp_iso_m0344_htmlindex/glossari.html) | s/d | Consulta sense reproducció íntegra |
| F27 | [IOC · Habilitats socials · col·lecció EDI](https://ioc.xtec.cat/materials/FP/Recursos/fp_edi_m0017_/web/fp_edi_m0017_htmlindex/resultats.html) | s/d | Consulta sense reproducció íntegra |
| F28 | [IOC · Glossari 0017](https://ioc.xtec.cat/materials/FP/Recursos/fp_edi_m0017_/web/fp_edi_m0017_htmlindex/glossari.html) | s/d | Consulta sense reproducció íntegra |
| F29 | [IOC · Primers auxilis · col·lecció EDI](https://ioc.xtec.cat/materials/FP/Recursos/fp_edi_m0020_/web/fp_edi_m0020_htmlindex/) | October 2026 | Consulta sense reproducció íntegra |
| F30 | [Generalitat · Tramitació finalitzada ENS/162/2017](https://governobert.gencat.cat/ca/transparencia/normativa-i-informacio-interes-juridic/normativa/normativa-en-tramit/edu/finalitzats/ointegracio) | 2017 | Consulta sense reproducció íntegra |
| F31 | [DOGC · Ordre ENS/162/2017 · fitxa](https://dogc.gencat.cat/ca/document-del-dogc/?documentId=793617) | 26.07.2017 | Disposició legal · art. 13 TRLPI |
| F32 | [Portal Jurídic · vigència no recuperada](https://portaljuridic.gencat.cat/ca/document-del-pjur/?documentId=793617) | pendent | Vigència no recuperada |
| F33 | [IOC · Marc de la intervenció social · índex](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0337_/web/fp_iso_m0337_htmlindex/media/fp_iso_m337_u1_pdfindex.pdf) | U1 | Consulta sense reproducció íntegra |
| F34 | [IOC · Manual PDF · Inserció sociolaboral](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0338_/web/fp_iso_m0338_htmlindex/media/fp_iso_m0338_material_paper.pdf) | CFGS.ISO.M0338/0.24 | CC BY-NC-SA 3.0 ES |
| F35 | [IOC · Manual PDF · Atenció a les unitats de convivència](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0339_/web/fp_iso_m0339_htmlindex/media/fp_iso_m0339_material_paper.pdf) | CFGS.ISO.0339/0.19 | CC BY-NC-SA 3.0 ES |
| F36 | [IOC · Manual PDF · Mediació comunitària](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0340_/web/fp_iso_m0340_htmlindex/media/fp_iso_m0340_material_paper.pdf) | CFGS.ISO.0340/0.26 | CC BY-NC-SA 3.0 ES |
| F37 | [IOC · Manual PDF · Suport a la intervenció educativa](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0341_/web/fp_iso_m0341_htmlindex/media/fp_iso_m0341_material_paper.pdf) | CFGS.ISO.0341/0.19 | CC BY-NC-SA 3.0 ES |
| F38 | [IOC · Manual PDF · Metodologia de la intervenció social](https://ioc.xtec.cat/materials/FP/Recursos/fp_iso_m0344_/web/fp_iso_m0344_htmlindex/media/fp_iso_m0344_material_paper.pdf) | CFGS.SSC.0344/0.18 | CC BY-NC-SA 3.0 ES |
| F39 | [IOC · Manual PDF · Habilitats socials](https://ioc.xtec.cat/materials/FP/Recursos/fp_edi_m0017_/web/fp_edi_m0017_htmlindex/media/fp_edi_m0017_material_paper.pdf) | CFGS.SSC.0017/0.18 | CC BY-NC-SA 3.0 ES |

[Art. 13 TRLPI](https://www.boe.es/buscar/act.php?id=BOE-A-1996-8930#a13) · [Llicència dels sis PDF identificats](https://creativecommons.org/licenses/by-nc-sa/3.0/es/) · [Llicència de les guies pròpies](https://creativecommons.org/licenses/by/4.0/).

## Síntesi per mòdul

### 0337 · Context de la intervenció social

Fonts associades F4, F7, F10, F1, F13, F33.

- RA 1. Analitzar la dinàmica social. Criteri a) Explicar el desenvolupament evolutiu humà.
- RA 2. Interpretar la inclusió i l’exclusió. Criteri a) Definir-ne les bases psicosocials.
- RA 3. Situar el marc jurídic i administratiu. Criteri a) Explicar l’evolució de les polítiques socials.
- RA 4. Delimitar àmbits i necessitats. Criteri a) Descriure factors biològics, psicològics i socials.
- RA 5. Relacionar serveis i necessitats. Criteri a) Distingir enfocaments i estratègies.

### 0338 · Inserció sociolaboral

Fonts associades F14, F7, F10, F1, F15, F34.

- RA 1. Analitzar recursos i context laboral. Criteri a) Descriure normes i polítiques d’ocupació.
- RA 2. Planificar itineraris d’inserció. Criteri a) Diferenciar necessitats d’inserció dels col·lectius.
- RA 3. Entrenar habilitats sociolaborals. Criteri a) Triar tècniques de promoció de l’autonomia.
- RA 4. Planificar treball amb suport. Criteri a) Descriure el marc i les polítiques actives d’ocupació.
- RA 5. Avaluar la inserció. Criteri a) Identificar indicadors d’èxit i de fracàs.

### 0339 · Atenció a les unitats de convivència

Fonts associades F16, F7, F10, F1, F17, F35.

- RA 1. Planificar la intervenció convivencial. Criteri a) Identificar models d’intervenció.
- RA 2. Organitzar els suports. Criteri a) Descriure factors d’adquisició de competències.
- RA 3. Dissenyar activitats del projecte. Criteri a) Identificar els protocols aplicables.
- RA 4. Prevenir la violència domèstica. Criteri a) Reconèixer factors de risc.
- RA 5. Intervenir davant la violència domèstica. Criteri a) Caracteritzar possibles situacions de violència.
- RA 6. Controlar i revisar la intervenció. Criteri a) Identificar indicadors de seguiment.

### 0340 · Mediació comunitària

Fonts associades F18, F7, F10, F1, F19, F36.

- RA 1. Planificar la mediació. Criteri a) Interpretar el context sociocultural.
- RA 2. Organitzar la prevenció de conflictes. Criteri a) Interpretar principis dels models.
- RA 3. Facilitar el procés de mediació. Criteri a) Adequar els espais a les necessitats.
- RA 4. Avaluar resultats i objectius. Criteri a) Establir criteris i indicadors.

### 0341 · Suport a la intervenció educativa

Fonts associades F5, F7, F10, F1, F20, F37.

- RA 1. Delimitar el suport educatiu. Criteri a) Identificar qui pot necessitar intervenció.
- RA 2. Organitzar el suport amb l’equip. Criteri a) Descriure elements d’una adaptació curricular.
- RA 3. Executar activitats adaptades. Criteri a) Ordenar les tasques segons la programació.
- RA 4. Comunicar el seguiment pels canals establerts. Criteri a) Descriure tècniques i instruments de seguiment.

### 0342 · Promoció de l'autonomia personal

Fonts associades F21, F6, F10, F1, F22.

- RA 1. Dissenyar programes d’autonomia. Criteri a) Distingir fases d’entrenament.
- RA 2. Organitzar aprenentatges de vida diària. Criteri a) Valorar la situació inicial per fixar objectius.
- RA 3. Treballar la mobilitat. Criteri a) Valorar capacitats abans de fixar objectius.
- RA 4. Entrenar habilitats socials. Criteri a) Reconèixer obstacles comunicatius.
- RA 5. Organitzar estimulació cognitiva. Criteri a) Ajustar objectius a la valoració inicial.
- RA 6. Aplicar l’entrenament. Criteri a) Fer activitats per mantenir i millorar l’autonomia.
- RA 7. Fer seguiment del programa. Criteri a) Seleccionar criteris i indicadors.

### 0343 · Sistemes augmentatius i alternatius de comunicació

Fonts associades F23, F7, F10, F1, F24.

- RA 1. Detectar necessitats comunicatives. Criteri a) Identificar necessitats individuals.
- RA 2. Organitzar els suports comunicatius. Criteri a) Ajustar objectius a les necessitats.
- RA 3. Aplicar sistemes amb ajuda. Criteri a) Construir missatges amb suports.
- RA 4. Treballar amb signes i sistemes sense ajuda. Criteri a) Descriure estructures bàsiques.
- RA 5. Comprovar l’eficàcia. Criteri a) Registrar la competència comunicativa en contextos principals.

### 0344 · Metodologia de la intervenció social

Fonts associades F25, F6, F10, F1, F26, F38.

- RA 1. Seleccionar mètodes d’anàlisi social. Criteri a) Identificar tècniques i instruments.
- RA 2. Estructurar el projecte. Criteri a) Comparar models teòrics.
- RA 3. Planificar la difusió. Criteri a) Explicar processos publicitaris.
- RA 4. Integrar la perspectiva de gènere. Criteri a) Argumentar-ne el valor en la diagnosi.
- RA 5. Definir l’avaluació. Criteri a) Descriure models i instruments.

### 0017 · Habilitats socials

Fonts associades F27, F7, F10, F1, F28, F39.

- RA 1. Facilitar la comunicació social. Criteri a) Explicar intel·ligència emocional i social.
- RA 2. Dinamitzar grups. Criteri a) Descriure elements i estructura grupal.
- RA 3. Conduir reunions. Criteri a) Distingir tipus i funcions de reunió.
- RA 4. Gestionar conflictes. Criteri a) Analitzar l’origen dels problemes.
- RA 5. Avaluar el grup i la competència pròpia. Criteri a) Escollir indicadors.

### 0020 · Primers auxilis

Fonts associades F12, F29, F6, F10, F1.

- RA 1. Valorar inicialment la urgència. Criteri a) Assegurar l’espai segons el procediment.
- RA 2. Aplicar suport vital bàsic. Criteri a) Explicar fonaments de la reanimació.
- RA 3. Aplicar immobilització i mobilització. Criteri a) Accedir a la víctima amb les maniobres necessàries.
- RA 4. Donar suport psicològic i mantenir l’autocontrol. Criteri a) Descriure la comunicació amb la persona i acompanyants.

### 0179 · Anglès professional

Fonts associades F9, F10, F1.

- RA 1. Comprendre discursos orals. Criteri a) Extreure’n la idea central.
- RA 2. Interpretar textos. Criteri a) Identificar la idea principal.
- RA 3. Produir missatges orals adequats. Criteri a) Utilitzar connectors i estratègies d’interacció.
- RA 4. Redactar documents professionals. Criteri a) Sintetitzar diverses fonts en textos clars.
- RA 5. Adaptar la interacció professional. Criteri a) Reconèixer costums de la comunitat lingüística.

### 1665 · Digitalització aplicada als sectors productius

Fonts associades F9, F10, F1.

- RA 1. Analitzar digitalització, IT i OT. Criteri a) Definir digitalització.
- RA 2. Caracteritzar tecnologies facilitadores. Criteri a) Identificar les principals tecnologies.
- RA 3. Identificar solucions al núvol. Criteri a) Diferenciar nivells de servei.
- RA 4. Reconèixer aplicacions de la IA. Criteri a) Explicar el paper de la IA en l’automatització.
- RA 5. Valorar les dades. Criteri a) Distingir dada i informació.
- RA 6. Plantejar transformació digital. Criteri a) Identificar objectius estratègics.

### 1708 · Sostenibilitat aplicada al sistema productiu

Fonts associades F9, F10, F1.

- RA 1. Identificar factors ambientals, socials i de governança. Criteri a) Relacionar sostenibilitat i marcs internacionals.
- RA 2. Analitzar reptes i impactes. Criteri a) Identificar reptes socials i ambientals.
- RA 3. Aplicar criteris sostenibles. Criteri a) Prioritzar ODS de l’activitat professional.
- RA 4. Proposar serveis circulars. Criteri a) Caracteritzar la producció i el consum actuals.
- RA 5. Reduir impactes en l’activitat. Criteri a) Descriure el model actual de consum i producció.
- RA 6. Analitzar un pla de sostenibilitat. Criteri a) Identificar grups d’interès.

### 1709 · Itinerari personal per a l'ocupabilitat I

Fonts associades F9, F10, F1.

- RA 1. Relacionar llocs i competències. Criteri a) Analitzar oportunitats d’ocupació.
- RA 2. Adquirir competències preventives bàsiques. Criteri a) Valorar la cultura preventiva.
- RA 3. Interpretar condicions laborals. Criteri a) Analitzar drets i obligacions.
- RA 4. Explorar el potencial professional. Criteri a) Avaluar motivacions i capacitats.
- RA 5. Gestionar l’aprenentatge autònom. Criteri a) Assumir la responsabilitat del desenvolupament personal.

### 1710 · Itinerari personal per a l'ocupabilitat II

Fonts associades F9, F10, F1.

- RA 1. Preparar processos de selecció. Criteri a) Identificar tècniques de selecció sectorials.
- RA 2. Aplicar competències personals i socials. Criteri a) Valorar-ne la importància laboral.
- RA 3. Emprendre i innovar. Criteri a) Identificar què aporta la innovació.
- RA 4. Validar idees emprenedores. Criteri a) Detectar problemes de possibles destinataris.
- RA 5. Desenvolupar un projecte innovador en equip. Criteri a) Analitzar nocions d’emprenedoria i innovació.

### 0345 · Projecte intermodular d'Integració social

Fonts associades F6, F10, F1.

- RA 1. Identificar necessitats del sector. Criteri a) Classificar empreses segons l’organització.
- RA 2. Dissenyar el projecte. Criteri a) Recopilar informació pertinent.
- RA 3. Planificar-ne l’execució. Criteri a) Seqüenciar activitats segons necessitats.
- RA 4. Definir el control del projecte. Criteri a) Establir com s’avaluaran les actuacions.

### OPT · Mòdul professional optatiu

Fonts associades F10, F10, F1.

Pendent de concretar.

## Documentació tècnica consultada

[PDF.js](https://mozilla.github.io/pdf.js/examples/) · [JSZip](https://stuk.github.io/jszip/documentation/api_jszip/load_async.html) · [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB) · [Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) · [HTTP de Node](https://nodejs.org/api/http.html) · [Ollama Chat](https://docs.ollama.com/api/chat).

## Recursos lingüístics locals · 16/12/2026

El [diccionari general de Softcatalà 3.0.9](https://www.softcatala.org/programes/corrector-ortografic-de-catala-general-per-al-libreoffice-i-lapache-openoffice/) s’ha obtingut del [paquet original](https://github.com/Softcatala/catalan-dict-tools/releases/download/v3.0.9/ca.3.0.9.oxt). Dins de web/lib/ca.zip hi ha ca.aff, ca.dic i README.txt sense modificar, a més de COPYING. El mateix ZIP es pot extreure des del corrector de l’HTML portàtil. Autoria dels fitxers segons capçalera: Jaume Ortolà (2013-2025) i Joan Moratinos (2002-2008). Doble llicència [GPL 2 o posterior o LGPL 2.1 o posterior](https://github.com/Softcatala/catalan-dict-tools/blob/master/README.txt). Aquesta còpia del diccionari es distribueix com a dades separades sota GPL 3, amb els fitxers font i la llicència. No inclou el tesaurus ni els patrons de partició.

S’ha estudiat [nspell](https://github.com/wooorm/nspell), motor JavaScript amb llicència MIT. La instal·lació utilitza web/catala.js, lector propi de FLAG long, sufixos simples i exclusió ZZ, amb suggeriments locals. No és una implementació completa de Hunspell. Es poden substituir els fitxers del ZIP per dades compatibles i reconstruir l’HTML amb portable.cjs. Per actualitzar la PWA cal renovar la versió de cau.

Les [PMF de Softcatalà](https://www.softcatala.org/corrector/preguntes-mes-frequents/) descriuen un servei web basat en LanguageTool. No s’ha acreditat cap permís d’integració directa del seu servei. L’[API pública de LanguageTool](https://dev.languagetool.org/public-http-api.html) té límits i no admet peticions automatitzades. [LanguageTool local](https://www.softcatala.org/programes/corrector-gramatical-en-catala-languagetool/) és una opció separada que requereix instal·lació addicional. IntegraTest no utilitza aquests serveis ni envia l’esborrany.

