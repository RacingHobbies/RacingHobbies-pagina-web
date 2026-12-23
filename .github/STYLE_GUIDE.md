# Guía de Estilo y Sistema de Diseño — Racing Hobbies Ecuador

Esta guía documenta en detalle los componentes, patrones estéticos, convenciones técnicas y criterios de consistencia para el sitio web oficial de **Racing Hobbies Ecuador** (`racinghobbies.net`).

---

## 1. Identidad Visual: «A escala»

Racing Hobbies vende máquinas enormes en miniatura, y se manejan con un gatillo. De ahí salen las dos ideas del sitio: **escala** y **control**.

- **El verde del logo es el espacio, no un detalle.** Inunda portada, cabeceras y menú.
- **Modelos recortados y con peso.** Se apoyan en un suelo, trepan, saltan o vuelan. Sin cajas.
- **Los números de escala son gráfica.** 1:10, 1:18 y 1:24 se componen en tamaño de titular.
- **Ecuador se ve en el terreno:** los volcanes andinos de la ruta, sin banderas ni postales.
- **Contraste:** WCAG 2.1 AA (4.5:1 en texto, 3:1 en controles y texto grande).

Fuera de la identidad: fondo negro con acento neón, banderas a cuadros, HUD de carreras, cristal difuminado, brillos y rótulos en mayúsculas espaciadas.

### Escenas de la portada (`js/scenes.js`)

| Escena | Qué cuenta | Dónde se ajusta |
|---|---|---|
| `escala` | La silueta de un FJ40 a tamaño real se encoge a 1:10, se vuelve foto y recibe a sus hermanos 1:18 y 1:24 | `initEscala`, tramos de `paso()` |
| `ruta` | El scroll es el gatillo: Trepa, Salta, Derrapa, Despega y Flota, un modelo por categoría | `TRAMOS`: colores, `perfil` del suelo, `eje` y `pie` de cada modelo |
| `bestia` | El T-Maxx levanta la trompa | `initBestia` |

Para cambiar un modelo de la ruta: recórtalo mirando a la izquierda, guarda `assets/img/escala/<id>.webp` y `<id>-480.webp`, y ajusta en `TRAMOS` `eje` (posición horizontal de las dos ruedas, de 0 a 1) y `pie` (altura del punto de apoyo).

---

## 2. Paleta de Colores y Variables CSS

```css
--verde: #3dfe40;        /* Campo de marca; texto encima siempre en tinta */
--verde-hondo: #0a7a12;  /* Verde legible sobre blanco */
--tinta: #0b120c;        /* Texto, botones, suelos, pie */
--papel: #fff;           /* Fondo de lectura */
--bruma: #eef2ee;        /* Panel de producto */
--gris: #4d574e;         /* Texto secundario */
--naranja: #ffb000;      /* Segundo campo */
--rojo: #d92b12;         /* Agotado, errores, bordillo */
--borde                  /* Borde izquierdo común de titulares, escenas y carriles */
```

---

## 3. Tipografía y Jerarquía

1. **`Dela Gothic One`** (`dela-gothic-one-400.woff2`, OFL): titulares, precios y escalas. Peso 400, `letter-spacing` negativo, `line-height` cercano a 1. Sus descendentes son largas: deja aire bajo «p» y «g».
2. **`Archivo`** variable: texto, botones, formularios y navegación. Cuerpo a `1.0625rem/1.55`.

Ambas se sirven localmente. Una idea por titular y sin rótulo encima.

---

## 4. Estructura de Documento HTML

Cada página debe cumplir una estructura canónica obligatoria para garantizar seguridad y rendimiento:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="...">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  
  <!-- Scripts de guardia y analítica (con SRI y versionado) -->
  <script src="js/frame-guard.min.js?v=..." integrity="sha256-..."></script>
  <script src="js/consent.min.js?v=..." integrity="sha256-..."></script>
  <script src="js/gtm-loader.min.js?v=..." integrity="sha256-..."></script>

  <!-- Metadatos de SEO y Redes -->
  <meta name="description" content="...">
  <meta name="theme-color" content="#3dfe40">
  <meta name="color-scheme" content="light">
  <title>...</title>
  <link rel="canonical" href="...">
  <link rel="icon" href="assets/favicon.svg?v=2" type="image/svg+xml">
  <link rel="manifest" href="site.webmanifest">
  
  <!-- Open Graph & Twitter Cards -->
  <meta property="og:type" content="website">
  <meta property="og:locale" content="es_EC">
  <meta property="og:site_name" content="Racing Hobbies Ecuador">
  <meta property="og:title" content="...">
  <meta property="og:description" content="...">
  <meta property="og:url" content="...">
  <meta property="og:image" content="https://racinghobbies.net/assets/img/logo-oficial.png?v=2">
  <meta property="og:image:alt" content="Racing Hobbies Ecuador">
  <meta name="twitter:card" content="summary_large_image">

  <!-- Precarga de fuentes -->
  <link rel="preload" href="assets/fonts/dela-gothic-one-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/archivo-var.woff2" as="font" type="font/woff2" crossorigin>

  <!-- Hojas de estilos con SRI -->
  <link rel="stylesheet" href="css/styles.min.css?v=..." integrity="sha256-...">

  <!-- Schema.org JSON-LD autorizado por hash CSP -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    ...
  }
  </script>
