import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (file) => fs.readFileSync(file, 'utf8');

test('el tabulador recorre el menú abierto sin caer en la página de detrás', () => {
  assert.match(read('js/main.js'), /visible\[next\]\.focus\(\{ preventScroll: true \}\)/);
});

test('la ficha enfocada con teclado entra en el encuadre del carril', () => {
  assert.match(read('js/main.js'), /sec\.addEventListener\("focusin"/);
});

test('el aviso de medición se anuncia como región, no como diálogo', () => {
  const js = read('js/consent.js');
  assert.match(js, /setAttribute\("role", "region"\)/);
  assert.doesNotMatch(js, /"role", "dialog"/);
});

test('el nombre accesible de compartir contiene su texto visible', () => {
  assert.match(read('catalogo.html'), /id="catalog-share"[^>]*aria-label="Compartir selección/);
});

test('la rejilla del catálogo pide la foto del ancho que ocupa', () => {
  assert.match(read('js/main.js'), /productImg\(p, null, dark \? null : CARD_SIZES\)/);
});

// En el celular el titular no se parte en letras, así que la clase que separa los
// renglones tiene que venir en el HTML o la tilde cae sobre la línea de arriba.
test('los titulares cuya tilde cae bajo otra letra reservan su interlineado en el HTML', () => {
  const html = name => fs.readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
  assert.match(html('catalogo.html'), /<h1 class="rh-has-diacritic" id="page-title"/);
  assert.match(html('servicio-tecnico.html'), /<h2 class="sec-title rh-has-diacritic"[^>]*id="cta-title"/);
});
