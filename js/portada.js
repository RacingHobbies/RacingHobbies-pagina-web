/* ==========================================================================
   Racing Hobbies Ecuador — Modelos de la portada
     hero    El Defender arranca hacia la izquierda al empezar a bajar.
     escala  El contorno de un FJ40 a tamaño real se encoge hasta 1:10,
             enciende los faros y se vuelve foto; llegan 1:18 y 1:24.
     tmaxx   Levanta la trompa al cruzar la pantalla.
   Lee el scroll sin tocarlo y sólo trabaja mientras la escena se ve. Sin
   JavaScript o con movimiento reducido, todo queda visible como página normal.
   ========================================================================== */

(function () {
  "use strict";

  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (REDUCED.matches || !("IntersectionObserver" in window)) return;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // Progreso suavizado de `v` entre `a` y `b`.
  const paso = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function escena(section, medir, pintar) {
    let activo = false;
    let frame = 0;
    const tick = () => {
      frame = 0;
      if (!activo) return;
      pintar();
      frame = window.requestAnimationFrame(tick);
    };
    new ResizeObserver(() => { medir(); pintar(); }).observe(section);
    new IntersectionObserver((entries) => {
      activo = entries[entries.length - 1].isIntersecting;
      if (activo && !frame) frame = window.requestAnimationFrame(tick);
    }, { rootMargin: "10% 0px" }).observe(section);
  }

  function initHero() {
    const carro = document.querySelector(".hero-carro");
    if (!carro) return;
    let alto = 1;
    escena(carro.parentNode, () => { alto = window.innerHeight; }, () => {
      const p = clamp(window.scrollY / alto, 0, 1);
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
      dy = s.top + s.height * 0.56 - (c.top + c.height / 2);
    };

    escena(section, medir, () => {
      const recorrido = Math.max(1, section.offsetHeight - stage.offsetHeight);
      const p = clamp(-section.getBoundingClientRect().top / recorrido, 0, 1);
      if (p === pintado) return;
      pintado = p;
      // Interpolación geométrica: el ojo percibe la escala en proporción.
      const escala = 10 * Math.pow(0.1, paso(-0.12, 0.5, p));
      const aparta = paso(0.64, 0.82, p);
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
      textoReal.style.opacity = (1 - paso(0.2, 0.3, p)).toFixed(3);
      textoMini.style.opacity = paso(0.5, 0.58, p).toFixed(3);
      ratio.textContent = String(clamp(Math.round(10 / escala), 1, 10));
      ratio.parentNode.style.opacity = (1 - paso(0.62, 0.7, p)).toFixed(3);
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

  // Antes de `main.js`: el alto de la escena ya cuenta cuando ScrollTrigger mide.
  initHero();
  initEscala();
  initTmaxx();
})();
