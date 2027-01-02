import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateSeoPages, topLevelPages } from './seo-pages.mjs';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(project, file), 'utf8');

// Reglas de `_headers`: bloques "ruta" + líneas sangradas "Cabecera: valor".
function headerRules() {
  const rules = [];
  for (const line of read('_headers').split('\n')) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    if (!/^\s/.test(line)) rules.push({ pattern: line.trim(), headers: [] });
    else rules.at(-1).headers.push(line.trim());
  }
  return rules;
}

// Pages usa `*` como comodín (también cruza `/`) y `:marcador` para un segmento.
function matches(pattern, pathname) {
  if (/^https?:/.test(pattern)) return false;
  const source = pattern.split('*').map(part => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/:[a-z]+/gi, '[^/]+')).join('.*');
  return new RegExp('^' + source + '$').test(pathname);
}

function cacheControlFor(pathname) {
  return headerRules().filter(rule => matches(rule.pattern, pathname))
    .flatMap(rule => rule.headers).filter(header => /^cache-control:/i.test(header));
}

// Rutas limpias con las que se sirve cada HTML del paquete de Cloudflare.
function publishedHtmlRoutes() {
  const files = new Set([...topLevelPages, ...generateSeoPages(project).keys()]);
  return [...files].filter(file => file.endsWith('.html')).map(file =>
    file === 'index.html' ? '/' : '/' + file.slice(0, -'.html'.length));
}

test('_routes.json es válido y respeta los límites de Cloudflare Pages', () => {
  const routes = JSON.parse(read('_routes.json'));
  assert.equal(routes.version, 1);
  assert.ok(Array.isArray(routes.include) && routes.include.length > 0);
  assert.ok(Array.isArray(routes.exclude));
  // Pages rechaza el archivo con más de 100 reglas entre include y exclude.
  assert.ok(routes.include.length + routes.exclude.length <= 100);
  for (const rule of [...routes.include, ...routes.exclude]) {
    assert.match(rule, /^\//, rule);
    assert.ok(rule.length <= 100, rule);
  }
});

test('el middleware no se invoca en ninguna página publicada', () => {
  const { exclude } = JSON.parse(read('_routes.json'));
  const excluded = pathname => exclude.some(rule => matches(rule, pathname)
    || (rule.endsWith('/*') && pathname === rule.slice(0, -2)));
  for (const route of publishedHtmlRoutes()) {
    assert.ok(excluded(route), 'Functions se invocaría en ' + route);
  }
  for (const page of topLevelPages) assert.ok(excluded('/' + page), page);
  for (const asset of ['/assets/img/logo-mark.webp', '/css/styles.min.css', '/js/main.min.js',
    '/favicon.ico', '/robots.txt', '/sitemap.xml', '/site.webmanifest', '/.well-known/security.txt']) {
    assert.ok(excluded(asset), asset);
  }
  // Las rutas inexistentes siguen pasando por el middleware del 404.
  assert.equal(excluded('/ruta-que-no-existe'), false);
});

// `no-transform` impide que Cloudflare comprima: el catálogo pasaba de 17 a 152 KB.
test('todo HTML publicado se revalida y se puede comprimir en el borde', () => {
  for (const route of publishedHtmlRoutes()) {
    const values = cacheControlFor(route);
    assert.ok(values.length > 0, 'Sin Cache-Control en ' + route);
    assert.ok(values.every(value => /\bmust-revalidate\b/.test(value) && !/\bno-transform\b/.test(value)), route + ': ' + values.join(' | '));
  }
});

test('todo correo visible va protegido de la ofuscación de Cloudflare', () => {
  const generated = generateSeoPages(project);
  for (const file of new Set([...topLevelPages, ...generated.keys()])) {
    if (!file.endsWith('.html')) continue;
    const body = (generated.get(file) ?? read(file)).replace(/<head>[\s\S]*?<\/head>/, '').replace(/<!--email_off-->[\s\S]*?<!--\/email_off-->/g, '');
    assert.doesNotMatch(body, /[\w.]+@[\w-]+\.\w+/, file);
  }
});

test('los scripts y hojas con huella en el nombre se guardan un año', () => {
  for (const route of ['/js/main.0123456789abcdef.min.js', '/css/styles.0123456789abcdef.min.css']) {
    assert.deepEqual(cacheControlFor(route), ['Cache-Control: public, max-age=31536000, immutable']);
  }
});
