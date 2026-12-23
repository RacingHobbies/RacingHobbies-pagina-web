import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

import { createHash } from 'node:crypto';

const pages = fs.readdirSync(root).filter(file => file.endsWith('.html'));
const version = file => createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 16);

test('nada secuestra el scroll: ni librerías ni gestos cancelados', () => {
  for (const page of pages) {
    assert.doesNotMatch(read(page), /js\/vendor\/|lenis|ScrollTrigger|gsap/i, page);
  }
  for (const file of ['js/main.js', 'js/scenes.js']) {
    assert.doesNotMatch(read(file), /addEventListener\(\s*"(?:wheel|touchmove)"[\s\S]{0,120}?passive: false/, file);
  }
  assert.doesNotMatch(read('js/scenes.js'), /preventDefault|scrollTo\(/);
});

test('el carril de destacados se puede recorrer con teclado', () => {
  const tag = read('index.html').match(/<div[^>]*id="featured-grid"[^>]*>/)?.[0] || '';
  assert.match(tag, /tabindex="0"/);
  assert.match(tag, /aria-label="[^"]+"/);
});

test('las páginas publicadas piden la versión ligada al contenido del paquete', () => {
  for (const page of pages) {
    assert.ok(read(page).includes('main.min.js?v=' + version('js/main.min.js')), page);
  }
  assert.ok(read('index.html').includes('scenes.min.js?v=' + version('js/scenes.min.js')));
});
