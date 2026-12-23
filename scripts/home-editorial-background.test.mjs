import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const indexSource = fs.readFileSync('index.html', 'utf8');
const stylesSource = fs.readFileSync('css/styles.css', 'utf8');
const dataSource = fs.readFileSync('js/data.js', 'utf8');
const mainSource = fs.readFileSync('js/main.js', 'utf8');

test('los modelos recortados de la portada tienen transparencia real', () => {
  const recortes = [...indexSource.matchAll(/assets\/img\/escala\/[a-z0-9-]+\.webp/g)].map(match => match[0]);
  assert.ok(recortes.length > 8);
  for (const file of new Set(recortes)) {
    const data = fs.readFileSync(file);
    assert.equal(data.subarray(12, 16).toString(), 'VP8X', file);
    assert.ok(data[20] & 0x10, file + ' no declara canal alfa');
  }
});

test('los recortes transparentes usan un contrato común en todas las tarjetas', () => {
  const productCount = (dataSource.match(/^    id: "[^"]+",$/gm) || []).length;
  const surfaceCount = (
    dataSource.match(/^    imageSurface: "(?:photo|cutout)",$/gm) || []
  ).length;
  assert.ok(productCount > 0, 'debe haber productos declarados');
  assert.equal(
    surfaceCount,
    productCount,
    'cada producto nuevo debe declarar imageSurface explícitamente'
  );
  assert.match(dataSource, /const RH_IMAGE_SURFACES = Object\.freeze\(\["photo", "cutout"\]\)/);
  assert.match(
    dataSource,
    /debe declarar imageSurface como "photo" o "cutout"/
  );
  for (const id of [
    'lancia-delta',
    'golf-gti',
    'mercedes-190e',
    'subaru-impreza',
    'mercedes-c11',
  ]) {
    assert.match(
      dataSource,
      new RegExp(`id: "${id}"[\\s\\S]*?imageSurface: "cutout"`)
    );
  }
  assert.match(mainSource, /card\.dataset\.imageSurface = p\.imageSurface;/);
  assert.match(mainSource, /media\.dataset\.imageSurface = p\.imageSurface;/);
  // Un solo panel para foto y recorte: el blanco de la foto se funde con él.
  assert.match(
    stylesSource,
    /\.tile-media img, \.prod-media img \{[^}]*object-fit: contain[^}]*mix-blend-mode: multiply/
  );
});
