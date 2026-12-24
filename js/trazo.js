/* ==========================================================================
   Racing Hobbies Ecuador — El trazo
     cabeceras   La línea verde dibuja el modelo y se vuelve foto; al bajar,
                 el modelo se va rodando.
     modelos     Un 4x4, un helicóptero y un avión RC se dibujan sobre el pie.
   Expone `RHTrazo` (escena, paso, clamp) para js/portada.js. Lee el scroll sin
   tocarlo y sólo trabaja mientras la escena se ve. Sin JavaScript o con
   movimiento reducido, todo queda visible y quieto.
   ========================================================================== */

(function () {
  "use strict";

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // Progreso suavizado de `v` entre `a` y `b`.
  const paso = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // Repinta una sección en cada fotograma, sólo mientras está en pantalla.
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
      if (!activo) pintar();
    }, { rootMargin: "10% 0px" }).observe(section);
  }

  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !("IntersectionObserver" in window) || !("ResizeObserver" in window);
  window.RHTrazo = Object.freeze({ clamp, paso, escena, quieto });

  function initCabeceras() {
    document.querySelectorAll(".trazo").forEach((trazo) => {
      trazo.classList.add("trazo-viva");
      new IntersectionObserver((entries, observer) => {
        if (!entries[entries.length - 1].isIntersecting) return;
        observer.disconnect();
        trazo.classList.add("trazo-on");
      }).observe(trazo);
      const section = trazo.closest(".page-hero");
      if (!section || !trazo.querySelector(".trazo-cuerpo")) return;
      let alto = 1;
      escena(section, () => { alto = section.offsetHeight || 1; }, () => {
        const p = clamp(-section.getBoundingClientRect().top / alto, 0, 1);
        trazo.style.setProperty("--sale", (p * p * 2.4).toFixed(3));
      });
    });
  }

  // Lo que vende la tienda, de izquierda a derecha: autos, helicópteros y
  // aviones RC. Cada lista son los trazos de un modelo en un lienzo de 160 x 88
  // con el suelo en y = 88.
  const MODELOS = [
    ["auto", "M20 66H12V22Q12 18 16 18H82Q86 18 88 21L98 40H140Q146 40 146 46V66H136A18 18 0 0 0 100 66H56A18 18 0 0 0 20 66Z",
      "M20 26H48V40H20ZM54 26H79L87 40H54ZM146 58H152M22 18L14 2",
      "M24 73A14 14 0 1 1 52 73A14 14 0 1 1 24 73ZM104 73A14 14 0 1 1 132 73A14 14 0 1 1 104 73Z",
      "M33 73A5 5 0 1 1 43 73A5 5 0 1 1 33 73ZM113 73A5 5 0 1 1 123 73A5 5 0 1 1 113 73Z"],
    ["helicoptero", "M62 34H98C116 34 132 46 132 56C132 64 124 66 112 66H82C70 66 62 56 54 48L16 40L8 20H16L26 35Z",
      "M94 41H100C111 42 121 49 123 55H94ZM84 34V20M28 20H140",
      "M4 30A8 8 0 1 1 20 30A8 8 0 1 1 4 30ZM64 80H122Q128 80 130 75M84 66L79 80M108 66L113 80"],
    ["avion", "M146 38V54C120 62 70 60 16 48L6 18H20L34 40L68 38H120C132 36 140 36 146 38Z",
      "M70 38C76 25 92 22 102 28L114 38M88 24V38M62 53C78 48 102 48 114 53C102 58 78 58 62 53ZM12 42H32",
      "M146 42L152 46L146 50M152 26V66M96 57V70M132 57V70",
      "M90 76A6 6 0 1 1 102 76A6 6 0 1 1 90 76ZM127 75A5 5 0 1 1 137 75A5 5 0 1 1 127 75Z"]
  ];

  function initModelos() {
    const footer = document.querySelector(".site-footer");
    const container = footer && footer.querySelector(".container");
    if (!container) return;
    const NS = "http://www.w3.org/2000/svg";
    const caja = document.createElement("div");
    caja.className = "modelos-pie";
    caja.setAttribute("aria-hidden", "true");
    const fila = document.createElement("div");
    fila.className = "modelos-fila";
    MODELOS.forEach(([nombre, ...trazos]) => {
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 160 88");
      svg.setAttribute("class", "modelo-" + nombre);
      trazos.forEach((d) => {
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", d);
        svg.appendChild(path);
      });
      fila.appendChild(svg);
    });
    const punta = document.createElement("i");
    caja.append(fila, punta);
    footer.insertBefore(caja, footer.firstChild);
    footer.classList.add("con-modelos");
    if (quieto) {
      punta.hidden = true;
      return;
    }
    escena(caja, () => {}, () => {
      const p = paso(1.02, 0.62, caja.getBoundingClientRect().top / window.innerHeight);
      // El final de la página puede llegar antes que el final del recorrido.
      const resta = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      const t = Math.max(p, resta < 4 ? 1 : 0);
      caja.style.setProperty("--trazo", t.toFixed(4));
      punta.style.opacity = t > 0.005 && t < 0.995 ? "1" : "0";
    });
  }

  // Un carril en reposo sobre su primera o última ficha también llena la
  // pantalla: logotipo y accesos flotantes siguen apartados.
  function initCarriles() {
    const carriles = Array.from(document.querySelectorAll("[data-lando-horizontal]"));
    if (!carriles.length) return;
    let frame = 0;
    const mirar = () => {
      frame = 0;
      const lleno = carriles.some((sec) => sec.classList.contains("rh-rail-built") &&
        Math.abs(sec.getBoundingClientRect().top) < 40);
      document.body.classList.toggle("rh-carril", lleno);
    };
    window.addEventListener("scroll", () => {
      if (!frame) frame = window.requestAnimationFrame(mirar);
    }, { passive: true });
  }

  initModelos();
  initCarriles();
  if (!quieto) initCabeceras();
})();
