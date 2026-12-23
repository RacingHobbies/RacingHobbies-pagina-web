/* ==========================================================================
   Racing Hobbies Ecuador — Núcleo del sitio (v2)
   Header, menú móvil, carrito (localStorage), drawer, modal de producto,
   toasts, reveals y animaciones de interfaz.
   ========================================================================== */

(function () {
  "use strict";

  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Señala que JS está activo: habilita las animaciones en CSS.
  document.documentElement.classList.add("js");

  /* ---------- Utilidades ---------- */

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ---------- Altura del documento, cacheada ----------
     Leer `documentElement.scrollHeight` obliga al navegador a maquetar la
     página entera. La cabecera, el raíl y el indicador lo leían cada uno en su
     propio frame de scroll y, como entre esas lecturas se escriben estilos,
     cada una forzaba un reflujo síncrono. El valor sólo cambia al redimensionar
     o cuando crece el documento, así que se cachea y se invalida por evento. */

  let docHeightCache = 0;
  let docHeightStale = true;
  const invalidateDocHeight = () => {
    docHeightStale = true;
  };

  function docHeight() {
    if (docHeightStale) {
      docHeightCache = document.documentElement.scrollHeight;
      docHeightStale = false;
    }
    return docHeightCache;
  }

  // Recorrido de scroll disponible, la cuenta que repetían los tres handlers.
  function scrollRange() {
    return docHeight() - window.innerHeight;
  }

  window.addEventListener("resize", invalidateDocHeight, { passive: true });
  window.addEventListener("load", invalidateDocHeight);
  if ("ResizeObserver" in window) {
    // El alto cambia al revelarse secciones o al maquetar imágenes diferidas.
    new ResizeObserver(invalidateDocHeight).observe(document.documentElement);
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatUSD(n) {
    const s = Number.isInteger(n) ? String(n) : n.toFixed(2);
    return "$" + s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function getProduct(id) {
    return RH_PRODUCTS.find((p) => p.id === id) || null;
  }

  function isSoldOut(p) {
    return Boolean(p && p.availability === "agotado");
  }

  function hasPrice(p) {
    return Boolean(p && Number.isFinite(p.price) && p.price > 0);
  }

  function syncSoldOutState(element, product, watermarkHost) {
    const soldOut = isSoldOut(product);
    element.classList.toggle("is-sold-out", soldOut);
    const host = watermarkHost || element;
    let watermark = $(".sold-out-watermark", host);
    if (soldOut && !watermark) {
      const soldOutWatermark = document.createElement("span");
      soldOutWatermark.className = "sold-out-watermark";
      soldOutWatermark.textContent = "Agotado";
      soldOutWatermark.setAttribute("aria-hidden", "true");
      host.appendChild(soldOutWatermark);
    } else if (!soldOut && watermark) {
      watermark.remove();
    }
    return soldOut;
  }

  function catLabel(slug) {
    const c = RH_CATEGORIES.find((c) => c.slug === slug);
    return c ? c.label : slug;
  }

  function waLink(message) {
    const phone = String(RH_CONFIG.whatsapp || "").trim();
    if (!/^\d{8,15}$/.test(phone)) return "#";
    return "https://wa.me/" + phone + "?text=" + encodeURIComponent(String(message).slice(0, 4000));
  }

  function isProductAsset(value) {
    const asset = String(value || "");
    return /^\/?assets\/img\/[a-z0-9][a-z0-9/_-]*\.(?:webp|jpe?g|png)$/i.test(asset);
  }

  function safeProductAsset(value) {
    // Las fichas están bajo /productos/: las imágenes del carrito y del
    // modal deben resolverse desde la raíz también en rutas anidadas.
    return isProductAsset(value) ? "/" + String(value).replace(/^\//, "") : "/assets/img/logo-mark-180.webp";
  }

  function productGalleryAssets(p) {
    const candidates = [p.img].concat(Array.isArray(p.gallery) ? p.gallery : []);
    const assets = candidates.filter(isProductAsset);
    return assets.length > 0 ? Array.from(new Set(assets)) : ["assets/img/logo-mark-180.webp"];
  }

  function productImg(p, source) {
    const img = document.createElement("img");
    const asset = safeProductAsset(source || p.img);
    img.src = asset;
    if (/\.webp$/i.test(asset)) {
      img.srcset =
        asset.replace(/\.webp$/, "-480.webp") +
        " 480w, " +
        asset.replace(/\.webp$/, "-640.webp") +
        " 640w, " +
        asset +
        (p.id === "tmaxx" ? " 600w" : " 800w");
    }
    img.sizes = "(max-width: 680px) 84vw, (max-width: 1100px) 44vw, 300px";
    img.alt = p.name;
    img.width = p.id === "tmaxx" ? 600 : 800;
    img.height = p.id === "tmaxx" ? 466 : 800;
    img.loading = "lazy";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    return img;
  }

  /* ---------- Carrito (localStorage) ---------- */

  const CART_KEY = "rh_cart_v1";

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      // El carrito es un dato de conveniencia, no una entrada confiable. Un
      // valor artificialmente grande no debe bloquear la carga del sitio.
      if (!raw || raw.length > 16 * 1024) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const seen = new Set();
      return parsed.filter((it) => {
        const valid =
          it &&
          Object.prototype.toString.call(it) === "[object Object]" &&
          typeof it.id === "string" &&
          it.id.length <= 80 &&
          !seen.has(it.id) &&
          Number.isInteger(it.qty) &&
          it.qty > 0 &&
          it.qty <= 99 &&
          getProduct(it.id) &&
          !isSoldOut(getProduct(it.id)) &&
          hasPrice(getProduct(it.id));
        if (valid) seen.add(it.id);
        return Boolean(valid);
      });
    } catch {
      return [];
    }
  }

  let cart = loadCart();

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* localStorage no disponible: el carrito vive en memoria */
    }
  }

  function cartCount() {
    return cart.reduce((sum, it) => sum + it.qty, 0);
  }

  function cartTotal() {
    return cart.reduce((sum, it) => {
      const p = getProduct(it.id);
      return p && hasPrice(p) ? sum + p.price * it.qty : sum;
    }, 0);
  }

  function addToCart(id, qty) {
    const p = getProduct(id);
    if (!p || isSoldOut(p) || !hasPrice(p)) return;
    const n = Math.max(1, Math.min(99, qty || 1));
    const existing = cart.find((it) => it.id === id);
    if (existing) {
      existing.qty = Math.min(99, existing.qty + n);
    } else {
      cart.push({ id, qty: n });
    }
    saveCart();
    if (window.RH_ANALYTICS) window.RH_ANALYTICS.addToCart(p, n);
    renderCartUI(true);
    showToast(p.name + " agregado al carrito 🏁");
  }

  function setQty(id, qty) {
    const it = cart.find((x) => x.id === id);
    if (!it) return;
    if (!Number.isInteger(qty)) return;
    const previous = it.qty;
    const p = getProduct(id);
    it.qty = Math.min(99, qty);
    if (it.qty <= 0) {
      cart = cart.filter((x) => x.id !== id);
    }
    if (window.RH_ANALYTICS && p) {
      if (it.qty > previous) window.RH_ANALYTICS.addToCart(p, it.qty - previous);
      if (it.qty < previous) window.RH_ANALYTICS.removeFromCart(p, previous - Math.max(it.qty, 0));
    }
    saveCart();
    renderCartUI(false);
  }

  function removeFromCart(id) {
    const item = cart.find((x) => x.id === id);
    const p = getProduct(id);
    cart = cart.filter((x) => x.id !== id);
    if (window.RH_ANALYTICS && p && item) window.RH_ANALYTICS.removeFromCart(p, item.qty);
    saveCart();
    renderCartUI(false);
  }

  function clearCart() {
    if (cart.length === 0) return;
    cart = [];
    saveCart();
    renderCartUI(false);
    showToast("Carrito vaciado.");
  }

  /* ---------- Toast ---------- */

  let toastTimer = null;

  function showToast(msg) {
    const el = $("#rh-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* ---------- Inyección de UI global (drawer, modal, toast) ---------- */

  function injectGlobalUI() {
    const host = document.createElement("div");
    host.id = "rh-global-ui";
    // Solo markup estático controlado por el sitio: sin datos externos.
    // `data-lenis-prevent` en el modal y en el carrito: Lenis arranca con
    // `syncTouch`, así que se apropia del gesto táctil de toda la página. Al
    // abrir un overlay sólo se llama a `lenis.stop()`, que impide mover el
    // fondo pero NO retira sus escuchadores, de modo que también se comía el
    // arrastre dentro de la ficha: 82px de contenido —el precio y el botón de
    // "Agregar"— quedaban inalcanzables en el móvil. Este atributo es la vía
    // que Lenis define para que un contenedor con scroll propio se libre.
    host.innerHTML = `
      <div class="drawer-backdrop" id="rh-drawer-backdrop" hidden></div>
      <aside class="cart-drawer" id="rh-cart-drawer" role="dialog" aria-modal="true" aria-labelledby="rh-cart-title" aria-describedby="rh-cart-note" data-lenis-prevent hidden>
        <div class="cart-head">
          <h2 id="rh-cart-title">Tu carrito</h2>
          <button class="modal-close" type="button" data-close-cart aria-label="Cerrar carrito">✕</button>
        </div>
        <div class="cart-items" id="rh-cart-items"></div>
        <div class="cart-foot" id="rh-cart-foot" hidden>
          <div class="cart-total-row">
            <span>Total</span>
            <strong id="rh-cart-total">$0</strong>
          </div>
          <a class="btn btn-volt" id="rh-checkout" href="#" target="_blank" rel="noopener noreferrer">
            Pedir por WhatsApp <span class="arrow" aria-hidden="true">→</span>
          </a>
          <button class="cart-clear" type="button" data-clear-cart>Vaciar carrito</button>
          <p class="cart-note" id="rh-cart-note">El total es referencial. La tienda confirma disponibilidad, pago y entrega por WhatsApp.</p>
        </div>
      </aside>
      <div class="modal-backdrop" id="rh-modal-backdrop" hidden>
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="rh-modal-title" data-lenis-prevent>
          <button class="modal-close" type="button" data-close-modal aria-label="Cerrar detalle">✕</button>
          <div class="modal-media" id="rh-modal-media"></div>
          <div class="modal-body" id="rh-modal-body"></div>
        </div>
      </div>
      <button class="back-top" id="rh-back-top" type="button" aria-label="Volver al inicio de la página">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="m6 14 6-6 6 6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <div class="toast" id="rh-toast" role="status" aria-live="polite"></div>`;
    document.body.appendChild(host);
  }

  /* ---------- Drawer del carrito ---------- */

  let cartReturnFocus = null;
  let modalReturnFocus = null;
  let cartHideTimer = null;
  let modalHideTimer = null;

  /* --- Bloqueo real del scroll de fondo ---------------------------------
     `overflow: hidden` sobre el body NO ata el scroll táctil en Safari de iOS:
     el fondo seguía avanzando a la vez que la ficha, en vez de cederle la
     prioridad. Fijar el body y compensar con `top` sí lo detiene en todos los
     navegadores. Al soltar se restituye la posición exacta y se resincroniza
     Lenis, que si no volvería con la que tenía guardada.

     El estado se deduce de las clases y no de un booleano suelto, para que
     abrir el carrito desde el menú (dos capas a la vez) no desbloquee el
     fondo al cerrar sólo una de ellas. */
  let lockedScrollY = 0;
  let scrollLocked = false;

  function syncPageScrollLock() {
    const body = document.body;
    const shouldLock =
      body.classList.contains("overlay-open") ||
      body.classList.contains("menu-open");
    if (shouldLock === scrollLocked) return;
    scrollLocked = shouldLock;
    if (shouldLock) {
      lockedScrollY = window.scrollY || window.pageYOffset || 0;
      body.style.top = `-${lockedScrollY}px`;
      body.classList.add("scroll-locked");
    } else {
      body.classList.remove("scroll-locked");
      body.style.top = "";
      window.scrollTo(0, lockedScrollY);
    }
  }

  function setBackgroundInert(active) {
    Array.from(document.body.children).forEach((child) => {
      if (child.id !== "rh-global-ui" && child.tagName !== "SCRIPT") {
        child.inert = active;
      }
    });
    document.body.classList.toggle("overlay-open", active);
    syncPageScrollLock();
  }

  function openCart(returnFocus) {
    const drawer = $("#rh-cart-drawer");
    const backdrop = $("#rh-drawer-backdrop");
    if (!drawer) return;
    clearTimeout(cartHideTimer);
    cartReturnFocus = returnFocus || document.activeElement;
    if (window.RH_ANALYTICS) window.RH_ANALYTICS.viewCart(cart.map((it) => ({ ...getProduct(it.id), quantity: it.qty })));
    drawer.hidden = false;
    backdrop.hidden = false;
    setBackgroundInert(true);
    requestAnimationFrame(() => {
      drawer.classList.add("open");
      backdrop.classList.add("open");
      // Entrada escalonada de los items solo al abrir (no en cada cambio de qty).
      drawer.classList.add("just-opened");
      window.setTimeout(() => drawer.classList.remove("just-opened"), 700);
    });
    const closeBtn = $("[data-close-cart]", drawer);
    if (closeBtn) closeBtn.focus();
  }

  function closeCart() {
    const drawer = $("#rh-cart-drawer");
    const backdrop = $("#rh-drawer-backdrop");
    if (!drawer || !drawer.classList.contains("open")) return;
    drawer.classList.remove("open");
    backdrop.classList.remove("open");
    setBackgroundInert(false);
    cartHideTimer = setTimeout(() => {
      drawer.hidden = true;
      backdrop.hidden = true;
    }, 460);
    if (cartReturnFocus && typeof cartReturnFocus.focus === "function") {
      cartReturnFocus.focus();
    }
  }

  function renderCartUI(bump) {
    const count = cartCount();
    $$(".cart-count").forEach((badge) => {
      badge.textContent = count === 0 ? "" : count > 99 ? "99+" : String(count);
      badge.classList.toggle("show", count > 0);
      if (bump && count > 0) {
        badge.classList.remove("pulse");
        void badge.offsetWidth; // reinicia la animación
        badge.classList.add("pulse");
      }
    });
    if (bump && count > 0) {
      $$(".cart-btn").forEach((btn) => {
        btn.classList.remove("bump");
        void btn.offsetWidth; // reinicia la animación
        btn.classList.add("bump");
      });
    }
    $$("[data-open-cart]").forEach((button) => {
      button.setAttribute(
        "aria-label",
        count === 0
          ? "Abrir carrito, está vacío"
          : `Abrir carrito, ${count} ${count === 1 ? "producto" : "productos"}`
      );
    });

    const wrap = $("#rh-cart-items");
    const foot = $("#rh-cart-foot");
    if (!wrap) return;
    wrap.textContent = "";

    if (cart.length === 0) {
      const empty = document.createElement("div");
      empty.className = "cart-empty";
      empty.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="M3 4h2l2.6 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20.5 8H6" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="9.5" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>
        </svg>
        <p><strong>Tu carrito está vacío.</strong><br>Es hora de encender motores.</p>`;
      wrap.appendChild(empty);
      if (foot) foot.hidden = true;
      return;
    }

    cart.forEach((it) => {
      const p = getProduct(it.id);
      if (!p) return;
      const row = document.createElement("div");
      row.className = "cart-item";
      const media = document.createElement("div");
      media.className = "cart-item-media";
      media.appendChild(productImg(p));
      const info = document.createElement("div");
      info.innerHTML = `
        <div class="cart-item-name">${escapeHTML(p.name)}</div>
        <div class="cart-item-price">${formatUSD(p.price * it.qty)} <small>${formatUSD(p.price)} c/u</small></div>
        <div class="qty-controls">
          <button class="qty-btn" type="button" data-qty="-1" data-id="${escapeHTML(p.id)}" aria-label="Reducir cantidad">−</button>
          <span class="qty-val" aria-live="polite">${it.qty}</span>
          <button class="qty-btn" type="button" data-qty="1" data-id="${escapeHTML(p.id)}" aria-label="Aumentar cantidad">+</button>
        </div>`;
      const remove = document.createElement("button");
      remove.className = "cart-item-remove";
      remove.type = "button";
      remove.dataset.remove = p.id;
      remove.setAttribute("aria-label", "Quitar " + p.name + " del carrito");
      remove.textContent = "Quitar";
      row.append(media, info, remove);
      wrap.appendChild(row);
    });

    if (foot) {
      foot.hidden = false;
      const totalEl = $("#rh-cart-total");
      if (totalEl) totalEl.textContent = formatUSD(cartTotal());
      const checkout = $("#rh-checkout");
      if (checkout) checkout.href = buildOrderLink();
    }
  }

  function buildOrderLink() {
    const lines = ["Hola, quisiera realizar el siguiente pedido:", ""];
    cart.forEach((it) => {
      const p = getProduct(it.id);
      if (!p) return;
      lines.push(`- ${it.qty} × ${p.name} — ${formatUSD(p.price * it.qty)}`);
    });
    lines.push("", "Total: " + formatUSD(cartTotal()));
    lines.push("", "Por favor, confirmen disponibilidad y formas de pago. Gracias.");
    return waLink(lines.join("\n"));
  }

  /* ---------- Modal de producto ---------- */

  function openProductModal(id) {
    const p = getProduct(id);
    const backdrop = $("#rh-modal-backdrop");
    if (!p || !backdrop) return;
    const soldOut = isSoldOut(p);
    if (window.RH_ANALYTICS) {
      window.RH_ANALYTICS.selectItem(p, document.body.classList.contains("page-catalog") ? "Catálogo" : "Modelos destacados");
      window.RH_ANALYTICS.viewItem(p);
    }
    clearTimeout(modalHideTimer);
    modalReturnFocus = document.activeElement;

    const media = $("#rh-modal-media");
    media.textContent = "";
    const galleryAssets = productGalleryAssets(p);
    if (galleryAssets.length === 1) {
      media.appendChild(productImg(p));
    } else {
      const gallery = document.createElement("div");
      gallery.className = "modal-gallery";
      const visual = document.createElement("div");
      visual.className = "modal-gallery-main";
      const thumbs = document.createElement("div");
      thumbs.className = "modal-gallery-thumbs";
      const thumbButtons = [];

      const selectImage = (index) => {
        visual.textContent = "";
        visual.appendChild(productImg(p, galleryAssets[index]));
        thumbButtons.forEach((button, buttonIndex) => {
          button.setAttribute("aria-pressed", String(buttonIndex === index));
        });
      };

      galleryAssets.forEach((asset, index) => {
        const thumb = document.createElement("button");
        thumb.className = "modal-gallery-thumb";
        thumb.type = "button";
        thumb.setAttribute("aria-label", "Ver imagen " + (index + 1) + " de " + p.name);
        thumb.setAttribute("aria-pressed", "false");
        thumb.appendChild(productImg(p, asset));
        thumb.addEventListener("click", () => selectImage(index));
        thumbButtons.push(thumb);
        thumbs.appendChild(thumb);
      });

      gallery.append(visual, thumbs);
      media.appendChild(gallery);
      selectImage(0);
    }

    const body = $("#rh-modal-body");
    body.textContent = "";

    const cat = document.createElement("p");
    cat.className = "prod-cat";
    cat.textContent = catLabel(p.cat);

    const title = document.createElement("h2");
    title.id = "rh-modal-title";
    title.textContent = p.name;

    const desc = document.createElement("p");
    desc.className = "desc";
    desc.textContent = p.desc;

    const specs = document.createElement("ul");
    specs.className = "modal-specs";
    p.specs.forEach((s) => {
      const li = document.createElement("li");
      li.textContent = s;
      specs.appendChild(li);
    });

    const foot = document.createElement("div");
    foot.className = "modal-foot";
    const price = document.createElement("div");
    price.className = "prod-price";
    if (hasPrice(p)) {
      const small = document.createElement("small");
      small.textContent = "USD";
      price.appendChild(small);
      price.appendChild(document.createTextNode(formatUSD(p.price)));
    } else {
      price.textContent = "Consultar precio";
    }
    const btn = document.createElement(hasPrice(p) ? "button" : "a");
    btn.className = "btn btn-ink btn-sm";
    if (hasPrice(p)) {
      btn.type = "button";
      btn.textContent = soldOut ? "Agotado" : "Agregar al carrito";
      btn.disabled = soldOut;
    } else {
      btn.href = waLink("Hola, quisiera cotizar el producto " + p.name + ".");
      btn.target = "_blank";
      btn.rel = "noopener noreferrer";
      btn.textContent = "Consultar por WhatsApp";
    }
    if (!soldOut && hasPrice(p)) {
      btn.addEventListener("click", () => {
        addToCart(p.id, 1);
        const returnTarget = modalReturnFocus;
        closeProductModal(false);
        openCart(returnTarget);
      });
    }
    foot.append(price, btn);

    body.append(cat, title, desc, specs, foot);

    backdrop.hidden = false;
    setBackgroundInert(true);
    requestAnimationFrame(() => backdrop.classList.add("open"));
    $("[data-close-modal]", backdrop).focus();
  }

  function closeProductModal(restoreFocus = true) {
    const backdrop = $("#rh-modal-backdrop");
    if (!backdrop || !backdrop.classList.contains("open")) return;
    backdrop.classList.remove("open");
    setBackgroundInert(false);
    modalHideTimer = setTimeout(() => {
      backdrop.hidden = true;
    }, 320);
    if (
      restoreFocus &&
      modalReturnFocus &&
      typeof modalReturnFocus.focus === "function"
    ) {
      modalReturnFocus.focus();
    }
  }

  /* ---------- Tarjetas de producto ----------
     variant "tile"  → sección oscura (vitrina)
     variant "card"  → catálogo sobre crema                      */

  function productCard(p, delayIndex, variant) {
    const dark = variant === "tile";
    const card = document.createElement("article");
    card.className = (dark ? "tile" : "prod-card") + " reveal";
    // Toda la tarjeta abre la ficha rápida (el handler prioriza [data-add],
    // así que el botón "Agregar" sigue funcionando sin abrir el modal).
    card.dataset.detail = p.id;
    card.dataset.imageSurface = p.imageSurface;
    if (typeof delayIndex === "number") {
      card.style.setProperty("--d", Math.min(delayIndex * 0.06, 0.4) + "s");
    }

    const media = document.createElement("button");
    media.className = dark ? "tile-media" : "prod-media";
    media.type = "button";
    const soldOut = syncSoldOutState(card, p, media);
    media.setAttribute(
      "aria-label",
      "Ver detalle de " + p.name + (soldOut ? " — Producto agotado" : "")
    );
    media.dataset.detail = p.id;
    media.dataset.imageSurface = p.imageSurface;
    media.appendChild(productImg(p));
    if (p.tag && !soldOut) {
      const tag = document.createElement("span");
      tag.className =
        (dark ? "tile-tag" : "prod-tag") +
        (p.tag === "oferta" ? " hot" : "");
      tag.textContent =
        p.tag === "top" ? "Top ventas" : p.tag === "nuevo" ? "Nuevo" : "Oferta";
      card.appendChild(tag);
    }

    const body = document.createElement("div");
    body.className = dark ? "tile-body" : "prod-body";

    const cat = document.createElement("p");
    cat.className = dark ? "tile-cat" : "prod-cat";
    cat.textContent = catLabel(p.cat);

    const code = p.code ? document.createElement("p") : null;
    if (code) {
      code.className = "prod-sku";
      code.textContent = "Código " + p.code;
    }

    const name = document.createElement("h3");
    name.className = dark ? "tile-name" : "prod-name";
    const nameBtn = document.createElement("a");
    nameBtn.href = "/productos/" + p.id;
    nameBtn.dataset.productPage = p.id;
    nameBtn.textContent = p.name;
    name.appendChild(nameBtn);

    const foot = document.createElement("div");
    foot.className = dark ? "tile-foot" : "prod-foot";
    const price = document.createElement("div");
    price.className = dark ? "tile-price" : "prod-price";
    if (hasPrice(p)) {
      const small = document.createElement("small");
      small.textContent = "USD";
      price.appendChild(small);
      price.appendChild(document.createTextNode(formatUSD(p.price)));
    } else {
      price.textContent = "Consultar precio";
    }

    const add = document.createElement("button");
    add.className = "add-btn";
    add.type = "button";
    if (hasPrice(p)) {
      add.dataset.add = p.id;
      add.disabled = soldOut;
      add.innerHTML = soldOut
        ? "Agotado"
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke-linecap="round"/></svg> Agregar`;
    } else {
      add.dataset.detail = p.id;
      add.textContent = "Consultar precio";
    }

    foot.append(price, add);
    if (code) body.append(cat, code, name, foot);
    else body.append(cat, name, foot);
    card.append(media, body);
    return card;
  }

  /* ---------- Animaciones de aparición ----------
     Las escenas grandes viven en `js/scenes.js`. Aquí sólo queda una entrada
     breve, una vez por bloque: el contenido nunca espera al scroll más de lo
     que tarda en asomar. */

  let revealObserver = null;

  function initReveals() {
    const els = $$(".reveal:not(.in)");
    if (REDUCED || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.classList.add("in");
            revealObserver.unobserve(e.target);
          });
        },
        { threshold: 0, rootMargin: "0px 0px -6% 0px" }
      );
    }
    els.forEach((el) => revealObserver.observe(el));
  }

  function unobserveReveals(container) {
    if (!revealObserver || !container) return;
    $$(".reveal", container).forEach((el) => revealObserver.unobserve(el));
  }

  /* ---------- Enlaces de contacto dinámicos ---------- */

  function wireContactLinks() {
    $$("[data-wa-link]").forEach((a) => {
      const msg =
        a.dataset.waLink ||
        "Hola, quisiera más información sobre sus productos.";
      a.href = waLink(msg);
    });
    $$("[data-tel-link]").forEach((a) => {
      a.href = "tel:" + RH_CONFIG.phoneIntl;
      if (!a.textContent.trim()) a.textContent = RH_CONFIG.phoneDisplay;
    });
    // Un precio escrito a mano en el HTML acaba desfasado en cuanto cambia en
    // el catálogo. El texto del marcado queda como respaldo sin JavaScript;
    // con JavaScript manda `RH_PRODUCTS`, la misma fuente que el carrito.
    $$("[data-price-of]").forEach((el) => {
      const p = getProduct(el.dataset.priceOf);
      if (p) el.textContent = formatUSD(p.price);
    });
    $$("[data-year]").forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ---------- Estado del local en tiempo real (zona de Quito) ---------- */

  function initStoreStatus() {
    const targets = $$("[data-store-status]");
    if (targets.length === 0) return;

    const schedule = {
      1: { open: "10:00", close: "14:00" },
      2: { open: "09:30", close: "18:30" },
      3: { open: "09:30", close: "18:30" },
      4: { open: "09:30", close: "18:30" },
      5: { open: "09:30", close: "18:30" },
      6: { open: "09:30", close: "16:30" },
    };
    const weekdayIndex = {
      Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
    };
    const weekdayName = [
      "domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado",
    ];
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Guayaquil",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });

    const toMinutes = (value) => {
      const [hours, minutes] = value.split(":").map(Number);
      return hours * 60 + minutes;
    };

    function update() {
      const parts = Object.fromEntries(
        formatter.formatToParts(new Date()).map((part) => [part.type, part.value])
      );
      const day = weekdayIndex[parts.weekday];
      const now = Number(parts.hour) * 60 + Number(parts.minute);
      const today = schedule[day];
      const isOpen =
        today && now >= toMinutes(today.open) && now < toMinutes(today.close);

      let label;
      if (isOpen) {
        label = "Abierto — Cierra a las " + today.close;
      } else {
        // Decir sólo la hora engaña: un sábado a las 17:00 "Abre a las 10:00"
        // se lee como "en un rato", cuando en realidad abre el lunes.
        let nextOpening = null;
        for (let offset = 0; offset < 7; offset += 1) {
          const nextDay = (day + offset) % 7;
          if (schedule[nextDay]) {
            if (offset > 0 || now < toMinutes(schedule[nextDay].open)) {
              nextOpening = { offset, day: nextDay, open: schedule[nextDay].open };
              break;
            }
          }
        }
        if (nextOpening) {
          const when =
            nextOpening.offset === 0
              ? "hoy"
              : nextOpening.offset === 1
                ? "mañana"
                : "el " + weekdayName[nextOpening.day];
          label = "Cerrado — Abre " + when + " a las " + nextOpening.open;
        } else {
          label = "Cerrado";
        }
      }

      targets.forEach((target) => {
        target.textContent = label;
        target.classList.toggle("is-open", Boolean(isOpen));
        target.classList.toggle("is-closed", !isOpen);
      });
    }

    update();
    window.setInterval(update, 60 * 1000);
  }

  /* ---------- Mapa bajo demanda: evita conexiones externas anticipadas ---------- */

  function initMapConsent() {
    $$("[data-map-consent]").forEach((host) => {
      const button = $("[data-load-map]", host);
      const consent = $(".map-consent", host);
      if (!button || !consent) return;

      button.addEventListener("click", () => {
        const scrollPosition = { x: window.scrollX, y: window.scrollY };
        button.disabled = true;
        button.textContent = "Cargando mapa…";

        const frame = document.createElement("iframe");
        frame.title = "Ubicación de Racing Hobbies en Quito";
        frame.src =
          "https://www.google.com/maps?q=Racing%20Hobbies%2C%20Av.%20Eloy%20Alfaro%20N40-413%20y%20Granados%2C%20Quito%2C%20Ecuador&output=embed";
        frame.loading = "eager";
        frame.referrerPolicy = "no-referrer";
        // Marco de terceros: solo lo mínimo para que el mapa funcione. Sin
        // navegación superior, popups, descargas ni formularios, el mapa no
        // puede secuestrar la pestaña ni convertir el consentimiento en una
        // vía de salida.
        frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
        frame.setAttribute("allow", "fullscreen");
        frame.addEventListener("load", () => {
          host.classList.add("map-loaded");
          showToast("Mapa listo. Te esperamos en Quito 🏁");
        }, { once: true });

        host.insertBefore(frame, consent);
        consent.remove();
        // Evita que el anclaje automático del navegador salte al desaparecer
        // el botón que tenía el foco.
        requestAnimationFrame(() => {
          window.scrollTo(scrollPosition.x, scrollPosition.y);
        });
      }, { once: true });
    });
  }

  const SAVE_DATA = (() => {
    const c = navigator.connection;
    if (!c) return false;
    return Boolean(c.saveData) || /^(slow-)?2g$/.test(c.effectiveType || "");
  })();

  // Las <img> del catálogo se insertan por JS y aparecen de golpe al terminar
  // de bajar. Este marcado permite que CSS las funda al entrar y que un fallo
  // de red no deje el icono de imagen rota.
  function trackImage(img) {
    if (img.dataset.asyncImg) return;
    img.dataset.asyncImg = "1";
    if (!img.getAttribute("decoding")) img.decoding = "async";

    // Lo ya pintado (héroe, logotipo) se deja en paz: fundirlo retrasaría el
    // LCP y provocaría un parpadeo en el primer frame. Tampoco se deduce un
    // fallo de `complete && !naturalWidth`: al reevaluar un srcset la imagen
    // pasa por ese estado un instante aunque esté perfectamente sana.
    if (img.complete) return;

    img.classList.add("img-fade");
    img.addEventListener(
      "load",
      () => {
        img.classList.remove("img-failed");
        img.classList.add("img-ready");
      },
      { once: true }
    );
    img.addEventListener("error", () => {
      // Si ya hay píxeles, el error es el descarte de un candidato del srcset,
      // no una imagen caída.
      if (img.naturalWidth > 0) return;
      // Un srcset roto no debe tumbar la imagen: se reintenta con el `src` base
      // antes de rendirse.
      if (img.srcset) {
        img.removeAttribute("srcset");
        img.removeAttribute("sizes");
        return;
      }
      img.classList.add("img-failed");
    });
  }

  function initAsyncImages() {
    $$("img").forEach(trackImage);

    // El catálogo, el carrito y el modal insertan <img> después del arranque.
    if (!("MutationObserver" in window)) return;

    /* Escanear el subárbol de cada nodo insertado sale caro: al partir los
       titulares se añaden miles de <span>, y cada uno disparaba su propio
       recorrido. En vez de eso se agrupa toda la ráfaga en una única pasada
       por frame sobre las imágenes aún sin marcar. */
    let scanFrame = null;
    const scanSoon = () => {
      if (scanFrame) return;
      scanFrame = requestAnimationFrame(() => {
        scanFrame = null;
        $$("img:not([data-async-img])").forEach(trackImage);
      });
    };

    new MutationObserver(scanSoon).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  /* ---------- Header ---------- */

  function initHeader() {
    const header = $(".site-header");
    const backTop = $("#rh-back-top");
    if (header) {
      let headerFrame = null;
      let lastScrolled = null;
      let lastBackTop = null;
      let lastProgressStr = null;
      /* En las páginas de texto la cabecera mide 0 y no tiene barra: el
         logotipo flota en `fixed` sobre el contenido y se come las primeras
         letras de cada titular que le pasa por debajo —"GARANTÍA DEL
         FABRICANTE" se leía "TÍA DEL FABRICANTE"—. Oscurecer esa franja no
         sirve de nada, porque el problema es oclusión y no contraste; lo que
         funciona es apartarlo mientras se baja y devolverlo al primer gesto
         hacia arriba, que es donde el usuario va a buscarlo.

         #27 dejó la portada fuera dando por hecho que "allí debajo hay
         fotografía a sangre y no tapa ningún texto". Medido, no es así: con
         cada escena asentada el logotipo y el carrito se posan sobre

           .ln-manifesto    "Racing Hobbies" 117x11px y "Quito - Ecuador"
                            56x11px, TAPADOS ENTEROS, y en los seis formatos
                            probados, 1440 y 1024 incluidos
           .feature-hero    el kicker "La bestia de la casa"
           .brands-strip    "Marcas originales que trabajamos"
           .home-location   el kicker "Visitanos", 66x12px

         Como las escenas van ancladas a 100svh, el texto no pasa por debajo:
         se queda ahí. Así que la portada entra por el mismo aro que el resto
         del sitio.

         El umbral fue 180px, elegido para «dejar intacta la composición del
         hero». Medido en producción, esos 180px eran justo lo que dejaba el
         defecto dentro: el primer cruce del logotipo con texto empieza a los
         40px de scroll, y en la banda protegida había TITULARES TAPADOS AL
         100% —"Tu pit stop" en servicio técnico, "No vendemos juguetes" en
         nosotros, "Línea directa" en contacto— además de "Velocidad" al 72%
         en la propia portada. Siete de las ocho páginas, a 320 y 360px.

         Ahora el umbral va por debajo de ese primer cruce. Con la histéresis
         de 8px el gesto se reconoce hacia los 24px de scroll, y la transición
         de 0,45s es un ease-out que recorre casi todo al principio, así que
         el logotipo está fuera antes de que llegue el primer titular. La
         composición del hero no se toca donde importa, que es en reposo: a
         scroll 0 el logotipo sigue en su sitio, y vuelve al primer gesto
         hacia arriba. Lo que se pierde es su presencia mientras se baja, que
         es exactamente cuando estorba. */
      // Por debajo de este umbral el gesto es temblor, no intención.
      const AWAY_HYSTERESIS = 8;
      // Y por encima de esta altura ya se está leyendo, no mirando la cabecera.
      // Tiene que quedar por debajo de los 40px del primer cruce: ver arriba.
      const AWAY_FROM = 16;
      let lastAwayScroll = 0;
      let lastAway = false;
      const onScroll = () => {
        if (headerFrame) return;
        headerFrame = requestAnimationFrame(() => {
          const sy = window.scrollY;
          const isScrolled = sy > 12;
          if (isScrolled !== lastScrolled) {
            header.classList.toggle("scrolled", isScrolled);
            lastScrolled = isScrolled;
          }
          if (backTop) {
            const isBackTop = sy > 720;
            if (isBackTop !== lastBackTop) {
              backTop.classList.toggle("is-visible", isBackTop);
              lastBackTop = isBackTop;
            }
          }
          if (sy <= AWAY_FROM) {
            if (lastAway) {
              header.classList.remove("header-away");
              lastAway = false;
            }
            lastAwayScroll = sy;
          } else {
            const delta = sy - lastAwayScroll;
            if (Math.abs(delta) > AWAY_HYSTERESIS) {
              const away = delta > 0;
              if (away !== lastAway) {
                header.classList.toggle("header-away", away);
                lastAway = away;
              }
              lastAwayScroll = sy;
            }
          }

          const max = scrollRange();
          const progress = max > 0 ? Math.min(1, sy / max) : 0;
          const progressStr = progress.toFixed(4);
          if (progressStr !== lastProgressStr) {
            header.style.setProperty("--scroll-progress", progressStr);
            lastProgressStr = progressStr;
          }
          headerFrame = null;
        });
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    if (backTop) {
      backTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" });
      });
    }

    const menuBtn = $(".menu-btn");
    const nav = $(".main-nav");
    if (!menuBtn || !nav) return;

    const sourceLinks = $$("a", nav);
    const panel = document.createElement("aside");
    panel.className = "rh-nav-panel";
    panel.id = "rh-nav-panel";
    // Aunque visualmente es un panel de navegación, mientras está abierto
    // se comporta como una capa modal: así los lectores de pantalla anuncian
    // el cambio de contexto y el foco no se escapa al contenido de la página.
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-hidden", "true");
    panel.setAttribute("aria-label", "Navegación principal");

    const content = document.createElement("div");
    content.className = "rh-nav-content";
    const eyebrow = document.createElement("p");
    eyebrow.className = "rh-nav-eyebrow";
    eyebrow.innerHTML = "Racing Hobbies, Quito";
    const links = document.createElement("nav");
    links.className = "rh-nav-links";
    links.setAttribute("aria-label", "Páginas");

    sourceLinks.forEach((source, index) => {
      const link = document.createElement("a");
      const label = source.textContent.trim();
      link.className = "rh-nav-link";
      link.href = source.href;
      link.style.setProperty("--nav-i", String(index));
      if (source.hasAttribute("aria-current")) {
        link.setAttribute("aria-current", "page");
      }
      const span = document.createElement("span");
      span.dataset.label = label;
      span.textContent = label;
      link.appendChild(span);
      links.appendChild(link);
    });

    const meta = document.createElement("div");
    meta.className = "rh-nav-meta";
    meta.innerHTML =
      '<a href="https://www.instagram.com/racinghobbies/" target="_blank" rel="noopener noreferrer">Instagram</a>' +
      '<a href="https://www.tiktok.com/@racinghobbies" target="_blank" rel="noopener noreferrer">TikTok</a>' +
      '<a data-wa-link target="_blank" rel="noopener noreferrer">WhatsApp</a>';
    // El panel lo construye el JavaScript, así que aquí no hace falta —ni
    // conviene— repetir el número a mano: el único que lo hacía se quedó
    // atrás cuando cambió el celular de la tienda y apuntaba a otra línea.
    // `wireContactLinks` rellena el href desde `RH_CONFIG`, la misma fuente
    // que el resto del sitio.

    content.append(eyebrow, links, meta);
    panel.append(content);
    document.body.appendChild(panel);
    menuBtn.setAttribute("aria-controls", panel.id);

    const panelLinks = $$("a", panel);
    const closeMenu = (restoreFocus) => {
      if (!panel.classList.contains("is-open")) return;
      panel.classList.remove("is-open");
      panel.setAttribute("aria-hidden", "true");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "Abrir menú");
      document.body.classList.remove("menu-open");
      syncPageScrollLock();
      if (restoreFocus) menuBtn.focus();
    };

    // El panel de navegación cubre toda la pantalla. Si se abre el carrito
    // desde allí, primero se retira el panel para no dejar dos capas activas
    // ni devolver foco a un control que quedó detrás del diálogo.
    const cartButton = $("[data-open-cart]");
    if (cartButton) {
      cartButton.addEventListener("click", () => closeMenu(false));
    }

    const openMenu = () => {
      panel.classList.add("is-open");
      panel.setAttribute("aria-hidden", "false");
      menuBtn.setAttribute("aria-expanded", "true");
      menuBtn.setAttribute("aria-label", "Cerrar menú");
      document.body.classList.add("menu-open");
      syncPageScrollLock();
      window.setTimeout(() => {
        const current = $('[aria-current="page"]', panel) || panelLinks[0];
        if (current) current.focus({ preventScroll: true });
      }, REDUCED ? 0 : 460);
    };

    menuBtn.addEventListener("click", () => {
      if (panel.classList.contains("is-open")) closeMenu(false);
      else openMenu();
    });
    panel.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu(true);
      if (e.key !== "Tab" || !panel.classList.contains("is-open")) return;
      // El botón visible de cerrar forma parte del recorrido. Antes el foco
      // saltaba entre enlaces y para cerrar con teclado había que conocer ESC.
      const visible = [menuBtn, ...panelLinks.filter((link) => link.offsetParent !== null)];
      if (!visible.length) return;
      const first = visible[0];
      const last = visible[visible.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

  }

  /* ---------- Adelanto de la siguiente página ----------
     Al cambiar de página, CSS y JS ya están en caché: lo único que se espera es
     el documento. Cuando el puntero se posa sobre un enlace interno se pide por
     adelantado y con prioridad baja, así el clic lo encuentra descargado y la
     cortina de transición no acaba tapando una pantalla en blanco. No cambia
     nada de lo que se ve ni de lo que se anima. */
  function initRoutePrefetch() {
    if (SAVE_DATA) return;
    const probe = document.createElement("link");
    if (!probe.relList || !probe.relList.supports || !probe.relList.supports("prefetch")) {
      return;
    }

    // Una sola petición por página de destino, y un tope por si alguien pasea
    // el puntero por todo el pie.
    const asked = new Set([window.location.pathname]);
    let budget = 5;

    const consider = (target) => {
      if (budget <= 0) return;
      const link = target && target.closest ? target.closest("a[href]") : null;
      if (!link || link.target || link.hasAttribute("download")) return;
      let url;
      try {
        url = new URL(link.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname !== "/" && !/\.html$/.test(url.pathname)) return;
      if (asked.has(url.pathname)) return;
      asked.add(url.pathname);
      budget -= 1;
      const hint = document.createElement("link");
      hint.rel = "prefetch";
      hint.href = url.origin + url.pathname + url.search;
      document.head.appendChild(hint);
    };

    document.addEventListener("pointerover", (event) => consider(event.target), { passive: true });
    document.addEventListener("touchstart", (event) => consider(event.target), { passive: true });
    document.addEventListener("focusin", (event) => consider(event.target));
  }

  /* ---------- "Inicio" cuando ya estás en Inicio ----------
     En la portada el enlace de Inicio apunta a `index.html`, que es la URL que
     el navegador ya tiene abierta. Ir a una URL idéntica no es cambiar de
     página: Safari de iOS lo resuelve como una recarga y, al recargar, devuelve
     el scroll al punto donde estabas. De ahí que pulsar "Inicio" en el menú del
     celular te dejara en el manifiesto ("Encuentra tu modelo ideal") en lugar
     del hero. Aquí no se navega: se sube al principio, que es lo que significa
     esa pulsación, y así el resultado no depende de lo que cada navegador
     decida restituir.

     `/` e `/index.html` son la misma página aunque el enlace escriba una y la
     barra de direcciones muestre la otra, por eso se comparan normalizadas.

     Escucha en captura para adelantarse a la cortina de transición —que se
     retira sola al ver `defaultPrevented`— y el desplazamiento se aplaza un
     frame: el panel móvil se cierra en el mismo clic y al soltar el bloqueo de
     fondo restituye la posición guardada, que si no llegaría después y ganaría. */
  function samePagePath(url) {
    return url.pathname.replace(/(^|\/)index\.html$/, "$1");
  }

  function initSamePageLinks() {
    document.addEventListener(
      "click",
      (event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) return;
        const target = event.target;
        const link = target && target.closest ? target.closest("a[href]") : null;
        if (!link || link.target || link.hasAttribute("download")) return;
        let url;
        try {
          url = new URL(link.href, window.location.href);
        } catch {
          return;
        }
        // Los anclas (`#seccion`) tienen su propio camino y su propio destino.
        if (url.hash) return;
        if (
          url.origin !== window.location.origin ||
          url.search !== window.location.search ||
          samePagePath(url) !== samePagePath(window.location)
        ) return;
        event.preventDefault();
        // Con el menú abierto la pantalla está cubierta: el salto seco imita el
        // cambio de página. Sin él, el recorrido suave mantiene la referencia.
        const instant = REDUCED || document.body.classList.contains("menu-open");
        requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: instant ? "auto" : "smooth" });
        });
      },
      true
    );
  }

  /* ---------- Llegar arriba al cambiar de página ----------
     Pulsar "Inicio" o el logotipo desde otra sección dejaba la portada a medio
     scroll —en el manifiesto— en vez de en el hero. El enlace está bien: es el
     navegador restaurando la posición que esa página tenía la última vez, algo
     que Safari de iOS hace incluso en una navegación normal, no sólo con
     atrás/adelante.

     Un clic en un enlace es una llegada nueva y debe empezar por el principio,
     así que aquí se marca la intención al pulsar y en el destino se corrige. Se
     marca sólo la navegación iniciada por un clic: atrás/adelante no pasan por
     aquí y conservan su restauración, que ahí sí es lo que se espera.

     El navegador puede restaurar en varios momentos del arranque, y con Lenis
     de por medio hay dos posiciones que cuadrar (la real y la suya), así que se
     reafirma en cada hito en lugar de una sola vez — y se deja de insistir en
     cuanto el usuario mueve la página por su cuenta, para no pelear con él. */

  const NAV_ARRIBA = "rh_nav_arriba";

  function initLlegarArriba() {
    document.addEventListener(
      "click",
      (event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) return;
        const link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
        if (!link || link.target || link.hasAttribute("download")) return;
        let url;
        try {
          url = new URL(link.href, window.location.href);
        } catch {
          return;
        }
        // Fuera del sitio, anclas y enlaces a la propia página: no aplican.
        if (url.origin !== window.location.origin || url.hash) return;
        if (samePagePath(url) === samePagePath(window.location)) return;
        try {
          sessionStorage.setItem(NAV_ARRIBA, "1");
        } catch {
          /* sessionStorage no disponible */
        }
      },
      true
    );
  }

  function aplicarLlegadaArriba() {
    let pedido = false;
    try {
      pedido = sessionStorage.getItem(NAV_ARRIBA) === "1";
    } catch {
      return;
    }
    if (!pedido) return;
    try {
      sessionStorage.removeItem(NAV_ARRIBA);
    } catch {
      /* ignora */
    }
    if ("scrollRestoration" in window.history) {
      try {
        window.history.scrollRestoration = "manual";
      } catch {
        /* ignora */
      }
    }

    let sueltaElMando = false;
    const arriba = () => {
      if (sueltaElMando) return;
      window.scrollTo(0, 0);
    };
    const soltar = () => {
      sueltaElMando = true;
    };
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach((tipo) =>
      window.addEventListener(tipo, soltar, { once: true, passive: true })
    );

    arriba();
    window.requestAnimationFrame(arriba);
    window.setTimeout(arriba, 60);
    window.setTimeout(arriba, 220);
    document.addEventListener("DOMContentLoaded", arriba, { once: true });
    window.addEventListener(
      "load",
      () => {
        arriba();
        window.requestAnimationFrame(arriba);
      },
      { once: true }
    );
  }

  // Al volver desde la caché de atrás/adelante el script NO se vuelve a
  // ejecutar: la página se reanuda tal cual estaba, posición incluida. Safari
  // sirve así muchas navegaciones normales, no sólo el botón de atrás, y es
  // justo el caso en que "Inicio" te dejaba a medio scroll. `pageshow` es el
  // único punto que sí se dispara en esa reanudación.
  window.addEventListener("pageshow", aplicarLlegadaArriba);
  aplicarLlegadaArriba();

  function confirmAddButton(button) {
    if (!button) return;
    clearTimeout(Number(button.dataset.feedbackTimer));
    const original = button.dataset.originalMarkup || button.innerHTML;
    button.dataset.originalMarkup = original;
    button.classList.add("is-added");
    button.textContent = "Agregado ✓";
    const timer = window.setTimeout(() => {
      button.innerHTML = original;
      button.classList.remove("is-added");
      delete button.dataset.feedbackTimer;
    }, 1200);
    button.dataset.feedbackTimer = String(timer);
  }

  /* ---------- Delegación global de eventos ---------- */

  function initEvents() {
    document.addEventListener("click", (e) => {
      const t = e.target;

      const openCartBtn = t.closest("[data-open-cart]");
      if (openCartBtn) {
        e.preventDefault();
        openCart();
        return;
      }
      if (t.closest("[data-close-cart]") || t.id === "rh-drawer-backdrop") {
        closeCart();
        return;
      }

      const addBtn = t.closest("[data-add]");
      if (addBtn) {
        addToCart(addBtn.dataset.add, 1);
        confirmAddButton(addBtn);
        return;
      }

      // El nombre del producto abre su URL permanente; la imagen conserva
      // la ficha rápida. Google y los visitantes pueden seguir el enlace.
      if (t.closest("a[data-product-page]")) return;
      const detailBtn = t.closest("[data-detail]");
      if (detailBtn) {
        openProductModal(detailBtn.dataset.detail);
        return;
      }
      if (t.closest("[data-close-modal]") || t.id === "rh-modal-backdrop") {
        closeProductModal();
        return;
      }

      const qtyBtn = t.closest("[data-qty]");
      if (qtyBtn) {
        const it = cart.find((x) => x.id === qtyBtn.dataset.id);
        if (it) setQty(it.id, it.qty + Number(qtyBtn.dataset.qty));
        return;
      }

      const removeBtn = t.closest("[data-remove]");
      if (removeBtn) {
        removeFromCart(removeBtn.dataset.remove);
        return;
      }

      if (t.closest("[data-clear-cart]")) {
        clearCart();
      }

      if (t.closest("#rh-checkout") && window.RH_ANALYTICS) {
        window.RH_ANALYTICS.beginCheckout(cart.map((it) => ({ ...getProduct(it.id), quantity: it.qty })));
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeProductModal();
        closeCart();
        return;
      }
      if (e.key !== "Tab") return;
      const mobileNav = $(".main-nav");
      const menuBtn = $(".menu-btn");
      if (mobileNav && mobileNav.classList.contains("open") && menuBtn) {
        const links = $$("a", mobileNav);
        if (links.length === 0) return;
        const firstLink = links[0];
        const lastLink = links[links.length - 1];
        if (e.shiftKey && document.activeElement === firstLink) {
          e.preventDefault();
          menuBtn.focus();
        } else if (e.shiftKey && document.activeElement === menuBtn) {
          e.preventDefault();
          lastLink.focus();
        } else if (!e.shiftKey && document.activeElement === lastLink) {
          e.preventDefault();
          menuBtn.focus();
        } else if (!e.shiftKey && document.activeElement === menuBtn) {
          e.preventDefault();
          firstLink.focus();
        }
        return;
      }
      // Focus trap: mientras un diálogo esté abierto, Tab circula dentro de él.
      const drawer = $("#rh-cart-drawer");
      const modalBackdrop = $("#rh-modal-backdrop");
      const container =
        drawer && drawer.classList.contains("open")
          ? drawer
          : modalBackdrop && modalBackdrop.classList.contains("open")
            ? modalBackdrop
            : null;
      if (!container) return;
      const focusables = $$(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
        container
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (
        !e.shiftKey &&
        (document.activeElement === last || !container.contains(document.activeElement))
      ) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------- Vitrina en la portada ---------- */

  function syncFeaturedProductState() {
    const visual = $(".feature-visual");
    if (!visual) return;
    const product = getProduct(visual.dataset.detail);
    if (!product) return;

    const soldOut = syncSoldOutState(visual, product);
    visual.setAttribute(
      "aria-label",
      "Ver detalle de " + product.name + (soldOut ? " — Producto agotado" : "")
    );

    const addButton = $$(`[data-add="${product.id}"]`).find((button) =>
      button.closest(".bestia")
    );
    if (addButton) {
      addButton.disabled = soldOut;
      if (soldOut) addButton.textContent = "Agotado";
    }
  }

  function syncEditorialProductStates() {
    $$(".modelo[data-product]").forEach((item) => {
      const product = getProduct(item.dataset.product);
      if (!product) return;

      const soldOut = syncSoldOutState(item, product);
      if (!soldOut) return;

      item.setAttribute(
        "aria-label",
        item.getAttribute("aria-label") ||
          `${product.name} — Producto agotado`
      );
    });
  }

  function renderFeatured() {
    const grid = $("#featured-grid");
    if (!grid) return;
    // Cinco fichas, las mismas que categorías: con cuatro el carril horizontal
    // se quedaba corto y la sección caía a cuadrícula mientras la de al lado
    // seguía siendo galería.
    const featured = RH_PRODUCTS
      .filter(
        (p) =>
          p.availability !== "agotado" &&
          (p.tag === "top" || p.tag === "nuevo")
      )
      .slice(0, 5);
    featured.forEach((p, i) => grid.appendChild(productCard(p, i, "tile")));
    syncFeaturedProductState();
    syncEditorialProductStates();
  }

  window.RH = {
    $, $$,
    escapeHTML,
    formatUSD,
    getProduct,
    catLabel,
    waLink,
    productCard,
    addToCart,
    openCart,
    showToast,
    initReveals,
    unobserveReveals,
  };

  /* El acceso fijo de WhatsApp no puede sentarse encima de un CTA.
     Esa regla ya estaba escrita en `format-parity.css` de tres maneras
     distintas —oculto en seis de las siete páginas, encogido a 44px en
     vertical de pantalla baja, y apartado en la portada hasta el primer
     scroll por debajo de 340px—, pero todas eran aproximaciones por formato:
     adivinaban dónde caería el choque en lugar de mirarlo.

     Medido con la sección del producto protagonista en reposo (está fijada al
     viewport, así que esa es la postura en la que se lee, no un instante del
     scroll), el flotante caía encima del botón «Ver ficha» 22px a 568 de alto
     y 10px a 375x568, y eso era así desde antes de tocar nada.

     Aquí se mira de verdad: el `rootMargin` encoge la raíz del observador
     hasta dejarla del tamaño exacto del flotante, así que una fila de CTAs
     "interseca" sólo cuando de verdad se le echa encima. Mientras eso pasa,
     el flotante se aparta con el mismo `transform` que ya usaba la regla de
     los 340px —no una propiedad nueva—, así que `prefers-reduced-motion`
     sigue recortando la transición igual que antes.

     La caja del flotante se calcula desde `right`/`bottom`/tamaño y NO desde
     `getBoundingClientRect()`, porque cuando está apartado su rect ya lleva
     el `transform` dentro y mediría el sitio equivocado. */
  function initFlotanteSinTaparCTA() {
    const flotante = document.querySelector(".wa-float");
    // `.hero-ctas` son las dos filas de los heroes; `.map-cta` es el «Cómo
    // llegar» de la tarjeta de ubicación, que también es un CTA a pantalla
    // completa y al que el flotante se subía encima. Medido en reposo:
    //
    //   320x640  34px encima      375x667  17px encima
    //   320x667  23px encima      414x736  22px encima
    //   320x700   7px encima      360x640  28px encima
    //
    // En cuatro de esos seis, un toque en la esquina del botón se lo llevaba
    // el flotante en vez del botón.
    const filas = Array.prototype.slice.call(
      document.querySelectorAll(".hero-ctas, .map-card .map-cta")
    );
    if (!flotante || !filas.length || !("IntersectionObserver" in window)) {
      return;
    }

    const enTelefono = () =>
      window.matchMedia("(max-width: 899px) and (orientation: portrait)")
        .matches;

    const tocando = new Set();
    let observador = null;
    let puesto = false;

    // Sólo se escribe la clase cuando cambia de verdad: `classList.toggle`
    // reescribe el atributo aunque el resultado sea el mismo, y en esta casa
    // eso ya costó una tormenta de `ScrollTrigger.refresh` con un
    // MutationObserver escuchando.
    const pintar = () => {
      const toca = tocando.size > 0;
      if (toca === puesto) return;
      puesto = toca;
      document.body.classList.toggle("rh-cta-bajo-flotante", toca);
    };

    // Caja en reposo del flotante, a prueba de `transform`.
    const cajaFlotante = () => {
      const cs = getComputedStyle(flotante);
      const an = flotante.offsetWidth;
      const al = flotante.offsetHeight;
      const der = parseFloat(cs.right);
      const aba = parseFloat(cs.bottom);
      if (!an || !al || !isFinite(der) || !isFinite(aba)) {
        const r = flotante.getBoundingClientRect();
        return { arriba: r.top, dcha: r.right, abajo: r.bottom, izda: r.left };
      }
      const dcha = window.innerWidth - der;
      const abajo = window.innerHeight - aba;
      return { arriba: abajo - al, dcha, abajo, izda: dcha - an };
    };

    const rearmar = () => {
      if (observador) {
        observador.disconnect();
        observador = null;
      }
      tocando.clear();
      pintar();
      if (!enTelefono()) return;

      const c = cajaFlotante();
      const margen = [
        -Math.max(0, Math.round(c.arriba)),
        -Math.max(0, Math.round(window.innerWidth - c.dcha)),
        -Math.max(0, Math.round(window.innerHeight - c.abajo)),
        -Math.max(0, Math.round(c.izda)),
      ]
        .map((n) => n + "px")
        .join(" ");

      observador = new IntersectionObserver(
        (entradas) => {
          for (const e of entradas) {
            if (e.isIntersecting) {
              tocando.add(e.target);
            } else {
              tocando.delete(e.target);
            }
          }
          pintar();
        },
        { rootMargin: margen, threshold: 0 }
      );
      filas.forEach((f) => observador.observe(f));
    };

    rearmar();

    // El flotante cambia de tamaño y de esquina con el formato, así que la
    // raíz hay que recalcularla. Un solo temporizador, sin trabajo por scroll.
    let reloj = 0;
    const volverAArmar = () => {
      clearTimeout(reloj);
      reloj = setTimeout(rearmar, 180);
    };
    window.addEventListener("resize", volverAArmar, { passive: true });
    window.addEventListener("orientationchange", volverAArmar, {
      passive: true,
    });
  }

  /* ---------- Init ---------- */

  document.addEventListener("DOMContentLoaded", () => {
    initAsyncImages();
    injectGlobalUI();
    initHeader();
    initRoutePrefetch();
    initSamePageLinks();
    initLlegarArriba();
    initEvents();
    wireContactLinks();
    initStoreStatus();
    initMapConsent();
    renderFeatured();
    initFlotanteSinTaparCTA();
    renderCartUI(false);
    initReveals();
  });

  window.addEventListener("storage", (e) => {
    if (e.key !== CART_KEY) return;
    cart = loadCart();
    renderCartUI(false);
  });
})();
