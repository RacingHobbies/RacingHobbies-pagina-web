import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { guides, hubs } from './seo-content.mjs';

const read = (file) => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const pages = ['index', 'catalogo', 'servicio-tecnico', 'nosotros', 'contacto', 'garantia', 'privacidad', '404'];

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
