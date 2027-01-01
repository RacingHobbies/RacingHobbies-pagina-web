import fs from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { siteName, categoryContent, collections, brandContent, brandQuestions, guides, hubs, productTitle } from './seo-content.mjs';
import { productQuestions } from './seo-products.mjs';
import { repartirEscenas } from './seo-escenas.mjs';

const origin = 'https://racinghobbies.net';
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const priced = product => Number.isFinite(product.price) && product.price > 0;
// El mismo formato que `formatUSD` en js/main.js: la ficha decía «$800,00 USD»
// y el catálogo «$800» para el mismo producto.
const money = value => '$' + (Number.isInteger(value) ? String(value) : value.toFixed(2)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// «T-Maxx» o «TT-02» no deben partirse por el guion al final de una línea.
const nameHtml = value => escape(value).replace(/(?<![\w&;#-])[A-Z][A-Za-z0-9]{0,3}-[A-Za-z0-9]{1,6}(?![\w-])/g, '<span class="nb">$&</span>');
const productPath = product => '/productos/' + product.id;
const categoryPath = category => '/categorias/' + category.slug;

// Clave pública de IndexNow: el archivo en la raíz demuestra que quien avisa a
// Bing de una URL nueva controla el dominio. No es un secreto.
export const indexNowKey = '2eb2864605bec5f8cc6725391364d295';

// Páginas de primer nivel: ya están en sitemap.xml y en _redirects, así que el
// generador sólo las reescribe a rutas limpias; no añade sus URLs al sitemap.
export const topLevelPages = Object.freeze(['index.html', 'catalogo.html', 'contacto.html',
  'nosotros.html', 'servicio-tecnico.html', 'garantia.html', 'terminos.html', 'privacidad.html', '404.html']);

// Las marcas se leen del filtro del catálogo para que la página de una marca
// y `/catalogo?brand=…` muestren siempre los mismos productos.
function brandGroups(root) {
  const source = fs.readFileSync(root + '/js/catalog.js', 'utf8').match(/const brandGroups = (\[[\s\S]*?\n    \]);/)?.[1];
  if (!source) throw Error('No se encontró brandGroups en js/catalog.js');
  const groups = JSON.parse(JSON.stringify(vm.runInContext(source, vm.createContext({}), { timeout: 2000 })));
  return product => {
    const name = product.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    return groups.find(brand => brand.ids?.includes(product.id) || brand.terms?.some(term => name.includes(term)));
  };
}

const spec = (product, label) => (product.specs || []).find(value => value.startsWith(label + ':'))?.slice(label.length + 1).trim();

// Los repuestos Louis traen el nombre del fabricante en inglés y repetido como
// descripción. Este resumen usa sólo sus especificaciones publicadas.
const partModels = product => (product.specs || []).find(value => value.startsWith('Modelos listados por Louise RC:'))?.split(':')[1].trim();
const partFit = product => {
  const material = spec(product, 'Material'), models = partModels(product);
  return (material ? `Material: ${material}. ` : '') + (models ? `Modelos: ${models}. ` : '');
};
// El fabricante de los repuestos está cotejado por código en
// sources/louis-specifications.json; sin esa evidencia no se declara marca.
function partMakers(root) {
  const file = root + '/sources/louis-specifications.json';
  if (!fs.existsSync(file)) return () => '';
  const confirmed = new Set(JSON.parse(fs.readFileSync(file, 'utf8')).products
    .filter(part => part.evidence?.length).map(part => part.code));
  return product => product.cat === 'louis' && confirmed.has(product.code) ? 'Louise RC' : '';
}

// El descriptor `w` debe coincidir con el ancho real de la imagen, no con el
// nombre del archivo ni con el tamaño reservado por la plantilla HTML.
function webpWidth(file) {
  const bytes = fs.readFileSync(file);
  if (bytes.length < 30 || bytes.toString('ascii', 0, 4) !== 'RIFF'
    || bytes.toString('ascii', 8, 12) !== 'WEBP') return 0;
  const chunk = bytes.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return bytes.readUIntLE(24, 3) + 1;
  if (chunk === 'VP8L' && bytes[20] === 0x2f) return (bytes.readUInt32LE(21) & 0x3fff) + 1;
  if (chunk === 'VP8 ' && bytes.subarray(23, 26).equals(Buffer.from([0x9d, 0x01, 0x2a]))) {
    return bytes.readUInt16LE(26) & 0x3fff;
  }
  return 0;
}

// El mismo ancho que `CARD_SIZES` en js/main.js. Safari no entiende `auto`: con
// 90vw creía que cada foto llenaba la pantalla y bajaba la original de 800 px.
const cardSizes = '(max-width: 600px) calc(50vw - 47px), (max-width: 1100px) 28vw, 274px';

function productImageSources(root, asset) {
  if (!asset.endsWith('.webp') || !fs.existsSync(`${root}/${asset}`)) return '';
  const width = webpWidth(`${root}/${asset}`);
  const variants = [320, 480, 640].flatMap(size => {
    if (size >= width) return [];
    const candidate = asset.replace(/\.webp$/, `-${size}.webp`);
    const file = `${root}/${candidate}`;
    return fs.existsSync(file) && webpWidth(file) === size ? [`/${candidate} ${size}w`] : [];
  });
  return variants.length ? [...variants, `/${asset} ${width}w`].join(', ') : '';
}

// Google corta las descripciones hacia los 160 caracteres: mejor en una palabra.
const clip = text => text.length <= 160 ? text : text.slice(0, 160).replace(/[\s,;:.]+\S*$/, '') + '…';

function partSummary(product) {
  if (product.cat !== 'louis') return '';
  const type = spec(product, 'Tipo');
  const material = spec(product, 'Material');
  const models = partModels(product);
  return `${type ? type[0].toUpperCase() + type.slice(1) : 'Repuesto'} Monomarca Louis para radiocontrol${product.code ? ', código ' + product.code : ''}.`
    + (material ? ` Material: ${material}.` : '') + (models ? ` Modelos listados por el fabricante: ${models}.` : '');
}

export function catalogData(root) {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(root + '/js/data.js', 'utf8') + '\nthis.catalog = { products: RH_PRODUCTS, categories: RH_CATEGORIES };', context, { timeout: 2000 });
  const data = JSON.parse(JSON.stringify(context.catalog));
  const ids = new Set();
  for (const category of data.categories) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category.slug) || !categoryContent[category.slug]) throw Error('Categoría no configurada: ' + category.slug);
  }
  for (const product of data.products) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.id) || ids.has(product.id)) throw Error('Identificador de producto inválido: ' + product.id);
    if (!data.categories.some(category => category.slug === product.cat)) throw Error('Categoría desconocida: ' + product.id);
    if (!/^assets\/img\/[a-zA-Z0-9_./-]+\.(?:webp|png|jpe?g)$/.test(product.img) || product.img.includes('..') || !fs.existsSync(root + '/' + product.img)) throw Error('Imagen inválida: ' + product.id);
    ids.add(product.id);
  }
  return data;
}

