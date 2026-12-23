import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

/* Los carriles son scroll nativo: el navegador garantiza el recorrido completo
   siempre que nada fije su ancho ni recorte el contenido. */
const css = read('css/styles.css');
const rail = css.match(/\.vitrina-riel, \.redes-riel \{([^}]*)\}/)?.[1] || '';

test('los carriles se recorren con scroll nativo hasta la última tarjeta', () => {
  assert.match(rail, /overflow-x: auto/);
  assert.match(rail, /scroll-snap-type: x proximity/, 'el imán no debe impedir llegar al final');
  assert.match(rail, /padding-inline:/, 'la última tarjeta termina con margen');
});

test('las tarjetas del carril no se comprimen para caber', () => {
  assert.match(css, /\.tile \{ flex: 0 0 clamp\(/);
  assert.match(css, /\.deck-card \{[^}]*flex: 0 0 clamp\(/);
});
