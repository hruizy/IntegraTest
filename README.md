<p align="center">
  <img src="docs/portada.webp" alt="IntegraTest en el ordenador y en el móvil, con la mascota Cali" width="100%">
</p>

<p align="center">
  <strong>Aplicación de estudio para el CFGS de Integración Social</strong><br>
  📴 Sin conexión &nbsp;·&nbsp; 🔒 Sin cuentas ni servidor &nbsp;·&nbsp; 📱 Móvil y ordenador &nbsp;·&nbsp; 🌍 Catalán y castellano
</p>

<p align="center">
  <a href="#-puesta-en-marcha">Puesta en marcha</a> ·
  <a href="#-qué-incluye">Qué incluye</a> ·
  <a href="#-guía-de-uso">Guía de uso</a> ·
  <a href="#-desarrollo">Desarrollo</a> ·
  <a href="#-publicar-la-web">Publicar</a>
</p>

---

## 🚀 Puesta en marcha

Necesitas [Node.js](https://nodejs.org) 22.12 o posterior y [Git](https://git-scm.com).

```sh
git clone https://github.com/hruizy/IntegraTest.git
cd IntegraTest
npm install
npm run dev
```

Abre en el navegador la dirección que aparece en la terminal, normalmente `http://localhost:5173`.

### 📦 Dos formas de llevártela

`npm run build` genera las dos ediciones:

| | 🌐 Web instalable (PWA) | 📄 Archivo único |
|---|---|---|
| **Dónde queda** | `dist/` | `dist-portable/IntegraTest.html` |
| **Cómo se abre** | Desde una dirección web; se puede instalar en el móvil o el ordenador | Con doble clic, sin instalar nada |
| **Sin conexión** | Después de la primera visita | Siempre |

> [!TIP]
> ¿Solo quieres usarla o pasársela a alguien? Basta con el archivo `IntegraTest.html`: cabe en una memoria USB.

## ✨ Qué incluye

<table>
  <tr>
    <td width="50%"><img src="docs/temari.webp" alt="Guía de Primeros auxilios con su mapa curricular"><br><strong>📚 Temario</strong><br>17 guías por módulo. Añade tus apuntes en PDF, Word, PowerPoint o texto.</td>
    <td width="50%"><img src="docs/test.webp" alt="Pregunta de test corregida con explicaciones"><br><strong>✅ Tests</strong><br>300 preguntas con explicación, repaso espaciado y tarjetas.</td>
  </tr>
  <tr>
    <td><img src="docs/recursos.webp" alt="Directorio de recursos sociales con filtros"><br><strong>🧭 Recursos sociales</strong><br>216 fichas, mapa y orientación guiada, con los teléfonos de urgencia a la vista.</td>
    <td><img src="docs/fosc.webp" alt="Pantalla de inicio en tema oscuro"><br><strong>🌙 Claro y oscuro</strong><br>Sigue el tema de tu dispositivo o elige el que prefieras.</td>
  </tr>
</table>

Y también 🤝 **casos prácticos** con plantillas, 📝 **documentos** con exportación a Word, 🎨 **dibujos** y 🔤 **corrector de catalán**.

### 📱 Pensada para el móvil

<p align="center">
  <img src="docs/mobil.webp" alt="Inicio, temario, test y casos prácticos en el móvil" width="100%">
</p>

## 📖 Guía de uso

| Sección | Para qué sirve |
|---|---|
| 🏠 **Inici** | Continuar una sesión en pausa, ver los repasos de hoy, la agenda y la práctica rápida |
| 📚 **Estudi** | Temario, tests, tarjetas, resultados, banco de preguntas y grupo clase por archivo |
| 🤝 **Pràctica** | Casos prácticos y plantillas |
| 🧭 **Recursos** | Directorio, orientación, mapa, favoritos y selección |
| 📝 **Documents** | Notas, dibujos y corrector |

**Haz tu primer test**

1. Entra en **Estudi → Crea un test**.
2. Elige qué quieres practicar, cuántas preguntas y el modo.
3. Responde y consulta la explicación de cada opción.

**Atajos de teclado**

| Tecla | Acción |
|---|---|
| `Ctrl` + `K` | Buscar en toda la aplicación |
| `A` – `D` | Responder una pregunta |
| `←` `→` | Moverte entre preguntas |

**Comparte con la clase**

En **Estudi → Grup classe** puedes crear un paquete con apuntes, preguntas, recursos y fechas, y enviarlo por el canal que uséis. La otra persona lo importa desde el mismo sitio.

### 💾 Tus datos

Todo se guarda en tu navegador y nada sale de tu dispositivo si no lo exportas. Cada navegador y cada edición tienen sus propios datos. Para pasarlos de uno a otro, usa **Perfil → Copias**, que también acepta las copias de la versión 2.

> [!IMPORTANT]
> Haz una copia de vez en cuando: si borras los datos del navegador, se pierde lo guardado.

> [!WARNING]
> No escribas datos reales de personas atendidas.

## 🛠 Desarrollo

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compila las dos ediciones |
| `npm run check` | Tipos, compilación y pruebas unitarias |
| `npm run lint` | Revisión del código |
| `npm run e2e` | Recorridos en Chrome; compila antes |
| `npm run images` | Regenera las imágenes de este README |
| `npm run licenses` | Regenera las licencias de terceros |

**Tecnologías:** React 19 · TypeScript · Vite · Tailwind CSS 4 · TanStack Router · Dexie · Zod · Tiptap · Konva · PDF.js

```text
src/
├─ app/          rutas, estructura y tema
├─ components/   componentes comunes
├─ features/     una carpeta por función
├─ domain/       lógica sin interfaz
├─ data/         base local, copias y migración
├─ content/      temario, preguntas y recursos
└─ i18n/         traducciones
```

<details>
<summary><strong>🕰 Pruebas de comparación con la versión 2</strong></summary>

<br>

IntegraTest 2.0.0 no forma parte del repositorio. Las pruebas que comparan resultados con ella, y `npm run content`, necesitan la carpeta `../version inicial/` junto a la del proyecto. Si no existe, esas pruebas se omiten.

</details>

## 🌐 Publicar la web

La publicación en GitHub Pages **solo se lanza a mano**:

1. En **Settings → Pages → Source**, elige **GitHub Actions**.
2. En **Actions → Publica la web**, pulsa **Run workflow**.

## 📜 Fuentes y licencias

- 📚 Origen del contenido: [`FONTS.md`](FONTS.md)
- ⚖️ Bibliotecas, tipografías y diccionario de Softcatalà: [`public/llicencies.txt`](public/llicencies.txt)
- 📇 130 de las 216 fichas de recursos proceden de un recull de noviembre de 2026 sin licencia abierta identificada. Contrasta los datos con cada servicio y no asumas permiso para reutilizar esos textos.
- 💻 El código propio todavía no tiene una licencia asignada.
