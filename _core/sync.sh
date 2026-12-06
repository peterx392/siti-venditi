#!/bin/bash
# Copia la base comune dell'app in un sito. Uso: ./_core/sync.sh inordine
set -e
S=$1
cd "$(dirname "$0")"
find . -type f ! -name sync.sh ! -name setup-site.py | while read f; do mkdir -p "../$S/$(dirname "$f")"; cp "$f" "../$S/$f"; done
