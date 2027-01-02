import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { guides, hubs } from './seo-content.mjs';

const read = (file) => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const pages = ['index', 'catalogo', 'servicio-tecnico', 'nosotros', 'contacto', 'garantia', 'terminos', 'privacidad', '404'];

test('el catálogo se muestra por tandas y recuerda cuántas había al volver', () => {
  const js = read('js/catalog.js');
  assert.match(js, /PAGE_SIZE = 24/);
  assert.match(js, /rhShown/);
});

test('en teléfono el aviso de medición espera a que la persona baje', () => {
  assert.match(read('js/consent.js'), /is-waiting/);
  assert.match(read('css/format-parity.css'), /\.consent-banner\[data-consent-banner\]\.is-waiting/);
});

test('las ocho páginas comparten el pie completo con horarios', () => {
  for (const page of pages) assert.match(read(page + '.html'), /class="[^"]*footer-hours/, page);
});

test('cada guía aparece en un solo tema del índice', () => {
  const listed = hubs.guias.topics.flatMap((topic) => topic.guides);
  assert.equal(new Set(listed).size, listed.length);
  assert.deepEqual([...listed].sort(), guides.map((guide) => guide.path.split('/').pop()).sort());
});

test('carrito, menú, filtros y tarjetas muestran el foco del teclado', () => {
  const css = read('css/format-parity.css');
  assert.match(css, /:is\(\.cart-btn, \.menu-btn, \.chip, \.modal-close\):focus-visible \{ outline: 2\.5px solid/);
  assert.match(css, /:is\(\.feature-visual, \.deck-card\):focus-visible \{ outline: 2\.5px solid/);
});

test('el arranque espera a las hojas de estilo que Safari aún no ha aplicado', () => {
  const js = read('js/main.js');
  const from = js.indexOf('function whenStylesReady(');
  const to = js.indexOf('document.addEventListener("DOMContentLoaded", () => whenStylesReady(');
  assert.ok(from > 0 && to > from);
  const boot = (sheets) => {
    const links = sheets.map((sheet) => ({
      sheet, on: {}, addEventListener(type, fn) { this.on[type] = fn; },
    }));
    const later = [];
    const context = vm.createContext({
      $$: () => links,
      window: { addEventListener: (type, fn) => later.push(fn), setTimeout: (fn) => later.push(fn) },
    });
    vm.runInContext(js.slice(from, to) + '; globalThis.run = whenStylesReady;', context);
    let starts = 0;
    context.run(() => { starts += 1; });
    return { links, later, starts: () => starts };
  };

  assert.equal(boot([{}, {}]).starts(), 1, 'con las hojas listas arranca en el acto');

  const late = boot([{}, null, null]);
  assert.equal(late.starts(), 0);
  late.links[1].on.load();
  assert.equal(late.starts(), 0);
  late.links[2].on.error();
  assert.equal(late.starts(), 1, 'una hoja fallida no bloquea el arranque');
  late.later.forEach((fn) => fn());
  assert.equal(late.starts(), 1, 'arranca una sola vez');

  const stuck = boot([null]);
  stuck.later[0]();
  assert.equal(stuck.starts(), 1, 'sin respuesta de la red también arranca');
});

test('una mezcla de versiones se recupera sola y nunca entra en bucle', () => {
  const source = read('js/version-guard.js');
  const load = (store, { onLine = true } = {}) => {
    let onError;
    let reloads = 0;
    const classes = new Set();
    const window = {
      addEventListener: (type, fn) => { if (type === 'error') onError = fn; },
      setTimeout: (fn) => fn(),
    };
    window.top = window;
    window.self = window;
    vm.runInNewContext(source, {
      window, URL, Date, JSON, navigator: { onLine }, document: { documentElement: { classList: { add: (name) => classes.add(name), remove: (name) => classes.delete(name) } } },
      location: { href: 'https://racinghobbies.net/', origin: 'https://racinghobbies.net', reload: () => { reloads += 1; } },
      sessionStorage: { getItem: (key) => store[key] ?? null, setItem: (key, value) => { store[key] = value; } },
    });
    return { classes, fail: (target) => { onError({ target }); return reloads; } };
  };
  const css = { tagName: 'LINK', rel: 'stylesheet', integrity: 'sha256-x', href: 'https://racinghobbies.net/css/styles.min.css' };

  const store = {};
  assert.equal(load(store).fail(css), 1);
  assert.equal(load(store).fail(css), 1);
  assert.equal(load(store).fail(css), 0, 'al tercer fallo seguido se detiene');

  const page = load({});
  page.fail(css);
  assert.equal(page.fail(css), 1, 'varios archivos fallidos piden una sola recarga');
  assert.equal(load({}).fail({ tagName: 'IMG', src: 'https://racinghobbies.net/a.webp' }), 0);
  assert.equal(load({}).fail({ tagName: 'SCRIPT', integrity: 'x', src: 'https://static.cloudflareinsights.com/beacon.min.js' }), 0);
  assert.equal(load({}, { onLine: false }).fail(css), 0, 'sin conexión no recarga');

  // La cabecera de emergencia sólo aparece cuando `main.js` ya no va a llegar.
  const main = { tagName: 'SCRIPT', integrity: 'x', src: 'https://racinghobbies.net/js/main.min.js?v=1' };
  const tries = {};
  for (const expected of [true, true, false]) {
    const visit = load(tries);
    assert.ok(visit.classes.has('rh-js'));
    visit.fail(main);
    assert.equal(visit.classes.has('rh-js'), expected);
  }
  assert.match(read('css/styles.css'), /html:not\(\.js\):not\(\.rh-js\) \.site-header \{/);
});

test('los términos de compra están enlazados en todos los pies y no prometen lo que no consta', () => {
  for (const page of pages) assert.match(read(page + '.html'), /<a href="\/?terminos\.html"[^>]*>Términos<\/a>/, page);
  const terms = read('terminos.html');
  assert.match(terms, /Ley Orgánica de Defensa del Consumidor/);
  assert.match(terms, /tel:\+59323341561/);
  assert.doesNotMatch(terms, /·|\[[A-ZÁÉÍÓÚ ]+\]/);
});

test('el aviso y la política nombran las cookies y la medición que de verdad se usa', () => {
  assert.match(read('js/consent.js'), /Usamos cookies de análisis solo si aceptas/);
  assert.doesNotMatch(read('privacidad.html'), /GTM|15799391904/);
});

test('el destello de sección se mueve con transform y no cuenta como salto de página', () => {
  const sweep = read('css/styles.css').match(/@keyframes rh-internal-sector-sweep \{(?:[^{}]*\{[^{}]*\})*/)[0];
  assert.match(sweep, /translateX\(877\.8%\) skewX\(-16deg\)/);
  assert.doesNotMatch(sweep, /left:/);
});

test('en el teléfono ni el aviso de agregado ni el de cookies tapan los botones de la ficha', () => {
  assert.match(read('css/seo.css'), /has\(\.seo-product\) \.consent-banner \{ bottom: calc\(88px/);
  assert.match(read('css/seo.css'), /has\(\.seo-product\) \.toast \{ bottom: calc\(96px/);
});

test('el pedido lleva el código del repuesto y el carrito no pierde el foco', () => {
  const js = read('js/main.js');
  assert.match(js, /p\.code \? ` \(código \$\{p\.code\}\)`/);
  assert.equal((js.match(/focusCartRow\(/g) || []).length, 4);
  // Con el carrito abierto, el aviso de cookies no le tapa el pie.
  assert.match(read('css/format-parity.css'), /body\.overlay-open :is\([^)]*\.consent-banner\) \{ visibility: hidden; \}/);
});

test('el formulario no saca al cliente de la web cuando WhatsApp sí se abre', () => {
  // Con "noopener", window.open devuelve null siempre y parecería bloqueada.
  const contact = read('js/contact.js');
  assert.match(contact, /window\.open\(url, "_blank"\);/);
  assert.match(contact, /popup\.opener = null;/);
});

test('al volver atrás se relee el carrito guardado', () => {
  assert.match(read('js/main.js'), /"pageshow", \(e\) => \{\s*if \(!e\.persisted\) return;\s*cart = loadCart\(\);\s*renderCartUI\(\);/);
});

test('el paquete adelanta los guardias y los estilos sin cambiar su orden ni su huella', () => {
  const source = read('scripts/package-production.mjs');
  const preloadHead = new Function(source.match(/function preloadHead[\s\S]*?\n\}\n/)[0] + 'return preloadHead;')();
  const html = read('catalogo.html');
  const out = preloadHead(html);
  const before = out.slice(0, out.indexOf('<script'));
  const styles = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)" integrity="([^"]+)"/g)];
  assert.ok(styles.length >= 4);
  for (const [, url, integrity] of styles) {
    assert.ok(before.includes(`<link rel="preload" href="${url}" as="style" integrity="${integrity}">`), url);
  }
  for (const guard of ['frame-guard', 'version-guard']) assert.match(before, new RegExp(`${guard}[^"]*" as="script" integrity="`));
  const order = (text) => text.match(/<script\b[^>]*>|<link rel="stylesheet"[^>]*>/g);
  assert.deepEqual(order(out), order(html));
});
