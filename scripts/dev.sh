#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

# npm run sets npm_config_prefix from the caller's npm config (often /usr/local),
# which breaks nvm. Clear it before loading nvm.
unset npm_config_prefix NPM_CONFIG_PREFIX

export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [ -s "$NVM_DIR/nvm.sh" ]; then
  # shellcheck source=/dev/null
  . "$NVM_DIR/nvm.sh"
else
  echo ""
  echo "nvm is not installed or not loaded."
  echo "Install nvm, then run:"
  echo "  nvm install 20"
  echo "  nvm use 20"
  echo "  npm run dev"
  echo ""
  exit 1
fi

if [ -f .nvmrc ]; then
  nvm install >/dev/null
  nvm use >/dev/null
elif ! node -v | grep -q '^v20\.'; then
  nvm install 20 >/dev/null
  nvm use 20 >/dev/null
fi

if ! node -v | grep -q '^v20\.'; then
  echo ""
  echo "This project requires Node 20."
  echo "Current: $(node -v)"
  echo ""
  echo "Run:"
  echo "  nvm install 20"
  echo "  nvm alias default 20"
  echo "  npm run dev"
  echo ""
  exit 1
fi

export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=2048}"
exec npx next dev "$@"
