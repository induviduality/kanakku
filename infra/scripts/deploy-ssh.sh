#!/usr/bin/env bash
# Install as a forced OpenSSH command for the dedicated deployment key.
# SSH_ORIGINAL_COMMAND is untrusted: parse and allowlist, NEVER eval it.
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
config=/etc/kanakku-deploy.conf

die() { printf 'deploy-ssh: %s\n' "$*" >&2; exit 2; }
# Fixed, administrator-maintained file, not a path supplied by the SSH caller.
[[ -f "$config" ]] || die "missing deployment configuration"
set -a
# shellcheck source=/dev/null
source "$config"
set +a
[[ "${SSH_ORIGINAL_COMMAND:-}" != *$'\n'* && "${SSH_ORIGINAL_COMMAND:-}" != *$'\r'* ]] || die "invalid command"
read -r -a args <<< "${SSH_ORIGINAL_COMMAND:-}"
[[ "${#args[@]}" == 3 && "${args[0]}" == kanakku-deploy ]] || die "expected kanakku-deploy <operation> <target>"
case "${args[1]}" in
    production|production-up|production-down|production-status|production-redeploy)
        case "${args[2]}" in all|frontend|api|backend) ;; *) die "invalid production target" ;; esac
        ;;
    preview-up|preview-down|preview-status)
        [[ "${args[2]}" =~ ^[A-Za-z0-9][A-Za-z0-9._/-]{0,99}$ ]] || die "invalid preview branch"
        ;;
    *) die "unknown operation" ;;
esac
exec bash "$SCRIPT_DIR/deploy.sh" "${args[1]}" "${args[2]}"
