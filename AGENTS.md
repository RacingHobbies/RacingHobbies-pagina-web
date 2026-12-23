# Directrices para Agentes de IA (AGENTS.md)

Este documento es de lectura **obligatoria** para cualquier agente de IA (Claude, Copilot, Cursor, ChatGPT, Antigravity, etc.) que trabaje en el repositorio de **Racing Hobbies Ecuador**.

---

## 1. Principio Fundamental y Regla de Oro

> **REGLA ZERO: NO ALTERAR LA ESTÉTICA NI EL CONTENIDO SIN INSTRUCCIÓN EXPLÍCITA.**
> El sitio web posee una dirección de arte propia, «A escala»: el verde del logo como campo, modelos recortados sin caja, tipografías Dela Gothic One y Archivo, y tres escenas de scroll que hablan de escala y control. No volver al fondo negro con acento neón ni a los clichés de F1: esa versión se reemplazó a pedido del propietario por genérica.
> **Cualquier cambio no solicitado en diseño, tipografía, paleta de colores, espaciados o contenidos viola los objetivos del proyecto.**

---

## 2. Pila Tecnológica y Arquitectura

- **Arquitectura:** Sitio web estático puro (Vanilla HTML5, CSS3 moderno, JavaScript ES6+ sin frameworks ni bundlers pesados de runtime).
- **Páginas (8 HTML):**
  - `index.html` (Portada / Escala / Ruta / Bestia / Vitrina / Repuestos / Redes / Ubicación)
  - `catalogo.html` (Catálogo con 51+ productos, filtros, búsqueda, URL params)
  - `servicio-tecnico.html` (Taller y soporte técnico)
  - `nosotros.html` (Historia, misión y valores de la marca)
  - `contacto.html` (Formulario que valida y envía a WhatsApp)
  - `garantia.html` (Políticas de garantía)
  - `privacidad.html` (Política de privacidad y cookies)
  - `404.html` (Página de error)
- **CSS:**
  - `css/styles.css`: única hoja de las 8 páginas. Variables en `:root` y secciones numeradas. No añadir capas de override al final: editar la regla original.
  - `css/seo.css`: complemento de las fichas, categorías y guías que genera `scripts/seo-pages.mjs`.
  - **PROHIBIDO:** Editar directamente `css/styles.min.css`.
- **JavaScript:**
  - Módulos en `js/*.js` encapsulados en IIFEs `(function () { "use strict"; ... })();`.
  - Utilidades expuestas en el namespace global `window.RH` cuando es necesario.
  - `js/scenes.js`: escenas de la portada. Sólo lo carga `index.html`.
  - **PROHIBIDO:** Editar directamente archivos `js/*.min.js`.
- **Compilación / Build:**
  - `scripts/build-production.sh` ejecuta `lightningcss-cli` y `terser` en versiones fijas.
  - Recalcula hashes SRI (`update-sri.sh`) y hashes de JSON-LD para CSP (`update-csp-hashes.sh`).

---

## 3. Seguridad Estricta (CSP, SRI y Sanitización)

1. **Content Security Policy (CSP):**
   - **`style-src-attr 'none'` y `style-src 'self'`:** Está **estrictamente prohibido** agregar atributos `style="..."` inline o etiquetas `<style>` dentro del HTML. Todos los estilos deben residir en las hojas de estilo externas.
   - **`script-src-attr 'none'`:** Está **estrictamente prohibido** agregar manejadores de eventos inline en HTML (como `onclick="..."`, `onsubmit="..."`, `onload="..."`). Todo evento debe adjuntarse mediante `addEventListener` en archivos `.js`.
   - **JSON-LD autorizado por Hash:** Los scripts `<script type="application/ld+json">` en el `<head>` requieren hashes SHA-256 autorizados en la CSP. Si modificas un bloque JSON-LD, debes ejecutar `scripts/update-csp-hashes.sh`.
   - **`frame-src https://www.google.com`:** Solo el mapa interactivo (bajo consentimiento) puede cargar un iframe.
