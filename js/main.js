/* ==========================================================================
   Racing Hobbies Ecuador — Núcleo del sitio (v2)
   Header, menú móvil, carrito (localStorage), drawer, modal de producto,
   toasts, reveals y animaciones de interfaz.
   ========================================================================== */

(function () {
  "use strict";

  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Las animaciones decorativas no deben competir con el gesto de scroll en
  // equipos con poca memoria o pocos núcleos. Lenis y las pausas de lectura se
  // conservan; sólo se omiten capas visuales que el CSS ya sabe mostrar de
  // forma estática.
  const LOW_POWER_DEVICE =
    Number(navigator.deviceMemory || 8) <= 4 ||
    Number(navigator.hardwareConcurrency || 8) <= 4;
  // El scroll de un dedo ya tiene inercia y composición nativas. Las escenas
  // con scrub, parallax y lecturas de layout por frame se reservan para la
  // composición de escritorio; en pantalla táctil se usan reveals ligeros y
  // carriles que el navegador puede desplazar directamente.
  const MOBILE_VIEWPORT = window.matchMedia(
    "(max-width: 899px), (pointer: coarse)"
  ).matches;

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

  // Ancho real de la foto en la rejilla del catálogo, medido de 320 a 1920 px. Con
  // el valor general, el teléfono creía que la foto ocupaba toda la pantalla y
  // bajaba la de 640 px después de haber mostrado ya la de 480.
  const CARD_SIZES = "(max-width: 600px) calc(50vw - 47px), (max-width: 1100px) 28vw, 274px";

  function productImg(p, source, sizes) {
    const img = document.createElement("img");
    const asset = safeProductAsset(source || p.img);
    img.src = asset;
    if (/\.webp$/i.test(asset)) {
      img.srcset =
        asset.replace(/\.webp$/, "-320.webp") +
        " 320w, " +
        asset.replace(/\.webp$/, "-480.webp") +
        " 480w, " +
        asset.replace(/\.webp$/, "-640.webp") +
        " 640w, " +
        asset +
        (p.id === "tmaxx" ? " 600w" : " 800w");
    }
    img.sizes = sizes || "(max-width: 680px) 84vw, (max-width: 1100px) 44vw, 300px";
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
      if (window.rhLenis) {
        window.rhLenis.scrollTo(lockedScrollY, { immediate: true, force: true });
      }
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

  let cartPeekTimer = 0;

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
      // Al agregar, el carrito se asoma aunque la cabecera esté apartada.
      const header = $(".site-header");
      if (header) {
        header.classList.add("header-pide");
        window.clearTimeout(cartPeekTimer);
        cartPeekTimer = window.setTimeout(() => header.classList.remove("header-pide"), 2600);
      }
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
          <button class="qty-btn" type="button" data-qty="-1" data-id="${escapeHTML(p.id)}" aria-label="Reducir cantidad de ${escapeHTML(p.name)}, hay ${it.qty}">−</button>
          <span class="qty-val">${it.qty}</span>
          <button class="qty-btn" type="button" data-qty="1" data-id="${escapeHTML(p.id)}" aria-label="Aumentar cantidad de ${escapeHTML(p.name)}, hay ${it.qty}">+</button>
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

  /* La lista se vuelve a pintar con cada cambio y se llevaba el foco: quien usa
     teclado o lector volvía al principio. Sigue en la misma fila, en la
     anterior si era la última, o en «Cerrar» si ya no queda nada. */
  function focusCartRow(index, selector) {
    const rows = $$("#rh-cart-items .cart-item");
    const row = rows[Math.min(Math.max(index, 0), rows.length - 1)];
    const target = row ? $(selector, row) : $("#rh-cart-drawer [data-close-cart]");
    if (target) target.focus({ preventScroll: Boolean(row && index < rows.length) });
  }

  function buildOrderLink() {
    const lines = ["Hola, quisiera realizar el siguiente pedido:", ""];
    cart.forEach((it) => {
      const p = getProduct(it.id);
      if (!p) return;
      // Hay repuestos con nombres casi iguales: el código dice cuál es.
      const code = p.code ? ` (código ${p.code})` : "";
      lines.push(`- ${it.qty} × ${p.name}${code}: ${formatUSD(p.price * it.qty)}`);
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
    setProductName(title, p.name);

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

    // La vista rápida no enlazaba a la página del producto, que es donde
    // están la garantía, las preguntas y los modelos relacionados.
    const full = document.createElement("a");
    full.className = "modal-full";
    full.href = "/productos/" + p.id;
    full.textContent = "Ver ficha completa";

    body.append(cat, title, desc, specs, full, foot);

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

  // «T-Maxx», «TT-02» o «E-flite» se partían por el guion al final de línea.
  // Van en un `span` que no admite salto; el texto sigue siendo el mismo.
  function setProductName(el, name) {
    el.textContent = "";
    String(name).split(/(\b[A-Z][A-Za-z0-9]{0,3}-[A-Za-z0-9]{1,6}\b)/).forEach((part, i) => {
      if (!part) return;
      if (i % 2 === 0) {
        el.appendChild(document.createTextNode(part));
        return;
      }
      const span = document.createElement("span");
      span.className = "nb";
      span.textContent = part;
      el.appendChild(span);
    });
  }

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
    media.appendChild(productImg(p, null, dark ? null : CARD_SIZES));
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
    setProductName(nameBtn, p.name);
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

  /* ---------- Coreografía: escalonar reveals en grupos ---------- */

  function initStagger() {
    // Cualquier contenedor con 3+ hijos directos .reveal se revela en cascada.
    $$("section, div, ul").forEach((group) => {
      const kids = Array.from(group.children).filter((c) =>
        c.classList.contains("reveal")
      );
      if (kids.length < 3) return;
      kids.forEach((el, i) => {
        el.style.setProperty("--d", Math.min(i * 0.07, 0.42) + "s");
      });
    });
  }

  /* ---------- Animaciones de aparición ---------- */

  let revealObserver = null;

  function initReveals() {
    const els = $$(".reveal:not(.in), .statement:not(.in), .hero-script:not(.in)");
    if (REDUCED) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              revealObserver.unobserve(e.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
      );
    }
    els.forEach((el) => revealObserver.observe(el));
    collectScrollReveals();
    initMobileTrackReveals();
  }

  /* En escritorio las galerías horizontales se recorren dentro de una escena
     controlada por ScrollTrigger. En móvil pasan a ser carriles nativos: si
     cada tarjeta espera a entrar individualmente en el viewport, el usuario
     puede encontrar una tarjeta transparente durante el primer gesto lateral.
     Al entrar la sección preparamos el carril completo una sola vez. Mantiene
     la entrada vertical de la sección, pero el desplazamiento horizontal queda
     siempre listo y no añade trabajo al scroll. */
  function initMobileTrackReveals() {
    if (!MOBILE_VIEWPORT) return;
    const tracks = $$('[data-lando-htrack]');
    if (!tracks.length) return;

    const revealTrack = (track) => {
      $$(".reveal:not(.in)", track).forEach((item) => {
        item.classList.add("in");
        item.style.setProperty("--rv", "1");
        if (revealObserver) revealObserver.unobserve(item);
      });
    };

    // Estas fichas las desplaza una escena fijada y no llegan al viewport con
    // un scroll vertical normal. Esperar al IntersectionObserver podía dejarlas
    // transparentes durante todo el recorrido, que parecía una tarjeta extra
    // vacía. El movimiento propio del carril mantiene la entrada en profundidad.
    tracks.forEach(revealTrack);
  }

  /* ---------- Aparición conducida por el scroll ----------
     Antes cada `.reveal` era una transición CSS de duración fija que se
     disparaba al entrar en pantalla: alargarla no la hacía "durar más
     mientras scrolleas", sólo la hacía tardar más en aparecer, y si bajabas
     rápido te la perdías entera.

     Aquí el progreso NO depende del reloj sino de dónde está la pieza en la
     pantalla: `--rv` va de 0 a 1 mientras su borde superior recorre el tramo
     entre el 94% y el 60% del alto del viewport. La animación avanza a tu
     ritmo, se puede parar a medias y retroceder; nunca "se pasa rápido" ni
     te deja esperando delante de un hueco en blanco.

     `opacity` y `translate` quedan FUERA de la lista de `transition` (ver
     el bloque V51 del CSS) para que sigan a `--rv` fotograma a fotograma;
     `transform` se reserva para el hover, que conserva su curva de 0.72s. */

  const REVEAL_START = 0.94; // el borde superior entra por aquí (× alto de pantalla)
  const REVEAL_END = 0.6;    // y aquí la pieza ya está totalmente asentada
  let scrollRevealItems = [];
  let scrollRevealActive = [];
  let scrollRevealFrame = null;
  let scrollRevealOn = false;
  let scrollRevealObserver = null;
  const scrollRevealActiveSet = new Set();
  // Medidas y valores de la pasada anterior. Se reaprovechan los mismos arrays
  // para no generar basura en cada frame del ticker.
  const scrollRevealTops = [];
  const scrollRevealValues = new WeakMap();
  let lastRevealScroll = -1;
  let lastRevealVh = -1;
  let lastRevealDoc = -1;

  function collectScrollReveals() {
    if (!scrollRevealOn) return;
    scrollRevealItems = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      scrollRevealActive = scrollRevealItems;
      return;
    }

    if (!scrollRevealObserver) {
      // Sólo las piezas que pueden aparecer durante el siguiente gesto se
      // miden por frame. En portada evita leer el layout de todas las tarjetas
      // y secciones, incluso cuando están varios pantallazos lejos.
      scrollRevealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) scrollRevealActiveSet.add(entry.target);
            else scrollRevealActiveSet.delete(entry.target);
          });
          scrollRevealActive = Array.from(scrollRevealActiveSet);
          lastRevealScroll = -1;
          queueScrollReveals();
        },
        { rootMargin: "55% 0px 55% 0px" }
      );
    }

    scrollRevealObserver.disconnect();
    scrollRevealActiveSet.clear();
    scrollRevealActive = [];
    scrollRevealItems.forEach((item) => scrollRevealObserver.observe(item));
  }

  /* Esto corre en CADA frame del ticker de GSAP, así que el coste se nota. Tres
     detalles evitan que el navegador rehaga el layout una vez por pieza:
     - si la página está quieta y el documento mide lo mismo, ninguna medida
       puede haber cambiado y el frame se salta entero;
     - primero se mide todo y sólo después se escribe (alternarlo obligaba a un
       recálculo síncrono en cada vuelta del bucle);
     - no se reescribe un valor idéntico al anterior, que invalidaría el estilo
       sin mover un solo píxel.
     Los valores de `--rv` y el momento en que se aplican son los mismos: la
     animación no cambia, sólo el trabajo que cuesta pintarla. */
  let scrollRevealDocTops = new WeakMap();
  let scrollRevealDocBottoms = new WeakMap();

  function paintScrollReveals(options) {
    scrollRevealFrame = null;
    // GSAP y requestAnimationFrame pasan su tiempo actual como argumento. Sólo
    // el arranque pide explícitamente la pasada completa; de otro modo ese
    // número convertiría por accidente todos los reveals en activos.
    const forceAll = options === true;
    const items = forceAll ? scrollRevealItems : scrollRevealActive;
    const total = items.length;
    if (!total) return;

    const vh = window.innerHeight || 1;
    const y = window.scrollY;
    const doc = docHeight();
    if (y === lastRevealScroll && vh === lastRevealVh && doc === lastRevealDoc) return;
    // Si el documento cambió de alto (fuentes, escenas fijadas), las
    // posiciones guardadas ya no valen y habría piezas que nunca aparecen.
    if (doc !== lastRevealDoc) {
      scrollRevealDocTops = new WeakMap();
      scrollRevealDocBottoms = new WeakMap();
    }
    lastRevealScroll = y;
    lastRevealVh = vh;
    lastRevealDoc = doc;

    const from = vh * REVEAL_START;
    const span = vh * (REVEAL_START - REVEAL_END) || 1;

    // 1. Sólo medidas con caché de coordenadas de documento para evitar layout thrashing.
    for (let i = 0; i < total; i++) {
      const el = items[i];
      let docTop = scrollRevealDocTops.get(el);
      let docBottom = scrollRevealDocBottoms.get(el);
      if (docTop === undefined || forceAll) {
        const rect = el.getBoundingClientRect();
        docTop = rect.top + y;
        docBottom = rect.bottom + y;
        scrollRevealDocTops.set(el, docTop);
        scrollRevealDocBottoms.set(el, docBottom);
      }
      const top = docTop - y;
      const bottom = docBottom - y;
      scrollRevealTops[i] =
        bottom < -240 || top > vh + 240 ? null : top;
    }

    // 2. Sólo escrituras.
    for (let i = 0; i < total; i++) {
      const top = scrollRevealTops[i];
      if (top === null) continue;
      const el = items[i];
      let p = (from - top) / span;
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      const value = p.toFixed(4);
      if (scrollRevealValues.get(el) !== value) {
        scrollRevealValues.set(el, value);
        el.style.setProperty("--rv", value);
      }
      // `.in` sigue gobernando los acentos que se dibujan una vez (la línea
      // del kicker, el subrayado del titular). Se enciende en cuanto la pieza
      // asoma, para que vayan en el mismo gesto y no con dos tiempos.
      if (p > 0 && !el.classList.contains("in")) el.classList.add("in");
    }
  }

  // Repintado forzado: lo usan los eventos que sí pueden mover las piezas sin
  // que cambie el scroll (redimensionar, `load`, rehacer la lista).
  function repaintScrollReveals() {
    lastRevealScroll = -1;
    paintScrollReveals(true);
  }

  function queueScrollReveals() {
    if (scrollRevealFrame) return;
    scrollRevealFrame = requestAnimationFrame(paintScrollReveals);
  }

  function initScrollReveals() {
    // Es la clase `.in` la que termina de mostrar los bloques `.reveal`. Sin
    // esto se quedan a media opacidad para siempre, que era lo que hacía que
    // la página pareciera cargada a medias en el teléfono.
    if (REDUCED || LOW_POWER_DEVICE || MOBILE_VIEWPORT) return;
    scrollRevealOn = true;
    collectScrollReveals();
    if (!scrollRevealItems.length) {
      scrollRevealOn = false;
      return;
    }
    // Se pinta ANTES de declarar el modo: si algo fallara aquí, la clase no
    // llega a ponerse y el sitio se queda con las transiciones de siempre en
    // vez de con todo invisible esperando un `--rv` que nadie escribe.
    paintScrollReveals(true);
    document.documentElement.classList.add("rh-scroll-reveal");

    // El scroll suave lo mueve Lenis dentro del ticker de GSAP: engancharse
    // ahí da un valor por fotograma ya sincronizado. Sin GSAP se cae al
    // evento de scroll con rAF, que es el patrón del resto del archivo.
    if (window.gsap && window.gsap.ticker) {
      window.gsap.ticker.add(paintScrollReveals);
    } else {
      window.addEventListener("scroll", queueScrollReveals, { passive: true });
    }
    window.addEventListener("resize", repaintScrollReveals, { passive: true });
    window.addEventListener("load", repaintScrollReveals);
  }

  function unobserveReveals(container) {
    if (!revealObserver || !container) return;
    $$(".reveal", container).forEach((el) => revealObserver.unobserve(el));
  }

  /* ---------- Titular de portada ---------- */

  function initStatement() {
    $$(".statement").forEach((statement) => {
      $$(".w", statement).forEach((word, index) => {
        word.style.setProperty("--wd", (0.08 + index * 0.055).toFixed(3) + "s");
      });
    });
  }

  /* ---------- Profundidad editorial ---------- */

  function initParallax() {
    if (REDUCED || LOW_POWER_DEVICE || MOBILE_VIEWPORT) return;
    const elements = $$("[data-plx]");
    if (elements.length === 0) return;
    let ticking = false;
    // El factor no cambia nunca: se resuelve una vez y no en cada frame.
    const factors = elements.map(
      (element) => Number.parseFloat(element.dataset.plx) || 0.2
    );
    const centers = [];
    const values = [];
    let docGeometry = null;

    const measureGeometry = () => {
      const currentScroll = window.scrollY;
      docGeometry = elements.map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          docCenter: rect.top + currentScroll + rect.height / 2,
          halfHeight: rect.height / 2,
        };
      });
    };

    window.addEventListener("resize", () => { docGeometry = null; }, { passive: true });
    window.addEventListener("load", () => { docGeometry = null; });

    // Medición desacoplada del DOM para evitar reflows síncronos en cada frame de scroll.
    function update() {
      const viewportHeight = window.innerHeight;
      const currentScroll = window.scrollY;
      if (!docGeometry) measureGeometry();

      for (let i = 0; i < elements.length; i++) {
        const geo = docGeometry[i];
        const center = geo.docCenter - currentScroll;
        const top = center - geo.halfHeight;
        const bottom = center + geo.halfHeight;
        centers[i] =
          bottom < -120 || top > viewportHeight + 120
            ? null
            : center;
      }
      for (let i = 0; i < elements.length; i++) {
        const center = centers[i];
        if (center === null) continue;
        const progress = (center - viewportHeight / 2) / viewportHeight;
        const value = (progress * factors[i] * -38).toFixed(1) + "px";
        if (values[i] === value) continue;
        values[i] = value;
        elements[i].style.setProperty("--plx-y", value);
      }
      ticking = false;
    }

    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  /* ---------- Tilt del producto protagonista (botón accionable) ---------- */

  function initTilt() {
    if (REDUCED || !window.matchMedia("(pointer: fine)").matches) return;
    $$("[data-tilt]").forEach((element) => {
      let frame = null;
      let rect = null;
      element.addEventListener("pointerenter", () => {
        rect = element.getBoundingClientRect();
      });
      element.addEventListener("pointermove", (event) => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          if (!rect) rect = element.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          element.style.transform =
            "perspective(1200px) rotateX(" + (-y * 4).toFixed(2) +
            "deg) rotateY(" + (x * 5.5).toFixed(2) +
            "deg) translateY(-4px)";
          frame = null;
        });
      });
      element.addEventListener("pointerleave", () => {
        rect = null;
        element.style.transform = "";
      });
    });
  }

  /* ---------- Apertura cinematográfica ---------- */

  function markMotionReady() {
    document.documentElement.classList.add("rh-motion-ready");
  }

  function initLoader() {
    const loader = document.getElementById("rh-loader");
    if (!loader) {
      markMotionReady();
      return;
    }
    // `apertura.js` ya decidió en la cabecera, antes del primer pintado.
    const turn = window.RHApertura;
    if (REDUCED || !turn || !turn.take()) {
      document.documentElement.classList.remove("rh-intro-wait");
      document.body.classList.add("rh-intro-complete");
      loader.remove();
      markMotionReady();
      if (!REDUCED) document.documentElement.classList.add("rh-hero-ready");
      return;
    }
    document.documentElement.classList.add("rh-intro-lock");
    document.body.classList.add("rh-intro-running");

    /* Las tres fases van encadenadas al final REAL de la coreografía, no a un
       reloj aparte. Antes eran `setTimeout(1820/2480/3200)` contados desde
       `DOMContentLoaded`, mientras las animaciones CSS corrían desde el primer
       pintado: dos relojes distintos que se separaban tanto como tardase el
       arranque. Medido en móvil, entre el final del semáforo y el relevo
       quedaba medio segundo largo de pantalla negra sin nada; y como el hueco
       depende de la red y del equipo, en un móvil lento crecía sin tope.

       Aquí el relevo arranca cuando la marca termina su salida — la última
       pieza en moverse — y cada fase dura exactamente lo que declara el CSS,
       leído del CSS. Los dos relojes ya no pueden separarse porque ahora sólo hay uno. */

    const mark = loader.querySelector(".rh-start-mark");

    const toMs = (value) => {
      const part = String(value || "").trim();
      const n = parseFloat(part) || 0;
      return /ms$/.test(part) ? n : n * 1000;
    };

    // Duración declarada en CSS de una transición, para no repetir el número
    // aquí y que un retoque de diseño deje la mitad del relevo desincronizada.
    const transitionMs = (el, pseudo) => {
      const cs = window.getComputedStyle(el, pseudo || null);
      return String(cs.transitionDuration || "0s")
        .split(",")
        .reduce((max, part) => Math.max(max, toMs(part)), 0);
    };

    // Lo que le queda por delante a la coreografía, preguntado a las propias
    // animaciones. Si el hilo principal se atasca y la línea de tiempo se
    // retrasa, este número crece solo: el relevo espera en vez de cortar.
    const choreographyLeft = () => {
      if (!mark || !mark.getAnimations) return 2200;
      let left = 0;
      for (const animation of mark.getAnimations()) {
        const timing = animation.effect && animation.effect.getComputedTiming
          ? animation.effect.getComputedTiming()
          : null;
        if (!timing || timing.endTime == null) continue;
        left = Math.max(left, timing.endTime - (animation.currentTime || 0));
      }
      return left;
    };

    let phase = 0;
    let guard = null;
    const at = (ms, fn) => {
      window.clearTimeout(guard);
      guard = window.setTimeout(fn, Math.max(0, ms));
    };

    const complete = () => {
      if (phase > 2) return;
      phase = 3;
      window.clearTimeout(guard);
      document.documentElement.classList.remove("rh-intro-lock", "rh-intro-wait");
      document.body.classList.remove("rh-intro-running", "rh-intro-reveal", "rh-intro-release");
      document.body.classList.add("rh-intro-complete");
      loader.remove();
      markMotionReady();
      // Esta clase se añade DESPUÉS de retirar el velo. Así la entrada de
      // móvil se ve realmente, en vez de terminar detrás del loader.
      document.documentElement.classList.add("rh-hero-ready");
      runMotionLayer();
      if (turn.done) turn.done();
    };

    const release = () => {
      if (phase > 1) return;
      phase = 2;
      // Una sola clase, puesta una vez y nunca retirada: es lo que dispara la
      // entrada del hero (capa V61 del CSS). Va en `<html>` a propósito, para
      // que las clases de fase que entran y salen de `<body>` no puedan volver
      // a resolver —y por tanto reiniciar— la entrada a mitad de camino.
      document.documentElement.classList.add("rh-hero-in");
      document.body.classList.add("rh-intro-release");
      at(transitionMs(loader) + 60, complete);
    };

    const handoff = () => {
      if (phase > 0) return;
      phase = 1;
      // El negro entra por encima de la escena. A partir de aquí no se ve nada
      // de lo que pase debajo, así que es el hueco donde montar la capa de
      // movimiento: su reflow queda tapado y el hero aparece ya asentado.
      document.body.classList.add("rh-intro-reveal");
      const blackout = transitionMs(loader, "::before");
      const blackoutStart = performance.now();
      // Un frame de margen para que el fundido llegue al compositor antes de
      // que el hilo principal se ocupe: así el negro entra aunque el montaje
      // de las escenas tarde.
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          runMotionLayer();
          // La cortina no se levanta hasta que las escenas están montadas y
          // medidas. Si el montaje termina antes de que el negro acabe de
          // entrar, se espera a que acabe; si tarda más, se sigue en cuanto
          // pueda. En los dos casos el hero aparece ya compuesto, sin que nada
          // se recoloque a la vista.
          const left = blackout - (performance.now() - blackoutStart);
          at(Math.max(80, left), release);
        });
      });
      at(blackout + 900, release);
    };

    if (mark) {
      mark.addEventListener("animationend", (event) => {
        if (/launch/i.test(event.animationName)) handoff();
      });
    }

    // La marca vuela hasta el centro real del logo de la portada, medido en
    // este equipo, en vez de a unas coordenadas calculadas para cada formato.
    const aimMark = () => {
      const target = document.querySelector(".hero-machine-stage");
      if (!mark || !target) return;
      const to = target.getBoundingClientRect();
      if (!to.width || !to.height) return;
      mark.style.setProperty("--dx", (to.left + to.width / 2 - mark.offsetLeft).toFixed(1) + "px");
      mark.style.setProperty("--dy", (to.top + to.height / 2 - mark.offsetTop).toFixed(1) + "px");
    };

    // Hasta aquí la escena está quieta en su primer cuadro. Quitar la espera es
    // lo único que la pone en marcha, así que la animación CSS y el relevo
    // comparten salida pase lo que pase con la red.
    let started = false;
    const start = () => {
      if (started || phase > 0) return;
      started = true;
      window.scrollTo(0, 0);
      aimMark();
      document.documentElement.classList.remove("rh-intro-wait");
      // Respaldo: si el nombre de la animación cambia o el evento no llega, el
      // relevo se dispara igualmente en cuanto la coreografía debería haber
      // terminado. Y un tope duro para que la apertura no pueda colgarse.
      at(choreographyLeft() + 260, handoff);
      window.setTimeout(complete, 7000);
    };

    // Un logo que no llega o no se puede leer no detiene la apertura para
    // siempre: pasado el tope se abre la cortina directamente, sin una escena
    // a medias.
    const decoded = (img) => {
      if (!img) return Promise.resolve();
      return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
    };
    const visible = () => new Promise((resolve) => {
      if (document.visibilityState !== "hidden") {
        resolve();
        return;
      }
      const check = () => {
        if (document.visibilityState === "hidden") return;
        document.removeEventListener("visibilitychange", check);
        resolve();
      };
      document.addEventListener("visibilitychange", check);
    });
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : null;
    const ready = Promise.all([
      decoded(mark),
      decoded(document.querySelector(".hero-brand-visual")),
      fonts,
    ]);
    const limit = new Promise((resolve) => window.setTimeout(resolve, 3000));
    Promise.race([ready, limit]).then(visible).then(() => {
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
        if (mark && mark.complete && mark.naturalWidth) start();
        else handoff();
      }));
    });
  }

  /* ---------- Cuándo se monta la capa de movimiento ----------
     `initLando`, `initLandoExperience` e `initReferenceParityMotion` son con
     diferencia lo más caro del arranque: 349 ms de los 467 que ocupa entero el
     `DOMContentLoaded` (medido con CPU ×4 sobre un viewport de teléfono).

     Ese bloque caía justo encima de los primeros fotogramas de la apertura, y
     ahí está el fallo de raíz: mientras el hilo principal está ocupado el
     navegador no pinta NADA, y la línea de tiempo que gobierna las animaciones
     CSS sólo avanza cuando hay fotograma. Medido con `getAnimations()`, el
     semáforo seguía marcando `currentTime = 0` casi 700 ms después de haber
     arrancado: no iba lento, estaba congelado. Al descongelarse, las cinco
     luces aparecían ya encendidas de golpe y la secuencia escalonada se perdía
     entera. No era cuestión de qué propiedad se anima, sino de que no había
     fotogramas donde animarla.

     Mientras la apertura corre, la página está bloqueada (`rh-intro-lock`) y
     estas tres funciones sólo sirven al scroll, así que no hacen falta todavía.
     Se montan al retirarse la cortina, con la maquetación ya asentada — que
     además es el momento correcto para medirla. Si no hay apertura (visita
     repetida, movimiento reducido) el orden es exactamente el de siempre. */
  let motionLayerStarted = false;

  function runMotionLayer() {
    if (motionLayerStarted) return;
    motionLayerStarted = true;
    initLando();
    initSmoothScrollAndPauses();
    initLandoExperience();
    initReferenceParityMotion();
  }

  function startMotionLayer() {
    if (!document.body.classList.contains("rh-intro-running")) {
      runMotionLayer();
      return;
    }
    // El cierre lo garantiza `initLoader`. Montar esta capa por reloj aparte
    // caía en mitad de la animación cuando el logo tardaba en llegar.
  }

  /* ---------- (Retirado) Magnetic hover en CTAs primarios ----------
     El seguimiento del cursor competía con el lift/press del hover y hacía que
     los botones "siguieran" el puntero de forma inconsistente. El hover/press
     ahora es puramente CSS, unificado y limpio (bloque BOTONES v9). */
  function initMagnetic() {}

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

  /* ---------- Atmósfera de circuito y líneas de meta por sección ---------- */

  function initRacingAtmosphere() {
    const main = $("main");
    if (!main) return;

    // Normaliza los separadores históricos y genera una línea de meta en cada
    // cambio de sector. Así cualquier sección futura queda cubierta también.
    Array.from(main.children)
      .filter((child) =>
        child.classList.contains("checkers") ||
        child.classList.contains("race-divider")
      )
      .forEach((divider) => divider.remove());

    const sections = Array.from(main.children).filter(
      (child) => child.tagName === "SECTION"
    );

    const createFinishLine = () => {
      const divider = document.createElement("div");
      divider.className = "race-divider race-divider-full";
      divider.setAttribute("aria-hidden", "true");
      divider.append(
        document.createElement("span"),
        document.createElement("i")
      );
      return divider;
    };

    sections.forEach((section, index) => {
      section.classList.add("race-sector");
      section.dataset.raceSector = String(index + 1).padStart(2, "0");

      if (index > 0) {
        main.insertBefore(createFinishLine(), section);
      }

      // La textura del sector ya no la pinta el `background-image` de la
      // sección sino esta capa, que sí puede fundirse. Ver el bloque V64 del
      // CSS: `background-image` no admite transición, así que mientras el arte
      // viviera ahí no había forma de que entrara suave.
      if (!$(".race-art", section)) {
        const art = document.createElement("div");
        art.className = "race-art";
        art.setAttribute("aria-hidden", "true");
        section.prepend(art);
      }

      if (!$(".race-atmosphere", section)) {
        const atmosphere = document.createElement("div");
        atmosphere.className = "race-atmosphere";
        atmosphere.setAttribute("aria-hidden", "true");
        section.prepend(atmosphere);
      }

    });

    if (sections.length > 0) {
      main.appendChild(createFinishLine());
    }

    initAtmosphereLoading(sections);

    if (REDUCED || !("IntersectionObserver" in window)) {
      sections.forEach((section) => section.classList.add("race-sector-live"));
    } else {
      const sectorObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("race-sector-live");
            }
          });
        },
        { threshold: 0.12, rootMargin: "-8% 0px -8% 0px" }
      );
      sections.forEach((section) => sectorObserver.observe(section));
    }

    if (REDUCED || !window.matchMedia("(pointer:fine)").matches) return;
    let pointerFrame = null;
    let pendingPointer = null;
    let activeCard = null;
    let activeRect = null;

    const clearActiveCard = () => {
      activeCard = null;
      activeRect = null;
    };
    window.addEventListener("scroll", clearActiveCard, { passive: true });
    window.addEventListener("resize", clearActiveCard, { passive: true });

    document.addEventListener("pointermove", (event) => {
      pendingPointer = event;
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        const ptr = pendingPointer;
        if (!ptr) {
          pointerFrame = null;
          return;
        }
        if (activeCard && activeCard.contains(ptr.target)) {
          if (!activeRect) activeRect = activeCard.getBoundingClientRect();
          const x = ((ptr.clientX - activeRect.left) / activeRect.width) * 100;
          const y = ((ptr.clientY - activeRect.top) / activeRect.height) * 100;
          activeCard.style.setProperty("--race-x", x.toFixed(1) + "%");
          activeCard.style.setProperty("--race-y", y.toFixed(1) + "%");
          pointerFrame = null;
          return;
        }

        const target = ptr.target && ptr.target.closest
          ? ptr.target.closest(".prod-card, .tile, .collage-item:not(.static-story-visual), .deck-card")
          : null;
        if (target) {
          activeCard = target;
          activeRect = target.getBoundingClientRect();
          const x = ((ptr.clientX - activeRect.left) / activeRect.width) * 100;
          const y = ((ptr.clientY - activeRect.top) / activeRect.height) * 100;
          target.style.setProperty("--race-x", x.toFixed(1) + "%");
          target.style.setProperty("--race-y", y.toFixed(1) + "%");
        } else {
          clearActiveCard();
        }
        pointerFrame = null;
      });
    }, { passive: true });
  }

  /* ---------- Carga asíncrona de imágenes ----------
     Los fondos de atmósfera son CSS (`background-image`), y el navegador no
     les aplica lazy loading: sin esto la portada descarga ~870 KB de textura
     en el primer paint y compite con el héroe. Aquí cada sector espera a
     acercarse al viewport, precarga su arte fuera del hilo principal y sólo
     entonces recibe la clase que activa el fondo en CSS. */

  const SAVE_DATA = (() => {
    const c = navigator.connection;
    if (!c) return false;
    return Boolean(c.saveData) || /^(slow-)?2g$/.test(c.effectiveType || "");
  })();

  // Debe invocarse con `window` como receptor: desligada, Chrome la rechaza
  // con "Illegal invocation".
  const idle = window.requestIdleCallback
    ? (fn) => window.requestIdleCallback(fn)
    : (fn) => window.setTimeout(fn, 200);

  // Descarga una imagen a la caché del navegador sin tocar el DOM. Resuelve al
  // dispararse `load`: no se usa img.decode() porque en una imagen que no está
  // insertada en el documento Chrome deja esa promesa pendiente para siempre y
  // el precargado no terminaría nunca.
  const imageCache = new Map();

  function preloadImage(src) {
    if (!src) return Promise.reject(new Error("sin src"));
    const cached = imageCache.get(src);
    if (cached) return cached;

    const task = new Promise((resolve, reject) => {
      const img = new Image();
      // `load` sólo dice que los bytes están. Pintar exige además descodificar,
      // y eso corre en el renderizador cuando le toca: medido en la navegación
      // a catálogo, la textura tardaba ~600 ms más en aparecer que en abrirse
      // la compuerta `.atmo-on`, así que salía a destiempo y fuera del velo que
      // debía cubrir ese cambio. Esperando aquí a `decode()`, el primer pintado
      // que usa la imagen es inmediato y el relevo queda tapado.
      img.addEventListener(
        "load",
        () => {
          if (typeof img.decode !== "function") {
            resolve(img);
            return;
          }
          img.decode().then(
            () => resolve(img),
            () => resolve(img)
          );
        },
        { once: true }
      );
      img.addEventListener("error", () => reject(new Error(src)), { once: true });
      img.src = src;
    });

    imageCache.set(src, task);
    task.catch(() => imageCache.delete(src));
    return task;
  }

  // Cola con concurrencia limitada: dos descargas a la vez dejan ancho de banda
  // libre para el producto visible en lugar de saturar la conexión.
  const preloadQueue = [];
  let preloadActive = 0;

  function queuePreload(src) {
    return new Promise((resolve, reject) => {
      preloadQueue.push({ src, resolve, reject });
      drainPreloadQueue();
    });
  }

  function drainPreloadQueue() {
    while (preloadActive < 2 && preloadQueue.length) {
      const job = preloadQueue.shift();
      preloadActive += 1;
      const release = () => {
        preloadActive -= 1;
        drainPreloadQueue();
      };
      preloadImage(job.src).then(
        (img) => { release(); job.resolve(img); },
        (err) => { release(); job.reject(err); }
      );
    }
  }

  // Extrae la URL de `--sector-art` / `--section-art`, declaradas en el CSS
  // como `url("../assets/…")` y por tanto relativas a la carpeta css/.
  function sectorArtURL(section) {
    const style = getComputedStyle(section);
    const raw =
      style.getPropertyValue("--sector-art") ||
      style.getPropertyValue("--section-art");
    const match = /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(raw.trim());
    if (!match) return "";
    // Safari devuelve la ruta con los signos escapados (`..\/assets\/x\.webp`):
    // sin quitar esas barras se pide una dirección que no existe.
    const path = match[1].replace(/\\(.)/g, (_, char) => char);
    try {
      return new URL(path, new URL("/css/", document.baseURI)).href;
    } catch {
      return "";
    }
  }

  function initAtmosphereLoading(sections) {
    // Con ahorro de datos la atmósfera es puro adorno: se omite y cada sección
    // se queda con su degradado.
    if (SAVE_DATA) return;

    const activate = (section) => {
      const src = sectorArtURL(section);
      if (!src) return;
      queuePreload(src).then(
        () => section.classList.add("atmo-on"),
        () => section.classList.add("atmo-failed")
      );
    };

    if (!("IntersectionObserver" in window)) {
      idle(() => sections.forEach(activate));
      return;
    }

    // El primer sector siempre está sobre el pliegue: esperar al observador
    // sólo le añadiría latencia.
    const [first, ...rest] = sections;
    if (first) activate(first);

    // 800 px de margen: el arte termina de descargar antes de que la sección
    // entre en pantalla, así que nunca se ve aparecer a medias.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          activate(entry.target);
        });
      },
      { rootMargin: "800px 0px" }
    );
    rest.forEach((section) => observer.observe(section));
  }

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

    const gallery = document.createElement("div");
    gallery.className = "rh-nav-gallery";
    // Previews editoriales: cada imagen representa la sección que activa.
    // Se mantienen en WebP reducido para que el panel siga abriendo rápido.
    const navShots = [
    ["/assets/img/menu-catalog.webp?v=4", "Selección de modelos RC de catálogo"],
    ["/assets/img/menu-service.webp?v=4", "Técnico ajustando el chasis de un auto RC"],
    ["/assets/img/menu-about.webp?v=9", "Rincón del taller de Racing Hobbies con autos RC y logo de la marca"],
    ["/assets/img/menu-contact.webp?v=4", "Cliente contactando a Racing Hobbies desde su teléfono"],
    ];
    navShots.forEach(([src, alt], index) => {
      const shot = document.createElement("div");
      shot.className = "rh-nav-shot";
      shot.dataset.navPreview = String(index);
      const img = document.createElement("img");
      img.dataset.src = src;
      img.alt = alt;
      img.width = 640;
      img.height = 800;
      img.loading = "lazy";
      img.decoding = "async";
      shot.appendChild(img);
      gallery.appendChild(shot);
    });

    // El panel está fuera de pantalla pero maquetado, y ahí `loading="lazy"`
    // no salva nada: el navegador bajaba las cuatro fotos —240 KB— durante la
    // carga inicial aunque nadie llegara a abrir el menú. Nacen sin `src` y se
    // piden al primer gesto de intención sobre el botón, con los 460 ms de la
    // apertura por delante para taparlas. Abrir el menú las pide también, por
    // si no hubo gesto previo o si el ahorro de datos frenó el adelanto.
    const navShotImages = $$("img", gallery);
    let navShotsWarmed = false;
    const warmNavShots = () => {
      if (navShotsWarmed) return;
      navShotsWarmed = true;
      navShotImages.forEach((img) => {
        const src = img.dataset.src;
        if (!src) return;
        delete img.dataset.src;
        // `trackImage` ya la marcó cuando todavía no tenía origen, y con una
        // imagen vacía se dio por completa. Se le quita la marca para que al
        // asignar el origen recupere su fundido de entrada.
        delete img.dataset.asyncImg;
        // Nació diferida para que el navegador no la pidiera durante la carga.
        // Ahora la queremos ya: dentro de un panel fuera de pantalla, una
        // imagen `lazy` no se descarga por mucho que reciba un origen.
        img.loading = "eager";
        img.src = src;
        trackImage(img);
      });
    };
    const warmNavShotsAhead = () => {
      if (!SAVE_DATA) warmNavShots();
    };
    menuBtn.addEventListener("pointerenter", warmNavShotsAhead, { once: true });
    menuBtn.addEventListener("pointerdown", warmNavShotsAhead, { once: true });
    menuBtn.addEventListener("focus", warmNavShotsAhead, { once: true });

    const content = document.createElement("div");
    content.className = "rh-nav-content";
    const eyebrow = document.createElement("p");
    eyebrow.className = "rh-nav-eyebrow";
    eyebrow.innerHTML = "<span>Racing Hobbies</span><span> - </span><span>Quito, EC</span>";
    // El horario en vivo también en el menú: `initStoreStatus` lo rellena.
    const status = document.createElement("p");
    status.className = "store-status rh-nav-status";
    status.dataset.storeStatus = "";
    status.textContent = "Consulta el horario";
    const links = document.createElement("nav");
    links.className = "rh-nav-links";
    links.setAttribute("aria-label", "Páginas");

    sourceLinks.forEach((source, index) => {
      const link = document.createElement("a");
      const label = source.textContent.trim();
      link.className = "rh-nav-link";
      link.href = source.href;
      link.dataset.navPreview = index === 0 ? "all" : String((index - 1) % 4);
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
      '<a href="/guias">Guías RC</a>' +
      '<a href="https://www.instagram.com/racinghobbies/" target="_blank" rel="noopener noreferrer">Instagram</a>' +
      '<a href="https://www.tiktok.com/@racinghobbies" target="_blank" rel="noopener noreferrer">TikTok</a>' +
      '<a data-wa-link target="_blank" rel="noopener noreferrer">WhatsApp</a>';
    // El panel lo construye el JavaScript, así que aquí no hace falta —ni
    // conviene— repetir el número a mano: el único que lo hacía se quedó
    // atrás cuando cambió el celular de la tienda y apuntaba a otra línea.
    // `wireContactLinks` rellena el href desde `RH_CONFIG`, la misma fuente
    // que el resto del sitio.

    content.append(eyebrow, status, links, meta);
    panel.append(gallery, content);
    document.body.appendChild(panel);
    menuBtn.setAttribute("aria-controls", panel.id);

    const panelLinks = $$("a", panel);
    const routeLinks = $$(".rh-nav-link", panel);
    const previewShots = $$(".rh-nav-shot", panel);
    const setPreview = (value) => {
      panel.dataset.preview = value;
      previewShots.forEach((shot) => {
        const active = value === "all" || shot.dataset.navPreview === value;
        shot.classList.toggle("is-active", active);
        shot.classList.toggle("is-muted", !active);
      });
    };
    const clearPreview = () => setPreview("all");

    routeLinks.forEach((link) => {
      const activate = () => setPreview(link.dataset.navPreview || "all");
      link.addEventListener("pointerenter", activate);
      link.addEventListener("focus", activate);
    });
    content.addEventListener("pointerleave", clearPreview);

    const closeMenu = (restoreFocus) => {
      if (!panel.classList.contains("is-open")) return;
      panel.classList.remove("is-open");
      panel.setAttribute("aria-hidden", "true");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "Abrir menú");
      document.body.classList.remove("menu-open");
      syncPageScrollLock();
      clearPreview();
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
      warmNavShots();
      panel.classList.add("is-open");
      panel.setAttribute("aria-hidden", "false");
      menuBtn.setAttribute("aria-expanded", "true");
      menuBtn.setAttribute("aria-label", "Cerrar menú");
      document.body.classList.add("menu-open");
      syncPageScrollLock();
      clearPreview();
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
      // El botón y el panel están lejos en el documento: si se deja avanzar al
      // navegador desde el botón, el foco cae en la página tapada por el menú.
      e.preventDefault();
      const at = visible.indexOf(document.activeElement);
      const next = e.shiftKey ? (at <= 0 ? visible.length - 1 : at - 1) : (at + 1) % visible.length;
      visible[next].focus({ preventScroll: true });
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
          if (window.rhLenis) {
            window.rhLenis.scrollTo(
              0,
              instant ? { immediate: true, force: true } : { duration: 1.1, force: true }
            );
          } else {
            window.scrollTo({ top: 0, behavior: instant ? "auto" : "smooth" });
          }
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
      if (window.rhLenis) window.rhLenis.scrollTo(0, { immediate: true, force: true });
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
        if (it) {
          const row = cart.indexOf(it);
          setQty(it.id, it.qty + Number(qtyBtn.dataset.qty));
          focusCartRow(row, `[data-qty="${qtyBtn.dataset.qty}"]`);
        }
        return;
      }

      const removeBtn = t.closest("[data-remove]");
      if (removeBtn) {
        const row = cart.findIndex((x) => x.id === removeBtn.dataset.remove);
        removeFromCart(removeBtn.dataset.remove);
        focusCartRow(row, "[data-remove]");
        return;
      }

      if (t.closest("[data-clear-cart]")) {
        clearCart();
        focusCartRow(0, "[data-remove]");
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
      button.closest(".feature-hero")
    );
    if (addButton) {
      addButton.disabled = soldOut;
      if (soldOut) addButton.textContent = "Agotado";
    }
  }

  function syncEditorialProductStates() {
    $$(".editorial-garage [data-product]").forEach((item) => {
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

  /* ==========================================================================
     Sistema de movimiento tipo landonorris.com
     Lenis (scroll suave con su config EXACTA) + GSAP/ScrollTrigger para
     reveals por carácter, hover cinematográfico, marquee, sección horizontal
     y "conducción vertical" (pinned scrub). Todo degrada a estático sin JS o
     con prefers-reduced-motion (el CSS legacy queda como respaldo).
     ========================================================================== */

  // Parte un elemento en palabras/caracteres enmascarados preservando los
  // <span> internos (.accent, .w-ink…) y la accesibilidad (aria-label).
  function splitChars(el) {
    const original = el.textContent.replace(/\s+/g, " ").trim();
    el.setAttribute("aria-label", original);
    const chars = [];
    let hasDiacritic = false;

    function wrapTextNode(node) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (part === "") return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(" "));
          return;
        }
        const word = document.createElement("span");
        word.className = "rh-word";
        // NFC: si el texto llega descompuesto (base + marca combinante), cada
        // code point iría a su propio <span> y la tilde quedaría suelta.
        for (const ch of part.normalize("NFC")) {
          // La tilde viaja dentro del glifo, no como una capa aparte: la
          // máscara deja el borde superior abierto y el navegador la dibuja
          // donde manda la fuente. Aquí sólo se anota que el titular la lleva,
          // para que reclame el interlineado con aire de `format-parity.css`.
          if (ch.normalize("NFD").length > 1) hasDiacritic = true;
          const mask = document.createElement("span");
          mask.className = "rh-cmask";
          const inner = document.createElement("span");
          inner.className = "rh-char";
          inner.textContent = ch;
          mask.appendChild(inner);
          word.appendChild(mask);
          chars.push(inner);
        }
        frag.appendChild(word);
      });
      node.parentNode.replaceChild(frag, node);
    }

    (function walk(node) {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          if (child.textContent.trim() !== "") wrapTextNode(child);
        } else if (child.nodeType === 1) {
          child.setAttribute("aria-hidden", "true");
          walk(child);
        }
      });
    })(el);

    if (hasDiacritic) {
      el.classList.add("rh-has-diacritic");
    }

    return chars;
  }

  /* Parte un elemento en palabras envueltas en <span>, conservando los nodos
     de elemento internos. Devuelve las palabras en orden de documento. */
  function splitWords(el) {
    const words = [];
    (function walk(node) {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          if (!child.textContent.trim()) return;
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (part === "") return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(" "));
              return;
            }
            const word = document.createElement("span");
            word.className = "rh-word";
            word.textContent = part;
            frag.appendChild(word);
            words.push(word);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    })(el);
    return words;
  }

  /* Agrupa palabras ya maquetadas en líneas visuales por su desplazamiento
     vertical. Es la base del barrido de resaltado, que actúa línea a línea. */
  function groupLines(words) {
    const lines = [];
    let top = null;
    words.forEach((word) => {
      const y = Math.round(word.offsetTop);
      if (top === null || Math.abs(y - top) > 4) {
        lines.push([]);
        top = y;
      }
      lines[lines.length - 1].push(word);
    });
    return lines.filter((line) => line.length);
  }

  function initLando() {
    // Los carriles horizontales son navegación de contenido, no un efecto
    // decorativo. Incluso con "reducir movimiento" deben montarse para que
    // las fichas que quedan fuera de la pantalla sigan siendo accesibles.
    document.documentElement.classList.add("lando-anim");

    const g = window.gsap;
    const ST = window.ScrollTrigger;
    if (g && ST) {
      g.registerPlugin(ST);
      // En un teléfono, mostrar u ocultar la barra de direcciones cambia
      // `innerHeight` y dispara un `resize`. ScrollTrigger responde
      // recalculando las cincuenta escenas de la portada y recolocando sus
      // `pin`: 140 ms de hilo principal bloqueado, medidos con la CPU a 1/6,
      // JUSTO mientras el dedo arrastra. Y la barra aparece y desaparece en
      // cada cambio de dirección del scroll, así que el tirón se repite todo
      // el rato. `ignoreMobileResize` deja pasar los cambios de ancho —girar
      // el teléfono, abrir el teclado— e ignora sólo ese vaivén de alto que
      // el navegador móvil se provoca a sí mismo.
      if (ST.config) ST.config({ ignoreMobileResize: true });
    }

    // En móvil no se crean timelines de texto, parallax ni escenas de lectura:
    // el CSS conserva la llegada del hero y los reveals se resuelven con
    // IntersectionObserver sin competir con el gesto de scroll.
    //
    // La excepción son los carriles de pasos y valores. Sin su escena las
    // fichas se reparten en una rejilla de dos columnas: la foto, el título y
    // el párrafo de cada paso metidos en 175px. Ahí la escena ES el formato de
    // la ficha, no un adorno encima, así que se monta también en el teléfono;
    // son dos páginas internas con una escena cada una, no las cincuenta de la
    // portada, y medido con la CPU a 1/6 el carril scrollea a los mismos
    // 16,7 ms por fotograma que una sección sin escena.
    //
    // Las dos galerías de la portada comparten la misma escena que escritorio:
    // el CSS de `rh-rail-built` ya recupera su geometría móvil y evita que la
    // fila nativa recortada sustituya al recorrido ligado al scroll.
    if (MOBILE_VIEWPORT) {
      document.documentElement.classList.add("rh-mobile-motion");
      initHorizontalRails(
        (sec) =>
          !!sec.querySelector(".steps[data-lando-htrack]") ||
          sec.matches(".editorial-garage, .home-showcase")
      );
      initMarquees();
      return;
    }

    /* ==================================================================
       1. Reveal de imágenes por máscara
       ================================================================== */
    $$(
      ".collage-item, .deck-card, .feature-visual, .map-card, .prod-card, .tile"
    ).forEach((element, index) => {
      element.classList.add("rh-clip-reveal");
      element.style.setProperty("--clip-i", String(index % 6));
      element.style.setProperty("--clip-delay", ((index % 6) * 0.045).toFixed(3) + "s");
    });

    /* ==================================================================
       2. Reveal de titulares carácter a carácter, con máscara por letra
       ================================================================== */
    const heads = $$("[data-reveal-lines]");
    if (heads.length) {
      const io =
        "IntersectionObserver" in window
          ? new IntersectionObserver(
              (entries) => {
                entries.forEach((en) => {
                  if (en.isIntersecting) {
                    en.target.classList.add("rh-in");
                    io.unobserve(en.target);
                  }
                });
              },
              { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
            )
          : null;
      heads.forEach((el) => {
        const chars = splitChars(el);
        if (!chars.length) return;
        chars.forEach((c, i) => c.style.setProperty("--i", i));
        const reveal = () => el.classList.add("rh-in");
        if (!io) {
          reveal();
          return;
        }
        const rect = el.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.9 && rect.bottom > 0;
        // Arriba del pliegue se revela al cargar: el titular nunca se queda
        // atascado invisible si el observer tarda.
        if (inView) {
          // Con la apertura todavía tapando la escena, el titular se compone en
          // el acto y sin rodaje. Rodarlo detrás del negro no se vería, y en
          // cambio dejaría el hero a medio escribir en el momento exacto en que
          // se levanta la cortina: es el hueco por el que antes se colaba un
          // salto al final de la apertura.
          if (document.body.classList.contains("rh-intro-reveal")) {
            el.classList.add("rh-in", "rh-in-instant");
          } else {
            setTimeout(reveal, 60);
          }
        } else io.observe(el);
      });
    }

    /* ==================================================================
       3. Salvaguarda anti-blanco: nada visible puede quedar sin revelar
       ================================================================== */
    function revealVisible() {
      const pending = $$(".reveal:not(.in)");
      const vh = window.innerHeight;
      for (let i = 0; i < pending.length; i++) {
        const el = pending[i];
        const r = el.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) {
          el.classList.add("in");
        } else if (r.top > vh + 300) {
          break;
        }
      }
    }
    window.addEventListener("load", () => setTimeout(revealVisible, 500));
    // IntersectionObserver hace el trabajo principal. Esta salvaguarda queda
    // limitada a una comprobación cada 140 ms para no forzar lecturas de layout
    // en cada frame del scroll suave.
    let revealFrame = null;
    let lastRevealCheck = 0;
    const queueRevealVisible = () => {
      if (revealFrame) return;
      revealFrame = requestAnimationFrame(() => {
        revealFrame = null;
        const now = performance.now();
        if (now - lastRevealCheck < 140) return;
        lastRevealCheck = now;
        revealVisible();
      });
    };
    window.addEventListener("scroll", queueRevealVisible, { passive: true });

    /* Las páginas internas comparten ahora el mismo pulso cinemático de la
       portada: controles, datos y campos entran individualmente en cascada,
       en lugar de aparecer como un bloque estático. */
    if (!document.body.classList.contains("page-home")) {
      const internalItems = $$([
        ".page-service .feature",
        ".page-service .step",
        ".page-about .step",
        ".page-about .collage-item",
        ".page-contact .field",
        ".page-contact .info-item",
        ".page-catalog .pit-band .btn",
      ].join(", "));

      internalItems.forEach((item, index) => {
        item.classList.add("rh-internal-item");
        item.style.setProperty("--rh-internal-i", String(index % 4));
      });

      if (!("IntersectionObserver" in window)) {
        internalItems.forEach((item) => item.classList.add("rh-internal-in"));
      } else {
        const internalObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              entry.target.classList.add("rh-internal-in");
              internalObserver.unobserve(entry.target);
            });
          },
          { threshold: 0.12, rootMargin: "0px 0px -7% 0px" }
        );
        internalItems.forEach((item) => internalObserver.observe(item));
      }
    }

    /* ==================================================================
       4. Hover letra a letra en botones y enlaces  [data-anim="text-hover"]
       El texto rueda hacia arriba mientras una copia idéntica entra desde
       abajo, con un desfase por letra. La copia accesible original queda
       como aria-label; las capas visuales van ocultas al lector.
       ================================================================== */
    function buildRoll(host) {
      const text = host.textContent.replace(/\s+/g, " ").trim();
      if (!text || text.length > 48) return null;
      host.setAttribute("aria-label", text);
      host.textContent = "";
      // El recorte va en una caja propia que ciñe al texto, NO en el <a>: los
      // enlaces llevan padding, así que recortar sobre ellos dejaría la capa
      // trasera visible dentro del hueco sobrante y el rótulo saldría doble.
      const box = document.createElement("span");
      box.className = "rh-roll";
      const layer = (cls) => {
        const wrap = document.createElement("span");
        wrap.className = "rh-roll-layer " + cls;
        wrap.setAttribute("aria-hidden", "true");
        for (const ch of text) {
          const span = document.createElement("span");
          span.className = "rh-roll-char";
          span.textContent = ch === " " ? " " : ch;
          wrap.appendChild(span);
        }
        return wrap;
      };
      const front = layer("is-front");
      const back = layer("is-back");
      box.appendChild(front);
      box.appendChild(back);
      host.appendChild(box);
      return {
        front: Array.from(front.children),
        back: Array.from(back.children),
      };
    }

    if (g && window.matchMedia("(pointer:fine)").matches) {
      $$('[data-anim="text-hover"]').forEach((host) => {
        const target = host.querySelector("[data-roll-text]") || host;
        const roll = buildRoll(target);
        if (!roll) return;
        const stagger = 0.014;
        g.set(roll.back, { yPercent: 105 });

        // Tweens sin estado en lugar de un timeline con play()/reverse(): con
        // `overwrite` cada gesto cancela el anterior, así que el rótulo no
        // puede quedarse a medio rodar si se entra y sale rápido o si el
        // navegador congela el ticker (pestaña en segundo plano) justo en
        // mitad de la animación.
        const roll2 = (frontY, backY) => {
          g.to(roll.front, {
            yPercent: frontY,
            duration: 0.42,
            ease: "power3.inOut",
            stagger,
            overwrite: true,
          });
          g.to(roll.back, {
            yPercent: backY,
            duration: 0.42,
            ease: "power3.inOut",
            stagger,
            overwrite: true,
          });
        };
        const enter = () => roll2(-105, 0);
        const leave = () => roll2(0, 105);

        host.addEventListener("pointerenter", enter);
        host.addEventListener("pointerleave", leave);
        host.addEventListener("pointercancel", leave);
        host.addEventListener("focus", enter);
        host.addEventListener("blur", leave);
      });
    }

    /* ==================================================================
       5. Barrido de resaltado  [data-anim-high="left|right"]
       Una barra de color cruza cada línea del texto y, justo cuando la
       cubre, la línea cambia al color de acento. Se recalcula al cambiar
       el ancho porque el reparto de líneas depende de la maquetación.
       ================================================================== */
    if (g && ST) {
      $$("[data-anim-high]").forEach((host) => {
        const source = host.innerHTML;
        let trigger = null;

        const build = () => {
          if (trigger) {
            trigger.kill();
            trigger = null;
          }
          host.innerHTML = source;
          host.classList.add("rh-high");
          const lines = groupLines(splitWords(host));
          if (!lines.length) return;

          // Cada línea pasa a ser un bloque propio con su barra: así la barra
          // mide exactamente el ancho del texto de esa línea, no del párrafo.
          const bars = lines.map((words) => {
            const line = document.createElement("span");
            line.className = "rh-high-line";
            words[0].parentNode.insertBefore(line, words[0]);
            words.forEach((word, i) => {
              if (i) line.appendChild(document.createTextNode(" "));
              line.appendChild(word);
            });
            const bar = document.createElement("span");
            bar.className = "rh-high-bar";
            bar.setAttribute("aria-hidden", "true");
            line.appendChild(bar);
            return { line, bar };
          });

          const dir = (host.dataset.animHigh || "right").trim().toLowerCase();
          const from = dir === "left" ? "right" : "left";
          const to = dir === "left" ? "left" : "right";

          const tl = g.timeline({
            scrollTrigger: {
              trigger: host,
              start: "top 82%",
              once: true,
            },
          });
          bars.forEach(({ line, bar }, i) => {
            const at = i * 0.09;
            tl.fromTo(
              bar,
              { scaleX: 0, transformOrigin: from + " center" },
              { scaleX: 1, duration: 0.42, ease: "power2.inOut" },
              at
            )
              .add(() => line.classList.add("is-lit"), at + 0.4)
              .set(bar, { transformOrigin: to + " center" }, at + 0.42)
              .to(bar, { scaleX: 0, duration: 0.42, ease: "power2.inOut" }, at + 0.42);
          });
          trigger = tl.scrollTrigger;
        };

        // El barrido hace cirugía sobre el DOM del titular: si algo falla en un
        // elemento concreto, se deja ese texto intacto en vez de tumbar el
        // resto del motor de animación.
        const safeBuild = () => {
          try {
            build();
          } catch (err) {
            host.innerHTML = source;
            if (window.console) console.warn("rh: barrido omitido", err);
          }
        };

        safeBuild();
        let resizeTimer = null;
        let lastWidth = window.innerWidth;
        window.addEventListener("resize", () => {
          if (window.innerWidth === lastWidth) return;
          lastWidth = window.innerWidth;
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(safeBuild, 220);
        });
      });
    }

    /* ==================================================================
       6. Marquee acoplado al scroll  [data-marquee]
       Avanza solo a velocidad constante, acelera con la inercia del scroll
       e invierte el sentido cuando se sube. Duplica su contenido hasta
       cubrir dos veces el ancho de pantalla para que el bucle no tenga
       costuras visibles.
       ================================================================== */
    function initMarquees() {
      $$("[data-marquee]").forEach((host) => {
      const track = host.querySelector("[data-marquee-track]");
      if (!track) return;
      const base = Number(host.dataset.marqueeSpeed || 40); // px/s
      const dirAttr = host.dataset.marqueeDirection === "right" ? 1 : -1;

      const original = track.innerHTML;
      let unit = track.scrollWidth;
      if (!unit) return;
      let copies = 1;
      while (unit * copies < window.innerWidth * 2 && copies < 12) copies += 1;
      track.innerHTML = original.repeat(copies + 1);
      // `original` se captura DESPUÉS de que `trackImage` haya marcado las
      // imágenes, así que el HTML duplicado ya trae `class="img-fade"` (opacidad
      // 0) y `data-async-img="1"`. Los nodos nuevos no heredan el listener de
      // `load`, y el observador los descarta por ese atributo: el carrusel de
      // marcas se quedaba invisible en todos los formatos. Se limpian las marcas
      // y se vuelven a adoptar.
      track.querySelectorAll("img").forEach((img) => {
        img.classList.remove("img-fade", "img-ready", "img-failed");
        delete img.dataset.asyncImg;
        trackImage(img);
      });
      unit = track.scrollWidth / (copies + 1);

      // Un carrusel deja casi todas sus copias fuera de pantalla —aquí llegan
      // a x=4200 en un teléfono de 390— y `loading="lazy"` sólo mira la
      // posición de maquetado: nunca dispara para ellas por muchas vueltas que
      // dé el bucle. Como además son `img-fade` (opacidad 0 hasta cargar),
      // quedaban como huecos entre los logos que sí se veían, y se notaba
      // mucho más en el teléfono que en escritorio, donde casi toda la banda
      // cabe a la vez. Al acercarse la banda se pasan a `eager`: son seis
      // archivos distintos y las copias salen de caché con la misma URL.
      const despertarLogos = () => {
        track.querySelectorAll('img[loading="lazy"]').forEach((img) => {
          img.loading = "eager";
          if (!img.complete || !img.naturalWidth) img.src = img.src;
        });
      };
      if ("IntersectionObserver" in window) {
        const ioLogos = new IntersectionObserver(
          (entradas) => {
            entradas.forEach((entrada) => {
              if (!entrada.isIntersecting) return;
              despertarLogos();
              ioLogos.disconnect();
            });
          },
          { rootMargin: "200% 0px" }
        );
        ioLogos.observe(host);
      } else despertarLogos();

      let x = 0;
      let boost = 0; // px/s añadidos por la inercia del scroll
      let last = performance.now();
      let frame = null;

      const step = (now) => {
        const dt = Math.min(64, now - last) / 1000;
        last = now;
        // El texto avanza constantemente hacia adelante, sin decaimiento
        // Un tramo puede medir 0 si las imágenes `lazy` todavía no han
        // maquetado cuando arranca el motor. Con `unit` a 0 el módulo da NaN,
        // el navegador descarta el translate y el marquee queda parado para
        // siempre: por eso se remide hasta obtener un ancho válido.
        if (!(unit > 0)) {
          unit = track.scrollWidth / (copies + 1);
          frame = requestAnimationFrame(step);
          return;
        }
        // Mantiene el movimiento lento y evita que el impulso del scroll se acumule.
        boost *= Math.exp(-1.4 * dt);
        x += (base * dirAttr + boost) * dt;
        // Se mantiene dentro de un tramo para que el bucle no tenga costura.
        x = (((x % unit) + unit) % unit) - unit;
        track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
        frame = requestAnimationFrame(step);
      };

      /* Fuera de pantalla el marquee escribía igualmente un transform por
         frame, para siempre. Pararlo mientras no se ve no cambia nada
         observable: la tira es un bucle sin costura, así que su fase no es
         perceptible, y al volver retoma exactamente en la misma `x`.
         `last` se reinicia al arrancar para que el tiempo en pausa no entre
         en `dt` y provoque un salto. `boost` se pone a cero porque el
         original, corriendo con `exp(-1.4·dt)`, ya lo habría amortiguado a
         ~0 tras un segundo fuera de vista. */
      const startMarquee = () => {
        if (frame) return;
        last = performance.now();
        frame = requestAnimationFrame(step);
      };
      const stopMarquee = () => {
        if (!frame) return;
        cancelAnimationFrame(frame);
        frame = null;
        boost = 0;
      };

      if ("IntersectionObserver" in window) {
        new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) =>
              entry.isIntersecting ? startMarquee() : stopMarquee()
            );
          },
          { rootMargin: "200px 0px" }
        ).observe(host);
      } else {
        startMarquee();
      }

      let lastScroll = window.scrollY;
      window.addEventListener("scroll", () => {
        const delta = window.scrollY - lastScroll;
        lastScroll = window.scrollY;
        // En pausa no se acumula impulso: si no, al reaparecer arrancaría
        // disparado con el `boost` sumado durante todo el recorrido.
        if (!frame) return;
        // Solo acelera hacia adelante, nunca invierte la dirección
        if (delta > 0) {
        boost = Math.max(-150, Math.min(150, boost + delta * 2.5 * dirAttr));
        }
      }, { passive: true });
      });
    }

    initMarquees();

    /* ==================================================================
       7. Hero fijado: el hero se queda quieto mientras su contenido se aleja
       y se desvanece, y la seccion siguiente entra por encima. Con
       `pinSpacing:false` no se anade recorrido extra, asi que el scroll
       total de la pagina no cambia. En todos los anchos.
       ================================================================== */
    if (g && ST) {
      const hero = $(".hero");
      const heroInner = hero && $(".container", hero);
      const heroArt = hero && $(".hero-machine", hero);
      if (hero && heroInner) {
        const heroTl = g.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: true,
            pin: true,
            pinSpacing: false,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        heroTl.fromTo(
          heroInner,
          { yPercent: 0, scale: 1, opacity: 1 },
          {
            yPercent: -14,
            scale: 0.94,
            opacity: 0,
            ease: "none",
            immediateRender: false,
          },
          0
        );
        if (heroArt) {
          // El arte se aleja mas despacio: da profundidad entre las dos capas.
          heroTl.fromTo(
          heroArt,
            { x: 0, y: 0, xPercent: 0, yPercent: 0, scale: 1, opacity: 1 },
            {
              x: 0,
              y: 0,
              xPercent: 0,
              yPercent: -7,
              scale: 1.06,
              opacity: 0,
              ease: "none",
              immediateRender: false,
            },
            0
          );
        }
      }
    }

    /* ==================================================================
       9. Hover cinematográfico en tarjetas que sí usan tilt
       Las tarjetas de categorías conservan únicamente el barrido de luz.
       ================================================================== */
    if (window.matchMedia("(pointer:fine)").matches) {
      $$(".collage-item, .deck-card").forEach((card) => {
        if (card.closest(".editorial-garage")) return;
        const img = card.querySelector("img");
        let frame = null;
        let pending = null;
        let r = null;
        card.addEventListener("pointerenter", () => {
          r = card.getBoundingClientRect();
        });
        card.addEventListener("pointermove", (e) => {
          pending = e;
          if (frame) return;
          frame = requestAnimationFrame(() => {
            if (!r) r = card.getBoundingClientRect();
            const x = (pending.clientX - r.left) / r.width - 0.5;
            const y = (pending.clientY - r.top) / r.height - 0.5;
            card.style.transform =
              "perspective(900px) rotateX(" + (-y * 4).toFixed(2) +
              "deg) rotateY(" + (x * 4).toFixed(2) + "deg)";
            if (img) img.style.transform = "scale(1.05)";
            frame = null;
          });
        });
        card.addEventListener("pointerleave", () => {
          r = null;
          card.style.transform = "";
          if (img) img.style.transform = "";
        });
      });
    }

    // La galería lateral es lo único de esta capa que también se monta en
    // el teléfono, así que vive en su propia función: se puede construir
    // sin arrastrar detrás el resto de escenas.
    initHorizontalRails();

    /* Abanico social elástico: estas tarjetas conservan su movimiento propio
       al pasar el puntero, mientras el resto de cajas usa sólo el destello. */
    const fan = $(".social-fan");
    if (fan && window.matchMedia("(pointer:fine)").matches) {
      const cards = $$(".deck-card", fan);
      fan.classList.add("rh-fan-live");
      const resetFan = () => {
        cards.forEach((card, index) => {
          g.to(card, {
            "--fan-push": "0px",
            "--fan-lift": "0px",
            "--fan-pop": "0",
            duration: 0.78,
            delay: Math.abs(index - (cards.length - 1) / 2) * 0.012,
            ease: "elastic.out(1, 0.72)",
            overwrite: "auto",
          });
          card.classList.remove("is-fan-focus");
        });
      };
      cards.forEach((card, activeIndex) => {
        const focus = () => {
          cards.forEach((candidate, index) => {
            const distance = Math.abs(index - activeIndex);
            const direction = index < activeIndex ? -1 : index > activeIndex ? 1 : 0;
            const push = direction * Math.max(0, 54 - distance * 9);
            g.to(candidate, {
              "--fan-push": push.toFixed(1) + "px",
              "--fan-lift": index === activeIndex ? "-18px" : "0px",
              "--fan-pop": index === activeIndex ? "0.055" : "0",
              duration: 0.62,
              delay: distance * 0.018,
              ease: "elastic.out(1, 0.72)",
              overwrite: "auto",
            });
            candidate.classList.toggle("is-fan-focus", index === activeIndex);
          });
        };
        card.addEventListener("pointerenter", focus);
        card.addEventListener("focus", focus);
        card.addEventListener("blur", resetFan);
      });
      fan.addEventListener("pointerleave", resetFan);
    }

  }

  /* ---------- Scroll suave y pausas de escena ----------
     Vivía dentro de `initLandoExperience`, que se corta entera en el
     teléfono para no montar allí las escenas fijadas. Eso dejaba también
     sin motor de scroll —y por tanto sin una sola pausa— a la versión
     móvil, aunque el bloque de abajo ya dijera que las tenía. Separado,
     el teléfono recibe las mismas pausas sin heredar el resto de la capa
     cinematográfica. */
  function initSmoothScrollAndPauses() {
    // Scroll suave con Lenis, la misma base que usa landonorris.com. Sustituye
    // al hijacker de rueda anterior: Lenis interpola la posición real de scroll
    // en lugar de cancelar el evento, así el trackpad conserva su inercia y la
    // barra nativa sigue funcionando. ScrollTrigger se sincroniza con su tick
    // para que las escenas con `scrub` vayan en el mismo frame, sin doble retraso.
    if (!REDUCED && window.Lenis) {
      // El teléfono usa el mismo motor que el escritorio. Se apagó en su día
      // porque las escenas fijadas daban tirones al arrastrar, pero aquello no
      // era Lenis: era un `ScrollTrigger.refresh()` en bucle disparado por el
      // observer de `manifesto-timing-fix.js`. Arreglado el origen, `syncTouch`
      // deja el dedo y las escenas con `scrub` en el mismo reloj, que es lo que
      // da las pausas y el peso de la versión grande.
      const lenis = new window.Lenis({
        // En escritorio reducimos apenas la cola para que la rueda y el
        // trackpad respondan un poco antes; en táctil conservamos el ritmo
        // actual para que siga siendo uniforme con sus demás secciones.
        lerp: MOBILE_VIEWPORT ? 0.14 : 0.15,
        wheelMultiplier: 1,
        syncTouch: true,
        // 1, no más: con `syncTouch` el contenido debe seguir al dedo píxel a
        // píxel, igual que el scroll nativo. Con 1.25 la página avanzaba un 25%
        // MÁS de lo que se arrastraba, y como todas las escenas cuelgan del
        // scroll (los carriles, los reveals de `--rv`, las escenas fijadas),
        // ese exceso se notaba multiplicado en cada una: un pulgar de 100px
        // movía el carril 143. Medido con gestos táctiles reales a 100/200/300
        // px de recorrido, la ganancia pasa de 1.37x a 1.09x, y la referencia
        // del scroll nativo del navegador es 1.01x. El excedente que queda es
        // la inercia de Lenis al soltar, constante (~15px) y no proporcional:
        // `syncTouchLerp` no lo toca (probados 0.075, 0.3, 0.6 y 1: idénticos).
        touchMultiplier: 1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
      window.rhLenis = lenis;
      document.documentElement.classList.add("rh-smooth");

      // Pausa real en escenas grandes: cuando el borde inferior de una sección
      // llega al borde inferior del viewport, Lenis se detiene 250 ms.
      // No se aplica a la primera escena al cargar ni a bandas compactas.
      //
      // Están TODAS las cajas que miden una pantalla en su formato. Medidas las
      // veintiséis secciones del sitio en cinco viewports, las únicas fuera son
      // `.brands-strip` (entre 0,28 y 0,82 pantallas: es una tira de logos, no
      // una caja) y la cabecera de cada página, que ya está detenida al cargar.
      //
      // Sin `main >`: al fijar una escena, ScrollTrigger la envuelve en un
      // `.pin-spacer` y deja de ser hija de `main`. Con el prefijo se caían de
      // la lista la galería editorial, el escaparate, los valores y el proceso
      // del taller —las cuatro que se fijan— justo en pantalla grande, que es
      // donde se fijan. En el teléfono, que no las fija, sí pausaban: de ahí
      // que las dos versiones no coincidieran.
      const pauseSectionSelector = [
        ".hero",
        "body:not(.page-home) .page-hero",
        ".error-page",
        ".ln-manifesto",
        ".editorial-garage",
        ".feature-hero",
        ".home-showcase",
        ".community-section",
        ".home-location",
        ".catalog-section",
        ".pit-band",
        ".service-catalog-section",
        ".service-process-section",
        ".service-cta-section",
        ".about-story-section",
        ".about-values-section",
        ".about-vision-section",
        ".contact-form-section",
        ".legal-section",
      ].join(",");

      // En teléfono vertical la escena de contacto no cabe en una pantalla: el
      // formulario y la ficha de la tienda se apilan y cada uno ocupa la suya
      // (`css/format-parity.css`). Ahí la pausa deja de corresponder a la
      // sección —sólo se detendría al final de las dos— y pasa a cada tarjeta.
      const contactCardSelector =
        ".page-contact .contact-form-section .info-grid > .reveal";
      const splitContactScenes = window.matchMedia(
        "(max-width: 599px) and (orientation: portrait)"
      );
      // Las tarjetas miden una pantalla menos su marco: al detenerlas con su
      // borde inferior 16px por encima del pliegue quedan con el mismo aire
      // arriba y abajo. Son los 16px que la hoja de estilos reserva alrededor.
      const CONTACT_CARD_FRAME = 16;
      let hasScrollIntent = false;
      let sectionPauseActive = false;
      const sectionPauseArmed = new WeakMap();
      const sectionPreviousEdges = new WeakMap();

      const markScrollIntent = () => {
        hasScrollIntent = true;
      };

      // `pauseAtSectionEdge` corre en cada frame del scroll suave. Resolver ahí
      // un selector de catorce partes, y preguntar `matches` sección por
      // sección, era el gasto más caro del recorrido. La lista y sus dos rasgos
      // fijos se calculan una vez y se rehacen sólo si `main` cambia de hijos.
      let pauseSections = null;
      const readPauseSections = () => {
        if (!pauseSections) {
          const splitContact = splitContactScenes.matches;
          const selector = splitContact
            ? `${pauseSectionSelector},${contactCardSelector}`
            : pauseSectionSelector;
          pauseSections = $$(selector)
            .filter(
              (section) =>
                !(splitContact && section.matches(".contact-form-section"))
            )
            .map((section) => {
              // El hueco que la escena ocupa en el flujo. Al fijarla,
              // ScrollTrigger la mete en un `.pin-spacer` y la escena se queda
              // quieta en pantalla: su borde inferior ya no dice nada del
              // avance. El del espaciador sí, y cae donde la escena termina.
              const parent = section.parentElement;
              const box =
                parent && parent.classList.contains("pin-spacer")
                  ? parent
                  : section;
              const r = box.getBoundingClientRect();
              return {
                el: section,
                box,
                docBottom: r.bottom + window.scrollY,
                height: r.height,
                isHero: section.matches(".hero, .page-hero, .error-page"),
                // El adelanto sólo tiene sentido mientras el escenario es
                // sticky. En el teléfono el manifiesto se lee como contenido
                // normal (`rh-mobile-motion`) y para donde todas las demás.
                isManifesto:
                  section.matches(".ln-manifesto") &&
                  !document.documentElement.classList.contains(
                    "rh-mobile-motion"
                  ),
                isContactCard:
                  splitContact && section.matches(contactCardSelector),
              };
            });
        }
        return pauseSections;
      };
      const mainRegion = $("main");
      if (mainRegion && "MutationObserver" in window) {
        new MutationObserver(() => {
          pauseSections = null;
        }).observe(mainRegion, { childList: true });
      }
      // Al girar el teléfono la composición vuelve a una sola escena (o se
      // parte de nuevo): la lista cacheada tiene que rehacerse.
      const invalidatePauseSections = () => {
        pauseSections = null;
      };
      if (typeof splitContactScenes.addEventListener === "function") {
        splitContactScenes.addEventListener("change", invalidatePauseSections);
      } else if (typeof splitContactScenes.addListener === "function") {
        splitContactScenes.addListener(invalidatePauseSections);
      }
      window.addEventListener("resize", invalidatePauseSections, { passive: true });
      window.addEventListener("load", invalidatePauseSections);
      if (window.ScrollTrigger) {
        window.ScrollTrigger.addEventListener("refresh", invalidatePauseSections);
      }

      let lastPauseScroll = -1;
      const pauseAtSectionEdge = (instance) => {
        const current = instance.scroll;
        const viewportHeight = window.innerHeight;
        const edgeTolerance = Math.min(42, viewportHeight * 0.05);
        const sections = readPauseSections();

        if (instance.direction <= 0) {
          lastPauseScroll = current;
          for (let index = 0; index < sections.length; index += 1) {
            const entry = sections[index];
            if (index === 0 && entry.isHero) continue;
            if (sectionPauseArmed.get(entry.el) === true) continue;
            const edgeDistance = entry.docBottom - current - viewportHeight;
            if (edgeDistance > edgeTolerance) {
              sectionPauseArmed.set(entry.el, true);
            }
          }
          return;
        }

        if (!hasScrollIntent || sectionPauseActive) {
          lastPauseScroll = current;
          return;
        }

        lastPauseScroll = current;

        for (let index = 0; index < sections.length; index += 1) {
          const entry = sections[index];
          const section = entry.el;
          const armed = sectionPauseArmed.get(section) ?? index > 0;
          const previousEdge = sectionPreviousEdges.get(section);

          if (!armed && previousEdge !== undefined && previousEdge <= -edgeTolerance * 2) {
            continue;
          }

          const edgeDistance = entry.docBottom - current - viewportHeight;
          sectionPreviousEdges.set(section, edgeDistance);
          const crossedViewportEdge = previousEdge > 0 && edgeDistance <= 0;
          // El manifiesto usa un escenario sticky: si esperamos al píxel exacto
          // del borde, el sticky empieza a liberarse y el texto sube antes de
          // que llegue la pausa. Lo detenemos unos píxeles antes para mantener
          // la composición fija y que la lectura sea limpia.
          const pauseLead = entry.isManifesto
            ? 32
            : entry.isContactCard
              ? -Math.min(
                  CONTACT_CARD_FRAME,
                  Math.max(0, viewportHeight - entry.height)
                )
              : 0;
          const isNearViewportEdge = edgeDistance <= pauseLead && edgeDistance >= -edgeTolerance;

          if (edgeDistance > edgeTolerance) {
            sectionPauseArmed.set(section, armed || index > 0);
          }

          // La primera escena ya está detenida al cargar la página. Las demás
          // se detienen cuando su borde inferior llega al borde inferior visible.
          if (
            entry.isHero ||
            !armed ||
            (!crossedViewportEdge && !isNearViewportEdge)
          ) continue;

          const target = Math.max(0, current + edgeDistance - pauseLead);
          hasScrollIntent = false;
          sectionPauseArmed.set(section, false);
          sectionPauseActive = true;
          lenis.scrollTo(target, { immediate: true });
          lenis.stop();

          window.setTimeout(() => {
            sectionPauseActive = false;
            lenis.start();
          }, 250);
          break;
        }
      };

      window.addEventListener("wheel", markScrollIntent, { passive: true });
      window.addEventListener("touchstart", markScrollIntent, { passive: true });
      window.addEventListener("touchmove", markScrollIntent, { passive: true });
      lenis.on("scroll", pauseAtSectionEdge);

      // El menú y el carrito bloquean el scroll de la página mientras están
      // abiertos; Lenis debe pararse o seguiría moviendo el fondo.
      const syncLock = () => {
        const locked =
          document.body.classList.contains("menu-open") ||
          document.body.classList.contains("cart-open") ||
          document.body.classList.contains("overlay-open");
        if (locked) lenis.stop();
        else lenis.start();
      };
      new MutationObserver(syncLock).observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
      });

      if (window.gsap && window.ScrollTrigger) {
        lenis.on("scroll", window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => lenis.raf(time * 1000));
        // Desactiva lag smoothing para que Lenis mantenga su física en lockstep sin saltos ni tirones.
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenis.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }

      // Los anclas internos usan el mismo motor: un salto suave y consistente.
      document.addEventListener("click", (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;
        const id = link.getAttribute("href");
        if (!id || id === "#") return;
        const target = document.querySelector(id);
        if (!target) return;
        event.preventDefault();
        lenis.scrollTo(target, { offset: -90, duration: 1.2 });
      });
    }
  }


  /* ==================================================================
     Galerías laterales  [data-lando-horizontal]
     La sección se fija y su fila avanza en horizontal mientras haces
     scroll normal. Cada tarjeta crece al acercarse al centro y se
     encoge al salir, con la foto en parallax dentro de su marco.
     Se aplica en todos los anchos: móvil y tablet reciben la misma escena
     fijada que escritorio, con las tarjetas dimensionadas en vw.

     `accept` filtra qué secciones reciben escena. Sin filtro entran todas,
     que es lo que hace escritorio; el teléfono pasa uno.
     ================================================================== */
  /* Avance del carril: una línea que se llena y «02 / 04». Mientras la escena
     está fijada la página parece quieta; esto dice cuánto falta para salir.
     Sólo lee el progreso que ScrollTrigger ya calculó: no mide nada. */
  function addRailProgress(sec) {
    if (!sec.classList.contains("rh-rail-built")) return;
    const st = window.ScrollTrigger.getAll().find((t) => t.trigger === sec && t.pin);
    const total = sec.querySelectorAll("[data-lando-htrack] > .rh-hcard").length;
    if (!st || total < 2) return;

    const bar = document.createElement("div");
    bar.className = "rh-rail-progress";
    bar.setAttribute("aria-hidden", "true");
    const line = document.createElement("span");
    line.className = "rh-rail-line";
    const fill = document.createElement("span");
    line.appendChild(fill);
    const count = document.createElement("span");
    count.className = "rh-rail-count";
    bar.append(line, count);
    sec.appendChild(bar);

    const two = (n) => String(n).padStart(2, "0");
    let painted = -1;
    let shown = 0;
    const paint = () => {
      const p = st.progress;
      if (p === painted) return;
      painted = p;
      fill.style.transform = "scaleX(" + (1 / total + (1 - 1 / total) * p).toFixed(4) + ")";
      const current = 1 + Math.round(p * (total - 1));
      if (current === shown) return;
      shown = current;
      count.textContent = two(current) + " / " + two(total);
    };
    paint();
    window.addEventListener("scroll", paint, { passive: true });

    // Con el teclado, la ficha enfocada puede estar fuera del encuadre: se lleva
    // el scroll al punto del recorrido donde esa ficha se ve.
    const cards = Array.from(sec.querySelectorAll("[data-lando-htrack] > .rh-hcard"));
    sec.addEventListener("focusin", (event) => {
      const at = cards.findIndex((card) => card.contains(event.target));
      if (at < 0 || !event.target.matches(":focus-visible")) return;
      const target = Math.round(st.start + (st.end - st.start) * (at / (total - 1)));
      window.requestAnimationFrame(() => {
        // El navegador también intenta acercarla desplazando la sección.
        sec.scrollLeft = 0;
        const box = cards[at].getBoundingClientRect();
        if (st.isActive && box.left >= 0 && box.right <= window.innerWidth) return;
        if (window.rhLenis) window.rhLenis.scrollTo(target, { immediate: true, force: true });
        else window.scrollTo(0, target);
      });
    });
  }

  function initHorizontalRails(accept) {
    const g = window.gsap;
    const ST = window.ScrollTrigger;
    if (g && ST) {
      $$("[data-lando-horizontal]").forEach((sec) => {
        if (accept && !accept(sec)) return;
        try {
          // Si alguien baja mientras la página carga, hay escenas creadas y
          // todavía sin medir. Al crear el carril, ScrollTrigger las mediría
          // dentro de su propio bucle, y la que se retira al medirse lo rompía
          // (`reading 'end'`): la galería se quedaba en cuadrícula. Se miden
          // antes, en orden y sobre una copia de la lista.
          ST.getAll().forEach((scene) => { if (!scene.end) scene.refresh(); });
          buildHorizontalRail(sec);
          addRailProgress(sec);
        } catch (err) {
          // Una galería que falle no puede llevarse por delante el resto de la
          // capa de movimiento (la otra galería, el riel de scroll, la cortina
          // de navegación): se degrada a cuadrícula y se sigue.
          sec.classList.remove("rh-rail-built");
          sec.removeAttribute("data-lando-horizontal");
          console.error("Galería horizontal no inicializada:", sec.className, err);
        }
      });

      function buildHorizontalRail(sec) {
        const track = sec.querySelector("[data-lando-htrack]");
        const cards = track
          ? Array.from(track.children).filter((n) => n.nodeType === 1)
          : [];
        if (!track || cards.length < 2) {
          sec.removeAttribute("data-lando-horizontal");
          return;
        }
        document.documentElement.classList.add("lando-hscroll");
        // Antes de medir nada. En el teléfono la sección arranca repartida en la
        // rejilla de dos columnas de `rh-mobile-motion`, y sobre esa geometría
        // la fila mide el ancho de la pantalla en vez del de sus cuatro fichas:
        // el recorrido salía de 11px, por debajo del mínimo, y el carril
        // desistía justo en el formato que venía a arreglar. La clase devuelve
        // la fila a `display:flex` y con ella ya se mide el carril de verdad.
        // Si la construcción no prospera, se retira más abajo.
        sec.classList.add("rh-rail-built");

        // Un carril se desplaza con `transform`, no con scroll nativo. En
        // móviles algunos navegadores nunca activan `loading="lazy"` para las
        // imágenes que empiezan fuera del viewport aunque después entren por
        // la animación, dejando tarjetas vacías. Son sólo unas pocas imágenes
        // por carril, así que se piden antes de comenzar el recorrido.
        cards.forEach((card) => {
          card.querySelectorAll("img").forEach((img) => {
            img.loading = "eager";
          });
        });

        // Cada tarjeta recibe un envoltorio propio y su número: los `.reveal`
        // del sitio llevan `transform: none !important`, que anularía la
        // animación de profundidad si se aplicara a la tarjeta directamente.
        cards.forEach((card, i) => {
          card.classList.add("rh-hcard");
          const inner = document.createElement("span");
          inner.className = "rh-card";
          while (card.firstChild) inner.appendChild(card.firstChild);
          const num = document.createElement("span");
          num.className = "rh-card-num";
          num.setAttribute("aria-hidden", "true");
          num.textContent = String(i + 1).padStart(2, "0");
          inner.insertBefore(num, inner.firstChild);
          card.appendChild(inner);
        });

        // En móvil el último borde debe cerrar el carril: incluso un 10vw de
        // margen dejaba un hueco tras la ficha final que parecía otra tarjeta
        // vacía. El remate cinematográfico se conserva únicamente en escritorio.
        // Girado, un teléfono grande pasa de 899px de ancho y sigue siéndolo.
        const isPhone = () =>
          window.innerWidth <= 899 ||
          window.matchMedia("(orientation: landscape) and (max-height: 500px)").matches;
        const tailGap = () =>
          isPhone() ? 0 : Math.min(120, Math.round(window.innerWidth * 0.1));
        // El largo de la fila se mide hasta el borde de la ÚLTIMA FICHA, nunca
        // con `track.scrollWidth`. La pista lleva `width: max-content` y Safari
        // la calcula con el contenido de las fichas, no con su ancho en vw: en
        // un iPhone de 390px, cargadas las fotos, daba 2071px para 1512 de
        // fichas y el carril seguía 557px en vacío después de la última.
        const railWidth = () => {
          const last = cards[cards.length - 1];
          return last.offsetLeft + last.offsetWidth - cards[0].offsetLeft +
            (parseFloat(window.getComputedStyle(track).paddingRight) || 0);
        };
        const distance = () => {
          // La fila empieza dentro de un contenedor con margen, no en x=0:
          // también en el teléfono, donde olvidarlo dejaba la última ficha
          // pegada al borde y bajo el fundido lateral.
          // Descontar su traslación actual mantiene la medida estable cuando
          // ScrollTrigger recalcula la escena a mitad del recorrido.
          const origin = track.getBoundingClientRect().left -
            sec.getBoundingClientRect().left - (parseFloat(g.getProperty(track, "x")) || 0);
          return Math.max(0, origin + railWidth() - sec.clientWidth + tailGap());
        };
        if (distance() <= 1) {
          // Sólo prescindir de la escena cuando no queda recorrido real.
          // En escritorio Full HD aún quedan fichas fuera de pantalla con
          // menos de 300px de recorrido; descartarlo las dejaba estáticas.
          sec.classList.remove("rh-rail-built");
          sec.removeAttribute("data-lando-horizontal");
          return;
        }

        // Recorrido más largo que la distancia: cada píxel lateral cuesta más
        // scroll, así el desplazamiento se siente amplio y cinematográfico.
        // En móvil ese 1.4 no compensa: la sección fijada ya vale una pantalla
        // entera, y con el multiplicador el carril pedía casi dos pantallas de
        // scroll para pasar cinco fichas. A 1 cada píxel lateral cuesta uno
        // vertical, que se lee como un gesto directo y acorta la escena.
        //
        // El mismo 1 vale para todos los carriles porque todos llevan ya la
        // ficha del mismo ancho, así que el ritmo por ficha sale igual solo.
        // Hubo aquí un factor deducido del paso de la fila para compensar que
        // las fichas de las páginas internas medían 62vw contra los 74vw de la
        // portada; igualados los anchos en `format-parity.css` era un no-op, y
        // un no-op con una constante mágica dentro es peor que no tenerlo.
        const travelFactor = () => (window.innerWidth <= 899 ? 1 : 1.4);
        // Las dos utilidades fijas de la esquina derecha pisan el nombre de
        // la tarjeta que entra por ese lado. No desaparecen de la
        // página: sólo se apartan mientras una escena horizontal está fija,
        // que es el único momento en el que compiten con su contenido.
        const setRailUtilitiesVisible = (visible) => {
          document.body.classList.toggle("rh-rail-active", visible);
        };
        const scrollTween = g.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: sec,
            start: "top top",
            end: () => "+=" + distance() * travelFactor(),
            scrub: true,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => setRailUtilitiesVisible(true),
            onEnterBack: () => setRailUtilitiesVisible(true),
            onLeave: () => setRailUtilitiesVisible(false),
            onLeaveBack: () => setRailUtilitiesVisible(false),
          },
        });

        // El carril también se arrastra de lado. No hay una segunda animación:
        // el recorrido lo sigue moviendo el scroll, con la misma escena y el
        // mismo `scrub`. El gesto sólo traduce píxeles de dedo a píxeles de
        // scroll, así que las fichas entran y salen exactamente igual que
        // bajando con el dedo o con la rueda.
        attachLateralGesture(sec, scrollTween.scrollTrigger, travelFactor);
        keepRailMeasured(sec, scrollTween.scrollTrigger);

        /* --- Encaje de ficha al soltar ---------------------------------
           El carril se recorre con `scrub`, así que a media escena el borde
           de la pantalla cae donde toque: se leen dos medias fichas y el
           párrafo se parte a media palabra. Es lo que se venía describiendo
           como "se mueve un montón" —el encuadre, no el ritmo—, y por eso
           igualar los anchos de ficha no lo resolvió del todo.

           Al quedarse el scroll quieto se lleva la fila al múltiplo de paso
           más cercano, de modo que toda parada deja UNA ficha encuadrada.
           Tres cosas lo hacen inofensivo:
           - no toca el gesto: sólo actúa tras SETTLE_MS sin un solo evento
             de scroll, así que mientras el dedo o la rueda se mueven el
             recorrido es exactamente el de antes;
           - no cuesta nada por frame: las dos medidas se leen únicamente en
             el momento de encajar, no en el ticker;
           - empuja con `lenis.scrollTo`, no con `window.scrollTo`. El snap
             de ScrollTrigger escribe el scroll nativo a espaldas de Lenis,
             que en el siguiente `raf` tira de vuelta hacia su propio
             destino: las dos animaciones se pelean y el carril tiembla. */
        const SETTLE_MS = 170;
        let settleTimer = null;
        let settling = false;

        const cardStep = () =>
          cards.length < 2 ? 0 : Math.abs(cards[1].offsetLeft - cards[0].offsetLeft);

        const settleRail = () => {
          settleTimer = null;
          const st = scrollTween.scrollTrigger;
          if (REDUCED || settling || !st || !st.isActive) return;
          const lenis = window.rhLenis;
          // Sin Lenis no hay a quién pedirle el empujón suave, y parado
          // significa que otra cosa manda sobre el scroll (menú, carrito o
          // la pausa de 250 ms entre secciones): no es momento de encajar.
          if (!lenis || lenis.isStopped) return;
          const step = cardStep();
          const travel = distance();
          if (step <= 1 || travel <= 1) return;
          // El final del carril también es una parada: si el recorrido no es
          // múltiplo del paso, sin esto la última ficha se iba hacia atrás.
          const position = st.progress * travel;
          const snapped = Math.min(travel, Math.round(position / step) * step);
          const target = travel - position < Math.abs(snapped - position) ? travel : snapped;
          const scrollTarget = st.start + (target / travel) * (st.end - st.start);
          const delta = scrollTarget - lenis.targetScroll;
          // Ni un ajuste imperceptible, ni un salto mayor que media ficha:
          // lo segundo sólo puede significar que la escena ya no mide lo que
          // medía cuando se calculó el paso.
          if (Math.abs(delta) < 3 || Math.abs(delta) > step * travelFactor() * 0.75) return;
          settling = true;
          const release = () => {
            settling = false;
          };
          lenis.scrollTo(scrollTarget, {
            duration: 0.42,
            easing: (t) => 1 - Math.pow(1 - t, 3),
            onComplete: release,
          });
          // Cerrojo de seguridad: si el destino coincide con el actual o algo
          // bloquea el scroll a mitad, `onComplete` puede no llegar nunca.
          window.setTimeout(release, 700);
        };

        const queueSettle = () => {
          if (settleTimer) window.clearTimeout(settleTimer);
          settleTimer = window.setTimeout(settleRail, SETTLE_MS);
        };

        // Lenis mueve el scroll nativo, así que el evento de siempre vale y
        // no hace falta esperar a que su instancia exista para suscribirse.
        window.addEventListener("scroll", queueSettle, { passive: true });

        // Sin parallax de la foto dentro del marco. Lo hubo, pero nunca se vio:
        // las fotos de los pasos y los valores viven en `.step-media img`, que
        // la hoja de estilos fija con `transform: none !important`. GSAP
        // escribía un transform en línea a cada fotograma del gesto y el CSS lo
        // tiraba: cuatro invalidaciones de estilo por frame que no pintaban
        // nada. La portada nunca lo montó —el tween iba detrás de un
        // `:not(.page-home)`— y es justo la referencia de fluidez que se pide.
        cards.forEach((card) => {
          const inner = card.querySelector(".rh-card");
          const tl = g.timeline({
            scrollTrigger: {
              trigger: card,
              containerAnimation: scrollTween,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          });
          tl.fromTo(
            inner,
            { scale: 0.86, yPercent: 7, opacity: 0.4 },
            { scale: 1, yPercent: 0, opacity: 1, ease: "power2.out", duration: 1 }
          ).to(inner, {
            scale: 0.86,
            yPercent: 7,
            opacity: 0.4,
            ease: "power2.in",
            duration: 1,
          });
        });
      }

      /* Un carril medido antes de que la página termine de crecer por encima
       * se fija donde no es: al soltar la última ficha la sección salta ese
       * tramo de más y deja la pantalla vacía. Cuando la página cambia de alto
       * se compara lo medido con la posición real y sólo se recalcula si
       * difieren, nunca a mitad de un carril. */
      function keepRailMeasured(sec, st) {
        const spacer = sec.parentElement;
        if (!st || !spacer || !("ResizeObserver" in window)) return;
        let timer = null;
        const check = () => {
          timer = null;
          if (document.body.classList.contains("rh-rail-active")) {
            timer = window.setTimeout(check, 400);
            return;
          }
          const real = spacer.getBoundingClientRect().top + window.scrollY;
          if (Math.abs(real - st.start) > 2) ST.refresh();
        };
        new ResizeObserver(() => {
          if (timer) window.clearTimeout(timer);
          timer = window.setTimeout(check, 250);
        }).observe(document.querySelector("main") || document.body);
      }

      /* Barrido lateral sobre un carril ya montado.
       *
       * La escena reparte `distance()` píxeles de fichas sobre
       * `distance() * travelFactor()` píxeles de scroll, así que un píxel de
       * dedo vale `travelFactor()` de scroll y la fila sigue al dedo 1:1 en
       * los dos formatos. Todo lo demás —la profundidad de cada ficha, el pin,
       * las pausas— cuelga del scroll y no se entera de por dónde entró el
       * movimiento: por eso el gesto no añade animación ninguna.
       *
       * Lenis casi no estorba. Con `gestureOrientation: "vertical"` suelta la
       * rueda puramente horizontal, y `data-lenis-prevent-horizontal` —que ya
       * está en los cuatro carriles— le hace soltar también el barrido del
       * dedo. Lo que sí hace falta es adelantarse a él en los gestos
       * diagonales, donde cada evento suelto puede caer de un lado o del otro:
       * de eso se encarga la fase de captura, porque Lenis escucha en
       * `window` en burbuja. */
      function attachLateralGesture(sec, st, travelFactor) {
        if (!st) return;

        // Por debajo de este recorrido no se decide el eje: un toque no es un
        // barrido, y un dedo que sólo tiembla no debe mover el carril.
        const AXIS_LOCK = 8;

        const toScroll = (dx) => dx * travelFactor();

        // El gesto pertenece exclusivamente al tramo fijado. Antes se dejaba
        // media pantalla de margen a ambos lados para que enganchase antes y
        // soltara después; en un barrido rápido o con inercia eso permitía
        // empujar el scroll más allá de `st.end`, aunque la última ficha ya
        // había llegado a su posición final. El carril no puede continuar
        // después de su cierre visual.
        const clamp = (value) => Math.min(st.end, Math.max(st.start, value));
        // Se mide con el scroll y no con `isActive`, que en reposo sobre la
        // primera o la última ficha ya vale `false`: ahí el dedo de lado no
        // movía nada, justo donde el encaje deja siempre el carril.
        const inRange = () =>
          window.scrollY >= st.start - 2 && window.scrollY <= st.end + 2;

        // Se lee en cada gesto y no al construir: Lenis se monta en otra
        // función y puede no existir todavía —o no existir nunca, si su
        // vendor no llegó a cargar.
        const scrollTarget = () => {
          const lenis = window.rhLenis;
          return lenis ? lenis.targetScroll : window.scrollY;
        };

        // `programmatic: false` es lo que Lenis usa para sus propios gestos:
        // fija el destino y deja que el lerp lo alcance. Sin `force`, a
        // propósito: mientras el scroll está bloqueado —menú, carrito, la
        // pausa de 250 ms entre secciones— el barrido lateral se queda quieto,
        // igual que se queda el vertical.
        const pushScroll = (value, lerp) => {
          const lenis = window.rhLenis;
          if (!lenis) {
            window.scrollTo(0, clamp(value));
            return;
          }
          lenis.scrollTo(clamp(value), { programmatic: false, lerp });
        };

        let axis = null;
        let startX = 0;
        let startY = 0;
        let lastX = 0;

        const onTouchStart = (event) => {
          // Dos dedos son un zoom, y fuera del tramo del carril —con su
          // margen— no hay nada que mover: en ambos casos el gesto se marca
          // como ajeno y no se vuelve a mirar hasta el siguiente toque.
          axis = event.touches.length === 1 && inRange() ? null : "y";
          if (axis === "y") return;
          startX = lastX = event.touches[0].clientX;
          startY = event.touches[0].clientY;
        };

        const onTouchMove = (event) => {
          if (axis === "y" || event.touches.length !== 1) return;
          const touch = event.touches[0];
          if (!axis) {
            const dx = Math.abs(touch.clientX - startX);
            const dy = Math.abs(touch.clientY - startY);
            if (Math.max(dx, dy) < AXIS_LOCK) return;
            axis = dx > dy ? "x" : "y";
            // El umbral no se pierde: se aplica entero en este primer frame, o
            // el recorrido del dedo y el del carril dejarían de coincidir.
            lastX = startX;
          }
          if (axis !== "x") return;
          if (event.cancelable) event.preventDefault();
          event.stopPropagation();
          const dx = lastX - touch.clientX;
          lastX = touch.clientX;
          // `lerp: 1` es el seguimiento píxel a píxel de `syncTouch`.
          pushScroll(scrollTarget() + toScroll(dx), 1);
        };

        const onTouchEnd = () => {
          const lenis = window.rhLenis;
          if (axis === "x" && lenis) {
            // La misma inercia que Lenis da al soltar un gesto vertical, con
            // su propia velocidad: soltar el carril de lado pesa lo mismo que
            // soltar la página.
            const options = lenis.options || {};
            const velocity = lenis.velocity || 0;
            const inertia =
              Math.sign(velocity) *
              Math.abs(velocity) ** (options.touchInertiaExponent ?? 1.7);
            if (inertia) {
              pushScroll(lenis.targetScroll + inertia, options.syncTouchLerp ?? 0.075);
            }
          }
          axis = null;
        };

        const onWheel = (event) => {
          if (!inRange()) return;
          // En Windows, Chromium y Edge pueden representar la rueda + Shift
          // como `deltaY` con `shiftKey`, aunque el gesto visual sea lateral.
          // Sin este fallback el carril sólo respondía a trackpads que
          // entregan un `deltaX` real.
          const dx = event.deltaX || (event.shiftKey ? event.deltaY : 0);
          // Sólo el gesto claramente lateral. Un trackpad en diagonal sigue
          // siendo scroll de página, como en el resto del sitio; la rueda +
          // Shift es la excepción explícita para los navegadores de Windows.
          if (
            !dx ||
            (!event.shiftKey && Math.abs(dx) <= Math.abs(event.deltaY))
          ) {
            return;
          }
          if (event.cancelable) event.preventDefault();
          event.stopPropagation();
          const options = (window.rhLenis && window.rhLenis.options) || {};
          // Las mismas unidades que normaliza Lenis: hay ruedas que entregan
          // líneas o páginas en lugar de píxeles.
          const unit =
            event.deltaMode === 1
              ? 16.666666666666668
              : event.deltaMode === 2
                ? window.innerHeight
                : 1;
          pushScroll(
            scrollTarget() + toScroll(dx * unit * (options.wheelMultiplier ?? 1)),
            options.lerp ?? 0.14
          );
        };

        sec.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
        sec.addEventListener("touchmove", onTouchMove, { passive: false, capture: true });
        sec.addEventListener("touchend", onTouchEnd, { passive: true, capture: true });
        sec.addEventListener("touchcancel", onTouchEnd, { passive: true, capture: true });
        sec.addEventListener("wheel", onWheel, { passive: false, capture: true });
      }
    }
  }

  /* ---------- Experiencia cinematográfica global ---------- */

  // La escena comparte una única línea de tiempo entre formatos. La versión
  // móvil conserva el mismo avance de las frases, pero sólo monta este
  // ScrollTrigger —no el resto de escenas fijadas de la portada.
  function initManifestoTimeline(g, ST, manifesto) {
    const lines = $$(".ln-manifesto-copy > span", manifesto);
    const blocks = $$(".ln-wipe-grid > span", manifesto);
    const copies = $$(".ln-manifesto-copy", manifesto);
    const stage = $(".ln-manifesto-stage", manifesto);

    const stickyTravel = () => {
      const cs = getComputedStyle(manifesto);
      return Math.max(
        1,
        manifesto.offsetHeight -
          parseFloat(cs.paddingTop) -
          parseFloat(cs.paddingBottom) -
          (stage ? stage.offsetHeight : 0)
      );
    };

    const timeline = g.timeline({
      scrollTrigger: {
        trigger: stage || manifesto,
        start: "top top",
        end: () => "+=" + stickyTravel(),
        scrub: true,
        invalidateOnRefresh: true,
      },
    });

    if (copies.length) {
      timeline.fromTo(
        copies,
        { yPercent: -2 },
        { yPercent: 8, ease: "none", duration: 2.16 },
        0
      );
    }

    lines.forEach((line) => {
      const index = Array.prototype.indexOf.call(line.parentElement.children, line);
      timeline.fromTo(
        line,
        {
          // En compacto el margen es menor que el desplazamiento: hacia la
          // izquierda la frase salía cortada por el borde.
          xPercent: () => (index % 2 ? 6 : window.innerWidth < 900 ? 0 : -6),
          yPercent: -13,
          opacity: 0.25,
        },
        {
          xPercent: 0,
          yPercent: 0,
          opacity: 1,
          ease: "power1.inOut",
          duration: 4.8,
        },
        index * 1.4
      );
    });

    blocks.forEach((block) => {
      timeline.fromTo(
        block,
        { scaleY: 0 },
        { scaleY: 1, ease: "power1.inOut", duration: 3 },
        1.2
      ).to(
        block,
        { scaleY: 0, ease: "power1.inOut", duration: 2.5 },
        4.35
      );
    });

    if (copies.length) timeline.to({}, { duration: 8 }, 9);
  }

  function initMobileManifestoMotion() {
    const g = window.gsap;
    const ST = window.ScrollTrigger;
    const manifesto = $(".ln-manifesto");
    // En un teléfono girado cada sección es una sola escena de pantalla
    // completa. El pin adicional del manifiesto la alargaba a más de dos
    // pantallas y mezclaba su salida con la siguiente escena.
    if (
      REDUCED ||
      !g ||
      !ST ||
      !manifesto ||
      window.matchMedia("(orientation: landscape) and (max-height: 500px)").matches
    ) return;
    g.registerPlugin(ST);
    manifesto.classList.add("rh-mobile-manifesto-motion");
    initManifestoTimeline(g, ST, manifesto);
    ST.refresh();
  }

  function initLandoExperience() {
    // Lo que queda aquí son las escenas fijadas, la cortina de ruta y los
    // recorridos horizontales: trabajo de maquetación en cada cuadro del
    // gesto. Eso sigue siendo de pantalla grande. El motor de scroll y las
    // pausas ya no: viven en `initSmoothScrollAndPauses`, que corre en los
    // dos formatos.
    if (MOBILE_VIEWPORT) {
      initMobileManifestoMotion();
      return;
    }

    const routeCurtain = document.createElement("div");
    routeCurtain.className = "rh-route-curtain";
    routeCurtain.setAttribute("aria-hidden", "true");
    routeCurtain.innerHTML =
      '<span class="rh-route-mark"><img src="/assets/img/logo-mark-360.webp?v=2" alt="" width="360" height="186"></span>' +
      '<span class="rh-route-label">Cargando</span>';
    document.body.appendChild(routeCurtain);
    document.body.classList.add("rh-route-enabled");
    const routeLabel = $(".rh-route-label", routeCurtain);

    const rail = document.createElement("div");
    rail.className = "rh-scroll-rail";
    rail.setAttribute("aria-hidden", "true");
    rail.innerHTML = "<span></span>";
    document.body.appendChild(rail);
    // La hoja actual oculta este raíl. No mantenemos un listener de scroll ni
    // una lectura de altura para actualizar algo que no llega a pintarse.
    if (getComputedStyle(rail).display === "none") {
      rail.remove();
    } else {
      const railFill = rail.firstElementChild;
      const updateRail = () => {
        const max = scrollRange();
        const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        railFill.style.transform = "scaleY(" + progress.toFixed(4) + ")";
      };
      let railFrame = null;
      const queueRail = () => {
        if (railFrame) return;
        railFrame = requestAnimationFrame(() => {
          railFrame = null;
          updateRail();
        });
      };
      window.addEventListener("scroll", queueRail, { passive: true });
      window.addEventListener("resize", queueRail, { passive: true });
      updateRail();
    }

    // Cortina entre páginas internas. Se ignoran enlaces externos, descargas,
    // anclas, controles con JS y clics con teclas modificadoras.
    //
    // La cortina NO debe convertirse en una espera: es una capa que se pinta
    // encima de la página que sale MIENTRAS el documento nuevo viaja, no un
    // trámite previo a pedirlo. Por eso aquí no se llama a `preventDefault()`
    // ni se aplaza la navegación: el clic sigue su curso nativo y el navegador
    // empieza a descargar en el mismo tick en que se enciende la cortina.
    //
    // Las dos versiones anteriores retenían el clic y disparaban la navegación
    // desde un reloj — `setTimeout(680)` primero, `requestAnimationFrame`
    // después. La primera sumaba 680 ms a cada cambio de página; la segunda
    // quitaba ese retardo pero heredaba el mismo defecto de fondo: con la
    // pestaña en segundo plano el navegador estrangula los timers y congela
    // por completo el rAF, así que si cambiabas de app justo después de pulsar
    // volvías a un "Cargando" clavado que no navegaba. Sin reloj de por medio
    // no hay nada que estrangular.
    let routeNavigationPending = false;
    document.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) return;
      const link = event.target.closest("a[href]");
      if (
        !link ||
        link.target ||
        link.hasAttribute("download") ||
        link.dataset.waLink !== undefined
      ) return;
      const url = new URL(link.href, window.location.href);
      if (
        url.origin !== window.location.origin ||
        url.pathname === window.location.pathname &&
          url.search === window.location.search &&
          url.hash
      ) return;
      if (routeNavigationPending) return;
      routeNavigationPending = true;
      const x = event.clientX || window.innerWidth / 2;
      const y = event.clientY || window.innerHeight / 2;
      routeCurtain.style.setProperty("--route-x", x + "px");
      routeCurtain.style.setProperty("--route-y", y + "px");
      if (routeLabel) {
        routeLabel.textContent =
          (link.textContent || link.getAttribute("aria-label") || "Cargando")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 42);
      }
      routeCurtain.classList.add("is-active");
      document.body.classList.add("rh-page-exit");
      // Sin `preventDefault`: a partir de aquí navega el propio enlace.
    });
    window.addEventListener("pageshow", () => {
      routeNavigationPending = false;
      document.body.classList.remove("rh-page-exit");
      routeCurtain.classList.remove("is-active");
    });


    const g = window.gsap;
    const ST = window.ScrollTrigger;
    if (REDUCED || !g || !ST) return;
    g.registerPlugin(ST);

    const manifesto = $(".ln-manifesto");
    if (manifesto) initManifestoTimeline(g, ST, manifesto);

    const heroStage = $(".hero-machine-stage");
    if (heroStage) {
      g.to(heroStage, {
        yPercent: 17,
        rotate: 2,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }

    // Entrada de escenas: una sola coreografía compartida en todas las páginas.
    $$("main > section:not(.hero):not(.ln-manifesto)").forEach((section) => {
      const title = $(".sec-title, h1, h2", section);
      if (!title || title.hasAttribute("data-reveal-lines")) return;
      g.fromTo(
        title,
        { yPercent: 22, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.05,
          ease: "expo.out",
          scrollTrigger: {
            trigger: section,
            start: "top 82%",
            once: true,
          },
        }
      );
    });

    window.addEventListener("load", () => ST.refresh());
  }

  /* ---------- Paridad de movimiento con la referencia ---------- */

  function initReferenceParityMotion() {
    if (MOBILE_VIEWPORT) return;

    const g = window.gsap;
    const ST = window.ScrollTrigger;

    /* Indicador de scroll flotante: aparece durante el gesto, representa tanto
       el tamaño del viewport como la posición y vuelve a desaparecer al parar. */
    const indicator = document.createElement("div");
    indicator.className = "rh-motion-scroll-indicator";
    indicator.setAttribute("aria-hidden", "true");
    indicator.innerHTML = "<span></span>";
    document.body.appendChild(indicator);
    // Igual que el raíl lateral: su CSS lo desactiva en el diseño final. Al
    // retirarlo evitamos cálculos y timers en cada desplazamiento.
    if (getComputedStyle(indicator).display === "none") {
      indicator.remove();
    } else {
      const thumb = indicator.firstElementChild;
      let indicatorTimer = null;
      let indicatorFrame = null;

      const paintIndicator = (show) => {
        const max = Math.max(1, scrollRange());
        const ratio = Math.min(0.28, Math.max(0.11, window.innerHeight / docHeight()));
        const progress = Math.min(1, Math.max(0, window.scrollY / max));
        const travel = indicator.clientHeight * (1 - ratio);
        indicator.style.setProperty("--rh-thumb-size", (ratio * 100).toFixed(3) + "%");
        thumb.style.transform =
          "translate3d(0," + (progress * travel).toFixed(2) + "px,0)";
        if (show) {
          indicator.classList.add("is-scrolling");
          clearTimeout(indicatorTimer);
          indicatorTimer = window.setTimeout(
            () => indicator.classList.remove("is-scrolling"),
            620
          );
        }
        indicatorFrame = null;
      };

      const queueIndicator = () => {
        if (indicatorFrame) return;
        indicatorFrame = requestAnimationFrame(() => paintIndicator(true));
      };
      window.addEventListener("scroll", queueIndicator, { passive: true });
      window.addEventListener("resize", () => paintIndicator(false), { passive: true });
      paintIndicator(false);
    }

    /* La cabecera cambia de lenguaje cromático al cruzar sectores claros o de
       acento, como la navegación sensible al tema de la referencia. */
    const header = $(".site-header");
    const themedSections = $$("main > section");
    if (header && themedSections.length) {
      const accentSelectors = [
        ".brands-strip",
        ".home-location",
        ".page-hero",
        ".community-section",
      ];
      let themeFrame = null;
      let cachedThemeData = null;
      let lastThemeSector = null;
      let lastThemeAccent = null;

      const refreshThemeData = () => {
        const sy = window.scrollY || window.pageYOffset || 0;
        cachedThemeData = themedSections.map((sec) => {
          const rect = sec.getBoundingClientRect();
          return {
            sec,
            top: rect.top + sy,
            bottom: rect.bottom + sy,
            accent: accentSelectors.some((selector) => sec.matches(selector)),
            sector: sec.dataset.raceSector || "00",
          };
        });
      };

      const updateHeaderTheme = () => {
        themeFrame = null;
        if (!cachedThemeData) refreshThemeData();
        const probeY = (window.scrollY || window.pageYOffset || 0) + Math.min(window.innerHeight * 0.18, 118);
        const item =
          cachedThemeData.find((d) => d.top <= probeY && d.bottom > probeY) ||
          cachedThemeData[0];
        if (!item) return;

        if (item.accent !== lastThemeAccent) {
          header.classList.toggle("rh-theme-accent", item.accent);
          lastThemeAccent = item.accent;
        }
        if (item.sector !== lastThemeSector) {
          header.dataset.motionSector = item.sector;
          lastThemeSector = item.sector;
        }
      };

      const queueTheme = () => {
        if (themeFrame) return;
        themeFrame = requestAnimationFrame(updateHeaderTheme);
      };

      const invalidateTheme = () => {
        cachedThemeData = null;
        queueTheme();
      };

      window.addEventListener("scroll", queueTheme, { passive: true });
      window.addEventListener("resize", invalidateTheme, { passive: true });
      window.addEventListener("load", invalidateTheme);
      if (ST) {
        ST.addEventListener("refresh", invalidateTheme);
      }
      updateHeaderTheme();
    }

    /* Contadores numéricos: el dato se arma desde cero al entrar, sin alterar
       sufijos como “+”. */
    $$(".hero-proof strong").forEach((counter) => {
      const match = counter.textContent.trim().match(/^(\d+)(.*)$/);
      if (!match) return;
      const target = Number(match[1]);
      const suffix = match[2];
      counter.dataset.counterTarget = String(target);
      counter.dataset.counterSuffix = suffix;
      counter.textContent = "0" + suffix;
      const run = () => {
        if (counter.dataset.counterDone === "1") return;
        counter.dataset.counterDone = "1";
        if (REDUCED || !g) {
          counter.textContent = target + suffix;
          return;
        }
        const state = { value: 0 };
        g.to(state, {
          value: target,
          duration: 1.15,
          ease: "power2.out",
          onUpdate: () => {
            counter.textContent = Math.round(state.value) + suffix;
          },
          onComplete: () => {
            counter.textContent = target + suffix;
          },
        });
      };
      if (!("IntersectionObserver" in window)) {
        run();
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          run();
          observer.disconnect();
        },
        { threshold: 0.55 }
      );
      observer.observe(counter);
    });

    if (REDUCED || !g) return;
    if (ST) g.registerPlugin(ST);

    /* Trazado progresivo de los SVG con stroke. Los iconos de relleno quedan
       intactos; los contornos se dibujan al entrar en escena. */
    $$("main svg path, main svg circle, main svg rect, footer svg path").forEach(
      (shape, index) => {
        if (typeof shape.getTotalLength !== "function") return;
        // `trazo.js` y `portada.js` dirigen sus propios trazos. Miden en otra
        // unidad: fijarles aquí el guion los dejaba enteros antes de tiempo en
        // las cabeceras y cortados sobre el pie.
        if (shape.closest(".trazo, .modelos-pie, .silueta, .aire-estela")) return;
        const stroke = getComputedStyle(shape).stroke;
        if (!stroke || stroke === "none" || stroke === "rgba(0, 0, 0, 0)") return;
        let length = 0;
        try {
          length = shape.getTotalLength();
        } catch {
          return;
        }
        if (!Number.isFinite(length) || length < 4) return;
        shape.classList.add("rh-svg-draw");
        shape.style.setProperty("--rh-path-length", length.toFixed(2));
        const target =
          shape.closest(".info-item, .map-card, .reveal, section, footer") || shape;
        const locationInfoItem = shape.closest(
          ".page-home .home-location .info-list .info-item"
        );
        g.fromTo(
          shape,
          { strokeDasharray: length, strokeDashoffset: length },
          {
            strokeDashoffset: 0,
            duration: 0.82,
            delay: (index % 4) * 0.045,
            ease: "power2.out",
            scrollTrigger: ST
              ? {
                  trigger: target,
                  // La escena de ubicación se detiene cuando ya está completa
                  // en pantalla. Sus datos entran en orden vertical; anticipar
                  // todos por el mismo margen mantiene esa cascada y permite
                  // que el último (Formas de pago) termine antes de la pausa.
                  start: locationInfoItem ? "top 140%" : "top 88%",
                  once: true,
                }
              : undefined,
          }
        );
      }
    );

    /* Profundidad interactiva del hero: el arte responde al puntero con la
       misma sensación de objeto vivo de una escena canvas/WebGL, usando los
       assets propios del proyecto. */
    const hero = $(".hero");
    const heroVisual = $(".hero-brand-visual");
    if (
      !LOW_POWER_DEVICE &&
      hero &&
      heroVisual &&
      window.matchMedia("(pointer:fine)").matches
    ) {
      let heroPointerFrame = null;
      let heroPointerEvent = null;
      let heroRect = null;
      hero.addEventListener("pointerenter", () => {
        heroRect = hero.getBoundingClientRect();
      });
      window.addEventListener("scroll", () => { heroRect = null; }, { passive: true });
      window.addEventListener("resize", () => { heroRect = null; }, { passive: true });
      hero.addEventListener("pointermove", (event) => {
        heroPointerEvent = event;
        if (!heroRect) heroRect = hero.getBoundingClientRect();
        if (heroPointerFrame) return;
        heroPointerFrame = requestAnimationFrame(() => {
          if (!heroRect) return;
          const x = (heroPointerEvent.clientX - heroRect.left) / heroRect.width - 0.5;
          const y = (heroPointerEvent.clientY - heroRect.top) / heroRect.height - 0.5;
          g.to(heroVisual, {
            x: x * 22,
            y: y * 14,
            rotateX: -y * 5,
            rotateY: x * 7,
            transformPerspective: 1100,
            duration: 0.75,
            ease: "power3.out",
            overwrite: "auto",
          });
          hero.style.setProperty("--rh-hero-x", ((x + 0.5) * 100).toFixed(2) + "%");
          hero.style.setProperty("--rh-hero-y", ((y + 0.5) * 100).toFixed(2) + "%");
          heroPointerFrame = null;
        });
      }, { passive: true });
      hero.addEventListener("pointerleave", () => {
        heroRect = null;
        g.to(heroVisual, {
          x: 0,
          y: 0,
          rotateX: 0,
          rotateY: 0,
          duration: 1.05,
          ease: "elastic.out(1, 0.62)",
          overwrite: "auto",
        });
      });
    }

    /* El fondo de cada sector se desplaza a distinta velocidad, replicando el
       cambio continuo de escena/color del lienzo de la referencia. */
    if (ST && !LOW_POWER_DEVICE) {
      $$(".race-sector .race-atmosphere").forEach((atmosphere) => {
        g.fromTo(
          atmosphere,
          { xPercent: -7, yPercent: -3, scale: 1.06 },
          {
            xPercent: 7,
            yPercent: 3,
            scale: 1.12,
            ease: "none",
            scrollTrigger: {
              trigger: atmosphere.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    }

  }

  /* ---------- API pública ---------- */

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

  // Safari puede dar el documento por listo antes de haber cargado las hojas de
  // estilo. Medir entonces deja los carriles sin montar y las secciones sin su
  // fondo, porque todavía no hay maqueta ni variables CSS que leer. Con las
  // hojas ya aplicadas se arranca en el acto; un fallo o tres segundos de
  // espera arrancan igual, para no dejar nunca la página sin menú ni carrito.
  function whenStylesReady(start) {
    const pending = $$('link[rel="stylesheet"]').filter((link) => !link.sheet);
    let left = pending.length;
    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      start();
    };
    if (!left) {
      go();
      return;
    }
    const settle = () => {
      left -= 1;
      if (left <= 0) go();
    };
    pending.forEach((link) => {
      link.addEventListener("load", settle, { once: true });
      link.addEventListener("error", settle, { once: true });
    });
    window.addEventListener("load", go, { once: true });
    window.setTimeout(go, 3000);
  }

  document.addEventListener("DOMContentLoaded", () => whenStylesReady(() => {
    initAsyncImages();
    initLoader();
    injectGlobalUI();
    initHeader();
    initRoutePrefetch();
    initSamePageLinks();
    initLlegarArriba();
    initEvents();
    wireContactLinks();
    initStoreStatus();
    initMapConsent();
    initRacingAtmosphere();
    renderFeatured();
    initFlotanteSinTaparCTA();
    renderCartUI(false);
    initStatement();
    initStagger();
    initReveals();
    initScrollReveals();
    initParallax();
    initTilt();
    initMagnetic();
    startMotionLayer();
  }));

  window.addEventListener("storage", (e) => {
    if (e.key !== CART_KEY) return;
    cart = loadCart();
    renderCartUI(false);
  });

  // «Atrás» puede devolver la página congelada, sin haber oído ese aviso: con
  // el carrito viejo en memoria, agregar otra pieza borraría la anterior.
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    cart = loadCart();
    renderCartUI();
  });
})();
