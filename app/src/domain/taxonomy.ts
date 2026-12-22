// Classificació i sinònims del directori. Procedeix de la versió inicial.
export const towns: Record<string, string> = {B:'Blanes',L:'Lloret de Mar',P:'Palafolls',T:'Tordera',I:'Pineda de Mar',M:'Malgrat de Mar',S:'Santa Susanna',C:'Calella',A:'Arenys de Mar',G:'Girona',R:'Mataró'};
export const people: Record<string, string> = {
  infant:'Infància i adolescència',jove:'Joves',extutelat:'Joves tutelats i extutelats',adult:'Persones adultes',gran:'Gent gran',
  familia:'Famílies',cures:'Persones cuidadores',discap:'Persones amb discapacitat',ment:'Persones amb necessitats de salut mental',
  consum:'Persones amb addiccions',dona:'Dones',lgbti:'Persones LGBTIQ+',migrant:'Persones migrades i nouvingudes',refugi:'Persones refugiades o sol·licitants d’asil',
  victima:'Víctimes de violència o delicte',llar:'Persones sense llar o en risc de perdre-la',vulnerable:'Persones en risc de pobresa',
  atur:'Persones en atur',treball:'Persones ocupades',empresa:'Emprenedoria i empreses',reinsercio:'Persones en centres penitenciaris o educatius',tothom:'Població general'
 };
export const needs: Record<string, string> = {
  general:'Primera atenció social',basic:'Alimentació, higiene i necessitats bàsiques',casa:'Habitatge i sensellarisme',energia:'Pobresa energètica',diners:'Prestacions i ajuts',
  feina:'Ocupació i inserció laboral',estudi:'Estudis i formació',llengua:'Idiomes i alfabetització',digital:'Competències digitals',empresa:'Emprenedoria',
  autonomia:'Autonomia, dependència i accessibilitat',companyia:'Soledat i acompanyament',familia:'Família i criança',convivencia:'Convivència i mediació',acollida:'Acollida i estrangeria',
  drets:'Orientació jurídica i drets',igualtat:'Igualtat i no-discriminació',proteccio:'Protecció davant la violència',salut:'Salut i desenvolupament',mental:'Salut mental',addiccions:'Addiccions i consums',
  gestio:'Tràmits i atenció ciutadana',urgent:'Emergències i línies de suport'
 };
export const access: Record<string, string> = {directe:'Contacte directe',cita:'Cita prèvia',valoracio:'Valoració inicial',derivacio:'Via equip de referència',tel:'Atenció telefònica',web:'Consulta al web'};
// Col·lectius, necessitats i primer canal recomanat per tipus de fitxa del recull.
export const kinds: Record<string, [string, string, string?]> = {
  slo:['atur adult treball','feina'],borsa:['atur treball','feina'],socbl:['atur treball','feina gestio','cita'],socma:['atur treball','feina gestio','cita'],
  feina:['atur treball','feina','web'],cido:['atur treball','feina','web'],cidoportal:['atur treball','feina','web'],
  jovocup:['jove atur','feina estudi'],jov:['infant jove','estudi feina'],tast:['jove','estudi feina'],
  sil:['discap ment vulnerable atur jove','feina'],sioas:['discap ment atur','feina'],moli:['ment atur','feina'],marpi:['discap atur','feina'],
  curs:['adult atur treball','estudi feina'],socform:['atur adult treball','estudi feina','web'],campus:['tothom','estudi digital','web'],
  cfa:['adult','estudi llengua'],fp:['jove adult','estudi'],cat:['migrant refugi adult','llengua estudi'],idioma:['adult jove','llengua estudi'],
  digital:['adult','estudi digital'],examen:['adult treball atur','digital'],actic:['adult treball atur','digital','web'],adults:['adult gran migrant','llengua digital estudi'],
  tria:['jove adult familia','estudi','web'],ioc:['adult jove treball','estudi','web'],fpca:['adult treball atur','estudi feina','web'],
  continua:['treball adult','estudi feina','web'],fundae:['treball empresa','estudi feina','web'],efundae:['treball atur adult','estudi digital','web'],
  empresa:['empresa','empresa feina'],bib:['tothom jove adult','estudi digital'],oac:['tothom','gestio'],sepe:['atur','diners gestio','web'],
  social:['tothom vulnerable familia llar gran cures discap','general basic diners','valoracio'],mentor:['adult','estudi digital'],pfi:['jove','estudi feina']
 };
