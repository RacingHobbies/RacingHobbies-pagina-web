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

  window.addEventListener("error", (event) => {
    const el = event.target;
    if (scheduled || !el || !el.integrity || navigator.onLine === false) return;
    if (el.tagName !== "SCRIPT" && !(el.tagName === "LINK" && el.rel === "stylesheet")) return;
    if (new URL(el.src || el.href, location.href).origin !== location.origin) return;

    let recent;
    try {
      const now = Date.now();
      recent = JSON.parse(sessionStorage.getItem(KEY) || "[]").filter((time) => now - time < PERIOD);
      if (recent.length >= MAX_RETRIES) return;
      sessionStorage.setItem(KEY, JSON.stringify(recent.concat(now)));
    } catch {
      // Sin dónde llevar la cuenta no se puede garantizar que termine.
      return;
    }
    scheduled = true;
    window.setTimeout(() => location.reload(), recent.length ? 4000 : 300);
  }, true);
})();
