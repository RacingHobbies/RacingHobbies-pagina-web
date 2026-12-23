import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('la foto de la historia está publicada y conserva sus proporciones', () => {
  const html = read('nosotros.html');
  const visual = html.match(/<(?:div|figure)[^>]*static-story-visual[\s\S]*?<img[^>]*>/)?.[0];
  assert.ok(visual, 'falta la foto de la historia');
  assert.match(visual, /\bwidth="\d+"/);
  assert.match(visual, /\bheight="\d+"/);
  assert.match(visual, /\balt="[^"]+"/);
  const src = visual.match(/\bsrc="([^"?]+)/)[1];
  assert.ok(fs.existsSync(path.join(root, src)), src);
  assert.match(read('css/styles.css'), /\bimg[^{]*\{[^}]*height: auto/);
});
