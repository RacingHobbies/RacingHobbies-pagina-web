import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const home = read('index.html');
const css = read('css/portada.css');

test('la escena de escala no altera el reparto de fondos por sección', () => {
  assert.match(home, /<div class="escala" role="region" aria-labelledby="escala-title">/);
});

test('la escena se mide antes de que main.js cree los ScrollTrigger', () => {
  assert.ok(home.indexOf('js/portada.min.js') > 0);
  assert.ok(home.indexOf('js/portada.min.js') < home.indexOf('js/main.min.js'));
});

test('con movimiento reducido el módulo no toca la página', () => {
  vm.runInNewContext(read('js/portada.js'), {
    window: { matchMedia: () => ({ matches: true }), IntersectionObserver: function () {} },
    document: new Proxy({}, { get() { throw new Error('no debe leer el documento'); } }),
  });
  // Lo que se oculta depende de la clase que sólo añade el módulo.
  for (const [, selector, body] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (/opacity: 0;|visibility: hidden|position: sticky/.test(body)) assert.match(selector, /\.escala-viva/);
  }
});

test('los modelos recortados existen y tienen transparencia real', () => {
  const files = new Set([...home.matchAll(/assets\/img\/noche\/[a-z0-9-]+\.webp/g)].map(m => m[0]));
  assert.ok(files.size >= 12);
  for (const file of files) {
    const data = fs.readFileSync(new URL('../' + file, import.meta.url));
    assert.equal(data.subarray(12, 16).toString(), 'VP8X', file);
    assert.ok(data[20] & 0x10, file);
  }
});
