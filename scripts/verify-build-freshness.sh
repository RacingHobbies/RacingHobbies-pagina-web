#!/usr/bin/env bash
set -euo pipefail

# Comprueba que cada artefacto minificado que se publica deriva EXACTAMENTE del
# fuente que audita `scripts/security-audit.sh`.
#
# Existe porque ese hueco es real y ya rompió producción: la auditoría valida la
# sintaxis de `js/main.js` y el SRI de `js/main.min.js`, pero nada demostraba que
# el segundo saliera del primero. Un `.min.js` manipulado —o simplemente
# olvidado tras editar el fuente— pasaba la auditoría entera: el SRI casa con el
# artefacto, no con su origen.
#
# Necesita red la primera vez (npx descarga las herramientas fijadas). Por eso
# va aparte de la auditoría, que debe poder correr sin conexión.

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_DIR"

# Los mismos parámetros que usa scripts/build-production.sh, desde el fichero
# que comparten: si el build cambia cómo compila, este comprobador lo hereda.
# shellcheck source=scripts/build-config.sh
source "${PROJECT_DIR}/scripts/build-config.sh"

command -v npx >/dev/null 2>&1 || {
  echo "ERROR: npx es necesario para recompilar los artefactos." >&2
  exit 1
}

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

stale=0

for source in config data main trazo portada buscador catalog contact analytics consent gtm-loader frame-guard version-guard apertura; do
  npx --yes "terser@${TERSER_VERSION}" "js/${source}.js" \
    --compress --mangle --comments false \
    --output "${work}/${source}.min.js" >/dev/null 2>&1
  if cmp -s "${work}/${source}.min.js" "js/${source}.min.js"; then
    echo "OK        js/${source}.min.js"
  else
    echo "DESFASADO js/${source}.min.js no coincide con js/${source}.js" >&2
    stale=1
  fi
done

for source in styles typography community-fix home-responsive format-parity cta-cards trazo portada; do
  npx --yes "lightningcss-cli@${LIGHTNINGCSS_VERSION}" --minify --targets "${CSS_TARGETS}" "css/${source}.css" \
    -o "${work}/${source}.min.css" >/dev/null 2>&1
  if cmp -s "${work}/${source}.min.css" "css/${source}.min.css"; then
    echo "OK        css/${source}.min.css"
  else
    echo "DESFASADO css/${source}.min.css no coincide con css/${source}.css" >&2
    stale=1
  fi
done

if (( stale )); then
  echo "ERROR: hay artefactos publicados que no derivan de su fuente. Ejecuta ./scripts/build-production.sh" >&2
  exit 1
fi

echo "Artefactos de producción al día: todos derivan de su fuente auditado."
