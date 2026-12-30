#!/usr/bin/env bash
# Explicit production deployment or preview command. Safe to call locally or
# through the forced SSH command; never triggered merely by a push.
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

die() { printf 'deploy: %s\n' "$*" >&2; exit 1; }
usage() {
    printf 'Usage: bash %s production-{up|down|status|redeploy} {all|frontend|api}\n       bash %s preview-{up|down|status} <branch>\n' "$0" "$0" >&2
    exit 2
}
[[ $# == 2 ]] || usage
case "$1" in
    preview-up|preview-down|preview-status)
        exec bash "$SCRIPT_DIR/preview.sh" "${1#preview-}" "$2"
        ;;
    production|production-up|production-down|production-status|production-redeploy)
        case "$2" in
            all) scope=all; services=() ;;
            frontend) scope=frontend; services=(frontend) ;;
            api|backend) scope=backend; services=(api worker) ;;
            *) usage ;;
        esac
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
[[ -n "$("${compose[@]}" ps -a -q db)" ]] || die "existing production database container not found"
[[ -n "$("${compose[@]}" ps -a -q api)" ]] || die "existing production API container not found"

case "$1" in
    production-status)
        exec "${compose[@]}" ps -a "${services[@]}"
        ;;
    production-down)
        # Stop existing containers so their volumes and identity stay intact.
        "${compose[@]}" stop "${services[@]}"
        exec "${compose[@]}" ps -a "${services[@]}"
        ;;
    production-up)
        "${compose[@]}" start "${services[@]}"
        ;;
    production|production-redeploy)
        # Redeploy rebuilds app services using the existing infrastructure.
        [[ -n "$("${compose[@]}" ps -q db)" ]] || die "production database is stopped; run production-up all first"
        [[ -n "$("${compose[@]}" ps -q redis)" ]] || die "production Redis is stopped; run production-up all first"

        # Latest master is fetched only on an explicitly requested deployment.
        git fetch --no-tags origin refs/heads/master
        git merge-base --is-ancestor HEAD FETCH_HEAD || die "production master has diverged; reconcile manually"
        git merge --ff-only FETCH_HEAD
        printf '==> Deploying production master at %s\n' "$(git rev-parse --short HEAD)"
        bash infra/scripts/redeploy.sh "$scope"
        ;;
esac

"${compose[@]}" ps -a "${services[@]}"
if [[ "$scope" == frontend ]]; then
    [[ -n "$("${compose[@]}" ps -q frontend)" ]] || die "production frontend is not running"
    exit 0
fi

# Report a failed restart rather than returning workflow success prematurely.
for ((i=0; i<60; i++)); do
    if "${compose[@]}" exec -T api python -c "import urllib.request; urllib.request.urlopen('http://localhost:8765/health', timeout=3)" >/dev/null 2>&1; then
        printf 'Production API healthy\n'
        exit 0
    fi
    sleep 2
done
die "production API did not become healthy; inspect logs"