export const alias: Record<string, string> = {
  general:'serveis socials basics treballadora social assistent social benestar social SBAS',basic:'menjar alimentacio higiene necessitats basiques pobresa',
  casa:'pis habitatge vivienda',energia:'factures aigua llum gas electricitat subministraments',
  feina:'buscar feina treball empleo insercio laboral desocupats',estudi:'formacio formacion estudiar estudis cursos',digital:'informatica ordinador internet bretxa digital',
  diners:'prestacio prestacions ajuts ajudes ingressos subsidis',llengua:'idiomes llengues',gestio:'tramits gestions',acollida:'estrangeria immigracio nouvinguts',igualtat:'discriminacio',
  familia:'families pares mares fills criança',cures:'cuidador cuidadora cuidadors cuidadores familiar dependent',companyia:'solitud soledat aillament acompanyament sol sola',
  victima:'victimes',proteccio:'maltractament violencia abus',dona:'dona dones mujer mujeres',infant:'infancia infantil infants nens nenes nen nena menor menors adolescents adolescencia',
  jove:'joves joventut juvenil jovenes',gran:'avis avies persones grans gent gran gentgran tercera edat mayores ancians',adult:'adults adultes',extutelat:'tutelats extutelats extutelades extutelat emancipacio',
  migrant:'immigrant immigrants migrades migrants migrats nouvingudes nouvinguda immigrant immigracio',refugi:'asil refugiats refugiades refugiat refugiada refugi',lgbti:'lgtbi lgtbiq lgbt lgtb lgbtiq lgbti trans transgenere bisexual homosexual gai lesbianes queer',
  atur:'aturats aturades atur desocupacio paro',ment:'salut mental trastorn mental',discap:'discapacitat discapacitats diversitat funcional discapacitat discapacidad',
  consum:'addiccio addiccions drogues drogodependencies consum',reinsercio:'preso presos presons interns reinsercio penitenciaria',vulnerable:'pobresa vulnerabilitat exclusio social',
  llar:'risc residencial',autonomia:'autonomia dependencia accessibilitat',urgent:'emergencia urgencia emergencies urgencies'
 };
export const specific: Record<string, string> = {
  W03:'abusos infantils maltractament infantil ciberbullying',W04:'violencia genere dones violencia masclista maltractada maltractades agressio sexual',W06:'violencia genere dones violencia masclista maltractada maltractades agressio sexual',W19:'sensellarisme sense sostre carrer dutxa aliments menjar bugaderia higiene sensehabitatge',W21:'lloguer',W22:'lloguer',W24:'lloguer',W68:'lloguer',
  W23:'desnonaments desnonament lloguer hipoteca',W25:'ajuts lloguer',W30:'aliments menjar',W31:'aliments menjar',W32:'ansietat depressio trastorn',W33:'ansietat depressio trastorn infantil',
  W34:'droga alcohol drogues toxicomania',W35:'droga alcohol drogues toxicomania',W38:'infantil atencio precoc retard desenvolupament logopedia',
  W41:'racisme xenofobia origen etnia poble gitano antigitanisme islamofobia',W43:'tracta explotacio',W44:'assetjament infantil bullying escolar',W48:'extutelats emancipacio habitatge',
  W51:'alcohol droga drogues toxicomania',W52:'ludopatia videojocs pantalles alcohol drogues',W59:'hipoteca desnonament desnonaments lloguer deutes',W60:'tall aigua llum gas',
  W63:'aliments menjar roba pobresa',W66:'aliments menjar fam rebost banc aliments',W69:'aliments menjar roba pobresa',W70:'monomarental mare sola pare sol',
  W72:'sensehabitatge sense papers sense domicili fix irregular padro empadronar empadronament sensellarisme',W73:'autista autistes tea neurodiversitat',W74:'sordesa sord sords discapacitat auditiva',W75:'ceguesa cec cecs baixa visio',
  W76:'discapacitat fisica mobilitat reduida cadira rodes',W77:'discapacitat fisica cadira rodes',W78:'discapacitat fisica',W79:'sense papers irregular permis treball',W80:'atur llarga durada majors 45 anys'
 };
