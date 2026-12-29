#!/usr/bin/env bash
set -euo pipefail

install_and_build() {
  (cd "$1" && npm ci && npm run build)
}

main() {
  cd "$(dirname "${BASH_SOURCE[0]}")/.."
  git pull --ff-only
  install_and_build api
  install_and_build front
  sudo systemctl start mealify-backup.service
  (cd api && npm run db:migrate)
  sudo systemctl restart mealify-api.service
}

main "$@"
exit