</head>
<body class="page-{slug}">
  <!-- Skip link de accesibilidad -->
  <a class="skip-link" href="#main">Saltar al contenido</a>

  <!-- Header universal -->
  <header class="site-header"> ... </header>

  <!-- Contenido principal -->
  <main id="main">
    ...
  </main>

  <!-- Footer universal -->
  <footer class="site-footer"> ... </footer>

  <!-- Botón flotante WhatsApp -->
  <a class="wa-float" data-wa-link href="..." target="_blank" rel="noopener noreferrer" aria-label="Escríbenos por WhatsApp">
    ...
  </a>

  <!-- Scripts de pie con defer y SRI -->
  <script defer src="js/config.min.js?v=..." integrity="sha256-..."></script>
  <script defer src="js/data.min.js?v=..." integrity="sha256-..."></script>
  <script defer src="js/analytics.min.js?v=..." integrity="sha256-..."></script>
  <script defer src="js/main.min.js?v=..." integrity="sha256-..."></script>
</body>
</html>
```

---

## 5. Componentes UI Clave

### 5.1. Botones (`.btn`)
- **Primario (`.btn`, `.btn-volt`):** fondo tinta, texto blanco.
- **Secundario (`.btn-line`):** transparente, borde y texto del color actual.
- **Compacto (`.btn-sm`):** 44px de alto como mínimo.

### 5.2. Producto (`.tile`, `.prod-card`)
- Foto sobre panel `--bruma` con `mix-blend-mode: multiply`: el blanco de la foto desaparece.
- Agotado: foto en gris, etiqueta «Agotado» y botón deshabilitado.

### 5.3. Navegación y Menú Móvil
- Escritorio: barra en tinta centrada sobre el contenido.
- Móvil: panel verde a pantalla completa con `Escape`, ciclo de foco y bloqueo de scroll.

### 5.4. Carrito de Compras Drawer
- Desplegable lateral con `inert` en el resto del documento al estar abierto.
- Estado sincronizado con `localStorage` usando identificadores `id` limpios y enteros de cantidad.
- Salida final: Generación de enlace con texto formateado hacia WhatsApp oficial (`js/config.js`).

---

## 6. Tratamiento de Imágenes y Recursos

- **Formato:** Todas las imágenes de catálogo, héroes y fondos deben estar en formato **WebP**.
- **Dimensiones y variantes:**
  - Miniatura / tarjeta: `-480.webp` (ancho 480px).
  - Mediana / tablet: `-640.webp` (ancho 640px).
  - Completa: `.webp` (sin sufijo, ancho máximo recomendado 1200px a 1400px).
- **Etiquetas `img` obligatorias:**
  - Especificar siempre `width` y `height` nativos para prevenir Cumulative Layout Shift (CLS).
  - Usar `decoding="async"`.
  - Usar `loading="lazy"` para imágenes debajo del pliegue (*below the fold*).
  - Usar `fetchpriority="high"` únicamente en la imagen visual principal del hero.
  - Textos alternativos descriptivos en `alt="..."` (o `alt=""` con `aria-hidden="true"` si es netamente decorativa).

---

## 7. Accesibilidad (A11y) y Rendimiento

1. **Movimiento reducido:** Toda animación interactiva o decorativa debe estar subordinada a:
   ```css
   @media (prefers-reduced-motion: reduce) {
     *, *::before, *::after {
       animation-duration: 0.01ms !important;
       transition-duration: 0.01ms !important;
     }
   }
   ```
2. **Visibilidad de Foco:** Nunca remover `outline: none` sin proveer `:focus-visible` de alto contraste:
   ```css
   :focus-visible {
     outline: 3px solid currentColor;
     outline-offset: 3px;
   }
   ```
3. **Enlaces accesibles:** Enlaces de llamada y WhatsApp deben llevar `aria-label` cuando el texto visual no sea autodescriptivo.
4. **Semántica:** Uso estricto de elementos semánticos: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<aside>`, `<button type="button">`.
