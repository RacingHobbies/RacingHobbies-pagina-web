import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('la portada muestra su contenido de inmediato, sin intro que bloquee', () => {
  const home = read('index.html');
  assert.doesNotMatch(home, /rh-start|rh-loader|rh-intro-lock/);
  assert.doesNotMatch(read('js/main.js'), /rh-intro-lock/);
});

test('el modelo de portada es la imagen prioritaria y existe en sus dos anchos', () => {
  const home = read('index.html');
  const modelo = home.match(/data-portada-modelo[\s\S]*?<img[^>]*>/)?.[0] || '';
  assert.match(modelo, /fetchpriority="high"/);
  assert.doesNotMatch(modelo, /loading="lazy"/);
  for (const file of ['fj40.webp', 'fj40-480.webp']) {
    assert.ok(modelo.includes(file), file);
    assert.ok(fs.existsSync(path.join(root, 'assets/img/escala', file)), file);
  }
});
