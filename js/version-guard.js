/* ==========================================================================
   Racing Hobbies Ecuador — Recuperación de versión
   Durante unos segundos de cada publicación puede llegar el HTML de una
   versión con los archivos de otra. Su huella (`integrity`) no coincide, el
   navegador los rechaza y la página queda sin estilos o sin menú. Se pide de
   nuevo, dos veces como mucho por minuto: si el fallo persiste, no hay bucle.
   Se carga sin `defer` y antes que las hojas de estilo para oír sus fallos.
   ========================================================================== */

(function () {
  "use strict";

  const KEY = "rh_version_retry";
  const MAX_RETRIES = 2;
  const PERIOD = 60000;
  let scheduled = false;

  // Hay JavaScript y `main.js` viene en camino: la cabecera de emergencia no
  // debe asomar mientras tanto. Si al final no se puede cargar, sí.
  const root = document.documentElement;
  root.classList.add("rh-js");
  const giveUp = (el) => {
    if (el.tagName === "SCRIPT" && /\/main\./.test(el.src)) root.classList.remove("rh-js");
  };

  window.addEventListener("error", (event) => {
    const el = event.target;
    if (scheduled || !el || !el.integrity) return;
    if (el.tagName !== "SCRIPT" && !(el.tagName === "LINK" && el.rel === "stylesheet")) return;
    if (new URL(el.src || el.href, location.href).origin !== location.origin) return;
    if (navigator.onLine === false) {
      giveUp(el);
      return;
    }

    let recent;
    try {
      const now = Date.now();
      recent = JSON.parse(sessionStorage.getItem(KEY) || "[]").filter((time) => now - time < PERIOD);
      if (recent.length >= MAX_RETRIES) {
        giveUp(el);
        return;
      }
      sessionStorage.setItem(KEY, JSON.stringify(recent.concat(now)));
    } catch {
      // Sin dónde llevar la cuenta no se puede garantizar que termine.
      giveUp(el);
      return;
    }
    scheduled = true;
    window.setTimeout(() => location.reload(), recent.length ? 4000 : 300);
  }, true);
})();
