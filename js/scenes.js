/* ==========================================================================
   Racing Hobbies Ecuador — Escenas de la portada
   Tres escenas ligadas al scroll, sin librerías:
     escala  La silueta del FJ40 a tamaño real se encoge hasta 1:10 y se
             vuelve foto; luego llegan 1:18 y 1:24 en su proporción.
     ruta    El scroll es el gatillo: cada modelo recorre su terreno.
     bestia  El T-Maxx levanta la trompa al acelerar.
   Todas leen el scroll nativo (nada lo secuestra) y sólo trabajan mientras se
   ven. Sin JavaScript o con movimiento reducido no se añade la clase
   `escenas` y el CSS muestra el mismo contenido como página normal.
   ========================================================================== */

(function () {
  "use strict";

  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (REDUCED.matches || !("IntersectionObserver" in window)) return;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  // Progreso suavizado de `v` entre `a` y `b`.
  const paso = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // Bucle por escena: corre sólo mientras la sección está cerca de la pantalla.
  function escena(section, medir, pintar) {
    let activo = false;
    let frame = 0;
    const tick = (now) => {
      frame = 0;
      if (!activo) return;
      pintar(now);
      frame = window.requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver((entries) => {
      activo = entries[entries.length - 1].isIntersecting;
      if (activo && !frame) frame = window.requestAnimationFrame(tick);
    }, { rootMargin: "15% 0px" });
    // Observa el ancho y el alto de la sección: cubre giro, zoom y la barra
    // del navegador móvil sin escuchar cada `resize`.
    new ResizeObserver(() => {
      medir();
      pintar(performance.now());
    }).observe(section);
    observer.observe(section);
  }

  // 0 cuando la sección toca el borde superior, 1 cuando su escenario se suelta.
  const avance = (section, stage) => {
    const recorrido = section.offsetHeight - stage.offsetHeight;
    return clamp(-section.getBoundingClientRect().top / Math.max(1, recorrido), 0, 1);
  };

  /* ---------- Portada: el FJ40 se va hacia la izquierda ---------- */

  function initPortada() {
    const section = document.querySelector(".portada");
    const modelo = document.querySelector("[data-portada-modelo]");
    if (!section || !modelo) return;
    let alto = 1;
    escena(section, () => { alto = section.offsetHeight; }, () => {
      const p = clamp(-section.getBoundingClientRect().top / alto, 0, 1);
      modelo.style.transform = "translate3d(" + (p * -58).toFixed(2) + "%,0,0)";
    });
  }

  /* ---------- La escala ---------- */

  function initEscala() {
    const section = document.querySelector('[data-escena="escala"]');
    if (!section) return;
    const $ = (sel) => section.querySelector(sel);
    const stage = $(".escala-stage");
    const cuerpo = $(".m-10 .modelo-cuerpo");
    const foto = $(".m-10 img");
    const silueta = $(".silueta");
    const textoReal = $(".escala-real");
    const textoMini = $(".escala-mini");
    const ratio = $("[data-ratio]");
    const otros = [$(".m-18"), $(".m-24")];
    const pies = Array.from(section.querySelectorAll("figcaption"));
    let dx = 0;
    let dy = 0;
    let inicio = 10;
    let ancho = 1;
    let pintado = -1;

    const medir = () => {
      pintado = -1;
      cuerpo.style.transform = "none";
      const s = stage.getBoundingClientRect();
      const c = cuerpo.getBoundingClientRect();
      ancho = s.width;
      dx = s.left + s.width / 2 - (c.left + c.width / 2);
      dy = s.top + s.height * 0.56 - (c.top + c.height / 2);
      // A 1:1 mide diez veces más que a 1:10. En pantallas altas hace falta
      // algo más para que la carrocería cubra todo el alto.
      inicio = Math.max(10, (s.height * 1.25) / (c.height * 0.36));
    };

    escena(section, medir, () => {
      const p = avance(section, stage);
      if (p === pintado) return;
      pintado = p;
      const encoge = paso(0.1, 0.5, p);
      // Interpolación geométrica: el ojo percibe la escala en proporción.
      const escala = inicio * Math.pow(1 / inicio, encoge);
      const aparta = paso(0.62, 0.82, p);
      cuerpo.style.transform =
        "translate3d(" + (dx * (1 - aparta)).toFixed(1) + "px," + (dy * (1 - aparta)).toFixed(1) +
        "px,0) scale(" + escala.toFixed(4) + ")";
      const revela = paso(0.48, 0.57, p);
      foto.style.opacity = revela.toFixed(3);
      silueta.style.opacity = (1 - paso(0.54, 0.6, p)).toFixed(3);
      textoReal.style.opacity = (1 - paso(0.12, 0.22, p)).toFixed(3);
      textoMini.style.opacity = paso(0.42, 0.52, p).toFixed(3);
      ratio.textContent = String(clamp(Math.round(10 / escala), 1, 10));
      ratio.parentNode.style.opacity = (1 - paso(0.62, 0.7, p)).toFixed(3);
      otros.forEach((figura, i) => {
        const entra = paso(0.64 + i * 0.07, 0.86 + i * 0.07, p);
        figura.style.transform = "translate3d(" + ((1 - entra) * ancho).toFixed(1) + "px,0,0)";
      });
      const pie = paso(0.8, 0.9, p).toFixed(3);
      pies.forEach((el) => { el.style.opacity = pie; });
      section.classList.toggle("escala-lista", p > 0.8);
    });
  }

  /* ---------- La ruta ---------- */

  // Alturas del suelo por tramo, en fracción del alto (0 arriba, 1 abajo).
  // Entre puntos se interpola con coseno, así la pendiente nunca se quiebra.
  const TRAMOS = [
    {
      cielo: "#3dfe40", lejos: "#22d62b", cerca: "#0f9a1b", suelo: "#0b120c",
      perfil: [[0, 0.8], [0.2, 0.8], [0.3, 0.72], [0.38, 0.74], [0.5, 0.6], [0.58, 0.63], [0.7, 0.52], [0.8, 0.6], [1, 0.78]],
      eje: [0.17, 0.86], pie: 0.955, rugoso: 1,
    },
    {
      cielo: "#ffb000", lejos: "#f58f00", cerca: "#cf5f00", suelo: "#2b1307",
      perfil: [[0, 0.78], [0.25, 0.8], [0.4, 0.78], [0.55, 0.6], [0.565, 0.88], [0.72, 0.88], [0.82, 0.78], [1, 0.8]],
      eje: [0.14, 0.86], pie: 0.9, salto: [0.54, 0.84, 0.2],
    },
    {
      cielo: "#ffffff", lejos: "#dde5dd", cerca: "#b3c0b5", suelo: "#1b221c",
      perfil: [[0, 0.8], [0.3, 0.78], [0.55, 0.83], [0.8, 0.79], [1, 0.8]],
      eje: [0.12, 0.88], pie: 0.9, inclina: 0.17, bordillo: true,
    },
    {
      cielo: "#8fdcff", lejos: "#62c4f2", cerca: "#2c9d56", suelo: "#0f5c2c",
      perfil: [[0, 0.8], [0.45, 0.8], [0.7, 0.9], [1, 0.88]],
      eje: [0.15, 0.55], pie: 0.99, vuelo: [0.3, 0.72, 0.38], pista: true,
    },
    {
      cielo: "#3dfe40", lejos: "#22d62b", cerca: "#0f9a1b", suelo: "#0b120c",
      perfil: [[0, 0.88], [0.4, 0.84], [0.6, 0.84], [1, 0.84]],
      eje: [0.3, 0.6], pie: 0.99, vuelo: [-0.4, 0.1, 0.2],
    },
  ];
  const CLAVES = ["cielo", "lejos", "cerca", "suelo"];
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  TRAMOS.forEach((t) => CLAVES.forEach((k) => { t[k] = rgb(t[k]); }));

  function initRuta() {
    const section = document.querySelector('[data-escena="ruta"]');
    if (!section) return;
    const stage = section.querySelector(".ruta-stage");
    const canvas = section.querySelector(".ruta-mundo");
    const ctx = canvas.getContext("2d");
    const tramos = Array.from(section.querySelectorAll(".tramo"));
    const autos = tramos.map((t) => t.querySelector(".tramo-modelo"));
    const volante = section.querySelector(".radio-volante");
    const gatillo = section.querySelector(".radio-gatillo");
    const radio = section.querySelector(".ruta-radio");
    if (!ctx) return;

    let W = 1;
    let H = 1;
    let Z = 1; // ancho de un tramo en píxeles
    let base = 0; // dónde se planta el modelo en pantalla
    let p = null;
    let previo = 0;
    let velocidad = 0;
    let actual = -1;
    const polvo = [];
    let medidas = [];

    const medir = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      Z = Math.max(W * 1.25, H * 1.35);
      base = W > 899 ? W * 0.66 : W * 0.5;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      medidas = autos.map((a) => ({ w: a.offsetWidth, h: a.offsetHeight }));
    };

    const suelo = (u) => {
      const g = u / Z;
      const i = clamp(Math.floor(g), 0, TRAMOS.length - 1);
      const t = TRAMOS[i];
      const x = clamp(g - i, 0, 1);
      const pts = t.perfil;
      let k = 1;
      while (k < pts.length - 1 && pts[k][0] < x) k += 1;
      const a = pts[k - 1];
      const b = pts[k];
      const f = clamp((x - a[0]) / (b[0] - a[0]), 0, 1);
      // El borde de la rampa cae en vertical; el resto ondula.
      const s = b[0] - a[0] < 0.03 ? f : (1 - Math.cos(f * Math.PI)) / 2;
      let y = lerp(a[1], b[1], s);
      if (t.rugoso) {
        const m = Math.sin(x * Math.PI);
        y += (Math.sin(u / 23) * 0.005 + Math.sin(u / 57) * 0.009) * m;
      }
      return y * H;
    };

    const mezcla = (clave, pos) => {
      const i = clamp(Math.floor(pos), 0, TRAMOS.length - 1);
      const j = Math.min(i + 1, TRAMOS.length - 1);
      const f = paso(0.86, 1, pos - i);
      const a = TRAMOS[i][clave];
      const b = TRAMOS[j][clave];
      return "rgb(" + a.map((v, n) => Math.round(lerp(v, b[n], f))).join(",") + ")";
    };

    // Los modelos miran a la izquierda, así que la ruta avanza hacia allí:
    // un punto del mundo `u` se dibuja en `base - (u - camara)`.
    const montes = (camara) => {
      const paso2 = W > 899 ? W * 0.62 : W * 1.05;
      const corr = camara * 0.18;
      const n0 = Math.floor((corr - W) / paso2) - 1;
      ctx.beginPath();
      const nieve = [];
      for (let n = n0; n < n0 + Math.ceil((2 * W) / paso2) + 4; n += 1) {
        const cx = base + corr - n * paso2;
        const alto = H * (0.34 + 0.12 * Math.abs(Math.sin(n * 2.3)));
        const pie = H * 0.86;
        const medio = paso2 * 0.62;
        const cima = pie - alto;
        // Cono de volcán andino: faldas cóncavas y cráter pequeño.
        ctx.moveTo(cx - medio, pie);
        ctx.quadraticCurveTo(cx - medio * 0.32, pie - alto * 0.34, cx - medio * 0.07, cima);
        ctx.lineTo(cx + medio * 0.07, cima);
        ctx.quadraticCurveTo(cx + medio * 0.32, pie - alto * 0.34, cx + medio, pie);
        nieve.push([cx, cima, medio, alto]);
      }
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      nieve.forEach(([cx, y, m, a]) => {
        ctx.moveTo(cx - m * 0.07, y);
        ctx.lineTo(cx + m * 0.07, y);
        ctx.quadraticCurveTo(cx + m * 0.12, y + a * 0.17, cx + m * 0.185, y + a * 0.29);
        ctx.lineTo(cx + m * 0.1, y + a * 0.23);
        ctx.lineTo(cx + m * 0.045, y + a * 0.34);
        ctx.lineTo(cx - m * 0.03, y + a * 0.22);
        ctx.lineTo(cx - m * 0.1, y + a * 0.32);
        ctx.lineTo(cx - m * 0.185, y + a * 0.29);
        ctx.quadraticCurveTo(cx - m * 0.12, y + a * 0.17, cx - m * 0.07, y);
      });
      ctx.fill();
    };

    const lomas = (camara) => {
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W + 16; x += 16) {
        const u = (camara * 0.45 + base - x) / H;
        ctx.lineTo(x, H * (0.735 + 0.05 * Math.sin(u * 2.1) + 0.025 * Math.sin(u * 5.3 + 1)));
      }
      ctx.lineTo(W, H);
      ctx.fill();
    };

    const terreno = (camara) => {
      const u = (x) => camara + base - x;
      ctx.beginPath();
      ctx.moveTo(-4, H + 4);
      for (let x = -4; x <= W + 6; x += 5) ctx.lineTo(x, suelo(u(x)));
      ctx.lineTo(W + 6, H + 4);
      ctx.fill();

      const lado = H * 0.075;
      const desde = Math.floor(u(W) / lado);
      const hasta = Math.ceil(u(0) / lado);
      for (let n = desde; n <= hasta; n += 1) {
        const centro = (n + 0.5) * lado;
        const i = Math.floor(centro / Z);
        const t = TRAMOS[i];
        if (!t) continue;
        const x0 = base - (n * lado - camara);
        const x1 = x0 - lado;
        const y0 = suelo(n * lado);
        const y1 = suelo((n + 1) * lado);
        if (t.bordillo) {
          // Piano de curva: dos colores que siguen la pendiente.
          ctx.fillStyle = n % 2 ? "#ff3b1f" : "#fff";
          ctx.beginPath();
          ctx.moveTo(x0, y0 - 1);
          ctx.lineTo(x1, y1 - 1);
          ctx.lineTo(x1, y1 + H * 0.026);
          ctx.lineTo(x0, y0 + H * 0.026);
          ctx.fill();
        } else if (t.pista && centro - i * Z < Z * 0.45 && n % 2) {
          ctx.fillStyle = "#fff";
          ctx.fillRect(x1, y1 + H * 0.05, lado, H * 0.014);
        }
      }

      // Helipuerto bajo el último tramo.
      const hx = base - (Z * 4.62 - camara);
      if (hx > -W && hx < W * 2) {
        const hy = suelo(Z * 4.62);
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.ellipse(hx, hy + H * 0.055, H * 0.27, H * 0.045, 0, 0, Math.PI * 2);
        ctx.fill();
        // La H, aplastada por la misma perspectiva que el círculo.
        const m = H * 0.075;
        const cy = hy + H * 0.055;
        ctx.fillStyle = "#0b120c";
        ctx.fillRect(hx - m, cy - H * 0.028, m * 0.36, H * 0.056);
        ctx.fillRect(hx + m * 0.64, cy - H * 0.028, m * 0.36, H * 0.056);
        ctx.fillRect(hx - m, cy - H * 0.006, m * 2, H * 0.012);
      }
    };

    const colocar = (camara, now) => {
      const pos = camara / Z;
      autos.forEach((auto, i) => {
        const t = pos - i;
        const visible = t > -0.16 && t < 1.02;
        auto.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        const m = medidas[i];
        const c = TRAMOS[i];
        let sx = base;
        if (i > 0) sx += (1 - paso(-0.14, 0.16, t)) * (W - base + m.w * 0.7);
        if (i < autos.length - 1) sx -= paso(0.84, 1, t) * (base + m.w * 0.8);
        const u = camara + base - sx;
        const x = u / Z - i;
        const delante = suelo(u + m.w * (0.5 - c.eje[0]));
        const detras = suelo(u - m.w * (c.eje[1] - 0.5));
        const batalla = m.w * (c.eje[1] - c.eje[0]);
        let y = (delante + detras) / 2;
        let giro = clamp(Math.atan2(detras - delante, batalla), -0.5, 0.5);
        giro += c.inclina || 0;
        if (c.salto) {
          const [a, b, alto] = c.salto;
          if (x > a - 0.1 && x < b) {
            // En el aire manda la parábola, no el terreno de abajo.
            const f = clamp((x - a) / (b - a), 0, 1);
            const y0 = H * 0.62;
            const y1 = suelo((i + b) * Z);
            const vuelo = lerp(y0, y1, f) - Math.sin(f * Math.PI) * alto * H;
            const mezclaVuelo = paso(a - 0.1, a, x);
            y = lerp(y, vuelo, mezclaVuelo);
            giro = lerp(giro, lerp(0.34, -0.2, f), mezclaVuelo) * (1 - paso(b - 0.03, b, x));
          }
        }
        if (c.vuelo) {
          const [a, b, alto] = c.vuelo;
          const f = paso(a, b, x);
          y = lerp(y, H * 0.8, f) - f * alto * H + Math.sin(now / 620) * 7 * f;
          giro = lerp(giro, i === 3 ? Math.sin(f * Math.PI) * 0.26 + 0.04 : clamp(velocidad * -6, -0.16, 0.16), f);
        }
        auto.style.transform =
          "translate3d(" + (sx - m.w / 2).toFixed(1) + "px," + (y - m.h * c.pie).toFixed(1) +
          "px,0) rotate(" + giro.toFixed(4) + "rad)";
        const rapido = Math.abs(velocidad) > 0.0025;
        if (rapido && !c.vuelo && polvo.length < 46 && t > 0 && t < 0.95 && !(c.salto && x > c.salto[0] && x < c.salto[1])) {
          polvo.push({ u: u - m.w * 0.4, y: detras, r: H * (0.008 + Math.random() * 0.016), vida: 1, vy: Math.random() * 1.6 });
        }
      });
    };

    const pintar = (now) => {
      const meta = avance(section, stage) * (TRAMOS.length - 0.32);
      if (p === null) p = meta;
      p += (meta - p) * 0.16;
      velocidad = lerp(velocidad, p - previo, 0.25);
      previo = p;
      const camara = p * Z;

      ctx.fillStyle = mezcla("cielo", p);
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = mezcla("lejos", p);
      montes(camara);
      ctx.fillStyle = mezcla("cerca", p);
      lomas(camara);
      ctx.fillStyle = mezcla("suelo", p);
      const colorSuelo = ctx.fillStyle;
      terreno(camara);
      colocar(camara, now);

      ctx.fillStyle = colorSuelo;
      for (let i = polvo.length - 1; i >= 0; i -= 1) {
        const d = polvo[i];
        d.vida -= 0.035;
        d.y -= d.vy;
        if (d.vida <= 0) { polvo.splice(i, 1); continue; }
        ctx.globalAlpha = d.vida * 0.55;
        ctx.beginPath();
        ctx.arc(base - (d.u - camara), d.y, d.r * (2 - d.vida), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const i = clamp(Math.floor(p + 0.06), 0, tramos.length - 1);
      if (i !== actual) {
        actual = i;
        tramos.forEach((t, n) => t.classList.toggle("es-actual", n === i));
      }
      if (radio.offsetParent) {
        volante.style.transform = "rotate(" + (p * -220).toFixed(1) + "deg)";
        gatillo.style.transform = "translateX(" + clamp(Math.abs(velocidad) * -900, -9, 0).toFixed(1) + "px)";
      }
    };

    escena(section, medir, pintar);
  }

  /* ---------- La bestia: caballito ---------- */

  function initBestia() {
    const section = document.querySelector('[data-escena="bestia"]');
    if (!section) return;
    const visual = section.querySelector(".feature-img");
    let alto = 1;
    escena(section, () => { alto = section.offsetHeight; }, () => {
      const centro = section.getBoundingClientRect().top + alto / 2 - window.innerHeight / 2;
      const p = clamp(1 - Math.abs(centro) / (window.innerHeight * 0.75), 0, 1);
      visual.style.transform = "rotate(" + (paso(0.1, 0.95, p) * -17).toFixed(2) + "deg)";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.classList.add("escenas");
    initPortada();
    initEscala();
    initRuta();
    initBestia();
  });
})();
