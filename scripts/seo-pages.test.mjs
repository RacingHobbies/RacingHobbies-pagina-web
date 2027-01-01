import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { catalogData, generateSeoPages, indexNowKey } from './seo-pages.mjs';
import { categoryContent, collections, brandContent, guides, hubs } from './seo-content.mjs';
import { productQuestions } from './seo-products.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const { products, categories } = catalogData(root);
const pages = generateSeoPages(root);

test('cada producto tiene contenido HTML, URL canónica y enlaces sin ejecutar JavaScript', () => {
  const catalog = pages.get('catalogo.html');
  const sitemap = pages.get('sitemap.xml');
  for (const product of products) {
    const route = '/productos/' + product.id;
    const html = pages.get(route.slice(1) + '.html');
    assert.ok(html, product.id);
    assert.ok(html.includes(product.desc.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')), product.id);
    assert.ok(html.includes('href="https://racinghobbies.net' + route + '"'), product.id);
    assert.ok(catalog.includes('href="' + route + '"'), product.id);
    assert.ok(sitemap.includes('<loc>https://racinghobbies.net' + route + '</loc>'), product.id);
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.match(html, /itemtype="https:\/\/schema.org\/Product"/);
    assert.match(html, /itemtype="https:\/\/schema.org\/BreadcrumbList"/);
    assert.doesNotMatch(html, /aggregateRating|reviewCount|priceValidUntil/);
    if (product.availability === 'agotado') {
      assert.match(html, /https:\/\/schema.org\/OutOfStock/);
      assert.doesNotMatch(html, new RegExp('data-add="' + product.id + '"'));
    }
    if (product.price == null) assert.doesNotMatch(html, /itemprop="price"/);
    else assert.ok(html.includes('itemprop="price" content="' + product.price + '"'), product.id);
  }
});

test('las categorías enlazan inventario real y todos los recursos de páginas anidadas usan rutas absolutas', () => {
  for (const category of categories) {
    const html = pages.get('categorias/' + category.slug + '.html');
    assert.ok(html, category.slug);
    for (const product of products.filter(product => product.cat === category.slug)) assert.ok(html.includes('href="/productos/' + product.id + '"'));
  }
  for (const [file, html] of pages) {
    if (!file.endsWith('.html') || file === 'catalogo.html') continue;
    assert.doesNotMatch(html, /(?:href|src)="(?:assets|css|js)\//, file);
    assert.doesNotMatch(html, /srcset="assets\//, file);
    assert.doesNotMatch(html, /src="[^\"]*catalog\.min\.js/, file);
    for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]*>/g)) {
      if (!/\bsrc=|rel="stylesheet"/.test(tag)) continue;
      const asset = tag.match(/(?:src|href)="([^"?]+)/)?.[1];
      assert.ok(asset?.startsWith('/'), tag);
      assert.ok(fs.existsSync(root + asset), file + ': ' + asset);
      assert.match(tag, /integrity="sha256-/);
    }
  }
});

test('el sitemap no tiene filtros, duplicados ni URLs de prueba y la generación es determinista', () => {
  const sitemap = pages.get('sitemap.xml');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.equal(urls.length, products.length + categories.length + collections.length + Object.keys(brandContent).length + guides.length + Object.keys(hubs).length + 8);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.every(url => url.startsWith('https://racinghobbies.net/') && !/[?#]/.test(url)));
  assert.deepEqual([...generateSeoPages(root)], [...pages]);
});

test('las fichas comparten la foto del producto sin heredar formato o dimensiones del logo de marca', () => {
  for (const product of products) {
    const html = pages.get('productos/' + product.id + '.html');
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    for (const attribute of ['property="og:image"', 'name="twitter:image"']) {
      assert.ok(html.includes(`<meta ${attribute} content="https://racinghobbies.net/${product.img}">`), product.id);
    }
    for (const attribute of ['property="og:image:alt"', 'name="twitter:image:alt"']) {
      assert.ok(html.includes(`<meta ${attribute} content="${title}">`), product.id);
    }
    assert.doesNotMatch(html, /property="og:image:(?:type|width|height)"/, product.id);
    assert.ok(html.includes('href="/assets/favicon.png"'), product.id);
  }
  const catalog = pages.get('catalogo.html');
  assert.match(catalog, /property="og:image" content="https:\/\/racinghobbies\.net\/assets\/img\/racing-hobbies-ecuador-square\.png"/);
  assert.match(catalog, /property="og:image:type" content="image\/png"/);
  assert.match(catalog, /property="og:image:width" content="1024"/);
});

test('las imágenes dinámicas se resuelven desde rutas anidadas sin admitir URLs externas ni traversal', () => {
  const source = fs.readFileSync(root + '/js/main.js', 'utf8');
  const helpers = source.slice(source.indexOf('  function isProductAsset('), source.indexOf('  function productGalleryAssets('));
  const context = vm.createContext({});
  vm.runInContext(helpers, context);
  for (const asset of ['assets/img/camel-defender.webp', '/assets/img/louis/LNBA205.webp']) {
    const resolved = new URL(context.safeProductAsset(asset), 'https://racinghobbies.net/productos/camel-defender');
    assert.equal(resolved.pathname, '/' + asset.replace(/^\//, ''));
  }
  for (const unsafe of ['https://example.test/a.png', '//example.test/a.png', 'assets/img/../../private.png']) {
    assert.equal(context.safeProductAsset(unsafe), '/assets/img/logo-mark-180.webp');
  }
});

test('el arte de secciones se resuelve desde la carpeta CSS también dentro de productos', () => {
  const source = fs.readFileSync(root + '/js/main.js', 'utf8');
  const helper = source.slice(source.indexOf('  function sectorArtURL('), source.indexOf('  function initAtmosphereLoading('));
  const context = vm.createContext({
    URL,
    document: { baseURI: 'https://racinghobbies.net/productos/camel-defender' },
    getComputedStyle() { return { getPropertyValue() { return 'url("../assets/img/menu-catalog.webp")'; } }; },
  });
  vm.runInContext(helper, context);
  assert.equal(context.sectorArtURL({}), 'https://racinghobbies.net/assets/img/menu-catalog.webp');
});

test('el arte de secciones carga en Safari, que devuelve la ruta con signos escapados', () => {
  const source = fs.readFileSync(root + '/js/main.js', 'utf8');
  const helper = source.slice(source.indexOf('  function sectorArtURL('), source.indexOf('  function initAtmosphereLoading('));
  const context = vm.createContext({
    URL,
    document: { baseURI: 'https://racinghobbies.net/' },
    getComputedStyle() { return { getPropertyValue() { return String.raw`url(\.\.\/assets\/img\/atmosphere\/racing-line-clean-960\.webp\?v\=9)`; } }; },
  });
  vm.runInContext(helper, context);
  assert.equal(context.sectorArtURL({}), 'https://racinghobbies.net/assets/img/atmosphere/racing-line-clean-960.webp?v=9');
});

// Los canónicos y el sitemap declaran rutas limpias, pero los enlaces internos
// apuntaban a «pagina.html»: 134 saltos 308 que pagaba cada visita y cada
// rastreo. El paquete publicado no debe conservar ninguno.
test('ninguna página publicada enlaza con rutas .html que provoquen un 308', () => {
  for (const [file, html] of pages) {
    if (!file.endsWith('.html')) continue;
    const hops = [...html.matchAll(/\b(?:href|src)="(?![a-z]+:|\/|#)([^"]*\.html[^"]*)"/g)].map(match => match[1]);
    assert.deepEqual(hops, [], file + ' conserva enlaces con extensión: ' + hops.join(', '));
  }
  const home = pages.get('index.html');
  assert.match(home, /href="\/catalogo"/);
  assert.doesNotMatch(home, /href="(?:\.\/)?index\.html"/);
});

// La reescritura a rutas limpias recorre todo el HTML, incluido el <head>. Si
// llegara a tocar un bloque JSON-LD cambiaría su hash y la CSP bloquearía los
// datos estructurados sin más aviso que la consola.
test('la reescritura de rutas no altera los bloques JSON-LD autorizados en la CSP', () => {
  const blocksOf = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => match[1]);
  for (const file of ['index.html', 'contacto.html', 'servicio-tecnico.html']) {
    const published = pages.get(file);
    assert.ok(published, file);
    const before = blocksOf(fs.readFileSync(root + '/' + file, 'utf8'));
    assert.ok(before.length, file + ' debería declarar datos estructurados');
    assert.deepEqual(blocksOf(published), before, file + ': el JSON-LD publicado no coincide con el fuente auditado');
  }
});

// Sin `availability` Google descarta la oferta y la ficha no opta al resultado
// enriquecido de producto; antes sólo se declaraba al estar agotado.
test('cada ficha con precio declara disponibilidad y estado del producto', () => {
  for (const product of products) {
    const html = pages.get('productos/' + product.id + '.html');
    if (!(Number.isFinite(product.price) && product.price > 0)) {
      assert.doesNotMatch(html, /itemprop="availability"/, product.id);
      continue;
    }
    const expected = product.availability === 'agotado' ? 'OutOfStock' : 'InStock';
    assert.ok(html.includes('itemprop="availability" href="https://schema.org/' + expected + '"'), product.id);
    assert.ok(html.includes('itemprop="itemCondition" href="https://schema.org/NewCondition"'), product.id);
  }
});

// El sitemap base ya lista las páginas de primer nivel: al pasarlas por el
// generador no deben colarse rutas inventadas como /index o /404.
test('el sitemap no inventa rutas para las páginas de primer nivel', () => {
  const urls = [...pages.get('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  for (const route of ['/index', '/404', '/catalogo.html']) {
    assert.ok(!urls.includes('https://racinghobbies.net' + route), route);
  }
  assert.ok(urls.includes('https://racinghobbies.net/'));
  assert.ok(urls.includes('https://racinghobbies.net/catalogo'));
});

const landings = [...pages.keys()].filter(file => /^(?:categorias|marcas|guias)\//.test(file));

test('la portada y el pie enlazan a las páginas de categoría, no a filtros sin canónica propia', () => {
  for (const [file, html] of pages) {
    if (!file.endsWith('.html')) continue;
    const body = html.replace(/<main id="main">[\s\S]*?<\/main>/, file === 'index.html' ? '$&' : '');
    for (const slug of Object.keys(categoryContent)) assert.ok(!body.includes('href="/catalogo?cat=' + slug + '"'), file + ': ' + slug);
  }
  for (const slug of ['crawlers', 'pista', 'monster', 'aviones', 'helis']) assert.ok(pages.get('index.html').includes('href="/categorias/' + slug + '"'), slug);
  for (const slug of ['tamiya', 'redcat', 'e-flite']) assert.ok(pages.get('index.html').includes('href="/marcas/' + slug + '"'), slug);
});

test('cada página de listado tiene título, descripción y contenido propios', () => {
  const titles = new Set(), descriptions = new Set();
  for (const file of landings) {
    const html = pages.get(file);
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
    assert.ok(title.endsWith(' | Racing Hobbies Ecuador') && title.length <= 65, title);
    assert.ok(description.length >= 100 && description.length <= 160, file + ': ' + description.length);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, file);
    assert.doesNotMatch(html, /\{(?:desde|hasta)\}|Infinity|undefined/, file);
    titles.add(title); descriptions.add(description);
  }
  assert.equal(titles.size, landings.length);
  assert.equal(descriptions.size, landings.length);
});

test('toda ficha recibe enlaces desde otras fichas de su categoría', () => {
  const linked = new Set();
  for (const product of products) {
    for (const [, id] of pages.get('productos/' + product.id + '.html').matchAll(/href="\/productos\/([^"]+)"/g)) if (id !== product.id) linked.add(id);
  }
  for (const product of products) assert.ok(linked.has(product.id), product.id);
});

test('los repuestos Louis se describen en español con sus especificaciones', () => {
  const html = pages.get('productos/louis-lnba205.html');
  assert.match(html, /Eje de transmisión y soporte de corona Monomarca Louis para radiocontrol, código LNBA205/);
  assert.match(html, /<title>[^<]*LNBA205<\/title>/);
});

test('las guías se enlazan desde el catálogo y responden antes de mostrar productos', () => {
  for (const { path, content, secondary } of guides) {
    const html = pages.get(path.slice(1) + '.html');
    assert.equal(pages.get('catalogo.html').includes('href="' + path + '"'), !secondary, path);
    assert.ok(pages.get('guias.html').includes('href="' + path + '"'), path);
    for (const [question] of content.questions) assert.ok(html.includes('<h3 itemprop="name">' + question + '</h3>'), question);
    assert.ok(html.indexOf('class="seo-guide"') < html.indexOf('class="prod-grid"'), path);
  }
});

test('el título de cada ficha es único y dice qué es el producto', () => {
  const titles = products.map(product => pages.get('productos/' + product.id + '.html').match(/<title>([^<]+)<\/title>/)[1]);
  assert.equal(new Set(titles).size, products.length);
  assert.ok(titles.includes('Redcat Volcano 16 1/16: monster truck a control remoto'));
  assert.ok(titles.includes('Excavadora a control remoto Caterpillar 1/24'));
  assert.ok(titles.includes('Piñón de motor Louis LPGA-4835 | Racing Hobbies Ecuador'));
});

test('las colecciones agrupan sólo lo que anuncian y sus fichas las enlazan', () => {
  for (const { path, matches, secondary } of collections) {
    const items = products.filter(matches);
    assert.ok(items.length >= 4, path);
    if (secondary) for (const { id } of items) assert.ok(pages.get('productos/' + id + '.html').includes('href="' + path + '"'), path + ' ' + id);
  }
});

test('toda página de destino recibe enlaces de otras páginas además del índice', () => {
  const routes = [...collections, ...guides].map(item => item.path);
  for (const route of routes) {
    const from = [...pages].filter(([file, html]) => file.endsWith('.html') && !/^(?:guias|marcas)\.html$/.test(file) && '/' + file !== route + '.html' && html.includes('href="' + route + '"'));
    assert.ok(from.length >= 3, route + ': ' + from.length);
  }
  for (const slug of Object.keys(brandContent)) assert.ok(pages.get('marcas.html').includes('href="/marcas/' + slug + '"'), slug);
  for (const file of ['index.html', 'catalogo.html', 'servicio-tecnico.html', 'productos/tmaxx.html']) assert.ok(pages.get(file).includes('href="/guias"'), file);
});

test('todos los enlaces internos generados llevan a una página publicada', () => {
  const published = new Set([...pages.keys()].filter(file => file.endsWith('.html')).map(file => file === 'index.html' ? '/' : '/' + file.slice(0, -5)));
  // La 404 usa rutas .html a propósito: se sirve desde cualquier profundidad.
  for (const [file, html] of pages) if (file !== '404.html') for (const [, href] of html.matchAll(/<a\b[^>]*href="(\/[^"?#]*)[^"]*"/g)) assert.ok(published.has(href), file + ' → ' + href);
});

test('cada producto que no es repuesto responde preguntas propias, sin texto repetido', () => {
  const answers = Object.values(productQuestions).flat().map(([, answer]) => answer);
  assert.equal(new Set(answers).size, answers.length);
  for (const product of products.filter(item => item.cat !== 'louis')) {
    assert.ok(productQuestions[product.id]?.length >= 2, product.id);
    assert.match(pages.get('productos/' + product.id + '.html'), /<h2>Preguntas sobre /, product.id);
  }
  for (const id of Object.keys(productQuestions)) assert.ok(products.some(product => product.id === id), id);
});

// Si un producto se agota o vuelve, el texto escrito a mano debe acompañarlo.
test('las respuestas que hablan de un producto agotado coinciden con el inventario', () => {
  for (const [id, questions] of Object.entries(productQuestions)) {
    const saysSoldOut = questions.some(([question]) => question.startsWith('Está agotado'));
    if (saysSoldOut) assert.equal(products.find(product => product.id === id).availability, 'agotado', id);
  }
});

test('listados y guías declaran datos estructurados coherentes', () => {
  for (const { path } of collections) {
    const html = pages.get(path.slice(1) + '.html');
    const positions = [...html.matchAll(/ListItem"[^>]*data-image-surface/g)].length;
    assert.match(html, /itemtype="https:\/\/schema.org\/ItemList"/, path);
    assert.equal(positions, products.filter(collections.find(item => item.path === path).matches).length, path);
  }
  for (const { path } of guides) assert.match(pages.get(path.slice(1) + '.html'), /<article itemscope itemtype="https:\/\/schema.org\/Article">[\s\S]*itemprop="headline"[\s\S]*<\/article><\/main>/, path);
});

test('el sitemap incluye la foto de cada producto y se publica la clave de IndexNow', () => {
  const sitemap = pages.get('sitemap.xml');
  assert.match(sitemap, /xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1"/);
  for (const product of products) assert.ok(sitemap.includes('<image:loc>https://racinghobbies.net/' + product.img + '</image:loc>'), product.id);
  assert.match(indexNowKey, /^[a-f0-9]{32}$/);
  assert.equal(pages.get(indexNowKey + '.txt'), indexNowKey);
  assert.ok(JSON.parse(fs.readFileSync(root + '/_routes.json', 'utf8')).exclude.includes('/' + indexNowKey + '.txt'));
});

test('título y descripción de cada ficha caben en los resultados de Google', () => {
  for (const product of products) {
    const html = pages.get('productos/' + product.id + '.html');
    const title = html.match(/<title>([^<]+)<\/title>/)[1].replace(/&[^;]+;/g, "'");
    const description = html.match(/<meta name="description"\s+content="([^"]+)"/)[1].replace(/&[^;]+;/g, "'");
    assert.ok(title.length <= 70, product.id + ': ' + title);
    assert.ok(description.length >= 70 && description.length <= 161, product.id + ': ' + description);
  }
});

test('todo repuesto Louis dice en español qué pieza es', () => {
  for (const product of products.filter(item => item.cat === 'louis')) assert.ok(product.specs.some(value => value.startsWith('Tipo: ')), product.id);
});

test('las guías se comparten como artículo', () => {
  for (const { path } of guides) assert.ok(pages.get(path.slice(1) + '.html').includes('property="og:type" content="article"'), path);
});

test('la fila de accesos sobre el catálogo no crece al añadir páginas', () => {
  const nav = pages.get('catalogo.html').match(/<nav class="seo-categories"[\s\S]*?<\/nav>/)[0];
  assert.ok(nav.split('<a ').length - 1 <= 24, 'accesos: ' + (nav.split('<a ').length - 1));
});

test('los repuestos Louis declaran el fabricante sólo si su código está cotejado', () => {
  const parts = JSON.parse(fs.readFileSync(root + '/sources/louis-specifications.json', 'utf8')).products;
  const confirmed = new Set(parts.filter(part => part.evidence?.length).map(part => part.code));
  assert.ok(confirmed.size > 100 && confirmed.size < parts.length);
  for (const product of products.filter(item => item.cat === 'louis')) {
    const html = pages.get('productos/' + product.id + '.html');
    assert.equal(/itemprop="brand"[^>]*>Marca: <a href="\/categorias\/louis"><span itemprop="name">Louise RC</.test(html), confirmed.has(product.code), product.id);
  }
});

test('las fotos de catálogo y ficha ofrecen variantes reales sin reducir el original', () => {
  const tmaxx = pages.get('productos/tmaxx.html').match(/<img itemprop="image"[^>]*>/)?.[0];
  assert.match(tmaxx, /src="\/assets\/img\/tmaxx\.webp"/);
  assert.match(tmaxx, /srcset="\/assets\/img\/tmaxx-320\.webp 320w, \/assets\/img\/tmaxx-480\.webp 480w, \/assets\/img\/tmaxx\.webp 600w"/);
  const card = pages.get('catalogo.html').match(/<img src="\/assets\/img\/camel-defender\.webp"[^>]*>/)?.[0];
  assert.match(card, /srcset="\/assets\/img\/camel-defender-320\.webp 320w, \/assets\/img\/camel-defender-480\.webp 480w, \/assets\/img\/camel-defender-640\.webp 640w,/);
  assert.match(card, /loading="lazy"/);
  for (const [route, html] of pages) if (route.endsWith('.html')) for (const [, srcset] of html.matchAll(/ srcset="([^"]+)"/g)) {
    for (const entry of srcset.split(',')) assert.ok(fs.existsSync(root + '/' + entry.trim().split(/[ ?]/)[0].replace(/^\//, '')), route + ' ' + entry);
  }
});

test('las preguntas publicadas se declaran como FAQPage con su respuesta', () => {
  const conPreguntas = [...pages].filter(([file, html]) => /^(?:categorias|marcas|guias|productos)\//.test(file) && html.includes('class="seo-guide"') && html.includes('<h3 itemprop="name">'));
  assert.ok(conPreguntas.length > 100, String(conPreguntas.length));
  for (const [file, html] of conPreguntas) {
    const count = type => html.split(`itemtype="https://schema.org/${type}"`).length - 1;
    assert.equal(count('FAQPage'), 1, file);
    assert.ok(count('Question') >= 2 && count('Question') === count('Answer'), file);
  }
});

test('las guías no repiten respuestas entre sí ni dejan precios sin resolver', () => {
  const answers = guides.flatMap(({ content }) => content.questions.map(([, answer]) => answer));
  assert.equal(new Set(answers).size, answers.length);
  for (const { path } of guides) assert.doesNotMatch(pages.get(path.slice(1) + '.html'), /\{(?:precio|desde|hasta)|\$(?:Infinity|NaN)/, path);
});

test('las páginas públicas permiten vistas previas grandes en los buscadores', () => {
  for (const [file, html] of pages) if (file.endsWith('.html') && file !== '404.html') assert.match(html, /<meta name="robots" content="index, follow, max-image-preview:large/, file);
});

test('taller, contacto y nosotros responden preguntas visibles y las declaran', () => {
  for (const file of ['servicio-tecnico.html', 'contacto.html', 'nosotros.html']) {
    const html = pages.get(file);
    const count = type => html.split(`itemtype="https://schema.org/${type}"`).length - 1;
    assert.equal(count('FAQPage'), 1, file);
    assert.ok(count('Question') >= 4 && count('Question') === count('Answer'), file);
    const more = html.match(/class="qa-more">.*?<\/p>/)[0];
    for (const [, path] of more.matchAll(/href="([^"]+)"/g)) assert.ok(pages.has(path.slice(1) + '.html'), path);
  }
});

test('cada marca responde preguntas propias', () => {
  for (const slug of Object.keys(brandContent)) {
    const html = pages.get('marcas/' + slug + '.html');
    assert.ok(html.split('itemtype="https://schema.org/Question"').length - 1 >= 4, slug);
    assert.doesNotMatch(html, /\{(?:precio|desde|hasta)|\$(?:Infinity|NaN)/, slug);
  }
});

test('las páginas generadas no usan puntos medios como separador', () => {
  for (const [file, html] of pages) if (file.endsWith('.html')) assert.ok(!html.includes('·'), file);
});

test('lo agotado va al final de cada lista de productos', () => {
  const soldOut = new Set(products.filter(product => product.availability === 'agotado').map(product => product.id));
  for (const file of ['catalogo.html', ...categories.map(category => 'categorias/' + category.slug + '.html'), 'marcas/fms.html', 'marcas/tamiya.html']) {
    const listed = [...pages.get(file).matchAll(/<a class="prod-media" href="\/productos\/([^"]+)"/g)].map(match => soldOut.has(match[1]));
    assert.ok(listed.length > 0, file);
    assert.deepEqual(listed, listed.toSorted((a, b) => a - b), file);
  }
  assert.match(fs.readFileSync(root + '/js/catalog.js', 'utf8'), /return list\.sort\(\(a, b\) => soldOut\(a\) - soldOut\(b\)\);/);
});

test('la escena de cabecera muestra un modelo que la página lista y se puede comprar', () => {
  const conEscena = [...pages].filter(([file, html]) => /^(categorias|marcas|guias)\//.test(file) && html.includes('trazo-cuerpo'));
  assert.ok(conEscena.length >= 30);
  const fuente = fs.readFileSync(root + '/scripts/seo-escenas.mjs', 'utf8');
  for (const [file, html] of conEscena) {
    const recorte = html.match(/trazo-cuerpo.*?recortes\/([a-z0-9-]+)\.webp/s)[1];
    const id = fuente.match(new RegExp(`recorte: '${recorte}', producto: '([^']+)'`))[1];
    assert.ok(html.includes(`href="/productos/${id}"`), file + ' no lista ' + id);
    assert.notEqual(products.find(product => product.id === id).availability, 'agotado', file);
    assert.match(html, /<div class="trazo( trazo-alto)?" aria-hidden="true">/, file);
  }
});

test('las tarjetas del HTML declaran el mismo ancho de foto que el catálogo interactivo', () => {
  const sizes = fs.readFileSync(root + '/js/main.js', 'utf8').match(/const CARD_SIZES = "([^"]+)"/)[1];
  for (const file of ['catalogo.html', 'categorias/crawlers.html']) assert.ok(pages.get(file).includes(`sizes="auto, ${sizes}"`), file);
});
