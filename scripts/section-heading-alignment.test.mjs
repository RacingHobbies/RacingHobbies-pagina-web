import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

const css = read('css/styles.css');

test('titulares, escenas y carriles comparten el mismo borde izquierdo', () => {
  assert.match(css, /--borde: max\(var\(--margen\), calc\(50vw - 780px \+ var\(--margen\)\)\);/);
  assert.match(css, /\.escala-stage \{ padding: [^;]*var\(--borde\)/);
  assert.match(css, /\.escenas \.tramo-texto \{[^}]*left: var\(--borde\)/);
  assert.match(css, /\.container \{[^}]*max-width: 1560px[^}]*padding-inline: var\(--margen\)/);
});

test('cada página tiene un único h1', () => {
  for (const page of fs.readdirSync(root).filter(file => file.endsWith('.html'))) {
    assert.equal((read(page).match(/<h1[\s>]/g) || []).length, 1, page);
  }
});
