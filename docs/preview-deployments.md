# Ephemeral branch previews and manual production deploys

Kanakku previews run the real branch's frontend, API, ARQ worker, PostgreSQL and
Redis containers. No MSW API mocks and no production data copies. The trusted
base Compose file is reused with a preview-only override, isolated project
names/volumes/network and a non-production Caddy port. A separate clone holds
each branch; the production checkout is never switched by preview commands.

## Deploy locally on the Pi

Prerequisites: Docker with Compose >= 2.24.4 (override syntax), Git, Python 3,
openssl and flock. From the reviewed Kanakku checkout, copy the ignored
settings file once per machine:

```sh
cp infra/preview.env.example infra/preview.env
```

The defaults are loopback-only. For a trusted LAN, edit `infra/preview.env`:

```dotenv
KANAKKU_PREVIEW_BIND=0.0.0.0
KANAKKU_PREVIEW_LAN_HOST=raspberrypi.local
KANAKKU_PREVIEW_PORT_START=19090
KANAKKU_PREVIEW_PORT_END=19119
```

Use a stable LAN hostname that your client resolves (e.g. mDNS `raspberrypi.local`
or a router DNS reservation), rather than a changing DHCP address. Confirm the
name works on your network first (for example, run `ping -4 raspberrypi.local`
from a Windows laptop and verify that it resolves to the Pi's current LAN IP).
All-interface binding also publishes to
other host interfaces; do not port-forward these ports or expose them through
an external tunnel. Restrict access to trusted devices with firewall/tailnet
policy as appropriate.

```sh
bash infra/scripts/preview.sh up feature/design-a
bash infra/scripts/preview.sh up feature/design-b
bash infra/scripts/preview.sh status feature/design-a
bash infra/scripts/preview.sh down feature/design-a
```

Each branch gets a stable available port (printed after deploy) and an
independent state directory under `~/.local/state/kanakku-previews` by default.
The script reads `infra/preview.env` on each `up`; binding and hostname changes
apply to existing previews without modifying their port reservation or synthetic
credentials. A failed build leaves the old running preview and configuration
intact. Explicit environment variables override file settings, and
`KANAKKU_PREVIEW_CONFIG` can select a different settings file. The file accepts
only the four preview network keys shown above, with plain KEY=value lines.
Set `KANAKKU_PREVIEW_DIR` or `KANAKKU_REPO_URL` via environment if needed.
Port range changes affect only new reservations; stopping a preview preserves
its reservation. `status` and `down` use the existing saved configuration.
The script does not read/copy the production .env. It uses a local Docker Unix socket and
sanitized Compose environment to prevent accidentally inheriting live database URLs.

Every successful `up` builds the latest selected remote branch, then removes
**only that preview project's** volumes and starts a fresh DB + Redis. It runs
Alembic migrations, invokes the existing `seed_dev_data()` once (fresh DB, not
on every restart), and starts the real application with DEV_MODE=false and
VITE_DEV_MODE=seeded. Sign in with `dev@kanakku.com` / `dev-password`.
The sample accounts, transactions, categories, budgets, splits, savings goals,
subscriptions and earmarks come from the branch's own fixture code. Some dates
are historical; choose an appropriate period (e.g. the year) when comparing.
All edits made to preview data are intentionally discarded on the next `up` or
`down`. Shutdown removes only that branch's containers and volumes; the
clone, port reservation and generated synthetic credentials remain for reuse.
Preview services do not auto-restart after reboot.

The preview overlay runs a single API worker, disables external LLMs and removes
the production reverse-proxy network. The runtime validates the resolved Compose
project, volumes, network and synthetic DB/Redis addresses before any volume
deletion. Once up, a smoke check verifies the frontend, health endpoint, seeded
login and accounts API through Caddy. A failed build does not tear down the
previous preview; a failed migration/seed/start is reported and can be inspected
via that preview's project logs. Only deploy trusted branches with a compatible
API/fixture contract; no fork or arbitrary PR ref should be built on the Pi.

Keep the number of concurrent previews modest on an 8 GB Pi, particularly during
Immich thumbnail generation, face recognition or backup. Stop them when finished.

## Production and remote triggers

Your existing `infra/scripts/redeploy.sh {all|frontend|backend}` is unchanged.
The wrapper fetches and fast-forwards the existing master checkout only when
explicitly requested. It checks that the production stack exists, refuses a
dirty/diverged checkout, preserves volume configuration and checks API health.

For one-click GitHub triggers, use the [private deployment workflow setup](../infra/github-actions/README.md).
This uses a GitHub-hosted runner connected temporarily over Tailscale, no
self-hosted runner, push trigger, public webhook or Git polling. The workflow
template is intentionally not activated in the public app repository.

## Validation

```sh
bash -n infra/scripts/{preview,deploy,deploy-ssh}.sh
python3 -m unittest discover -s infra/tests -v
```

The tests use disposable local Git repositories and a recorded Docker shim; they
run real Compose config resolution but never starts/stops the actual Docker
daemon. To use a standalone Compose binary, set KANAKKU_TEST_COMPOSE_BIN to its
path. For end-to-end verification after install, run one preview on the Pi and
check that the login, seeded account list, frontend and worker are healthy;
create/edit/delete a sample transaction, then redeploy and confirm fresh
fixtures. Confirm the master database/containers are unchanged.
