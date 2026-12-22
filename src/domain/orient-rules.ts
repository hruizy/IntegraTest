// Regles de paraules clau de l’orientació. Procedeixen de la versió inicial.
export const rules: [string, RegExp, string, string][] = [
 ['proteccio',/violen|maltract|agress|abus |assetja|bully|amenac|perill|discrimin/,'Protecció i seguretat','W04 W03 W06 W42 W44 W53 W07 W08 W09 W10'],
 ['basic',/sense (?:sostre|casa|llar)|menjar|aliments|alimentaci|fam\b|higien|dutxa|necessitats basiques/,'Necessitats bàsiques','W19 W66 W63 W64 W69'],
 ['casa',/pis\b|lloguer|deute|desnon|llar|casa|sostre|habitatge|hipoteca/,'Habitatge','W21 W22 W23 W24 W25 W59 W68'],
 ['energia',/factur|llum|aigua|tall de|electricitat|gas\b/,'Subministraments','W26 W60'],
 ['diners',/diners|ingress|recursos economic|atur|ajuts|pensio|sense feina|precar|no (?:pot|puc) pagar|prestaci/,'Ingressos i prestacions','W61 W62 sepe'],
 ['mental',/salut mental|angoixa|ansietat|depress|psicolog|suicid/,'Salut mental','W02 W32 W33 W50 W36 W37'],
 ['addiccions',/addic|adiccio|drog|alcohol|consum|ludopat/,'Consums i addiccions','W34 W35 W51 W52'],
 ['acollida',/immigr|migrad|residencia|papers|padro|asil|refugi|nouving|estranger|arrelament/,'Acollida i tràmits','W15 W16 W17 W18 W79 W72 W46'],
 ['igualtat',/lgb|lgt|trans\b|homof|racis|xenof|discrimin/,'Igualtat','W11 W12 W13 W14 W41 W40'],
 ['autonomia',/discap|mobilitat|depend|cuidad|autonom|autis|cadira|adaptat|accessib|gent gran|solitud|soledat|gran de |avi\b|avia\b/,'Autonomia i acompanyament','W27 W28 W55 W56 W57 W58 W54 W76 W77 W73 W74 W75'],
 ['familia',/fills?|filles?|infant|menors?|crian|monoparental|familia|nens?|nena/,'Família i criança','W49 W30 W31 W70 W71'],
 ['feina',/feina|treball|ocupacio|atur|laboral|aturad|curriculum|contract/,'Ocupació','slo jovocup sil sioas marpi W78 W80 socbl socma borsa feina W79 W47'],
 ['estudi',/estudi|formaci|escola|aprendre|idiom|catala|cursos?|abandon/,'Formació','cfa adults cat jov fp tria ioc W47 W48']
 ];
export const required: Record<string, string> = {W78:'discap',W79:'migrant',W47:'preso',W57:'discap',W56:'discap',W19:'W19',W07:'dona',W08:'dona',W09:'dona',W10:'dona',W48:'extutelat',W70:'mono',W71:'nombrosa',W30:'infant',W31:'infant',W03:'infant',W33:'infant',W44:'infant',W53:'gran',W37:'jove',W73:'W73',W46:'W46',W74:'sord',W75:'cec',W06:'dona',W04:'dona'};
export const tagRules: [RegExp, string][] = [[/discap|mobilitat|diversitat funcional/,'discap'],[/jove|adolescen/,'jove'],[/dona|mare|noia|masclist|violencia de genere/,'dona'],[/infant|menor|escola|nena|fills|filles/,'infant'],[/monoparental|mare sola|pare sol/,'mono'],[/nombrosa/,'nombrosa'],[/extutelat/,'extutelat'],[/sord/,'sord'],[/ceguesa|cec/,'cec'],[/autis|tea\b/,'W73'],[/sense (?:sostre|llar|casa)/,'W19'],[/asil|refugi/,'W46'],[/lloguer|hipoteca|desnon/,'W59'],[/solitud|soledat/,'W54'],[/transport/,'transport'],[/preso|penitenciar/,'preso'],[/integracio|migrad|papers|estranger|residencia|nouving/,'migrant']]
// Coordenades aproximades dels nuclis urbans · GeoNames (CC BY 4.0) i Latitude.to
export const coords: Record<string, [number, number]> = {B:[41.6742,2.7904],L:[41.6999,2.8457],P:[41.65969,2.74747],T:[41.69914,2.71888],I:[41.6276,2.6889],M:[41.64662,2.74135],S:[41.63333,2.71667],C:[41.618,2.6678],A:[41.5819,2.54936],G:[41.9831,2.8249],R:[41.54211,2.4445]};
