#!/bin/bash
# Copies the finished resume into the private content submodule, served at /resume.pdf.
#   pnpm resume [path/to/resume.pdf]     default: ../resume/resume.pdf
set -euo pipefail
cd "$(dirname "$0")/.."

src="${1:-../resume/resume.pdf}"
if [ ! -f "$src" ]; then
  echo "Error: $src not found" >&2
  exit 1
fi

cp "$src" content/resume.pdf
echo "Copied $src ($(( ($(wc -c < content/resume.pdf) + 512) / 1024 )) KB)"
echo "Next: update the size in content/contact.mdoc, commit content/, then bump the submodule."