2. **Subresource Integrity (SRI):**
   - Toda etiqueta `<link rel="stylesheet">` y `<script>` en HTML lleva un atributo `integrity="sha256-..."` y parámetro `?v=...`.
   - Tras modificar cualquier archivo en `css/` o `js/`, es obligatorio correr `bash scripts/build-production.sh` para actualizar los `.min.*`, la versión de caché `?v=` y los hashes SRI.
3. **Manejo de Datos y XSS:**
   - Todo renderizado dinámico en JS debe usar `textContent` o escape seguro (`RH.escapeHtml`). **Nunca** inyectar cadenas no confiables directamente con `innerHTML`.
   - Los enlaces a sitios externos deben incluir `rel="noopener noreferrer"`.
   - Los atributos `target="_blank"` deben reservarse para enlaces externos (WhatsApp, redes sociales, Google Maps).

---

## 4. Estándares de Diseño y UI («A escala»)

El detalle está en `.github/STYLE_GUIDE.md`. Lo mínimo:

### Colores Clave
- **Verde `--verde` `#3dfe40`:** el del logo. Se usa como campo grande (portada, cabeceras, menú), con texto en tinta. Nunca como texto sobre blanco; ahí va `--verde-hondo` `#0a7a12`.
- **Tinta `--tinta` `#0b120c`:** texto, botones, suelo de las escenas y pie.
- **Papel `--papel` `#fff` y `--bruma` `#eef2ee`:** fondo de lectura y panel de producto.
- **Naranja `--naranja` `#ffb000`:** segundo campo, para monster trucks y T-Maxx. **Rojo `--rojo` `#d92b12`:** agotado y errores.

### Tipografía
- **Titulares, precios y escalas:** `"Dela Gothic One"` (`--display`), peso 400, sin mayúsculas forzadas.
- **Todo lo demás:** `"Archivo"` (`--texto`).
- Sin rótulos pequeños en mayúsculas encima de los titulares.

### Modelos
- Los protagonistas van recortados (`assets/img/escala/`) y apoyados en un suelo. Nunca en una caja blanca sobre color.
- En la escena de escala, 1:10, 1:18 y 1:24 respetan su proporción relativa. No cambiarla por estética.

### Botones y Controles
- `.btn` / `.btn-volt`: fondo tinta, texto blanco. `.btn-line`: borde y texto del color actual.
- Área táctil mínima de 44px y `:focus-visible` siempre visible.

### Animaciones y Rendimiento
- Scroll nativo: prohibido secuestrarlo o añadir librerías de scroll.
- Las escenas sólo existen con la clase `escenas`, que `js/scenes.js` añade si no hay `prefers-reduced-motion`. Sin ella, el mismo contenido se ve como página normal.
- Medir en `ResizeObserver`; en cada cuadro sólo escribir `transform`, `opacity` y el canvas.

---

## 5. Estructura y Flujo de Trabajo para Agentes

Al realizar cualquier intervención en el repositorio:

1. **Lectura previa:** Consulta `CONTRIBUTING.md` y `.github/STYLE_GUIDE.md`.
2. **Modificación de archivos fuente:**
   - Modifica `css/styles.css` (o CSS específico), no `.min.css`.
   - Modifica `js/*.js`, no `.min.js`.
   - Modifica los archivos `.html` respetando metaetiquetas, precargas de fuentes y orden de scripts.
3. **Pipeline de compilación y verificación:**
   ```bash
   bash scripts/build-production.sh
   bash scripts/security-audit.sh
   node --test scripts/*.test.mjs
   ```
   - Si la auditoría (`security-audit.sh`) reporta algún fallo (CSP, SRI, enlaces inseguros, etc.), corrígelo antes de considerar el trabajo completado.
4. **Git:**
   - Revisa `git status` y `git diff`.
   - Asegúrate de no incluir archivos basura (`.DS_Store`, carpetas temporales ignoradas).
   - Genera commits concisos y con prefijos claros (`docs:`, `fix:`, etc.).
