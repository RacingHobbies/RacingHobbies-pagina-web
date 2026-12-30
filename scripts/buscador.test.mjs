import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const context = vm.createContext({});
context.window = context;
vm.runInContext(
  fs.readFileSync('js/data.js', 'utf8') + ';this.products = RH_PRODUCTS; this.categories = RH_CATEGORIES;' +
  fs.readFileSync('js/buscador.js', 'utf8'), context);
const { products, categories } = context;
const search = context.RH_SEARCH.create(products, (p) => categories.find((c) => c.slug === p.cat).label);
const ids = (query) => Array.from(search(query).items, (p) => p.id);
const names = (query) => Array.from(search(query).items, (p) => p.name);

test('el singular y el plural encuentran lo mismo, y los vehículos van primero', () => {
  for (const [one, many] of [['carro', 'carros'], ['avión', 'aviones'], ['tornillo', 'tornillos'], ['amortiguador', 'amortiguadores']]) {
    assert.ok(ids(one).length > 0, one);
    assert.deepEqual(ids(one), ids(many));
  }
  const vehicles = new Set(['crawlers', 'pista', 'monster']);
  assert.ok(Array.from(search('carros').items).slice(0, 10).every((p) => vehicles.has(p.cat)));
  assert.deepEqual(ids('carro a control remoto'), ids('carro'));
});

test('los repuestos con nombre en inglés aparecen al buscarlos en español', () => {
  assert.ok(names('balinera').every((name) => /bearing/i.test(name)));
  assert.match(names('llantas drift')[0], /drift tires/i);
  assert.match(names('soporte batería')[0], /battery holder/i);
  assert.ok(ids('avioneta').length >= 10);
});

test('las palabras se combinan en cualquier orden y las medidas no se parten', () => {
  assert.deepEqual(names('5000 lipo 3s'), ['Hexfly LiPo 3S 11.1V 5000mAh 30C']);
  assert.deepEqual(ids('defender 1:24'), ids('1/24 defender'));
  assert.equal(ids('500').length, 0);
  assert.equal(ids('LNBA205').length, 1);
});

test('un error de tipeo muestra lo parecido y lo avisa; un disparate no inventa nada', () => {
  for (const [typo, brand] of [['traxas', /traxxas/i], ['tamya', /tamiya/i]]) {
    const result = search(typo);
    assert.equal(result.approximate, true);
    assert.ok(result.items.length > 0 && Array.from(result.items).every((p) => brand.test(p.name)), typo);
  }
  assert.equal(search('tamiya').approximate, false);
  assert.equal(search('xyzxyz').items.length, 0);
});

test('todo producto se encuentra por su propio nombre', () => {
  for (const product of products) assert.ok(ids(product.name).includes(product.id), product.name);
});
