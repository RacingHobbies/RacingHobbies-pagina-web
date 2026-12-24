/* ==========================================================================
   Racing Hobbies Ecuador — Modelos de la portada
     hero    El logo despega y se apaga; el Defender arranca a la izquierda.
     escala  El contorno de un FJ40 a tamaño real se encoge hasta 1:10,
             enciende los faros y se vuelve foto; llegan 1:18 y 1:24.
     tmaxx   Levanta la trompa al cruzar la pantalla.
     aire    El T-28 entra, hace un rizo y su estela lo dibuja en el cielo.
   Lee el scroll sin tocarlo y sólo trabaja mientras la escena se ve. Sin
   JavaScript o con movimiento reducido, todo queda visible como página normal.
   ========================================================================== */

(function () {
  "use strict";

  // js/trazo.js va antes en la página y trae las herramientas comunes.
  const T = window.RHTrazo;
  if (!T || T.quieto) return;
  const { clamp, paso, escena } = T;

  // Mientras una escena llena la pantalla, los accesos flotantes se apartan.
  const llenas = new Set();
  const llena = (section, si) => {
    if (si === llenas.has(section)) return;
    if (si) llenas.add(section);
    else llenas.delete(section);
    document.body.classList.toggle("rh-escena", llenas.size > 0);
  };
  const fija = (section) => {
    const caja = section.getBoundingClientRect();
    return caja.top <= 40 && caja.bottom >= window.innerHeight - 40;
  };

  function initHero() {
    const carro = document.querySelector(".hero-carro");
    const logo = document.querySelector(".hero-machine-stage");
    if (!carro || !logo) return;
    let alto = 1;
    let caja = 1;
    escena(carro.parentNode, () => {
      alto = window.innerHeight;
      caja = logo.offsetHeight;
      logo.style.setProperty("--logo-sube", ((window.innerWidth < 900 ? -0.16 : -0.42) * caja).toFixed(1) + "px");
    }, () => {
      const p = clamp(window.scrollY / alto, 0, 1);
      const t = clamp(p / 0.42, 0, 1);
      logo.style.setProperty("--logo", (t * t * (3 - 2 * t)).toFixed(4));
      carro.style.transform = "translate3d(" + (p * p * -150).toFixed(2) + "%,0,0)";
    });
  }

  function initEscala() {
    const section = document.querySelector(".escala");
    if (!section) return;
    const $ = (sel) => section.querySelector(sel);
    const stage = $(".escala-stage");
    const cuerpo = $(".m-10 .modelo-cuerpo");
    const foto = $(".m-10 img");
    const silueta = $(".silueta");
    const faros = $(".faros");
    const textoReal = $(".escala-real");
    const textoMini = $(".escala-mini");
    const ratio = $("[data-ratio]");
    const otros = [$(".m-18"), $(".m-24")];
    const pies = Array.from(section.querySelectorAll("figcaption"));
    let dx = 0;
    let dy = 0;
    let ancho = 1;
    let unidad = 1;
    let inicio = 1;
    let fin = 1;
    let pintado = -1;
    section.classList.add("escala-viva");

    const medir = () => {
      pintado = -1;
      cuerpo.style.transform = "none";
      const s = stage.getBoundingClientRect();
      const c = cuerpo.getBoundingClientRect();
      ancho = s.width;
      unidad = 943 / c.width;
      dx = s.left + s.width / 2 - (c.left + c.width / 2);
      // Centrado en el hueco que deja la franja del título.
      const apaisado = s.width > s.height && s.height <= 520;
      const banda = apaisado ? 0 : textoReal.getBoundingClientRect().bottom - s.top;
      if (apaisado) dx += s.width * 0.21;
      dy = s.top + banda + (s.height - banda) * 0.5 - (c.top + c.height / 2);
      // El contorno nace tan grande como quepa entero bajo la franja, sin que
      // el título ni los bordes le corten nada, y se encoge a menos de la mitad.
      inicio = Math.min(3.2, (s.height * 0.89 - banda) / c.height,
        (s.width * (apaisado ? 0.52 : 0.92)) / c.width);
      fin = Math.min(1, inicio / 2.2);
    };

    escena(section, medir, () => {
      const recorrido = Math.max(1, section.offsetHeight - stage.offsetHeight);
      const p = clamp(-section.getBoundingClientRect().top / recorrido, 0, 1);
      llena(section, fija(section));
      if (p === pintado) return;
      pintado = p;
      // Interpolación geométrica: el ojo percibe la escala en proporción. Al
      // apartarse para dejar sitio a los otros dos recupera su tamaño.
      const avance = paso(0.08, 0.5, p);
      const aparta = paso(0.64, 0.82, p);
      const escala = inicio * Math.pow(fin / inicio, avance) * Math.pow(1 / fin, aparta);
      cuerpo.style.transform =
        "translate3d(" + (dx * (1 - aparta)).toFixed(1) + "px," + (dy * (1 - aparta)).toFixed(1) +
        "px,0) scale(" + escala.toFixed(4) + ")";
      // El trazo mide lo mismo en pantalla a cualquier escala.
      silueta.style.strokeWidth = ((3 * unidad) / escala).toFixed(3);
      const revela = paso(0.5, 0.56, p);
      foto.style.opacity = revela.toFixed(3);
      silueta.style.opacity = (1 - paso(0.54, 0.6, p)).toFixed(3);
      // Destello al encender y luego luz estable.
      faros.style.opacity = (paso(0.48, 0.52, p) * (1 - 0.72 * paso(0.52, 0.62, p))).toFixed(3);
      // Título, razón y título comparten la franja, uno cada vez.
      textoReal.style.opacity = (1 - paso(0.12, 0.17, p)).toFixed(3);
      ratio.textContent = String(clamp(Math.round(Math.pow(10, avance)), 1, 10));
      ratio.parentNode.style.opacity = (paso(0.17, 0.22, p) * (1 - paso(0.56, 0.61, p))).toFixed(3);
      textoMini.style.opacity = paso(0.61, 0.67, p).toFixed(3);
      otros.forEach((figura, i) => {
        const entra = paso(0.64 + i * 0.07, 0.86 + i * 0.07, p);
        figura.style.transform = "translate3d(" + ((1 - entra) * ancho).toFixed(1) + "px,0,0)";
      });
      const pie = paso(0.8, 0.9, p).toFixed(3);
      pies.forEach((el) => { el.style.opacity = pie; });
      section.classList.toggle("escala-lista", p > 0.8);
    });
  }

  function initTmaxx() {
    const section = document.querySelector(".feature-hero");
    const foto = section && section.querySelector(".feature-img");
    if (!foto) return;
    escena(section, () => {}, () => {
      const caja = section.getBoundingClientRect();
      const lejos = Math.abs(caja.top + caja.height / 2 - window.innerHeight / 2) / window.innerHeight;
      foto.style.setProperty("--caballito", (paso(0.75, 0.05, lejos) * -13).toFixed(2) + "deg");
    });
  }

  function initAire() {
    const section = document.querySelector(".aire");
    if (!section) return;
    const $ = (sel) => section.querySelector(sel);
    const stage = $(".aire-stage");
    const titulo = $(".aire-titulo");
    const avion = $(".aire-avion");
    const foto = $(".aire-avion img");
    const silueta = $(".silueta");
    const estela = $(".aire-estela path");
    const cta = $(".aire-cta");
    let largo = 1;
    let ancho = 1;
    let alto = 1;
    let pintado = -1;
    section.classList.add("aire-viva");

    const medir = () => {
      pintado = -1;
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const apaisado = w > h && h <= 520;
      ancho = avion.offsetWidth;
      alto = avion.offsetHeight;
      // El rizo entero, con el avión de canto, cabe bajo el título.
      const techo = (apaisado ? 0 : titulo.offsetTop + titulo.offsetHeight) + ancho * 0.24 + 12;
      const suelo = h - Math.max(h * 0.13, 84) - alto * 0.5;
      const radio = Math.max(20, Math.min((suelo - techo) / 2, w * 0.24));
      const cx = w * (apaisado ? 0.66 : 0.54);
      const base = Math.min(suelo, techo + 2 * radio + (suelo - techo - 2 * radio) / 2);
      const fin = apaisado ? w * 0.52 : w * (w > h ? 0.34 : 0.5);
      const arco = " " + [radio, radio, 0, 0, 1].join(" ") + " ";
      estela.setAttribute("d", "M" + (w + ancho) + " " + base + "L" + cx + " " + base +
        "A" + arco + cx + " " + (base - 2 * radio) + "A" + arco + cx + " " + base + "L" + fin + " " + base);
      largo = estela.getTotalLength();
    };

    escena(section, medir, () => {
      const recorrido = Math.max(1, section.offsetHeight - stage.offsetHeight);
      const p = clamp(-section.getBoundingClientRect().top / recorrido, 0, 1);
      llena(section, fija(section));
      if (p === pintado) return;
      pintado = p;
      const t = clamp(p / 0.84, 0, 1);
      const s = largo * (1 - Math.pow(1 - t, 1.5));
      const a = estela.getPointAtLength(Math.max(0, s - 2));
      const b = estela.getPointAtLength(Math.min(largo, s + 2));
      // El modelo mira a la izquierda: su rumbo cero es 180 grados.
      const giro = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 180;
      const x = (a.x + b.x) / 2 - ancho / 2;
      const y = (a.y + b.y) / 2 - alto / 2;
      avion.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + giro.toFixed(2) + "deg)";
      estela.style.strokeDasharray = Math.max(0, s - ancho * 0.5).toFixed(1) + " " + (largo * 2).toFixed(0);
      const revela = paso(0.6, 0.72, p);
      foto.style.opacity = revela.toFixed(3);
      silueta.style.opacity = (1 - revela).toFixed(3);
      estela.style.opacity = (1 - 0.65 * paso(0.84, 1, p)).toFixed(3);
      cta.style.opacity = paso(0.8, 0.88, p).toFixed(3);
      section.classList.toggle("aire-lista", p > 0.8);
    });
  }

  // Antes de `main.js`: el alto de la escena ya cuenta cuando ScrollTrigger mide.
  initHero();
  initEscala();
  initTmaxx();
  initAire();
})();
