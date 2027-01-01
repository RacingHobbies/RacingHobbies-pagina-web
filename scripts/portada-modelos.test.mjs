import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const home = read('index.html');
const css = read('css/portada.css');

test('la escena de escala no altera el reparto de fondos por sección', () => {
  assert.match(home, /<div class="escala" role="region" aria-labelledby="escala-title">/);
  assert.match(home, /<div class="aire" role="region" aria-labelledby="aire-title">/);
});

test('la escena se mide antes de que main.js cree los ScrollTrigger', () => {
  assert.ok(home.indexOf('js/portada.min.js') > 0);
  assert.ok(home.indexOf('js/trazo.min.js') < home.indexOf('js/portada.min.js'));
  assert.ok(home.indexOf('js/portada.min.js') < home.indexOf('js/main.min.js'));
});

test('con movimiento reducido el módulo no toca la página', () => {
  const documento = new Proxy({}, { get() { throw new Error('no debe leer el documento'); } });
  // Sin las herramientas de trazo.js tampoco puede romper la portada.
  for (const RHTrazo of [{ quieto: true }, undefined]) {
    vm.runInNewContext(read('js/portada.js'), { window: { RHTrazo }, document: documento });
  }
  // Lo que se oculta depende de la clase que sólo añade el módulo.
  for (const [, selector, body] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (/opacity: 0;|visibility: hidden|position: sticky/.test(body)) assert.match(selector, /\.(escala|aire)-viva/);
  }
});

test('los modelos recortados existen y tienen transparencia real', () => {
  const files = new Set([...home.matchAll(/assets\/img\/recortes\/[a-z0-9-]+\.webp/g)].map(m => m[0]));
  assert.ok(files.size >= 12);
  for (const file of files) {
    const data = fs.readFileSync(new URL('../' + file, import.meta.url));
    assert.equal(data.subarray(12, 16).toString(), 'VP8X', file);
    assert.ok(data[20] & 0x10, file);
  }
});

test('las ocho páginas cargan el trazo y ocultan la escena sólo desde JavaScript', () => {
  const pages = ['index', 'catalogo', 'servicio-tecnico', 'nosotros', 'contacto', 'garantia', 'terminos', 'privacidad', '404'];
  for (const page of pages) {
    const html = read(page + '.html');
    assert.match(html, /css\/trazo\.min\.css\?v=[a-f0-9]{16}/, page);
    assert.match(html, /js\/trazo\.min\.js\?v=[a-f0-9]{16}/, page);
    if (page !== 'index') assert.match(html, /class="trazo[^"]*" aria-hidden="true"/, page);
  }
  assert.match(read('css/trazo.css'), /\.trazo-viva \.trazo-cuerpo img \{ opacity: 0; \}/);
});

test('lo que mide ScrollTrigger no hereda la transición de movimiento reducido', () => {
  // Con ella el carril de modelos se fijaba antes de tiempo y, tras la última
  // ficha, la sección saltaba y dejaba una pantalla vacía.
  assert.match(read('css/format-parity.css'), /\.pin-spacer,\s*\.pin-spacer > \*,[\s\S]*?\{\s*transition: none !important;/);
  assert.match(read('js/main.js'), /if \(Math\.abs\(real - st\.start\) > 2\) ST\.refresh\(\);/);
});

test('el pie dibuja lo que vende la tienda: auto, helicóptero y avión', () => {
  const js = read('js/trazo.js');
  for (const modelo of ['auto', 'helicoptero', 'avion']) assert.match(js, new RegExp(`\\["${modelo}",\\s+"M`));
  assert.doesNotMatch(js + read('css/trazo.css'), /cordillera/i);
});

test('la frase de la portada no sale cortada por la izquierda en compacto', () => {
  assert.match(read('js/main.js'), /window\.innerWidth < 900 \? 0 : -6/);
});

test('el logo del inicio no lleva sombras de filtro: se repintaban al bajar', () => {
  assert.match(read('css/portada.css'), /\.hero-brand-visual\.hero-brand-visual \{ filter: none !important;/);
});

test('los dibujos del sitio los dirige sólo su propio módulo', () => {
  // El trazado general fijaba otro guion: contornos enteros antes de tiempo en
  // las cabeceras y modelos del pie con líneas cortadas.
  assert.match(read('js/main.js'), /shape\.closest\("\.trazo, \.modelos-pie, \.silueta, \.aire-estela"\)\) return;/);
});

test('los modelos del catálogo se relevan sin coincidir en pantalla', () => {
  const trazo = read('css/trazo.css');
  const turno = Number(trazo.match(/animation: trazo-turno ([\d.]+)s/)[1]);
  const esperas = [...trazo.matchAll(/trazo-relevo\.trazo-viva \.trazo-cuerpo:nth-child\((\d)\) \{ --espera: ([\d.]+)s/g)];
  assert.equal(esperas.length, 2);
  for (const [, n, espera] of esperas) assert.ok(Number(espera) >= turno * (n - 1), n);
  assert.match(trazo, /@keyframes trazo-turno \{ 0% \{ opacity: 0; \}/);
});

test('cada contorno mide lo mismo que la foto en la que se convierte', () => {
  for (const page of ['index', 'catalogo', 'servicio-tecnico', 'nosotros', '404']) {
    const pairs = [...read(page + '.html').matchAll(/<svg[^>]*viewBox="0 0 (\d+) (\d+)"[^>]*><path[^>]*><\/svg>\s*<img src="\/?(assets\/img\/recortes\/[^"]+)"[^>]*width="(\d+)" height="(\d+)"/g)];
    assert.ok(pairs.length, page);
    for (const [, vw, vh, , w, h] of pairs) assert.deepEqual([vw, vh], [w, h], page);
  }
});

test('el logo del inicio ocupa su sitio desde el primer cuadro y despega con el scroll', () => {
  const css = read('css/portada.css');
  const regla = css.match(/\.hero-machine-stage\.hero-machine-stage \{\s*animation: none !important;[^}]+\}/)[0];
  // Una transición aquí lo hacía salir sobre el carro y subir a la vista.
  assert.match(regla, /transition: none !important;/);
  assert.match(regla, /transform: perspective[^;]+var\(--logo, 0\)[^;]+!important;/);
  assert.match(regla, /opacity: calc\(1 - var\(--logo, 0\)\) !important;/);
  assert.match(read('js/portada.js'), /setProperty\("--logo", /);
});

test('las piezas de los modelos del pie tapan lo que queda detrás', () => {
  assert.match(read('css/trazo.css'), /\.modelos-fila svg \{[^}]*fill: #000;/);
});

test('el título de las páginas internas entra sin esperar a los scripts', () => {
  const entrada = read('css/styles.css').match(/@keyframes race-title-launch \{([\s\S]*?)\n\}/)[1];
  // Sólo estas dos propiedades se animan con el hilo principal ocupado.
  assert.deepEqual([...new Set(entrada.match(/^\s+[a-z-]+(?=:)/gm).map((p) => p.trim()))], ['opacity', 'transform']);
});

test('el modelo de cabecera no asoma antes de dibujarse y aparece si falta el script', () => {
  assert.match(read('css/trazo.css'),
    /@media \(prefers-reduced-motion: no-preference\) \{\s*html\.rh-js \.trazo:not\(\.trazo-viva\) \{ animation: trazo-foto [\d.]+s ease \ds both; \}/);
});
