# IntegraTest · 2n d’Integració Social

## Guia per a la classe

**Estat de la versió 2.0.0**. S’ha provat el servei en un ordinador, amb navegadors independents. Encara falta publicar-lo i facilitar l’enllaç privat. L’adreça 127.0.0.1 només serveix al mateix ordinador.

1. Obre l’enllaç que et faciliti la persona administradora al navegador del dispositiu.
2. Entra a **Grup classe**. Si et demana un codi, enganxa la invitació personal i conserva-la en un lloc privat. Si l’allotjament requereix compte, entra amb el compte convidat i indica el nom que veurà el grup.
3. A Inici, prem **Instal·la l’aplicació**. A Chrome o Edge, utilitza l’opció d’instal·lar quan estigui disponible. A Android cerca també «Afegeix a la pantalla d’inici». A Safari d’iPhone o iPad, toca «Comparteix», «Afegeix a la pantalla d’inici» i activa «Obre com a app web» si apareix. Si el dispositiu no ho admet, desa un marcador.
4. Torna a obrir IntegraTest des de la icona amb xarxa. Si et torna a demanar accés, identifica’t. Espera **Preparat sense xarxa**. Des de Grup classe, cerca per títol, tema o autor, filtra per mòdul i unitat o tema i prem **Descarrega**. Comprova que el material surt a **Desats al dispositiu**.
5. Obre la còpia desada. Tria un apartat per practicar-lo o prem **Prepara un test** i desmarca el que no entra. Tria nivell, nombre de preguntes i mode. Quan el document encara no té preguntes, pots escriure’n sense internet o importar un lot revisat. El generador automàtic requereix un model independent. Les preguntes, els teus intents i les teves anotacions no es publiquen amb el fitxer.

## Tauler i calendari

Entra a **Grup classe → Tauler i calendari** per veure dates, preguntes, serveis i esmenes. L’administració revisa les propostes abans de fer-les visibles. Referma les fonts i els permisos. Les dates, els recursos i les preguntes s’han de copiar expressament al perfil. Els avisos no canvien les dades originals.

A la PWA de classe, **Enllaç i QR** utilitza l’adreça HTTPS de l’aplicació sense paràmetres ni invitacions personals. El QR admet un màxim de 106 bytes. En local s’explica per què no es genera cap QR compartible. Envia el codi individual de manera privada.

## Aportacions

A **Grup classe**, tria **Puja un fitxer nou** o **Comparteix apunts locals**. Revisa l’original, l’extracció, el títol, el mòdul i el tema. El nom de l’autor prové de l’accés al grup. Comparteix només materials autoritzats. L’original complet pot contenir més informació que el text extret, inclosos comentaris, propietats o imatges. Revisa’l abans de confirmar.

- **Actualitza** consulta el servidor. «Nou al dispositiu» identifica un material encara no descarregat. «Actualització disponible» indica que conserves una edició anterior. Descarregar-ne una de nova manté l’antiga amb les seves anotacions i referències.
- **Les meves aportacions** permet publicar una nova versió a partir d’una altra còpia personal o retirar l’aportació. Només pot modificar-la el seu autor. També pot retirar-la l’administrador. Retirar del grup no elimina còpies ja descarregades.
- **Pujades pendents** conserva la referència al document local i l’operació a enviar. En recuperar la xarxa, revisa l’estat i prem **Torna-ho a provar**. Es retransmet tot el document. Si una altra còpia ja s’ha actualitzat, comprova-la i prepara una nova publicació. Retirar de la cua conserva el document personal.
- Els fitxers amb els mateixos bytes que un altre document actiu es rebutgen. Un fitxer reexportat amb bytes diferents pot passar com a diferent.

## Què necessito per estudiar?

| Sense xarxa després de preparar el dispositiu | Amb connexió al servei |
|---|---|
| Guies, materials personals i còpies de classe descarregades | Entrada al grup, catàleg actual, publicació i descàrrega |
| Banc propi, plans, pràctiques, exàmens, correccions i resultats | Canvis de versió, retirades i gestió de membres |
| Anotacions, corrector local i còpies del perfil | Serveis externs de generació si s’han configurat i autoritzat |

