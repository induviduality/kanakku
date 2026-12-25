#!/usr/bin/env bash
# On-demand, synthetic-data-only Kanakku previews. No production checkout or env.
set -euo pipefail
umask 077

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INFRA_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
STATE_ROOT="${KANAKKU_PREVIEW_DIR:-$HOME/.local/state/kanakku-previews}"
REPO_URL="${KANAKKU_REPO_URL:-https://github.com/induviduality/kanakku.git}"

die() { printf 'preview: %s\n' "$*" >&2; exit 1; }
usage() {
    printf 'Usage: bash %s {up|down|status} <non-master branch>\n' "$0" >&2
    exit 2
}

[[ $# == 2 ]] || usage
operation=$1
branch=$2
case "$operation" in up|down|status) ;; *) usage ;; esac
# Reject option-like refs, shell metacharacters, tags and production names.
[[ "$branch" =~ ^[a-zA-Z0-9][a-zA-Z0-9._/-]{0,99}$ ]] || die "invalid branch"
git check-ref-format "refs/heads/$branch" >/dev/null || die "invalid branch ref"
case "$branch" in master|main) die "production branch is not a preview" ;; esac
# Machine-local settings are not production .env and are never shell-sourced.
# Explicit environment variables (including the trusted SSH dispatcher) win.
# Status/down use the existing saved configuration even if the local file changes.
if [[ "$operation" == up ]]; then
    config_file="${KANAKKU_PREVIEW_CONFIG:-$INFRA_DIR/preview.env}"
    if [[ -n "${KANAKKU_PREVIEW_CONFIG:-}" && ! -f "$config_file" ]]; then
        die "preview configuration file not found: $config_file"
    fi
    if [[ -f "$config_file" ]]; then
        declare -A seen_config=()
        while IFS= read -r line || [[ -n "$line" ]]; do
            line="${line%$'\r'}"
            [[ "$line" =~ ^[[:space:]]*(#|$) ]] && continue
            [[ "$line" =~ ^([A-Z_]+)=([^[:space:]]*)$ ]] || die "invalid preview configuration entry"
            key="${BASH_REMATCH[1]}"
            value="${BASH_REMATCH[2]}"
            case "$key" in
                KANAKKU_PREVIEW_BIND|KANAKKU_PREVIEW_LAN_HOST|KANAKKU_PREVIEW_PORT_START|KANAKKU_PREVIEW_PORT_END) ;;
                *) die "unsupported preview configuration key: $key" ;;
            esac
            [[ ! -v 'seen_config[$key]' ]] || die "duplicate preview configuration key: $key"
            seen_config[$key]=1
            if [[ ! -v "$key" ]]; then
                printf -v "$key" '%s' "$value"
            fi
        done < "$config_file"
    fi
    BIND="${KANAKKU_PREVIEW_BIND:-127.0.0.1}"
    PORT_START="${KANAKKU_PREVIEW_PORT_START:-19090}"
    PORT_END="${KANAKKU_PREVIEW_PORT_END:-19119}"
    LAN_HOST="${KANAKKU_PREVIEW_LAN_HOST:-}"
    [[ "$BIND" == 127.0.0.1 || "$BIND" == 0.0.0.0 ]] || die "bind must be 127.0.0.1 or 0.0.0.0"
    [[ "$PORT_START" =~ ^[0-9]{4,5}$ && "$PORT_END" =~ ^[0-9]{4,5}$ ]] || die "invalid port range"
    PORT_START=$((10#$PORT_START)); PORT_END=$((10#$PORT_END))
    (( PORT_START >= 1024 && PORT_END <= 65535 && PORT_START <= PORT_END )) || die "invalid port range"
    if [[ -n "$LAN_HOST" ]]; then
        [[ "$LAN_HOST" =~ ^[A-Za-z0-9][A-Za-z0-9.-]*$ ]] || die "invalid LAN hostname"
    fi
    # Loopback-only previews must not publish a LAN URL.
    if [[ "$BIND" == 127.0.0.1 ]]; then LAN_HOST=""; fi
fi

# Namespace is deterministic; a hash avoids collisions between foo/bar and foo-bar.
slug="$(printf '%s' "$branch" | tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9]/-/g' | cut -c1-32)"
digest="$(printf '%s' "$branch" | sha256sum | cut -c1-12)"
project="kanakku-preview-${slug}-${digest}"
mkdir -p -- "$STATE_ROOT"
STATE_ROOT="$(cd "$STATE_ROOT" && pwd -P)"
# One lock protects port reservations and preview lifecycle operations.
exec 9>"$STATE_ROOT/.lock"
flock -x 9
state="$STATE_ROOT/$project"
checkout="$state/checkout"
env_file="$state/.env"

# Never let shell variables or another Docker context override our synthetic DB
# URLs, project name, build settings or local Docker socket.
compose() {
    env -i PATH="$PATH" HOME="$HOME" docker --host unix:///var/run/docker.sock compose \
        -p "$project" --project-directory "$state" --env-file "$env_file" \
        -f "$INFRA_DIR/docker-compose.yml" -f "$INFRA_DIR/docker-compose.preview.yml" "$@"
}

# Before destructive preview-only operations, verify the fully resolved model.
# Fail closed if a future production Compose change adds a shared resource.
validate_preview() {
    compose config --format json | python3 -c '
import json, sys
c = json.load(sys.stdin)
project = sys.argv[1]
def require(ok, message):
    if not ok:
        raise SystemExit("Unsafe preview configuration: " + message)
require(c.get("name") == project and project.startswith("kanakku-preview-"), "project name")
require(set(c["services"]) == {"db", "redis", "api", "worker", "frontend", "caddy"}, "unexpected services")
require(set(c["networks"]) == {"default"} and c["networks"]["default"].get("name") == project + "_default" and not c["networks"]["default"].get("external"), "network isolation")
require(set(c["volumes"]) == {"pgdata", "redisdata", "caddy_data", "caddy_config"}, "unexpected volumes")
for k,v in c["volumes"].items():
    require(v.get("name") == project + "_" + k and not v.get("external") and not v.get("driver_opts"), "shared or external volume")
for name, service in c["services"].items():
    require(not service.get("container_name") and not service.get("privileged") and not service.get("network_mode"), "container isolation")
    require(not service.get("ports") or name == "caddy", "unexpected published service")
    require(not service.get("volumes") or name in ("db", "redis", "caddy"), "unexpected mounts")
    if name in ("db", "redis"):
        require(all(m["type"] == "volume" for m in service.get("volumes", [])), "database bind mount")
for name in ("api", "worker"):
    env = c["services"][name]["environment"]
    require(env.get("DEV_MODE") == "false" and env.get("LLM_BACKEND") == "none", "unsafe API configuration")
    require("@db:5432/kanakku" in env["DATABASE_URL"] and env["REDIS_URL"] == "redis://redis:6379", "data service URLs")
' "$project"
}

if [[ "$operation" != up ]]; then
    [[ -f "$env_file" && -f "$state/branch" ]] || die "no preview for $branch"
    [[ "$(cat "$state/branch")" == "$branch" ]] || die "branch/state mismatch"
    if [[ "$operation" == down ]]; then
        validate_preview
        # The user wants disposable fixtures; this project is explicitly isolated.
        compose down --volumes --remove-orphans
    else
        compose ps
    fi
    exit
fi

mkdir -p -- "$state"
if [[ -f "$state/branch" ]]; then
    [[ "$(cat "$state/branch")" == "$branch" ]] || die "branch/state mismatch"
else
    printf '%s\n' "$branch" > "$state/branch"
fi
if [[ ! -f "$env_file" ]]; then
    # All preview port reservations (including stopped previews) stay stable.
    port="$(python3 - "$STATE_ROOT" "$PORT_START" "$PORT_END" "$BIND" <<'PY'
import pathlib
import socket
import sys
root, first, last, bind = sys.argv[1:]
reserved = set()
for file in pathlib.Path(root).glob("kanakku-preview-*/.env"):
    for line in file.read_text().splitlines():
        if line.startswith("PREVIEW_PORT="):
            reserved.add(int(line.split("=", 1)[1]))
for port in range(int(first), int(last) + 1):
    if port in reserved:
        continue
    with socket.socket() as sock:
        try:
            sock.bind((bind, port))
        except OSError:
            continue
        print(port)
        break
else:
    sys.exit("No free preview port in range")
PY
)"
    password="$(openssl rand -hex 24)"
    jwt="$(openssl rand -hex 32)"
    # No copied production secrets, credentials or database URLs. All data services
    # resolve inside the preview's own project network.
    cat > "$env_file.tmp" <<ENV
PREVIEW_CHECKOUT=$checkout
PREVIEW_CADDYFILE=$INFRA_DIR/Caddyfile.preview
PREVIEW_PORT=$port
PREVIEW_BIND=$BIND
PUBLIC_DOMAIN=localhost
PUBLIC_BASE_URL=http://${LAN_HOST:-localhost}:$port
CADDY_PORT=8081
PROXY_NETWORK=$project-unused
POSTGRES_DB=kanakku
POSTGRES_USER=kanakku
POSTGRES_PASSWORD=$password
DATABASE_URL=postgresql+asyncpg://kanakku:$password@db:5432/kanakku
REDIS_URL=redis://redis:6379
JWT_SECRET=$jwt
LLM_BACKEND=none
DEV_MODE=false
VITE_DEV_MODE=seeded
ENV
    mv -- "$env_file.tmp" "$env_file"
fi
port="$(sed -n 's/^PREVIEW_PORT=//p' "$env_file")"
[[ "$port" =~ ^[0-9]+$ ]] || die "invalid saved port"

# Separate clone, not a switch/reset in the running production checkout. On a
# rebuild, fetch exactly the selected branch from origin, never a fork PR ref.
if [[ ! -d "$checkout/.git" ]]; then
    [[ ! -e "$checkout" ]] || die "checkout exists but is not a Git clone"
    git clone --no-checkout --single-branch --branch "$branch" -- "$REPO_URL" "$checkout"
fi
[[ "$(git -C "$checkout" remote get-url origin)" == "$REPO_URL" ]] || die "unexpected checkout remote"
git -C "$checkout" fetch --no-tags origin "refs/heads/$branch"
git -C "$checkout" checkout --detach FETCH_HEAD

printf '==> Building %s at %s\n' "$project" "$(git -C "$checkout" rev-parse --short HEAD)"
# Preserve the branch's port and synthetic credentials, but apply current
# network settings and trusted controller paths on every up. Stage the change
# so a failed build leaves the previous environment and running preview intact.
saved_env="$env_file"
next_env="$(mktemp "$state/.env.next.XXXXXX")"
trap 'rm -f -- "$next_env"' EXIT
python3 - "$saved_env" "$next_env" "$BIND" "${LAN_HOST:-localhost}" "$port" "$INFRA_DIR/Caddyfile.preview" "$checkout" <<'PYENV'
from pathlib import Path
import sys

source, target, bind, host, port, caddyfile, checkout = sys.argv[1:]
values = {"PREVIEW_BIND": bind, "PUBLIC_BASE_URL": f"http://{host}:{port}",
          "PREVIEW_CADDYFILE": caddyfile, "PREVIEW_CHECKOUT": checkout}
seen = set()
lines = []
for line in Path(source).read_text().splitlines():
    key, sep, _ = line.partition("=")
    if sep and key in values:
        if key in seen:
            raise SystemExit("Duplicate preview setting: " + key)
        seen.add(key)
        line = f"{key}={values[key]}"
    lines.append(line)
if seen != values.keys():
    raise SystemExit("Missing saved preview network setting")
Path(target).write_text("\n".join(lines) + "\n")
PYENV

# Validate the new model and build BEFORE replacing a running preview.
env_file="$next_env"
validate_preview
compose build api worker frontend
# Recreate THIS preview only after a successful build. Every up gets fresh
# fixtures; no production volume or other preview is ever targeted.
env_file="$saved_env"
validate_preview
compose down --volumes --remove-orphans
mv -- "$next_env" "$saved_env"
compose up -d --wait --wait-timeout 120 db redis

# One seed run after entrypoint migrations. Keep the actual API in production
# auth mode; no dev login bypass and no startup reseeding/race.
compose run --rm -T --no-deps api python -c '
import asyncio
from app.dev_seed import seed_dev_data
asyncio.run(seed_dev_data())
'
compose up -d --wait --wait-timeout 180
# Smoke-test the real frontend/API path and seeded login through Caddy; no
# fixture values or auth tokens are emitted to deployment logs.
compose exec -T api python -c '
import json
import time
import urllib.request

base = "http://caddy:8081"
for attempt in range(15):
    try:
        with urllib.request.urlopen(base + "/health", timeout=3):
            break
    except OSError:
        if attempt == 14:
            raise
        time.sleep(1)
with urllib.request.urlopen(base + "/", timeout=5):
    pass
request = urllib.request.Request(
    base + "/api/v1/auth/login",
    data=json.dumps({"email": "dev@kanakku.com", "password": "dev-password"}).encode(),
    headers={"Content-Type": "application/json"},
)
with urllib.request.urlopen(request, timeout=10) as response:
    token = json.load(response)["access_token"]
request = urllib.request.Request(base + "/api/v1/accounts",
                                 headers={"Authorization": "Bearer " + token})
with urllib.request.urlopen(request, timeout=10) as response:
    if not json.load(response):
        raise SystemExit("No seeded accounts returned")
print("Preview frontend, login and seeded accounts API healthy")
'
compose ps
printf '\nPreview %s\n  localhost: http://localhost:%s\n' "$branch" "$port"
if grep -qx 'PREVIEW_BIND=0.0.0.0' "$env_file"; then
    if [[ -n "$LAN_HOST" ]]; then
        printf '  LAN: http://%s:%s\n' "$LAN_HOST" "$port"
    else
        printf '  LAN: http://<Pi-LAN-IP>:%s\n' "$port"
    fi
fi
printf '  Seeded login: dev@kanakku.com / dev-password (synthetic preview only)\n'
