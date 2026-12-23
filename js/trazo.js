/* ==========================================================================
   Racing Hobbies Ecuador — El trazo
     cabeceras   La línea verde dibuja el modelo y se vuelve foto; al bajar,
                 el modelo se va rodando.
     cordillera  El perfil de Quito se dibuja sobre el pie.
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

  // Pichincha, el Panecillo y el Cotopaxi, de izquierda a derecha.
  const PERFIL = [[0, 92], [70, 84], [130, 66], [175, 70], [235, 38], [262, 46], [300, 14],
    [318, 26], [338, 20], [392, 58], [440, 54], [505, 80], [585, 88], [640, 86], [672, 66],
    [700, 62], [728, 68], [760, 87], [850, 90], [930, 80], [985, 62], [1040, 36], [1072, 17],
    [1098, 16], [1128, 36], [1186, 64], [1250, 82], [1330, 90], [1440, 88]];

  function initCordillera() {
    const footer = document.querySelector(".site-footer");
    const container = footer && footer.querySelector(".container");
    if (!container) return;
    const NS = "http://www.w3.org/2000/svg";
    const caja = document.createElement("div");
    caja.className = "cordillera";
    caja.setAttribute("aria-hidden", "true");
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 1440 100");
    svg.setAttribute("preserveAspectRatio", "none");
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", "M" + PERFIL.map((p) => p.join(" ")).join("L"));
    svg.appendChild(path);
    const punta = document.createElement("i");
    caja.append(svg, punta);
    footer.insertBefore(caja, footer.firstChild);
    footer.classList.add("con-cordillera");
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
      const x = t * 1440;
      const i = Math.max(1, PERFIL.findIndex((punto) => punto[0] >= x));
      const [ax, ay] = PERFIL[i - 1];
      const [bx, by] = PERFIL[i];
      punta.style.left = (t * 100).toFixed(2) + "%";
      punta.style.top = (ay + ((by - ay) * (x - ax)) / (bx - ax)).toFixed(2) + "%";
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

  initCordillera();
  initCarriles();
  if (!quieto) initCabeceras();
})();
