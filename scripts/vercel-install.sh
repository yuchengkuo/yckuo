#!/bin/bash
# Vercel's installCommand: clones the private content/ submodule, then installs.
set -e

if [ -z "$GITHUB_TOKEN" ]; then
  echo "Error: GITHUB_TOKEN environment variable is not set" >&2
  exit 1
fi

# -c keeps the token out of the git config on disk.
git -c url."https://${GITHUB_TOKEN}@github.com/".insteadOf="https://github.com/" \
  submodule update --init --recursive
# Dependencies run their own scripts during install.
unset GITHUB_TOKEN

if [ -z "$(ls -A content 2>/dev/null)" ]; then
  echo "Error: the content submodule is empty" >&2
  exit 1
fi

pnpm install
