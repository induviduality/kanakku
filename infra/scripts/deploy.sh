#!/usr/bin/env bash
# Explicit production deployment or preview command. Safe to call locally or
# through the forced SSH command; never triggered merely by a push.
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

die() { printf 'deploy: %s\n' "$*" >&2; exit 1; }
usage() {
    printf 'Usage: bash %s production {all|frontend|backend}\n       bash %s preview-{up|down|status} <branch>\n' "$0" "$0" >&2
    exit 2
}
[[ $# == 2 ]] || usage
case "$1" in
    preview-up|preview-down|preview-status)
        exec bash "$SCRIPT_DIR/preview.sh" "${1#preview-}" "$2"
        ;;
    production)
        case "$2" in all|frontend|backend) ;; *) usage ;; esac
        ;;
    *) usage ;;
esac

# The configured production directory is required (do not guess a checkout).
[[ -n "${KANAKKU_PROD_DIR:-}" ]] || die "set KANAKKU_PROD_DIR"
cd "$KANAKKU_PROD_DIR"
lock_dir="${XDG_STATE_HOME:-$HOME/.local/state}/kanakku-deploy"
mkdir -p -- "$lock_dir"
exec 8>"$lock_dir/production.lock"
flock -x 8
[[ "$(git symbolic-ref --quiet --short HEAD)" == master ]] || die "production checkout must be on master"
[[ -z "$(git status --porcelain --untracked-files=no)" ]] || die "production checkout has tracked edits"
[[ -f infra/.env && -f infra/docker-compose.yml ]] || die "production configuration is missing"

# Verify the original stack exists before building; do not create a new
# project/volume due to an incorrect directory or Compose project setting.
if [[ -n "${KANAKKU_PROD_PROJECT:-}" ]]; then
    export COMPOSE_PROJECT_NAME="$KANAKKU_PROD_PROJECT"
fi
compose=(docker compose -f infra/docker-compose.yml --project-directory "$PWD/infra")
[[ -n "$("${compose[@]}" ps -q db)" ]] || die "existing production database container not found"
[[ -n "$("${compose[@]}" ps -q api)" ]] || die "existing production API container not found"

# Latest master is fetched only on an explicitly requested deployment.
git fetch --no-tags origin refs/heads/master
git merge-base --is-ancestor HEAD FETCH_HEAD || die "production master has diverged; reconcile manually"
git merge --ff-only FETCH_HEAD
printf '==> Deploying production master at %s\n' "$(git rev-parse --short HEAD)"
# Preserve the existing script and volumes; it applies the requested component scope.
bash infra/scripts/redeploy.sh "$2"

# Report a failed restart rather than returning workflow success prematurely.
for ((i=0; i<60; i++)); do
    if "${compose[@]}" exec -T api python -c "import urllib.request; urllib.request.urlopen('http://localhost:8765/health', timeout=3)" >/dev/null 2>&1; then
        printf 'Production API healthy\n'
        exit 0
    fi
    sleep 2
done
die "production API did not become healthy; inspect logs"
