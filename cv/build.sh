#!/usr/bin/env bash
# Builds both CVs into public/. Auxiliary files stay out of the repository.
set -euo pipefail
cd "$(dirname "$0")"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
for lang in en es; do
  pdflatex -interaction=nonstopmode -halt-on-error -output-directory="$out" "$lang.tex" > "$out/$lang.txt" || { tail -20 "$out/$lang.txt"; exit 1; }
done
cp "$out/en.pdf" ../public/David-Galdamez-CV.pdf
cp "$out/es.pdf" ../public/David-Galdamez-CV-es.pdf
