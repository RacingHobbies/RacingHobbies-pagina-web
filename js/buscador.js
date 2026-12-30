/* ==========================================================================
   Racing Hobbies Ecuador — Buscador del catálogo
   Entiende palabras en cualquier orden, plurales, sinónimos (muchos repuestos
   tienen el nombre en inglés) y errores de tipeo. Lo usa js/catalog.js.
   ========================================================================== */

(function () {
  "use strict";

  // Cada grupo se busca como una sola palabra.
  const GROUPS = [
    "carro auto coche car",
    "llanta neumatico goma tire tires",
    "rueda aro rin wheel",
    "amortiguador shock",
    "resorte muelle spring",
    "engranaje gear",
    "pinon pinion",
    "rodamiento balinera ruleman balero bearing",
    "tornillo perno screw",
    "tuerca nut",
    "arandela washer",
    "parachoque guardachoque bumper",
    "carroceria body",
    "chasis chassis",
    "eje shaft",
    "cardan cvd",
    "bateria pila battery",
    "soporte holder mount",
    "aluminio aluminum",
    "carbono carbon",
    "diferencial diff differential",
    "brazo arm",
    "direccion steering",
    "espejo retrovisor millor",
    "aleron wing",
    "pasador pin",
    "bujia glow",
    "combustible gasolina",
    "radio emisora transmisor mando control",
    "avion avioneta aeroplano",
    "repuesto pieza refaccion",
  ].map((group) => group.split(" "));

  // Cómo llama la gente a cada categoría.
  const CATEGORY_WORDS = {
    crawlers: "carro camioneta jeep 4x4 todoterreno crawler",
    pista: "carro pista",
    monster: "carro camioneta monster",
    camiones: "camion",
    aviones: "avion",
    helis: "helicoptero",
    energia: "bateria",
    cargadores: "cargador",
    radios: "radio",
    nitro: "nitro",
    louis: "repuesto",
  };

  const IGNORED = new Set(
    "a al con de del el en la las lo los o para por rc un una y".split(" ")
  );

  function normalize(value) {
    return String(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      // «1/24», «1:24» y «11,1» son un solo dato, no dos números sueltos.
      .replace(/(\d)\s*[/:]\s*(?=\d)/g, "$1e")
      .replace(/(\d)[.,](?=\d)/g, "$1p")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function stem(word) {
    if (word.length < 4 || /\d/.test(word)) return word;
    if (/[nrl]es$/.test(word)) return word.slice(0, -2);
    return word.replace(/s$/, "");
  }

  function words(value) {
    return normalize(value).split(" ").filter(Boolean).map(stem);
  }

  const synonyms = new Map();
  GROUPS.forEach((group) => {
    const stems = group.map(stem);
    stems.forEach((word) => synonyms.set(word, stems));
  });

  // Distancia de edición, contando dos letras cambiadas de orden como un error.
  function distance(a, b) {
    const rows = [Array.from({ length: b.length + 1 }, (_, j) => j)];
    for (let i = 1; i <= a.length; i += 1) {
      rows[i] = [i];
      for (let j = 1; j <= b.length; j += 1) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
        }
      }
    }
    return rows[a.length][b.length];
  }

  function isPrefix(token, word) {
    if (token.length < 2 || !word.startsWith(token)) return false;
    // «500» no debe encontrar «5000», pero «5000» sí «5000mAh».
    return !(/\d$/.test(token) && /\d/.test(word[token.length] || ""));
  }

  function scoreToken(token, entry) {
    let best = 0;
    (synonyms.get(token) || [token]).forEach((word) => {
      if (entry.category.includes(word)) best = Math.max(best, 12);
      if (entry.name.includes(word)) best = Math.max(best, 10);
      if (entry.other.includes(word)) best = Math.max(best, 6);
    });
    if (best) return best;
    if (entry.name.some((word) => isPrefix(token, word))) return 5;
    if (entry.other.concat(entry.category).some((word) => isPrefix(token, word))) return 3;
    return token.length >= 4 && entry.compact.includes(token) ? 1 : 0;
  }

  /* `describe(product)` entrega el texto extra de cada producto: marca y
     nombre de la categoría. */
  function create(products, describe) {
    const index = products.map((product) => {
      const text = [product.id, product.desc, describe(product), ...product.specs].join(" ");
      return {
        product,
        name: words(product.name),
        other: words(text),
        category: words(CATEGORY_WORDS[product.cat] || ""),
        compact: normalize(product.name + " " + text).replace(/ /g, ""),
      };
    });
    const vocabulary = new Set(synonyms.keys());
    index.forEach((entry) =>
      entry.name.concat(entry.other, entry.category).forEach((word) => {
        if (word.length >= 4 && !/\d/.test(word)) vocabulary.add(word);
      })
    );

    function correct(token) {
      if (token.length < 5 || /\d/.test(token)) return token;
      if (index.some((entry) => scoreToken(token, entry) > 0)) return token;
      let best = token;
      let bestDistance = token.length >= 8 ? 3 : 2;
      vocabulary.forEach((word) => {
        if (word[0] !== token[0] || Math.abs(word.length - token.length) > 2) return;
        const d = distance(token, word);
        if (d < bestDistance) {
          best = word;
          bestDistance = d;
        }
      });
      return best;
    }

    function collect(tokens, minimum) {
      return index
        .map((entry, position) => {
          const scores = tokens.map((token) => scoreToken(token, entry));
          return {
            product: entry.product,
            position,
            hits: scores.filter(Boolean).length,
            score: scores.reduce((sum, value) => sum + value, 0),
          };
        })
        .filter((result) => result.hits >= minimum);
    }

    return function search(query) {
      let text = normalize(query);
      // «carro a control remoto» es un carro, no un radio.
      const withoutRemote = text.replace(/\b(a |de )?(control remoto|radio ?control)\b/g, " ").trim();
      text = withoutRemote || (text && "radio");
      const all = text.split(" ").filter(Boolean);
      const useful = all.filter((word) => !IGNORED.has(word));
      const tokens = (useful.length ? useful : all).map(stem);
      if (tokens.length === 0) return { items: [], approximate: false };

      const compact = text.replace(/ /g, "");
      let approximate = false;
      let results = collect(tokens, tokens.length);
      if (results.length === 0 && compact.length >= 3 && /[a-z]/.test(compact)) {
        results = index
          .map((entry, position) => ({ product: entry.product, position, hits: 1, score: 1, entry }))
          .filter((result) => result.entry.compact.includes(compact));
      }
      if (results.length === 0) {
        approximate = true;
        const corrected = tokens.map(correct);
        results = collect(corrected, corrected.length);
        const specific = corrected.filter((token) => token.length >= 3);
        if (results.length === 0 && specific.length > 0) {
          results = collect(specific, 1);
          const top = Math.max(0, ...results.map((result) => result.hits));
          results = results.filter((result) => result.hits === top);
        }
      }
      results.sort((a, b) => b.score - a.score || a.position - b.position);
      return {
        items: results.map((result) => result.product),
        approximate: approximate && results.length > 0,
      };
    };
  }

  window.RH_SEARCH = { create };
})();
