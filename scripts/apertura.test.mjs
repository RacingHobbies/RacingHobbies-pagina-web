import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const source = read('js/apertura.js');

function visit({ type = 'navigate', referrer = '', search = '', reduced = false } = {}) {
  const classes = new Set();
  const frames = [];
  const timers = [];
  const history = { scrollRestoration: 'auto' };
  const window = { matchMedia: () => ({ matches: reduced }) };
  const context = {
    window, history, URL, URLSearchParams,
    location: { origin: 'https://racinghobbies.net', search },
    document: { referrer, documentElement: { classList: {
      add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name),
    } } },
    performance: { getEntriesByType: () => [{ type }] },
    requestAnimationFrame: fn => frames.push(fn),
    setTimeout: (fn, ms) => timers.push({ fn, ms }),
    clearTimeout: id => { if (id) timers[id - 1].fn = () => {}; },
  };
  vm.runInNewContext(source, context);
  return { classes, frames, timers, history, turn: window.RHApertura };
}

test('la apertura sale siempre al entrar y al recargar, y nunca a medias', () => {
  const own = 'https://racinghobbies.net/catalogo';
  for (const plays of [{}, { referrer: 'https://www.google.com/' }, { type: 'reload' }, { type: 'reload', referrer: own }, { referrer: own, search: '?intro=1' }]) {
    assert.deepEqual([...visit(plays).classes], ['rh-intro-wait'], JSON.stringify(plays));
  }
  for (const skips of [{ referrer: own }, { type: 'back_forward' }, { reduced: true }, { reduced: true, search: '?intro=1' }]) {
    const { classes, turn } = visit(skips);
    assert.deepEqual([...classes], ['rh-intro-skip'], JSON.stringify(skips));
    assert.equal(turn, undefined);
  }
});

test('si main.js no llega se enseña la portada y ya no se vuelve a tapar', () => {
  const page = visit();
  assert.equal(page.timers.length, 0, 'la cuenta no empieza antes del primer cuadro');
  page.frames.forEach(fn => fn());
  assert.equal(page.history.scrollRestoration, 'manual');
  page.timers[0].fn();
  assert.deepEqual([...page.classes], ['rh-intro-skip']);
  assert.equal(page.turn.take(), false);
  assert.equal(page.history.scrollRestoration, 'auto');
});

test('cuando main.js toma el turno, el reloj de rescate queda anulado', () => {
  for (const painted of [true, false]) {
    const page = visit();
    if (painted) page.frames.forEach(fn => fn());
    assert.equal(page.turn.take(), true);
    if (!painted) page.frames.forEach(fn => fn());
    page.timers.forEach(({ fn }) => fn());
    assert.deepEqual([...page.classes], ['rh-intro-wait']);
  }
});

test('el turno se decide antes de pintar y la escena espera al logo', () => {
  const html = read('index.html');
  const script = html.indexOf('js/apertura.min.js');
  assert.ok(script > 0 && script < html.indexOf('rel="stylesheet"'));
  assert.doesNotMatch(html.match(/<script[^>]*js\/apertura\.min\.js[^>]*>/)[0], /\b(?:defer|async)\b/);

  const js = read('js/main.js');
  assert.match(js, /decoded\(mark\)/);
  assert.match(js, /visibilityState/);
  assert.doesNotMatch(js, /rh_start_lights_seen/);

  const css = read('css/home-responsive.css');
  assert.match(css, /html\.rh-intro-wait \.rh-loader \.rh-start-mark/);
  assert.match(css, /html\.rh-intro-skip \.rh-loader \{\s*display: none !important/);
  const launch = css.match(/@keyframes rh-logo-launch-v10 \{[\s\S]*?\n\}/)[0];
  assert.doesNotMatch(launch, /\b(?:top|left|filter)\s*:/, 'el vuelo del logo sólo anima transform y opacity');
  // `main.js` reconoce el final de la coreografía por este nombre.
  assert.match(launch, /launch/i);
});
