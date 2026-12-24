/* ==========================================================================
   Racing Hobbies Ecuador — Turno de la apertura
   Decide ANTES del primer pintado si la animación inicial sale o no, y la deja
   esperando en su primer cuadro. `main.js` da la salida cuando el logo está
   descodificado, la página está montada y la pestaña a la vista.

   Regla: sale al entrar desde fuera y al recargar. No sale al volver a la
   portada desde otra página del sitio, con «atrás», ni con movimiento reducido.

   Se carga sin `defer` y antes que las hojas de estilo.
   ========================================================================== */

(function () {
  "use strict";

  const MAX_WAIT = 4000;
  const root = document.documentElement;

  const cameFromSite = () => {
    try {
      return !!document.referrer && new URL(document.referrer).origin === location.origin;
    } catch {
      return false;
    }
  };

  const entry = performance.getEntriesByType ? performance.getEntriesByType("navigation")[0] : null;
  const type = entry ? entry.type : "navigate";
  const forced = new URLSearchParams(location.search).get("intro") === "1";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const plays = !reduced && (forced || type === "reload" || (type !== "back_forward" && !cameFromSite()));

  if (!plays) {
    root.classList.add("rh-intro-skip");
    return;
  }

  root.classList.add("rh-intro-wait");
  // La apertura ocurre arriba del todo: una recarga a media página no puede
  // descorrer la cortina sobre otra sección.
  const restoration = history.scrollRestoration;
  if (restoration) history.scrollRestoration = "manual";

  const giveBackScroll = () => {
    if (restoration) history.scrollRestoration = restoration;
  };
  // Si `main.js` no llega, se enseña la portada sin apertura. Una vez a la
  // vista ya no se tapa: llegar tarde no puede volver a bajar la cortina.
  // La cuenta empieza en el primer cuadro pintado: antes no hay cortina que ver,
  // y en una pestaña de fondo tampoco.
  let timer = 0;
  let taken = false;
  requestAnimationFrame(() => {
    if (taken) return;
    timer = setTimeout(() => {
      root.classList.remove("rh-intro-wait");
      root.classList.add("rh-intro-skip");
      giveBackScroll();
    }, MAX_WAIT);
  });

  window.RHApertura = {
    // Devuelve `true` una sola vez y sólo si la cortina sigue puesta.
    take() {
      taken = true;
      clearTimeout(timer);
      return root.classList.contains("rh-intro-wait");
    },
    done: giveBackScroll,
  };
})();
