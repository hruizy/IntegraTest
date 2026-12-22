# IntegraTest 3

Aplicación de estudio para el CFGS de Integración Social. Funciona sin conexión, sin cuentas y sin servidor: los datos se guardan en el navegador de cada persona. La interfaz está en catalán y castellano; el contenido, en catalán.

| Carpeta | Contenido |
|---|---|
| `app/` | IntegraTest 3 |
| `version inicial/` | IntegraTest 2.0.0, conservada como referencia |

## Dos ediciones

| | Web instalable (PWA) | Archivo único |
|---|---|---|
| Archivo | `app/dist/` | `app/dist-portable/IntegraTest.html` |
| Uso | Se abre desde una dirección web y se instala en el móvil u ordenador | Se abre con doble clic, sin instalar nada |
| Sin conexión | Sí, después de la primera visita | Siempre |

Cada edición y cada navegador guardan sus propios datos. Para pasarlos de uno a otro, usa **Perfil → Copias**.

## Cómo se usa

- **Inici**: sesión en pausa, repasos de hoy, agenda y práctica rápida.
- **Estudi**: temario, tests, tarjetas, resultados, banco de preguntas y grupo clase por archivo. Un test se crea en tres pasos: qué, cómo y modo.
- **Pràctica**: casos prácticos y plantillas.
- **Recursos**: directorio, orientación, mapa, favoritos y selección. Lo que escribes al buscar u orientar no se guarda.
- **Documents**: notas con exportación a Word, dibujos y corrector de catalán.
- **Buscador**: `Ctrl+K` en cualquier pantalla.
- **En un test**: teclas `A`-`D` para responder y flechas para moverte.

Haz una copia de vez en cuando: si borras los datos del navegador, se pierde lo guardado. También se pueden restaurar las copias de la versión 2. No escribas datos reales de personas atendidas.

## Desarrollo

Requiere Node.js 22.12 o posterior.

```sh
cd app
npm install
npm run dev            # servidor de desarrollo
npm run build          # las dos ediciones
npm run check          # tipos, compilación y pruebas unitarias
npm run lint
npm run e2e            # recorridos en Chrome; requiere haber compilado
```

Tecnologías: React 19, TypeScript, Vite, Tailwind CSS 4, TanStack Router, Dexie (IndexedDB), Zod, Tiptap, Konva y PDF.js.

## Fichas no incluidas

El directorio original tiene 216 fichas. **130 proceden de un recull sin licencia de redistribución identificada y no están en este repositorio.** Sin ellas, la aplicación compila y funciona con las 86 fichas propias. Tampoco están los dos archivos de la versión inicial que las contienen, por lo que esa versión no arranca desde una copia recién clonada y las pruebas que comparan con ella se omiten.

Quien tenga las fichas solo debe colocar `recull.json` en `app/src/content/`. Para compilar sin ellas aunque el archivo exista: `INCLUDE_RECULL=0 npm run build`.

## Publicar la web

El flujo «Publica la web» de GitHub Actions **solo se ejecuta a mano**:

1. En el repositorio, *Settings → Pages → Source*: «GitHub Actions».
2. *Actions → Publica la web → Run workflow*.

## Grupo clase en línea: bloqueado

Todo lo que necesita base de datos (biblioteca de clase, invitaciones, tablón y descarga guiada de manuales) está desactivado a la espera de una decisión. El intercambio por archivo funciona. El código está en `app/supabase/` y se ha probado solo con Supabase en local (`npx supabase start` y `sh scripts/grup.sh`).

Para activarlo más adelante:

1. Crea un proyecto de Supabase en una región europea, aplica la migración y despliega las funciones `classe`, `manual` y `salut`.
2. Guarda `CLASSE_ADMIN_KEY` como secreto del proyecto. No la subas nunca al repositorio.
3. Compila con `VITE_GRUP_EN_LINIA=1`, `VITE_SUPABASE_URL` y `VITE_SUPABASE_KEY` (la clave publicable).
4. En cron-job.org, programa varias llamadas al día a la función `salut`. Debe apuntar a esa función, no a la página web.

También queda por decidir la generación de preguntas con IA. Ahora se pueden copiar las instrucciones, usarlas en cualquier chat e importar la respuesta.

## Fuentes y licencias

- Fuentes del contenido: [`version inicial/FONTS.md`](version%20inicial/FONTS.md).
- Bibliotecas, tipografías y diccionario de Softcatalà: [`app/public/llicencies.txt`](app/public/llicencies.txt). Se regenera con `npm run licenses`.
- El código propio no tiene todavía una licencia asignada.
