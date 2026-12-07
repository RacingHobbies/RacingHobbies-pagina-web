#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_DIR"

# Versiones fijadas: compilaciones reproducibles y menor riesgo de cadena
# de suministro que ejecutar paquetes cambiantes con la etiqueta "latest".
LIGHTNINGCSS_VERSION="1.33.0"
TERSER_VERSION="5.49.0"

# Base de navegadores para lightningcss.
#
# SIN --targets, lightningcss reescribe las media queries a sintaxis de rango:
# `(max-width: 899px)` se convierte en `(width<=899px)`. Esa sintaxis sólo la
# entienden Safari 16.4+, Chrome 104+ y Firefox 102+, y una media query que el
# navegador no sabe analizar equivale a `not all`: el bloque entero se
# descarta. Resultado en un iPhone con iOS 15: se cae la capa responsive
# COMPLETA —282 bloques en las seis hojas— y el teléfono recibe la maqueta de
# escritorio.
#
# Safari 15 es el target más barato que lo arregla. El rango necesita 16.4,
# pero `clamp()` existe desde Safari 13.1 y `padding-inline` desde 14.5, así
# que pedir 15 elimina la sintaxis de rango sin degradar nada más. Medido
# sobre las seis hojas: 282 bloques de rango -> 0, `clamp(` igual en las seis
# (334/9/13/35/145/17 antes y después), `padding-inline` igual (23/0/2/3/13/0),
# y 432.707 B -> 439.192 B, un +1,50%.
#
# OJO con bajar más o con usar una cláusula de cuota de uso (`>= 0.2%`): eso
# arrastra navegadores antiguos y sí degrada: a `safari >= 14` el `clamp(` de
# format-parity pasa de 145 a 152 y `padding-inline` de 13 a 26; con `>= 0.2%`
# el `clamp(` cae de 145 a 15. Mantén la lista explícita.
CSS_TARGETS="safari >= 15, ios_saf >= 15, chrome >= 90, firefox >= 90, edge >= 90, samsung >= 15, opera >= 76"

for source in styles typography community-fix home-responsive format-parity cta-cards; do
  npx --yes "lightningcss-cli@${LIGHTNINGCSS_VERSION}" --minify --targets "${CSS_TARGETS}" "css/${source}.css" -o "css/${source}.min.css"
done

for source in config data main catalog contact analytics consent gtm-loader frame-guard; do
  npx --yes "terser@${TERSER_VERSION}" "js/${source}.js" \
    --compress \
    --mangle \
    --comments false \
    --output "js/${source}.min.js"
done

bash scripts/update-csp-hashes.sh
bash scripts/update-sri.sh

echo "Archivos de producción actualizados."
