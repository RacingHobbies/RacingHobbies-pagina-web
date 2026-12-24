/* ========================================================================
   Racing Hobbies — consentimiento de medición
   El estado se establece antes de cargar GTM y nunca contiene datos personales.
   ======================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "rh-analytics-consent";
  const VALID_STATES = new Set(["granted", "rejected"]);
  let sessionState;

  window.dataLayer = Array.isArray(window.dataLayer) ? window.dataLayer : [];

  function readState() {
    if (sessionState !== undefined) return sessionState;
    try {
      const state = window.localStorage.getItem(STORAGE_KEY);
      return VALID_STATES.has(state) ? state : null;
    } catch (error) {
      return null;
    }
  }

  function gtag() {
    window.dataLayer.push(arguments);
  }

  function consentSettings(state) {
    return {
      analytics_storage: state === "granted" ? "granted" : "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    };
  }

  function persist(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, state);
    } catch (error) {
      // El consentimiento sigue vigente durante esta visita si el navegador bloquea el almacenamiento.
    }
  }

  function removeBanner() {
    const banner = document.querySelector("[data-consent-banner]");
    if (banner) banner.remove();
  }

  function clearAnalyticsCookies() {
    const cookieNames = (document.cookie || "")
      .split(";")
      .map((cookie) => cookie.trim().split("=")[0])
      .filter((name) => /^_ga(?:_|$)/.test(name));
    const hostname = window.location && window.location.hostname;
    const domains = hostname ? ["", `; domain=${hostname}`, `; domain=.${hostname}`] : [""];
    cookieNames.forEach((name) => {
      domains.forEach((domain) => {
        document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
      });
    });
  }

  function setConsent(state) {
    if (!VALID_STATES.has(state)) return false;
    sessionState = state;
    persist(state);
    if (state === "rejected") clearAnalyticsCookies();
    gtag("consent", "update", consentSettings(state));
    removeBanner();
    window.dispatchEvent(new window.CustomEvent("rh:consent", { detail: state }));
    return true;
  }

  function resetConsent() {
    sessionState = null;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // El estado temporal se reemplaza por denegación durante esta visita.
    }
    clearAnalyticsCookies();
    gtag("consent", "update", consentSettings("rejected"));
    removeBanner();
    renderBanner(true);
    window.dispatchEvent(new window.CustomEvent("rh:consent", { detail: "rejected" }));
  }

  // En el teléfono el aviso tapaba el logo y el titular nada más llegar. Espera
  // al primer gesto de scroll. Hasta que se decide, la medición sigue denegada.
  function waitForScroll(banner) {
    const root = document.documentElement;
    if (!window.matchMedia("(max-width: 680px)").matches) return;
    banner.classList.add("is-waiting");
    const show = () => {
      if (window.scrollY < 80) return;
      banner.classList.remove("is-waiting");
      window.removeEventListener("scroll", show);
    };
    window.addEventListener("scroll", show, { passive: true });
    // Medir la página aquí obligaba a calcularla entera en plena carga: se mide
    // cuando el primer cuadro ya está pintado.
    window.requestAnimationFrame(() => window.setTimeout(() => {
      if (root.scrollHeight - window.innerHeight < 160) banner.classList.remove("is-waiting");
      else show();
    }, 0));
  }

  function renderBanner(immediate) {
    if (readState() || document.querySelector("[data-consent-banner]")) return;
    const banner = document.createElement("div");
    banner.className = "consent-banner";
    banner.setAttribute("data-consent-banner", "");
    // No atrapa el foco ni bloquea la página: es una región, no un diálogo.
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Preferencias de medición");
    banner.innerHTML = [
      '<div class="consent-banner-copy">',
      '<strong>¿Nos ayudas a mejorar?</strong>',
      '<p>Medimos el uso del sitio solo si aceptas.</p>',
      '</div>',
      '<div class="consent-banner-actions">',
      '<button class="btn btn-volt" type="button" data-consent-action="granted">Aceptar</button>',
      '<button class="btn btn-line" type="button" data-consent-action="rejected">Rechazar</button>',
      '<a href="/privacidad">Privacidad</a>',
      '</div>',
    ].join("");
    banner.addEventListener("click", (event) => {
      const action = event.target.closest("[data-consent-action]");
      if (action) setConsent(action.dataset.consentAction);
    });
    document.body.append(banner);
    if (immediate !== true) waitForScroll(banner);
  }

  const state = readState();
  if (state === "rejected") clearAnalyticsCookies();
  gtag("consent", "default", {
    ...consentSettings(state),
    wait_for_update: 500,
  });

  window.gtag = gtag;
  window.RH_CONSENT = { get: readState, set: setConsent };
  document.addEventListener("DOMContentLoaded", () => {
    renderBanner();
    document.addEventListener("click", (event) => {
      const reset = event.target.closest("[data-consent-reset]");
      if (reset) resetConsent();
    });
  }, { once: true });
})();
