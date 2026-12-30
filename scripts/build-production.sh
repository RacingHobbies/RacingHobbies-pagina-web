#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_DIR"

# Versiones fijadas y base de navegadores: en un solo sitio para que el
# verificador de frescura compile EXACTAMENTE igual que este script.
# shellcheck source=scripts/build-config.sh
source "${PROJECT_DIR}/scripts/build-config.sh"

for source in styles typography community-fix home-responsive format-parity cta-cards trazo portada; do
  npx --yes "lightningcss-cli@${LIGHTNINGCSS_VERSION}" --minify --targets "${CSS_TARGETS}" "css/${source}.css" -o "css/${source}.min.css"
done

for source in config data main trazo portada buscador catalog contact analytics consent gtm-loader frame-guard version-guard apertura; do
  npx --yes "terser@${TERSER_VERSION}" "js/${source}.js" \
    --compress \
    --mangle \
    --comments false \
    --output "js/${source}.min.js"
done

bash scripts/update-csp-hashes.sh
bash scripts/update-sri.sh

echo "Archivos de producción actualizados."
