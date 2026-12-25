#!/bin/bash
# tools/still.sh Id:out.png ...  (bundles once, renders in parallel)
cd "$(dirname "$0")/.."; B=$(ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell | head -1)
npx remotion bundle src/index.jsx --out-dir "${BUNDLE:-out/tmp/bundle}" 2>&1 | grep -iE 'error|cannot'
for a in "$@"; do npx remotion still "${BUNDLE:-out/tmp/bundle}" "${a%%:*}" "${a#*:}" --browser-executable="$B" --log=error 2>&1 | tail -3 & done; wait
