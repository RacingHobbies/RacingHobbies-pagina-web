/* ==========================================================================
   Racing Hobbies Ecuador — Lógica del catálogo (catalogo.html)
   Filtros por categoría y marca, búsqueda con debounce, ordenamiento y render.
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const {
      $, $$, productCard, initReveals, unobserveReveals, catLabel, waLink, showToast,
    } = window.RH;

    const grid = $("#catalog-grid");
    const chipsWrap = $("#catalog-chips");
    const searchInput = $("#catalog-search");
    const searchClear = $("#catalog-search-clear");
    const brandSelect = $("#catalog-brand");
    const sortSelect = $("#catalog-sort");
    const resultsInfo = $("#catalog-results");
    const resetFilters = $("#catalog-reset");
    const shareSelection = $("#catalog-share");
    if (!grid || !chipsWrap) return;

    const params = new URLSearchParams(window.location.search);
    const allowedSorts = ["featured", "price-asc", "price-desc", "name"];
    const urlCat = params.get("cat");
    const urlBrand = params.get("brand");
    const urlSort = params.get("sort");
    const attributionParams = [
      "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
    ];
    const attribution = new URLSearchParams();
    attributionParams.forEach((key) => {
      const value = params.get(key);
      if (value) attribution.set(key, value.slice(0, 120));
    });

    const brandGroups = [
      {
        slug: "fms",
        label: "FMS",
        terms: ["fms"],
        ids: ["camel-defender", "camel-discovery"],
      },
      { slug: "redcat", label: "Redcat", terms: ["redcat"] },
      { slug: "tamiya", label: "Tamiya", terms: ["tamiya"] },
      { slug: "traxxas", label: "Traxxas", terms: ["traxxas"] },
      {
        slug: "e-flite",
        label: "E-flite",
        terms: ["e-flite"],
        ids: [
          "f4-phantom", "edge-as3x", "t28-trojan", "convergence-vtol",
          "stryker", "night-vapor", "umx-fpv-vapor", "stryker-180",
        ],
      },
      { slug: "blade", label: "Blade", terms: ["blade"] },
      { slug: "skyrc", label: "SkyRC", terms: ["skyrc"] },
      { slug: "flysky", label: "FlySky", terms: ["flysky"] },
      { slug: "hangar-9", label: "Hangar 9", ids: ["ultra-stick", "arf-beast-60"] },
      { slug: "hobbyzone", label: "HobbyZone", terms: ["hobbyzone"] },
      { slug: "hexfly", label: "Hexfly", terms: ["hexfly"] },
      { slug: "powerhobby", label: "Powerhobby", terms: ["powerhobby"] },
      { slug: "caterpillar", label: "Caterpillar", terms: ["caterpillar"] },
      { slug: "merlin", label: "Merlin", terms: ["merlin"] },
      { slug: "racer-edge", label: "Racer Edge", terms: ["racer edge"] },
      { slug: "otras", label: "Otras marcas", fallback: true },
    ];

    function productBrand(product) {
      const name = normalizeText(product.name);
      return (
        brandGroups.find((brand) => {
          if (brand.fallback) return false;
          return (
            (brand.ids && brand.ids.includes(product.id)) ||
            (brand.terms && brand.terms.some((term) => name.includes(term)))
          );
        }) || brandGroups.find((brand) => brand.fallback)
      );
    }

    const availableBrands = brandGroups.filter((brand) =>
      RH_PRODUCTS.some((product) => productBrand(product).slug === brand.slug)
    );

    const state = {
      cat:
        urlCat && RH_CATEGORIES.some((c) => c.slug === urlCat)
          ? urlCat
          : "all",
      brand:
        urlBrand && availableBrands.some((brand) => brand.slug === urlBrand)
          ? urlBrand
          : "all",
      // El texto llega desde la URL; limitarlo evita trabajo innecesario y
      // mantiene estable el enlace compartible incluso con queries enormes.
      query: (params.get("q") || "").trim().slice(0, 80),
      sort: allowedSorts.includes(urlSort) ? urlSort : "featured",
    };
    let lastSearchEvent = "";
    const searchProducts = window.RH_SEARCH.create(
      RH_PRODUCTS,
      (product) => productBrand(product).label + " " + catLabel(product.cat)
    );
    let approximate = false;

    /* El catálogo entero medía 48 pantallas en el teléfono y nadie llegaba a
       «Lo conseguimos por ti» ni al pie. Se muestra por tandas; la cantidad
       abierta viaja en `history.state` para que «Atrás» devuelva al sitio. */
    const PAGE_SIZE = 24;
    const savedShown = Number(window.history.state && window.history.state.rhShown);
    let shown = savedShown > PAGE_SIZE ? Math.min(savedShown, RH_PRODUCTS.length) : PAGE_SIZE;
    let currentList = [];

    const more = document.createElement("div");
    more.className = "catalog-more";
    more.hidden = true;
    const moreInfo = document.createElement("p");
    const moreButton = document.createElement("button");
    moreButton.className = "btn btn-line";
    moreButton.type = "button";
    moreButton.setAttribute("aria-controls", "catalog-grid");
    more.append(moreInfo, moreButton);
    grid.after(more);

    function updateMore() {
      const visible = Math.min(shown, currentList.length);
      const left = currentList.length - visible;
      more.hidden = left <= 0;
      moreInfo.textContent = `Viste ${visible} de ${currentList.length} productos`;
      moreButton.textContent = `Mostrar ${Math.min(PAGE_SIZE, left)} más`;
    }

    moreButton.addEventListener("click", () => {
      const from = Math.min(shown, currentList.length);
      shown = from + PAGE_SIZE;
      currentList.slice(from, shown).forEach((p, i) => grid.appendChild(productCard(p, i % 8)));
      initReveals();
      updateMore();
      syncURL();
      // Quien navega con teclado sigue en el primer producto nuevo.
      const next = grid.children[from] && grid.children[from].querySelector("a, button");
      if (next) next.focus({ preventScroll: true });
    });

    /* Chips de categoría */
    const cats = [{ slug: "all", label: "Todo" }].concat(RH_CATEGORIES);
    cats.forEach((c) => {
      const chip = document.createElement("button");
      chip.className = "chip";
      chip.type = "button";
      const count =
        c.slug === "all"
          ? RH_PRODUCTS.length
          : RH_PRODUCTS.filter((p) => p.cat === c.slug).length;
      chip.textContent = c.label;
      const chipCount = document.createElement("span");
      chipCount.className = "chip-count";
      chipCount.textContent = count;
      chip.appendChild(chipCount);
      chip.dataset.cat = c.slug;
      chip.setAttribute("aria-pressed", String(c.slug === state.cat));
      chip.setAttribute("aria-controls", "catalog-grid");
      chip.addEventListener("click", () => {
        state.cat = c.slug;
        $$(".chip", chipsWrap).forEach((el) =>
          el.setAttribute("aria-pressed", String(el.dataset.cat === c.slug))
        );
        render();
      });
      chipsWrap.appendChild(chip);
    });

    /* Selector de marca */
    if (brandSelect) {
      availableBrands.forEach((brand) => {
        const count = RH_PRODUCTS.filter(
          (product) => productBrand(product).slug === brand.slug
        ).length;
        const option = document.createElement("option");
        option.value = brand.slug;
        option.textContent = `${brand.label} (${count})`;
        brandSelect.appendChild(option);
      });
      brandSelect.value = state.brand;
      brandSelect.addEventListener("change", () => {
        state.brand = brandSelect.value;
        render();
      });
    }

    /* Búsqueda con debounce */
    let debounceTimer = null;
    if (searchInput) {
      searchInput.value = state.query;
      searchInput.addEventListener("input", () => {
        if (searchClear) searchClear.hidden = searchInput.value.length === 0;
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          state.query = searchInput.value.trim();
          render();
        }, 180);
      });
    }
    if (searchClear) {
      searchClear.hidden = state.query.length === 0;
      searchClear.addEventListener("click", () => {
        state.query = "";
        searchInput.value = "";
        searchClear.hidden = true;
        render();
        searchInput.focus();
      });
    }

    /* Orden */
    if (sortSelect) {
      sortSelect.value = state.sort;
      sortSelect.addEventListener("change", () => {
        state.sort = sortSelect.value;
        render();
      });
    }

    if (resetFilters) {
      resetFilters.addEventListener("click", () => {
        state.cat = "all";
        state.brand = "all";
        state.query = "";
        state.sort = "featured";
        if (searchInput) searchInput.value = "";
        if (searchClear) searchClear.hidden = true;
        if (brandSelect) brandSelect.value = "all";
        if (sortSelect) sortSelect.value = "featured";
        $$(".chip", chipsWrap).forEach((el) =>
          el.setAttribute("aria-pressed", String(el.dataset.cat === "all"))
        );
        render();
        if (searchInput) searchInput.focus();
      });
    }

    if (shareSelection) {
      shareSelection.addEventListener("click", async () => {
        const url = window.location.href;
        const shareData = {
          title: "Selección RC — Racing Hobbies Ecuador",
          text: "Mira esta selección de productos RC de Racing Hobbies Ecuador.",
          url,
        };
        try {
          if (navigator.share) {
            await navigator.share(shareData);
            return;
          }
          await navigator.clipboard.writeText(url);
          showToast("Enlace de la selección copiado ✓");
        } catch (error) {
          if (error && error.name === "AbortError") return;
          showToast("No pudimos compartir el enlace. Copia la dirección del navegador.");
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      const active = document.activeElement;
      const isTyping =
        active && ["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName);
      if (event.key === "/" && !isTyping && searchInput) {
        event.preventDefault();
        searchInput.focus();
      }
      if (
        event.key === "Escape" &&
        active === searchInput &&
        searchInput.value.length > 0
      ) {
        state.query = "";
        searchInput.value = "";
        if (searchClear) searchClear.hidden = true;
        render();
      }
    });

    function normalizeText(value) {
      return String(value)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .replace(/\s+/g, " ");
    }

    function comparePrice(a, b, direction) {
      const aHasPrice = Number.isFinite(a.price);
      const bHasPrice = Number.isFinite(b.price);
      if (!aHasPrice && !bHasPrice) return 0;
      if (!aHasPrice) return 1;
      if (!bHasPrice) return -1;
      return direction * (a.price - b.price);
    }

    function filterProducts() {
      let list = RH_PRODUCTS.slice();

      if (state.cat !== "all") {
        list = list.filter((p) => p.cat === state.cat);
      }

      if (state.brand !== "all") {
        list = list.filter((p) => productBrand(p).slug === state.brand);
      }

      approximate = false;
      if (state.query) {
        const allowed = new Set(list);
        const found = searchProducts(state.query);
        approximate = found.approximate;
        list = found.items.filter((p) => allowed.has(p));
      }

      switch (state.sort) {
        case "price-asc":
          list.sort((a, b) => comparePrice(a, b, 1));
          break;
        case "price-desc":
          list.sort((a, b) => comparePrice(a, b, -1));
          break;
        case "name":
          list.sort((a, b) => a.name.localeCompare(b.name, "es"));
          break;
        default: {
          // Al buscar manda el parecido con lo escrito.
          if (state.query) break;
          // Destacados primero: top > nuevo > oferta > resto
          const rank = { top: 0, nuevo: 1, oferta: 2 };
          list.sort(
            (a, b) =>
              (a.tag in rank ? rank[a.tag] : 3) - (b.tag in rank ? rank[b.tag] : 3)
          );
        }
      }

      // Lo agotado cierra la lista en cualquier orden, con su etiqueta.
      const soldOut = (p) => Number(p.availability === "agotado");
      return list.sort((a, b) => soldOut(a) - soldOut(b));
    }

    function syncURL() {
      const next = new URLSearchParams();
      if (state.cat !== "all") next.set("cat", state.cat);
      if (state.brand !== "all") next.set("brand", state.brand);
      if (state.query) next.set("q", state.query);
      if (state.sort !== "featured") next.set("sort", state.sort);
      attribution.forEach((value, key) => next.set(key, value));
      const query = next.toString();
      window.history.replaceState(
        { rhShown: shown },
        "",
        window.location.pathname + (query ? "?" + query : "")
      );
    }

    function render(keepShown) {
      const list = filterProducts();
      if (keepShown !== true) shown = PAGE_SIZE;
      currentList = list;
      updateMore();
      syncURL();
      unobserveReveals(grid);
      grid.textContent = "";
      const hasFilters =
        state.cat !== "all" ||
        state.brand !== "all" ||
        Boolean(state.query) ||
        state.sort !== "featured";
      if (resetFilters) resetFilters.hidden = !hasFilters;

      if (resultsInfo) {
        const catName =
          state.cat === "all" ? "todas las categorías" : catLabel(state.cat);
        const brandName =
          state.brand === "all"
            ? ""
            : availableBrands.find((brand) => brand.slug === state.brand)?.label || "";
        resultsInfo.textContent =
          list.length +
          (list.length === 1 ? " producto" : " productos") +
          " en " +
          catName +
          (brandName ? " de " + brandName : "") +
          (state.query
            ? approximate && list.length > 0
              ? `. Nada exacto para “${state.query}”, esto es lo más parecido`
              : ` (búsqueda: “${state.query}”)`
            : "");
      }

      if (list.length === 0) {
        if (state.query && window.RH_ANALYTICS) {
          const searchKey = state.query + "|0";
          if (searchKey !== lastSearchEvent) {
            window.RH_ANALYTICS.search(state.query, 0);
            lastSearchEvent = searchKey;
          }
        }
        const empty = document.createElement("div");
        empty.className = "empty-state span-all";
        const strong = document.createElement("strong");
        strong.textContent = "Sin resultados en pista";
        const p = document.createElement("p");
        p.textContent =
          "No encontramos productos con esos filtros. Prueba otra búsqueda o escríbenos: lo conseguimos por ti.";
        empty.append(strong, p);
        if (typeof waLink === "function") {
          const cta = document.createElement("a");
          cta.className = "btn btn-volt btn-sm empty-cta";
          cta.target = "_blank";
          cta.rel = "noopener noreferrer";
          const asked = state.query
            ? `Busco el producto: ${state.query}.`
            : "Busco un producto que no figura en el catálogo.";
          cta.href = waLink(`Hola, ${asked} ¿Podrían conseguirlo?`);
          cta.append(
            document.createTextNode("Pídelo por WhatsApp "),
            Object.assign(document.createElement("span"), {
              className: "arrow",
              textContent: "→",
              ariaHidden: "true",
            })
          );
          empty.appendChild(cta);
        }
        grid.appendChild(empty);
        return;
      }

      if (state.query && window.RH_ANALYTICS) {
        const searchKey = state.query + "|" + list.length;
        if (searchKey !== lastSearchEvent) {
          window.RH_ANALYTICS.search(state.query, list.length);
          lastSearchEvent = searchKey;
        }
      }
      if (window.RH_ANALYTICS) {
        const listName = [
          state.cat === "all" ? "Todas las categorías" : catLabel(state.cat),
          state.brand === "all" ? "" : availableBrands.find((brand) => brand.slug === state.brand)?.label,
        ].filter(Boolean).join(" — ");
        window.RH_ANALYTICS.viewItemList(listName, list);
      }
      list.slice(0, shown).forEach((p, i) => grid.appendChild(productCard(p, i % 8)));
      initReveals();
    }

    render(true);
  });
})();
