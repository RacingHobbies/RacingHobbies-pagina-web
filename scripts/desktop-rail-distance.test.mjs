import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
const start = source.indexOf('const isPhone = () =>');
assert.notEqual(start, -1);
const end = source.indexOf('// Recorrido más largo', start);
const geometry = source.slice(start, end);

// Ejecutar la medida y su decisión de montaje reales con geometría de DOM.
// `content` es lo que ocupan las fichas; `scrollWidth`, lo que dice la pista,
// que en Safari puede ser bastante más.
function measure({ width, height = 900, content, origin = 0, x = 0, padding = 0,
  viewport = width, scrollWidth = content + padding }) {
  let disabled = false;
  const context = {
    window: {
      innerWidth: width,
      matchMedia: () => ({ matches: width > height && height <= 500 }),
      getComputedStyle: () => ({ paddingRight: `${padding}px` }),
    },
    cards: [
      { offsetLeft: origin, offsetWidth: 300 },
      { offsetLeft: origin + content - 300, offsetWidth: 300 },
    ],
    track: { scrollWidth, getBoundingClientRect: () => ({ left: origin + x }) },
    sec: {
      clientWidth: viewport,
      getBoundingClientRect: () => ({ left: 0 }),
      classList: { remove: () => { disabled = true; } },
      removeAttribute: () => {},
    },
    g: { getProperty: () => x },
  };
  const distance = vm.runInNewContext(`(() => { ${geometry}; return distance(); })()`, context);
  return { distance, disabled };
}

test('Full HD mantiene el carril y deja entrar completa la última tarjeta', () => {
  const layout = { width: 1920, viewport: 1905, content: 2060, origin: 292.5 };
  const initial = measure(layout);
  assert.equal(initial.disabled, false);
  assert.ok(layout.origin + layout.content - initial.distance <= layout.viewport);
  assert.deepEqual(measure({ ...layout, x: -200 }), initial,
    'recalcular a mitad del scroll no debe acortar el recorrido');
});

test('un recorrido menor de 300px sigue siendo navegable; sin recorrido no se fija', () => {
  const short = measure({ width: 1920, content: 2060 });
  assert.equal(short.disabled, false);
  assert.equal(short.distance, 260);
  assert.equal(measure({ width: 2560, content: 1800 }).disabled, true);
});

test('el recorrido móvil conserva su distancia sin margen final extra', () => {
  assert.equal(measure({ width: 390, content: 1600 }).distance, 1210);
});

test('en iPhone el carril acaba en la última ficha aunque Safari infle la pista', () => {
  // Medido en WebKit a 390 × 664 con las fotos ya cargadas.
  const layout = { width: 390, height: 664, origin: 16, content: 1512, padding: 17 };
  const honest = measure(layout);
  assert.equal(measure({ ...layout, scrollWidth: 1898 }).distance, honest.distance);
  assert.equal(layout.origin + layout.content - honest.distance, layout.width - layout.padding,
    'tras la última ficha sólo queda el margen propio de la fila');
});

test('en un teléfono girado la última ficha también cierra el carril', () => {
  for (const layout of [
    { width: 844, height: 390, origin: 338, content: 2448 },
    { width: 932, height: 430, origin: 372, content: 1588, padding: 22 },
  ]) {
    const { distance } = measure(layout);
    assert.equal(layout.origin + layout.content - distance, layout.width - (layout.padding || 0));
  }
});