El perfil és local. Si canvies de navegador, d’instal·lació, d’ordinador o d’adreça, exporta la còpia a **Dades** i restaura-la al destí. Les credencials no formen part de la còpia. En un dispositiu compartit amb altres persones, utilitza perfils separats del navegador. «Desconnecta» tanca l’accés al grup i conserva les dades descarregades. Els perfils locals no tenen contrasenya.

## Prova pilot proposada

Quan el centre disposi d’un entorn HTTPS apte, convida tres o quatre persones amb diferents dispositius i familiaritat tècnica. Demana que provin sense ajuda obrir i instal·lar l’aplicació, trobar un servei, acabar un cas, descarregar apunts i reobrir-los en mode avió. Feu una proposta fictícia, modereu-la i comproveu que no es comparteixin resultats. Recolliu per tasca el dispositiu, si s’ha completat sense ajuda i on hi ha hagut dubtes. No hi ha hagut encara cap prova amb alumnat real.

## Preparació tècnica per a la persona administradora

Abans d’actualitzar un servidor existent, fes una còpia del directori de dades i de la base. Node executa les migracions idempotents 0000_class.sql i 0001_board.sql en iniciar-se. Al projecte de Sites hi ha els dos fitxers a drizzle/. Porta també la versió nova de class-api.mjs. Fes servir el mateix origen HTTPS per conservar l’accés a l’emmagatzematge local de cada dispositiu.

Per a un grup petit cal una sola instal·lació central. Les persones usuàries només necessiten l’enllaç i el seu accés. Els dos sistemes següents són alternatives independents. No comparteixen base de dades.

### Servidor del centre amb Node i disc persistent

És el camí provat localment. Node 24, SQLite integrat i fitxers al mateix disc, sense dependències npm. Utilitza una sola instància del procés. Configura aquestes variables al gestor del servei, fora de web/ i del repositori.

| Variable | Configuració |
|---|---|
| IT_CLASS_DIR | Ruta absoluta a una carpeta persistent i privada, fora de web/. Cal incloure la base i els fitxers en les còpies del servidor. |
| IT_ADMIN_KEY | Credencial d’administració aleatòria i estable. Genera-la una vegada, per exemple amb un gestor de contrasenyes, amb 32 caràcters aleatoris o més entre lletres, números, guió i guió baix. |
| IT_CLASS_ORIGIN | Origen HTTPS exacte sense barra final. Per fer proves només a 127.0.0.1 es deixa sense definir. |