// Lo agotado cierra cada lista, igual que en js/catalog.js.
const soldOutLast = items => items.toSorted((a, b) =>
  (a.availability === 'agotado') - (b.availability === 'agotado'));

export function generateSeoPages(root) {
  const { products, categories } = catalogData(root);
  const source = fs.readFileSync(root + '/catalogo.html', 'utf8');
  const output = new Map();
  const escenaDe = repartirEscenas();
  const categoryFor = product => categories.find(category => category.slug === product.cat);
  const stylesheet = fs.readFileSync(root + '/css/seo.css');
  const cssHash = createHash('sha256').update(stylesheet).digest('base64');
  const cssVersion = createHash('sha256').update(stylesheet).digest('hex').slice(0, 16);
  const cssLink = `<link rel="stylesheet" href="/css/seo.css?v=${cssVersion}" integrity="sha256-${cssHash}">`;
  const brandOf = brandGroups(root);
  const partMaker = partMakers(root);
  const imageSources = new Map(products.map(product => [product.img, productImageSources(root, product.img)]));
  const responsiveImage = (product, sizes) => {
    const srcset = imageSources.get(product.img);
    return srcset ? ` srcset="${srcset}" sizes="${sizes}"` : '';
  };
  // Un catálogo vacío (pruebas del empaquetador) no publica colecciones.
  const groups = !products.length ? [] : [
    ...collections.map(item => ({ ...item, items: products.filter(item.matches) })),
    ...Object.entries(brandContent).map(([slug, [title, intro, description]]) => ({
      path: '/marcas/' + slug, filterUrl: '/catalogo?brand=' + slug,
      items: products.filter(product => brandOf(product)?.slug === slug),
      label: products.map(brandOf).find(brand => brand?.slug === slug)?.label,
      content: { title, h1: title + ' en Ecuador', intro, description, ...brandQuestions[slug] },
    })),
  ];
  for (const group of groups) if (group.items.length < 4) throw Error('Colección sin inventario suficiente: ' + group.path);
  const guidePages = !products.length ? [] : guides.map(item => ({ ...item, guide: true, items: item.products.map(id => {
    const product = products.find(candidate => candidate.id === id);
    if (!product) throw Error('Producto inexistente en ' + item.path + ': ' + id);
    return product;
  }) }));
  // `/catalogo?cat=x` declara como canónica `/catalogo`: enlazar ahí desde la
  // portada y el pie dejaba sin enlaces a las páginas que sí deben posicionar.
  const landingUrls = html => html.replace(/href="\/catalogo\?(cat|brand)=([a-z0-9-]+)"/g, (link, kind, slug) =>
    kind === 'cat' && categoryContent[slug] ? `href="/categorias/${slug}"` : kind === 'brand' && brandContent[slug] ? `href="/marcas/${slug}"` : link);
  const rootUrls = html => landingUrls(html.replace(/\b(href|src)="(?![a-z]+:|\/|#)([^"?]+\.html)([^"\s]*)"/g, (_, attr, file, tail) => `${attr}="/${file === 'index.html' ? '' : file.slice(0, -5)}${tail}"`)
    .replace(/\b(href|src)="((?:assets|css|js)\/)/g, '$1="/$2')
    .replace(/srcset="([^"]+)"/g, (_, value) => `srcset="${value.replace(/(^|,\s*)(assets\/)/g, '$1/$2')}"`)
    .replace('href="site.webmanifest"', 'href="/site.webmanifest"'));
  // Con la marca al final, los nombres largos se cortarían en los resultados:
  // ahí se queda sólo lo que identifica la página.
  const pageTitle = name => (name + ' | ' + siteName).length <= 65 ? name + ' | ' + siteName : name;
  function page(route, title, description, main, image) {
    let html = rootUrls(source);
    html = html.replace(/<main id="main">[\s\S]*?<\/main>/, `<main id="main">${main}</main>`)
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`)
      .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(")/g, (_, before, after) => before + escape(description) + after)
      .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g, (_, before, after) => before + escape(title) + after)
      .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${origin}${route}$2`)
      .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${origin}${route}$2`)
      .replace(/<script[^>]+src="\/js\/(?:buscador|catalog)\.min\.js[^>]*><\/script>\s*/g, '')
      .replace(/ aria-current="page"/g, '')
      .replace('<body class="page-catalog">', '<body class="page-seo">')
      .replace('</head>', `  ${cssLink}\n</head>`);
    // La imagen de producto sustituye al logo de marca, así que no hereda
    // el formato PNG ni las dimensiones del logo cuadrado del catálogo.
    if (image) html = html.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*(")/g, `$1${origin}/${image}$2`)
      .replace(/(<meta (?:property="og:image:alt"|name="twitter:image:alt") content=")[^"]*(")/g, (_, before, after) => before + escape(title) + after)
      .replace(/\s*<meta property="og:image:(?:type|width|height)"[^>]*>/g, '')
      .replace('<meta name="twitter:card" content="summary">', '<meta name="twitter:card" content="summary_large_image">');
    return html;
  }
  function crumbs(category, product, group) {
    const parent = group?.guide ? hubs.guias : group?.path.startsWith('/marcas/') ? hubs.marcas : null;
    const items = [{ name: 'Inicio', path: '/' }, parent ? { name: parent.label, path: parent.path } : { name: 'Catálogo RC', path: '/catalogo' }];
    if (group?.isHub) items.length = 1;
    if (category) items.push({ name: category.label, path: categoryPath(category) });
    if (group) items.push({ name: group.label, path: group.path });
    if (product) items.push({ name: product.name, path: productPath(product) });
    return `<nav class="seo-breadcrumbs" aria-label="Ruta de navegación"><ol itemscope itemtype="https://schema.org/BreadcrumbList">${items.map((item, index) => `<li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem"><a itemprop="item" href="${item.path}"><span itemprop="name">${escape(item.name)}</span></a><meta itemprop="position" content="${index + 1}"></li>`).join('')}</ol></nav>`;
  }
  // Con `position`, la tarjeta es además un elemento de la lista schema.org.
  function card(product, position) {
    const item = Number.isInteger(position) ? ' itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem"' : '';
    return `<article class="prod-card"${item} data-image-surface="${escape(product.imageSurface)}"><a class="prod-media" href="${productPath(product)}" aria-label="Ver ${escape(product.name)}${product.availability === 'agotado' ? ' (agotado)' : ''}">${product.availability === 'agotado' ? '<span class="seo-out">Agotado</span>' : ''}<img src="/${product.img}"${responsiveImage(product, 'auto, ' + cardSizes)} alt="${escape(product.name)}" width="640" height="640" loading="lazy" decoding="async"></a><div class="prod-body"><p class="prod-cat">${escape(categoryFor(product).label)}</p><h3 class="prod-name"><a href="${productPath(product)}">${nameHtml(product.name)}</a></h3><p>${escape(product.desc)}</p><div class="prod-foot"><span class="prod-price">${priced(product) ? escape(money(product.price)) + ' USD' : 'Consultar precio'}</span><a class="btn btn-line" href="${productPath(product)}">Ver ficha</a></div></div>${item ? `<meta itemprop="position" content="${position + 1}"><link itemprop="url" href="${origin}${productPath(product)}"><meta itemprop="name" content="${escape(product.name)}">` : ''}</article>`;
  }
  const linksNav = links => `<nav class="seo-categories" aria-label="Explorar categorías RC"><p class="seo-categories-title">Sigue explorando</p>${categories.map(category => `<a href="${categoryPath(category)}">${escape(category.label)}</a>`).join('')}${links.map(group => `<a href="${group.path}">${escape(group.label)}</a>`).join('')}</nav>`;
  const inCategories = group => new Set([...group.items.map(product => product.cat), ...(group.topics || [])]);
  // Enlaces por tema: con más de cincuenta páginas, listarlas todas en cada una
  // no orienta a nadie. Se eligen las que comparten categorías y la ventana
  // circular reparte los empates para que ninguna quede sin enlaces.
  const landingPages = [...groups, ...guidePages];
  function relatedTo(categoriesOf, self, limit) {
    const start = landingPages.indexOf(self);
    const ordered = [...landingPages.slice(start + 1), ...landingPages.slice(0, Math.max(0, start))].filter(group => group !== self);
    const score = group => { const own = inCategories(group); const shared = [...categoriesOf].filter(slug => own.has(slug)).length; return shared / Math.sqrt(own.size || 1); };
    return ordered.map(group => [score(group), group]).filter(([value]) => value > 0).sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, group]) => group);
  }
  const hubLinks = Object.values(hubs);
  const relatedNav = group => linksNav([...relatedTo(inCategories(group), group, 14), ...hubLinks]);
  const catalogLinks = linksNav([...groups, ...guidePages].filter(group => !group.secondary));
  // Cada bloque de preguntas se declara también como FAQPage. Va en microdatos
  // porque un JSON-LD por página pediría su propio hash en la CSP.
  const faq = (pairs, format = escape) => `<div itemscope itemtype="https://schema.org/FAQPage">${pairs.map(([question, answer]) => `<div itemprop="mainEntity" itemscope itemtype="https://schema.org/Question"><h3 itemprop="name">${escape(question)}</h3><div itemprop="acceptedAnswer" itemscope itemtype="https://schema.org/Answer"><p itemprop="text">${format(answer)}</p></div></div>`).join('')}</div>`;
  function guide(content, items) {
    if (!content.questions) return '';
    const prices = items.filter(product => priced(product) && product.availability !== 'agotado').map(product => product.price);
    const fill = text => text.replace('{desde}', money(Math.min(...prices))).replace('{hasta}', money(Math.max(...prices)))
      .replace(/\{precio:([a-z0-9-]+)\}/g, (_, id) => {
        const product = products.find(candidate => candidate.id === id);
        if (!product || !priced(product)) throw Error('Precio inexistente en una guía: ' + id);
        return money(product.price);
      });
    return `<div class="seo-guide"><h2>${escape(content.guide)}</h2>${faq(content.questions, answer => nameHtml(fill(answer)))}<p>¿Tienes dudas? Visítanos en <a href="/contacto">Av. Eloy Alfaro <span class="nb">N40-413</span> y Granados, Quito</a>, o conoce nuestro <a href="/servicio-tecnico">servicio técnico RC</a>.</p></div>`;
  }
  function listing({ path, label, content, items, filterUrl, category, group, action = 'Filtrar y comparar', productsTitle }) {
    items = soldOutLast(items);
    const inventory = `<h2>${escape(productsTitle || label + ' en el catálogo')}</h2><div class="prod-grid" itemscope itemtype="https://schema.org/ItemList">${items.map(card).join('\n')}</div>`;
    const nav = relatedNav(group || { items });
    // En una guía la respuesta va primero; en un listado, los productos.
    const body = productsTitle ? guide(content, items) + inventory : inventory + guide(content, items);
    // La guía es un artículo publicado por la tienda, no sólo un listado.
    const article = group?.guide;
    const open = article ? `<article itemscope itemtype="https://schema.org/Article"><link itemprop="mainEntityOfPage" href="${origin}${path}"><link itemprop="image" href="${origin}/${items[0].img}"><meta itemprop="description" content="${escape(content.description)}"><meta itemprop="inLanguage" content="es-EC">${['author', 'publisher'].map(role => `<div itemprop="${role}" itemscope itemtype="https://schema.org/Organization"><meta itemprop="name" content="${siteName}"><link itemprop="url" href="${origin}/"></div>`).join('')}` : '';
    const main = `${open}<section class="page-hero"><div class="container">${crumbs(category, null, group)}${escenaDe(items)}<p class="kicker">Racing Hobbies en Quito, Ecuador</p><h1${article ? ' itemprop="headline"' : ''}>${nameHtml(content.h1)}</h1><p>${escape(content.intro)}</p><a class="btn btn-line" href="${filterUrl}">${escape(action)}</a></div></section><section class="catalog-section"><div class="container">${body}${nav}</div></section>${article ? '</article>' : ''}`;
    const html = page(path, content.title + ' | ' + siteName, content.description, main, items[0].img);
    output.set(path.slice(1) + '.html', article ? html.replace('<meta property="og:type" content="website">', '<meta property="og:type" content="article">') : html);
  }
  // El HTML servido contiene inventario real incluso antes de ejecutar JS.
  // El catálogo interactivo reemplaza esta rejilla al iniciar sus filtros.
  output.set('catalogo.html', rootUrls(source.replace('<div class="prod-grid" id="catalog-grid"></div>', `<div class="prod-grid" id="catalog-grid">${soldOutLast(products).map(product => card(product)).join('\n')}</div>\n        ${catalogLinks}`)
    .replace('</head>', `  ${cssLink}\n</head>`)));
  // Cada `href="pagina.html"` costaba un 308 a cada visita y a cada rastreo,
  // porque los canónicos y el sitemap ya declaran la ruta limpia. Se reescriben
  // al empaquetar para que el preview local siga sirviendo archivos sueltos.
  for (const file of topLevelPages) {
    if (output.has(file)) continue;
    output.set(file, rootUrls(fs.readFileSync(root + '/' + file, 'utf8')));
  }
  for (const category of categories) {
    const items = products.filter(product => product.cat === category.slug);
    if (!items.length) continue;
    listing({ path: categoryPath(category), label: category.label, content: categoryContent[category.slug], items, filterUrl: '/catalogo?cat=' + category.slug, category });
  }
  for (const group of [...groups, ...guidePages]) listing({ ...group, group });
  // Índices: una sola página enlaza todas las guías y otra todas las marcas.
  if (products.length) for (const [name, hub] of Object.entries(hubs)) {
    const entries = name === 'guias' ? guidePages : groups.filter(group => group.path.startsWith('/marcas/'));
    const tile = entry => `<article><h3><a href="${entry.path}">${nameHtml(entry.content.h1)}</a></h3><p>${escape(entry.content.intro)}</p></article>`;
    // Treinta guías seguidas no orientan: se agrupan por lo que la persona
    // quiere resolver. Una guía sin tema rompe la compilación a propósito.
    const topics = (hub.topics || []).map(topic => ({ ...topic, entries: topic.guides.map(slug => {
      const entry = entries.find(candidate => candidate.path === hub.path + '/' + slug);
      if (!entry) throw Error('Guía inexistente en el índice: ' + slug);
      return entry;
    }) }));
    const placed = new Set(topics.flatMap(topic => topic.entries));
    const missing = topics.length ? entries.filter(entry => !placed.has(entry)) : [];
    if (missing.length) throw Error('Guía sin tema en el índice: ' + missing.map(entry => entry.path).join(', '));
    const list = topics.length
      ? `<nav class="seo-topics" aria-label="Temas de las guías">${topics.map(topic => `<a href="#${topic.id}">${escape(topic.label)}</a>`).join('')}</nav>` + topics.map(topic => `<section class="seo-topic" id="${topic.id}" aria-labelledby="${topic.id}-titulo"><h2 id="${topic.id}-titulo">${escape(topic.label)}</h2><div class="seo-hub-grid">${topic.entries.map(tile).join('')}</div></section>`).join('')
      : `<h2>${escape(hub.guide)}</h2><div class="seo-hub-grid">${entries.map(tile).join('')}</div>`;
    const main = `<section class="page-hero"><div class="container">${crumbs(null, null, { path: hub.path, label: hub.label, isHub: true })}${escenaDe(products)}<p class="kicker">Racing Hobbies en Quito, Ecuador</p><h1>${escape(hub.h1)}</h1><p>${escape(hub.intro)}</p><a class="btn btn-line" href="/catalogo">Ver catálogo</a></div></section><section class="catalog-section"><div class="container"><div class="seo-hub">${list}</div>${linksNav([...groups, ...hubLinks.filter(other => other !== hub)])}</div></section>`;
    output.set(hub.path.slice(1) + '.html', page(hub.path, hub.title + ' | ' + siteName, hub.description, main));
  }
  for (const product of products) {
    const category = categoryFor(product);
    const soldOut = product.availability === 'agotado';
    // `availability` sale del inventario: data.js marca lo agotado, así que el
    // resto está disponible. Sin esta propiedad Google descarta la oferta y la
    // ficha no opta al resultado enriquecido de producto.
    const offer = priced(product) ? `<div itemprop="offers" itemscope itemtype="https://schema.org/Offer"><meta itemprop="priceCurrency" content="USD"><meta itemprop="price" content="${product.price}"><link itemprop="url" href="${origin}${productPath(product)}"><link itemprop="availability" href="https://schema.org/${soldOut ? 'OutOfStock' : 'InStock'}"><link itemprop="itemCondition" href="https://schema.org/NewCondition"><p class="seo-price">${escape(money(product.price))} USD</p></div>` : '<p class="seo-price">Consultar precio</p>';
    const message = 'Hola, quisiera consultar ' + product.name + (product.code ? ' (código ' + product.code + ')' : '') + '.';
    // Ventana circular: cada ficha recibe enlaces de sus vecinas. Con
    // `.slice(0, 3)` todas enlazaban a los mismos tres productos y el resto
    // sólo se alcanzaba desde listados de más de cien enlaces.
    const siblings = products.filter(other => other.cat === product.cat);
    const position = siblings.indexOf(product);
    const related = [...siblings.slice(position + 1), ...siblings.slice(0, position)].slice(0, 3);
    const summary = partSummary(product);
    const brand = brandOf(product);
    const brandLabel = brand && !brand.fallback ? brand.label : partMaker(product);
    const brandPath = !brandLabel ? '' : brandContent[brand?.slug] ? '/marcas/' + brand.slug : partMaker(product) ? categoryPath(category) : '';
    const price = priced(product) ? money(product.price) + ' USD. ' : '';
    const description = clip(summary ? `${productTitle(product)} para carros RC. ${price}${partFit(product)}Racing Hobbies, Quito.` : `${product.name} en Racing Hobbies, Quito, Ecuador. ${price}${product.desc}`);
    const inGroups = groups.filter(group => group.secondary && group.items.includes(product));
    const more = inGroups.length ? `<p>Ver más: ${inGroups.map(group => `<a href="${group.path}">${escape(group.label)}</a>`).join(', ')}.</p>` : '';
    // Primero las guías que muestran este producto; después, las de su categoría.
    const showing = guidePages.filter(item => item.items.includes(product));
    const reading = [...showing, ...relatedTo(new Set([product.cat]), null, landingPages.length).filter(item => item.guide && !showing.includes(item))].slice(0, 4);
    const questions = productQuestions[product.id] || [];
    const help = !reading.length && !questions.length ? '' : `<section class="catalog-section"><div class="container"><div class="seo-guide">${questions.length ? `<h2>Preguntas sobre ${nameHtml(product.name)}</h2>${faq(questions)}` : ''}${reading.length ? `<p class="seo-reading-title">Guías útiles</p><ul class="seo-reading">${reading.map(item => `<li><a href="${item.path}">${escape(item.content.h1)}</a></li>`).join('')}</ul>` : ''}</div></div></section>`;
    const main = `<section class="seo-product-section"><div class="container">${crumbs(category, product)}<article class="seo-product" data-product-id="${product.id}" itemscope itemtype="https://schema.org/Product"><div class="seo-product-image" data-image-surface="${escape(product.imageSurface)}"><img itemprop="image" src="/${product.img}"${responsiveImage(product, '(max-width: 720px) calc(100vw - 28px), (max-width: 1368px) 46vw, 628px')} alt="${escape(productTitle(product))}" width="900" height="900" fetchpriority="high" decoding="async"></div><div class="seo-product-copy"><p class="kicker"><a href="${categoryPath(category)}">${escape(category.label)}</a></p><h1 itemprop="name">${nameHtml(product.name)}</h1>${product.code ? `<p>Código: <span itemprop="sku">${escape(product.code)}</span><meta itemprop="mpn" content="${escape(product.code)}"></p>` : ''}${brandLabel ? `<p itemprop="brand" itemscope itemtype="https://schema.org/Brand">Marca: ${brandPath ? `<a href="${brandPath}"><span itemprop="name">${escape(brandLabel)}</span></a>` : `<span itemprop="name">${escape(brandLabel)}</span>`}</p>` : ''}<meta itemprop="category" content="${escape(category.label)}"><p itemprop="description">${escape(product.desc)}${summary ? '. ' + escape(summary) : ''}</p>${offer}<p class="seo-stock${soldOut ? ' is-out' : ''}">${soldOut ? 'Agotado. Consulta alternativas o disponibilidad futura.' : 'Confirma disponibilidad y entrega con la tienda antes de realizar el pedido.'}</p><h2>Especificaciones</h2><ul class="seo-specs">${(product.specs || []).map(spec => `<li>${escape(spec)}</li>`).join('')}</ul><div class="seo-product-actions">${priced(product) && !soldOut ? `<button class="btn btn-volt" type="button" data-add="${product.id}">Agregar al carrito</button>` : ''}<a class="btn btn-line" href="https://wa.me/593989019836?text=${escape(encodeURIComponent(message))}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp</a></div><ul class="seo-assurances"><li><strong>Garantía del fabricante</strong><a href="/garantia">Ver condiciones de garantía</a></li><li><strong>Taller propio</strong><a href="/servicio-tecnico">Conocer el servicio técnico RC</a></li><li><strong>Envíos a todo Ecuador</strong><a href="/guias/envios-guayaquil-cuenca-ecuador">Cómo funcionan los envíos</a></li><li><strong>Retiro en Quito</strong><a href="/contacto">Av. Eloy Alfaro <span class="nb">N40-413</span> y Granados</a></li></ul>${more}</div></article></div></section>${help}${related.length ? `<section class="catalog-section"><div class="container"><h2>También en ${escape(category.label)}</h2><div class="prod-grid">${related.map(other => card(other)).join('')}</div></div></section>` : ''}`;
    output.set('productos/' + product.id + '.html', page(productPath(product), pageTitle(productTitle(product)), description, main, product.img));
  }
  const baseSitemap = fs.readFileSync(root + '/sitemap.xml', 'utf8');
  // Google Imágenes descubre las fotos por el sitemap aunque no abra la ficha.
  const photos = new Map(products.map(product => ['productos/' + product.id + '.html', product.img]));
  const extraUrls = [...output.keys()].filter(file => file.endsWith('.html') && !topLevelPages.includes(file)).map(file => `  <url><loc>${origin}/${file.slice(0, -5)}</loc>${photos.has(file) ? `<image:image><image:loc>${origin}/${photos.get(file)}</image:loc></image:image>` : ''}</url>`).join('\n');
  output.set('sitemap.xml', baseSitemap.replace('</urlset>', extraUrls + '\n</urlset>')
    .replace('<urlset ', '<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" '));
  output.set(indexNowKey + '.txt', indexNowKey);
  return output;
}
