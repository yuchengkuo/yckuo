#!/bin/bash

# Copies the finished resume PDF into the private content submodule, where
# `src/pages/resume.pdf.ts` serves it at /resume.pdf. Run only when the resume changes; the
# PDF is built in the separate resume project, never here.
#
#   pnpm resume                     from ../resume/resume.pdf
#   pnpm resume path/to/resume.pdf  from anywhere else

set -euo pipefail
cd "$(dirname "$0")/.."

src="${1:-../resume/resume.pdf}"
dest="content/resume.pdf"

if [ ! -f "$src" ]; then
  echo "Error: $src not found" >&2
  exit 1
fi

cp "$src" "$dest"
kb=$(( ($(wc -c < "$dest") + 512) / 1024 ))
echo "Copied $src -> $dest (${kb} KB)"
echo "Next: update the size label in content/contact.mdoc, then commit content/ and bump the submodule."
