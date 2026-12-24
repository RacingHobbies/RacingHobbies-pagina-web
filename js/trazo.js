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
  // aviones RC. Cada lista son las piezas de un modelo en un lienzo de 160 x 88
  // con el suelo en y = 88. Van de atrás hacia adelante y se rellenan de negro:
  // cada pieza tapa lo que queda detrás, así ninguna línea asoma por una unión.
  const rueda = (x, y, r) => "M" + (x - r) + " " + y + "a" + r + " " + r + " 0 1 1 " + 2 * r + " 0a" + r + " " + r + " 0 1 1 " + -2 * r + " 0Z";
  const MODELOS = [
    ["auto",
      "M26 26L17 3", // antena
      "M138 55H150Q152 55 152 57V60Q152 62 150 62H138Z", // parachoques
      "M20 66H14Q12 66 12 64V22Q12 18 16 18H82Q86 18 88 21L98 40H140Q146 40 146 46V64Q146 66 144 66H136A18 18 0 0 0 100 66H56A18 18 0 0 0 20 66Z",
      "M22 26H46Q48 26 48 28V38Q48 40 46 40H22Q20 40 20 38V28Q20 26 22 26Z",
      "M56 26H78Q80 26 81 28L87 40H56Q54 40 54 38V28Q54 26 56 26Z",
      rueda(38, 73, 14), rueda(118, 73, 14), rueda(38, 73, 5), rueda(118, 73, 5)],
    ["helicoptero",
      "M88 17V30M36 17H140", // rotor
      "M80 40L83 25H93L96 40Z",
      "M86 60L80 80M108 60L114 80M62 80H122Q129 80 131 74", // patines
      "M13 32L8 13H16L20 32Z", // deriva
      "M62 34H100C118 34 133 46 133 56C133 63 126 66 114 66H84C70 66 60 57 52 47L16 37V30Z",
      "M96 41H101C112 42 121 48 124 54Q125 56 122 56H96Q94 56 94 54V43Q94 41 96 41Z",
      rueda(16, 33, 8), rueda(16, 33, 1.5)],
    ["avion",
      "M96 50V74M132 48V74", // tren
      rueda(96, 76, 6), rueda(132, 75, 5),
      "M70 46C72 29 82 23 92 23C104 23 113 30 117 46Z", // cabina
      "M92 23V46",
      "M149 25V67", // hélice
      "M140 38C150 38 158 42 158 46C158 50 152 52 140 54Z",
      "M145 38.6V52.8C122 61 70 60 20 47L8 20Q7 18 9 18H18Q21 18 23 21L36 39C60 38 90 37 120 37C130 37 138 37.4 145 38.6Z",
      "M62 49C78 44.5 104 44.5 120 49C104 53.5 78 53.5 62 49Z"]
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
