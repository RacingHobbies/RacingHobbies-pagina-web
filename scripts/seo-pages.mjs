import fs from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { siteName, categoryContent, collections, brandContent, guides, productTitle } from './seo-content.mjs';

const origin = 'https://racinghobbies.net';
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const priced = product => Number.isFinite(product.price) && product.price > 0;
const money = value => new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' }).format(value);
const productPath = product => '/productos/' + product.id;
const categoryPath = category => '/categorias/' + category.slug;

// Páginas de primer nivel: ya están en sitemap.xml y en _redirects, así que el
// generador sólo las reescribe a rutas limpias; no añade sus URLs al sitemap.
export const topLevelPages = Object.freeze(['index.html', 'catalogo.html', 'contacto.html',
  'nosotros.html', 'servicio-tecnico.html', 'garantia.html', 'privacidad.html', '404.html']);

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
function partSummary(product) {
  if (product.cat !== 'louis') return '';
  const type = spec(product, 'Tipo');
  const material = spec(product, 'Material');
  const models = (product.specs || []).find(value => value.startsWith('Modelos listados por Louise RC:'))?.split(':')[1].trim();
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

export function generateSeoPages(root) {
  const { products, categories } = catalogData(root);
  const source = fs.readFileSync(root + '/catalogo.html', 'utf8');
  const output = new Map();
  const categoryFor = product => categories.find(category => category.slug === product.cat);
  const stylesheet = fs.readFileSync(root + '/css/seo.css');
  const cssHash = createHash('sha256').update(stylesheet).digest('base64');
  const cssVersion = createHash('sha256').update(stylesheet).digest('hex').slice(0, 16);
  const cssLink = `<link rel="stylesheet" href="/css/seo.css?v=${cssVersion}" integrity="sha256-${cssHash}">`;
  const brandOf = brandGroups(root);
  // Un catálogo vacío (pruebas del empaquetador) no publica colecciones.
  const groups = !products.length ? [] : [
    ...collections.map(item => ({ ...item, items: products.filter(item.matches) })),
    ...Object.entries(brandContent).map(([slug, [title, intro, description]]) => ({
      path: '/marcas/' + slug, filterUrl: '/catalogo?brand=' + slug,
      items: products.filter(product => brandOf(product)?.slug === slug),
      label: products.map(brandOf).find(brand => brand?.slug === slug)?.label,
      content: { title, h1: title + ' en Ecuador', intro, description },
    })),
  ];
  for (const group of groups) if (group.items.length < 4) throw Error('Colección sin inventario suficiente: ' + group.path);
  const guidePages = !products.length ? [] : guides.map(item => ({ ...item, items: item.products.map(id => {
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
  function page(route, title, description, main, image) {
    let html = rootUrls(source);
    html = html.replace(/<main id="main">[\s\S]*?<\/main>/, `<main id="main">${main}</main>`)
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`)
      .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(")/g, (_, before, after) => before + escape(description) + after)
      .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g, (_, before, after) => before + escape(title) + after)
      .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${origin}${route}$2`)
      .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${origin}${route}$2`)
      .replace(/<script[^>]+src="\/js\/catalog\.min\.js[^>]*><\/script>\s*/, '')
      .replace(/ aria-current="page"/g, '')
      .replace('<body class="page-catalog">', '<body class="page-seo">')
      .replace('</head>', `  ${cssLink}\n</head>`);
    // La imagen de producto sustituye al logo de marca, así que no hereda
    // el formato PNG ni las dimensiones del logo cuadrado del catálogo.
    if (image) html = html.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*(")/g, `$1${origin}/${image}$2`)
      .replace(/(<meta (?:property="og:image:alt"|name="twitter:image:alt") content=")[^"]*(")/g, (_, before, after) => before + escape(title) + after)
      .replace(/\s*<meta property="og:image:(?:type|width|height)"[^>]*>/g, '');
    return html;
  }
  function crumbs(category, product, group) {
    const items = [{ name: 'Inicio', path: '/' }, { name: 'Catálogo RC', path: '/catalogo' }];
    if (category) items.push({ name: category.label, path: categoryPath(category) });
    if (group) items.push({ name: group.label, path: group.path });
    if (product) items.push({ name: product.name, path: productPath(product) });
    return `<nav class="seo-breadcrumbs" aria-label="Ruta de navegación"><ol itemscope itemtype="https://schema.org/BreadcrumbList">${items.map((item, index) => `<li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem"><a itemprop="item" href="${item.path}"><span itemprop="name">${escape(item.name)}</span></a><meta itemprop="position" content="${index + 1}"></li>`).join('')}</ol></nav>`;
  }
  function card(product) {
    return `<article class="prod-card" data-image-surface="${escape(product.imageSurface)}"><a class="prod-media" href="${productPath(product)}" aria-label="Ver ${escape(product.name)}"><img src="/${product.img}" alt="${escape(product.name)}" width="640" height="640" loading="lazy" decoding="async"></a><div class="prod-body"><p class="prod-cat">${escape(categoryFor(product).label)}</p><h3 class="prod-name"><a href="${productPath(product)}">${escape(product.name)}</a></h3><p>${escape(product.desc)}</p><div class="prod-foot"><span class="prod-price">${priced(product) ? escape(money(product.price)) + ' USD' : 'Consultar precio'}</span><a class="btn btn-line" href="${productPath(product)}">Ver ficha</a></div>${product.availability === 'agotado' ? '<p>Agotado</p>' : ''}</div></article>`;
  }
  const linksNav = links => `<nav class="seo-categories" aria-label="Explorar categorías RC">${categories.map(category => `<a href="${categoryPath(category)}">${escape(category.label)}</a>`).join('')}${links.map(group => `<a href="${group.path}">${escape(group.label)}</a>`).join('')}</nav>`;
  const allLinks = linksNav([...groups, ...guidePages]);
  const catalogLinks = linksNav([...groups, ...guidePages].filter(group => !group.secondary));
  function guide(content, items) {
    if (!content.questions) return '';
    const prices = items.filter(product => priced(product) && product.availability !== 'agotado').map(product => product.price);
    const fill = text => text.replace('{desde}', money(Math.min(...prices))).replace('{hasta}', money(Math.max(...prices)));
    return `<div class="seo-guide"><h2>${escape(content.guide)}</h2>${content.questions.map(([question, answer]) => `<h3>${escape(question)}</h3><p>${escape(fill(answer))}</p>`).join('')}<p>¿Tienes dudas? Visítanos en <a href="/contacto">Av. Eloy Alfaro N40-413 y Granados, Quito</a>, o conoce nuestro <a href="/servicio-tecnico">servicio técnico RC</a>.</p></div>`;
  }
  function listing({ path, label, content, items, filterUrl, category, group, action = 'Filtrar y comparar', productsTitle }) {
    const inventory = `<h2>${escape(productsTitle || label + ' en el catálogo')}</h2><div class="prod-grid">${items.map(card).join('\n')}</div>`;
    // En una guía la respuesta va primero; en un listado, los productos.
    const body = productsTitle ? guide(content, items) + inventory : inventory + guide(content, items);
    const main = `<section class="page-hero"><div class="container">${crumbs(category, null, group)}<p class="kicker">Racing Hobbies · Quito, Ecuador</p><h1>${escape(content.h1)}</h1><p>${escape(content.intro)}</p><a class="btn btn-line" href="${filterUrl}">${escape(action)}</a></div></section><section class="catalog-section"><div class="container">${body}${allLinks}</div></section>`;
    output.set(path.slice(1) + '.html', page(path, content.title + ' | ' + siteName, content.description, main));
  }
  // El HTML servido contiene inventario real incluso antes de ejecutar JS.
  // El catálogo interactivo reemplaza esta rejilla al iniciar sus filtros.
  output.set('catalogo.html', rootUrls(source.replace('<div class="prod-grid" id="catalog-grid"></div>', `<div class="prod-grid" id="catalog-grid">${products.map(card).join('\n')}</div>`)
    .replace('<div class="toolbar">', `${catalogLinks}\n        <div class="toolbar">`)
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
    const brandLabel = brand && !brand.fallback ? brand.label : '';
    const price = priced(product) ? money(product.price) + ' USD. ' : '';
    const description = summary ? `${summary} ${price}Racing Hobbies, Quito.` : `${product.name} en Racing Hobbies, Quito, Ecuador. ${price}${product.desc}`.slice(0, 300);
    const inGroups = groups.filter(group => group.secondary && group.items.includes(product));
    const more = inGroups.length ? `<p>Ver más: ${inGroups.map(group => `<a href="${group.path}">${escape(group.label)}</a>`).join(', ')}.</p>` : '';
    const main = `<section class="seo-product-section"><div class="container">${crumbs(category, product)}<article class="seo-product" data-product-id="${product.id}" itemscope itemtype="https://schema.org/Product"><div class="seo-product-image" data-image-surface="${escape(product.imageSurface)}"><img itemprop="image" src="/${product.img}" alt="${escape(product.name)}" width="900" height="900" fetchpriority="high" decoding="async"></div><div class="seo-product-copy"><p class="kicker"><a href="${categoryPath(category)}">${escape(category.label)}</a></p><h1 itemprop="name">${escape(product.name)}</h1>${product.code ? `<p>Código: <span itemprop="sku">${escape(product.code)}</span></p>` : ''}${brandLabel ? `<p itemprop="brand" itemscope itemtype="https://schema.org/Brand">Marca: ${brandContent[brand.slug] ? `<a href="/marcas/${brand.slug}"><span itemprop="name">${escape(brandLabel)}</span></a>` : `<span itemprop="name">${escape(brandLabel)}</span>`}</p>` : ''}<p itemprop="description">${escape(product.desc)}${summary ? '. ' + escape(summary) : ''}</p>${offer}<p>${soldOut ? 'Producto agotado. Consulta alternativas o disponibilidad futura.' : 'Confirma disponibilidad y entrega con la tienda antes de realizar el pedido.'}</p><h2>Especificaciones</h2><ul>${(product.specs || []).map(spec => `<li>${escape(spec)}</li>`).join('')}</ul><div class="seo-product-actions">${priced(product) && !soldOut ? `<button class="btn btn-volt" type="button" data-add="${product.id}">Agregar al carrito</button>` : ''}<a class="btn btn-line" href="https://wa.me/593989019836?text=${escape(encodeURIComponent(message))}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp</a></div><p>Atención en <a href="/contacto">Av. Eloy Alfaro N40-413 y Granados, Quito</a>. Consulta <a href="/servicio-tecnico">servicio técnico RC</a> y <a href="/garantia">condiciones de garantía</a>.</p>${more}</div></article></div></section>${related.length ? `<section class="catalog-section"><div class="container"><h2>También en ${escape(category.label)}</h2><div class="prod-grid">${related.map(card).join('')}</div></div></section>` : ''}`;
    output.set('productos/' + product.id + '.html', page(productPath(product), productTitle(product) + ' | ' + siteName, description, main, product.img));
  }
  const baseSitemap = fs.readFileSync(root + '/sitemap.xml', 'utf8');
  const extraUrls = [...output.keys()].filter(file => !topLevelPages.includes(file)).map(file => `  <url><loc>${origin}/${file.slice(0, -5)}</loc></url>`).join('\n');
  output.set('sitemap.xml', baseSitemap.replace('</urlset>', extraUrls + '\n</urlset>'));
  return output;
}
