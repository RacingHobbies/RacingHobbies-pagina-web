import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

function productsFromData() {
  const context = {};
  vm.runInNewContext(`${read('js/data.js')}\nthis.products = RH_PRODUCTS;`, context);
  return context.products;
}

test('el inventario conserva todos los productos agotados que muestra la tienda', () => {
  const expectedSoldOut = [
    'k5-blazer',
    'lc80-v2',
    'mercedes-190e',
    'subaru-impreza',
    'mercedes-c11',
    'ranger-v2',
    'stryker-180',
    'blade-150fx',
  ];
  const actualSoldOut = productsFromData()
    .filter((product) => product.availability === 'agotado')
    .map((product) => product.id);

  assert.deepEqual(Array.from(actualSoldOut), expectedSoldOut);
});

test('cualquier producto agotado recibe el estado visual y de interacción completo', () => {
  const source = read('js/main.js');

  assert.match(source, /function isSoldOut\(p\)\s*\{[\s\S]*?availability === "agotado"/);
  assert.match(source, /element\.classList\.toggle\("is-sold-out", soldOut\)/);
  assert.match(source, /(?:watermark|soldOutWatermark)\.className = "sold-out-watermark"/);
  assert.match(source, /add\.disabled = soldOut/);
  assert.match(source, /syncEditorialProductStates\(\)/);
});

test('un agotado pierde el color en todas las fichas y lo dice con palabras', () => {
  const styles = read('css/styles.css');
  const regla = styles.match(/([^{}]*\.is-sold-out[^{}]*)\{([^}]*grayscale[^}]*)\}/);
  assert.ok(regla, 'falta el estado visual de agotado');
  for (const host of ['.tile-media img', '.prod-media img', '.feature-img', '.modelo.is-sold-out img']) {
    assert.ok(regla[1].includes(host), host);
  }
  assert.match(regla[2], /grayscale\(1\)/);
  assert.match(styles, /\.sold-out-watermark \{[^}]*z-index:\s*\d+/);
  assert.match(read('js/main.js'), /soldOutWatermark\.textContent = "Agotado"/);
});
