import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

import vm from 'node:vm';
import { createHash } from 'node:crypto';

const css = read('css/styles.css');
const scenes = read('js/scenes.js');
const home = read('index.html');

// Ejecuta el módulo real y devuelve qué hizo según la preferencia del visitante.
function boot({ reduced, observer = true }) {
  const classes = [];
  const listeners = [];
  const window = { matchMedia: () => ({ matches: reduced }) };
  if (observer) window.IntersectionObserver = function () {};
  vm.runInNewContext(scenes, {
    window,
    document: {
      addEventListener: (type, fn) => listeners.push([type, fn]),
      querySelector: () => null,
      documentElement: { classList: { add: name => classes.push(name) } },
    },
  });
  listeners.forEach(([, fn]) => fn());
  return classes;
}

test('las escenas arrancan sólo si el visitante acepta movimiento', () => {
  assert.deepEqual(boot({ reduced: false }), ['escenas']);
  assert.deepEqual(boot({ reduced: true }), []);
  assert.deepEqual(boot({ reduced: false, observer: false }), []);
});

test('sin la clase escenas todo el contenido de la portada queda visible', () => {
  const sinComentarios = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, selector, body] of sinComentarios.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/\.(?:escala|ruta|tramo|modelo|bestia)/.test(selector)) continue;
    if (!/opacity: 0(?:;|\s|$)|visibility: hidden|position: sticky/.test(body)) continue;
    assert.match(selector, /\.escenas/, selector.trim());
  }
});

test('cada tramo de la ruta tiene título, enlace al catálogo e imagen con medidas', () => {
  const tramos = [...home.matchAll(/<li class="tramo[\s\S]*?<\/li>/g)].map(match => match[0]);
  assert.equal(tramos.length, 5);
  for (const tramo of tramos) {
    assert.match(tramo, /<h3>[^<]+<\/h3>/);
    assert.match(tramo, /href="catalogo\.html\?cat=[a-z-]+"/);
    const img = tramo.match(/<img[^>]*>/)[0];
    assert.match(img, /width="\d+"/);
    assert.match(img, /height="\d+"/);
    assert.ok(fs.existsSync(path.join(root, img.match(/\bsrc="([^"?]+)/)[1])), img);
  }
  const perfiles = scenes.match(/^      perfil: /gm) || [];
  assert.equal(perfiles.length, tramos.length, 'cada tramo necesita su terreno');
});

test('el teléfono girado tiene composición propia', () => {
  const bloques = css.match(/@media \(max-height: 520px\)/g) || [];
  assert.ok(bloques.length >= 3, 'portada, escala y ruta');
});

test('los accesos flotantes se apartan bajo menú y capas', () => {
  assert.match(css, /\.overlay-open \.wa-float, \.menu-open \.wa-float[^{]*\{ display: none; \}/);
});

test('las páginas cargan una sola hoja compartida, ligada a su contenido', () => {
  const version = createHash('sha256').update(fs.readFileSync(path.join(root, 'css/styles.min.css'))).digest('hex').slice(0, 16);
  for (const page of fs.readdirSync(root).filter(file => file.endsWith('.html'))) {
    const hojas = read(page).match(/<link rel="stylesheet"[^>]*>/g) || [];
    assert.equal(hojas.length, 1, page);
    assert.ok(hojas[0].includes('css/styles.min.css?v=' + version), page);
  }
});
