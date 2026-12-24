import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('el logo de la primera animación usa una fuente lossless al tamaño de pantalla', () => {
  const index = fs.readFileSync('index.html', 'utf8');
  const loaderLogo = index.match(
    /<img class="rh-start-mark"[^>]*>/
  )?.[0];

  assert.ok(loaderLogo, 'no se encontró el logo del loader');
  assert.match(loaderLogo, /width="1261"/);
  assert.match(loaderLogo, /height="652"/);
  // 396 px en escritorio y 198 px en el teléfono, con densidad 2x y 3x.
  assert.match(loaderLogo, /sizes="\(max-width: 899px\) 198px, 396px"/);
  const files = [...loaderLogo.matchAll(/(assets\/img\/logo-mark-ll-(\d+)\.webp) \d+w/g)];
  assert.deepEqual(files.map((m) => m[2]), ['400', '600', '800']);
  for (const [, file] of files) {
    const bytes = fs.readFileSync(file);
    assert.ok(bytes.includes('VP8L'), file + ' no es WebP sin pérdida');
    assert.ok(bytes.length < 80 * 1024, file + ' pesa ' + bytes.length);
  }
});