1. Instal·la la carpeta IntegraTest al servidor i configura l’execució persistent de `node server.cjs` des d’aquesta carpeta. Si IT_CLASS_DIR no està definida, la classe queda desactivada. No calen claus de generació.
2. Configura el domini i HTTPS al servidor frontal. Reenvia a 127.0.0.1:4173 mantenint Host i Origin. Amb [Caddy](https://caddyserver.com/docs/quick-starts/reverse-proxy) es pot fer amb el bloc següent, substituint el domini d’exemple. Calen DNS i els ports públics d’HTTPS configurats. El servidor de Node només escolta a la interfície local.

```caddyfile
estudi.exemple.cat {
  reverse_proxy 127.0.0.1:4173
}
```

3. Obre l’origen HTTPS, entra amb la credencial d’administració i utilitza **Gestiona el grup**. Genera una invitació diferent per persona i envia-la en privat. Cada codi és una credencial reutilitzable. Si se’n perd una, desactiva-la i crea’n una altra. El servei desa l’empremta del codi. La part d’estudi sense dades de classe pot ser visible per enllaç. El servei exigeix accés a totes les operacions amb materials.
4. Abans de distribuir l’enllaç, comprova la descàrrega des d’una altra xarxa i la reobertura sense connexió. Prepara còpies periòdiques de la carpeta de dades amb el servei aturat i supervisa l’espai de disc. No hi ha rèpliques ni còpies remotes automàtiques.

### Espai privat de Sites

El projecte de desplegament és a classe-site/, amb el servidor Worker, D1 per al catàleg i R2 per als fitxers. El lloc està registrat però pendent de publicació. Per continuar cal accés al repositori de Sites i configurar SETUP_HASH com a SHA-256 hexadecimal d’una clau d’activació aleatòria privada. La persona responsable ha de ser la primera a entrar i indicar la clau a «Primera activació». Després es pot retirar el valor de configuració. Convida només els membres autoritzats des dels permisos privats de Sites. L’accés requereix el compte convidat. Per retirar-lo completament, desactiva el membre i revoca també el permís de visitant al lloc.

El directori web/ d’IntegraTest és la font de veritat. Per preparar un canvi per a Sites, actualitza la còpia de web/ i de class-api.mjs dins de classe-site/, afegeix noves migracions si cal a drizzle/ i executa `node build.cjs` en aquesta última carpeta. Cal publicar el Worker amb el manifest i les migracions. El paquet no conté claus ni materials personals. No s’han comprovat les vinculacions reals de D1 i R2 ni els comptes de visitant al núvol.

### Límits i costos

- Compartició de classe de fins a 10 MiB de fitxer, 500 apartats i 18 MiB de petició JSON incloent-hi el text i l’original en base64. Les importacions personals conserven el límit de 20 MiB. L’extracció de formats complexos pot requerir revisió i recursos addicionals.
- Les còpies de l’alumnat són independents. Només la versió actual es distribueix al servidor. En cas d’interrupció de la infraestructura durant una escriptura, poden quedar objectes sense referència que cal revisar abans de netejar.
- El servidor del centre requereix capacitat de disc, còpies, manteniment i un domini amb HTTPS. En allotjament extern, el pla, les operacions, l’espai i el trànsit poden tenir cost. Cal confirmar les quotes de l’espai abans d’activar-lo. No s’ha contractat cap servei de pagament.

Referències d’instal·lació consultades el 16/12/2026: [Safari](https://support.apple.com/es-es/guide/iphone/iphea86e5236/27/ios/27), [Chrome Android](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid), [Chrome d’escriptori](https://support.google.com/chrome/answer/9658361), [Edge](https://support.microsoft.com/en-us/edge/install-manage-or-uninstall-apps-in-microsoft-edge) i [avís d’instal·lació opcional](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Trigger_install_prompt).


### Revisió de l’allotjament del 18/12/2026

El desplegament HTTPS queda pendent. No s’han creat subscripcions ni facilitat dades bancàries. La instal·lació central requereix un únic origen HTTPS segur per a la PWA i l’API privada. Servir només la interfície deixa la biblioteca compartida sense servei.

- [Fitxers estàtics de Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) sense cost per les peticions que només serveixen fitxers. [Workers Free](https://developers.cloudflare.com/workers/platform/limits/) admet 100.000 peticions dinàmiques al dia i 10 ms de CPU per invocació. No s’ha comprovat si processar un original de 10 MiB compleix aquest temps.
- El catàleg del Worker utilitza [D1](https://developers.cloudflare.com/d1/platform/pricing/), amb 5 GB totals, 5 milions de files llegides i 100.000 escrites al dia al pla gratuït. Els originals requereixen també [R2](https://developers.cloudflare.com/r2/get-started/), amb subscripció i facturació per ús. La [franja gratuïta estàndard](https://developers.cloudflare.com/r2/pricing/) cobreix 10 GB-mes, un milió d’operacions A i deu milions B mensuals. Els excessos són facturables. Aquestes xifres corresponen a contractació directa amb Cloudflare. No acrediten les condicions del servei de Sites.
- [Render gratuït](https://render.com/docs/free) pot executar Node, però el disc és efímer. Es perdrien els fitxers i SQLite en reiniciar. La base de dades gratuïta PostgreSQL caduca als 30 dies.

No s’ha pogut acreditar una opció compatible amb tota la infraestructura actual, gratuïta permanentment i sense dades bancàries. Si el centre disposa d’allotjament propi amb disc persistent i HTTPS, pot valorar el servidor de classe ja inclòs. Cal verificar-ne les condicions abans de distribuir un enllaç. Per compartir les còpies de Documents i Dibuix, consulta INTERCANVI.md.

