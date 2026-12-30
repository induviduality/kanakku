# Manual remote deploy from GitHub (Pi + Tailscale)

The app repo is public. **Keep this workflow in a separate private repository**
(e.g. `kanakku-infra`), not in Kanakku's public Actions directory. There is no
self-hosted runner or inbound public webhook. The GitHub-hosted runner joins the
tailnet only for the duration of a manually dispatched job.

## 1. Install trusted deployment tooling on the Pi once

After reviewing/merging the PR, update your existing production checkout
manually. In the checked-out Kanakku root, copy the reviewed controller and
trusted Compose configuration outside that checkout:

```sh
sudo install -d -m 0755 /opt/kanakku-deploy/infra/scripts
sudo install -m 0644 infra/docker-compose.yml infra/docker-compose.preview.yml \
  infra/Caddyfile.preview /opt/kanakku-deploy/infra/
sudo install -m 0644 infra/scripts/{preview,deploy,deploy-ssh}.sh \
  /opt/kanakku-deploy/infra/scripts/
```

Keep these files administrator-owned. A feature branch is only a build source;
its deployment scripts and Compose files are not the remote command controller.
Reinstall the reviewed controller when intentionally updating its config.

Create `/etc/kanakku-deploy.conf` as an administrator-owned file (mode 0644 or
more restrictive, **not writable by the deployment account**):

```sh
KANAKKU_PROD_DIR=/absolute/path/to/kanakku
# If you already used a custom production Compose project, use that EXACT name:
# KANAKKU_PROD_PROJECT=infra
KANAKKU_REPO_URL=https://github.com/induviduality/kanakku.git
KANAKKU_PREVIEW_DIR=/absolute/path/to/disposable/kanakku-previews
# Reuse the same machine-specific network settings as local preview.sh.
KANAKKU_PREVIEW_CONFIG=/absolute/path/to/kanakku/infra/preview.env
```

Create `infra/preview.env` from `infra/preview.env.example` in the trusted
production checkout before enabling remote preview commands. Use the same file
for local and remote preview settings; the controller accepts only whitelisted
network keys and does not execute it. If you prefer explicit
`KANAKKU_PREVIEW_BIND`, `KANAKKU_PREVIEW_LAN_HOST` or port-range entries in
`/etc/kanakku-deploy.conf`, those take precedence over the file. Keep the
settings restricted to trusted LAN devices.

This file contains deployment paths, not production secrets. Keep your existing
`infra/.env` untouched. The preview directory must be writable by the deployment
account and separate from prod. No need to set up a separate DNS domain for
previews. Do not port-forward preview ports on your router. Binding 0.0.0.0 is
for an explicitly trusted LAN; choose 127.0.0.1 for Pi-only access or firewall
those ports to your LAN. Preview login credentials are fixed synthetic fixtures.
Use absolute paths without newlines.

Ensure Docker, Compose >= 2.24.4, git, Python 3, openssl and flock are installed.
The deployment account needs write permission to the production checkout and
preview state, and access to the local Docker daemon (Docker access is effectively
root-equivalent; treat it as privileged). The controller assumes standard local
Docker at /var/run/docker.sock.

## 2. Restrict remote deployment access

Install ordinary OpenSSH and Tailscale on the Pi. Configure Tailscale access
policy so only your personal devices and the dedicated CI tag can reach the
needed services; for `tag:kanakku-ci` grant access only to this Pi's TCP port 22.
Do not introduce a broad allow-all rule for the CI tag. Normal SSH over Tailscale
is used here (not a Tailscale SSH session that bypasses authorized_keys).

Create a separate Ed25519 deployment key (outside any repo):

```sh
ssh-keygen -t ed25519 -f ~/.ssh/kanakku-deploy -C kanakku-deploy
```

For unattended CI use an unencrypted dedicated key; protect it as a GitHub
Actions secret. In the deployment account's `~/.ssh/authorized_keys`, append
one line using the key's **public** half:

```text
restrict,command="/bin/bash /opt/kanakku-deploy/infra/scripts/deploy-ssh.sh" ssh-ed25519 AAAA... kanakku-deploy
```

Keep existing keys. This key cannot request an interactive shell or forwarding;
the forced command parses only `kanakku-deploy production-{up,down,status,redeploy} <scope>` and
`kanakku-deploy preview-{up,down,status} <branch>`. No shell eval, no arbitrary
checkout on production, and no automatic deployment based on a push.
Only deploy branches you trust: Docker builds execute their Dockerfiles/code.

Verify the Pi's SSH host key from the Pi itself, e.g.
`ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`. Construct the corresponding
known_hosts entry using the exact Tailscale hostname/IP to which Actions will
connect, and the host's **public** key. Do not disable host key checking or
trust a key fetched for the first time by an untrusted runner.

## 3. Configure GitHub-hosted Actions (private infra repo)

Copy [deploy.yml](deploy.yml) to `.github/workflows/deploy.yml` in the private
control repo's default branch. Configure a Tailscale federated GitHub OIDC
identity with `auth_keys` scope and the `tag:kanakku-ci` tag. Match the **private
repo, default branch, specific deploy workflow ref, and workflow_dispatch event**
in the federation claim rules. No pull-request workflows or untrusted refs
should be eligible for those credentials. See [Tailscale's GitHub Action
guide](https://tailscale.com/docs/integrations/github/github-action).
Configure the tag's SSH-only grant to the Pi in the same tailnet.

In the private repo's Settings → Secrets and variables → Actions:

| Type | Name | Value |
|---|---|---|
| Variable | TS_CLIENT_ID | Tailscale federation client ID |
| Variable | TS_AUDIENCE | Audience configured for the identity |
| Variable | PI_HOST | Pi's Tailscale MagicDNS name or IP |
| Variable | PI_DEPLOY_USER | Pi's restricted deployment account |
| Secret | PI_DEPLOY_SSH_KEY | Dedicated deployment private key |
| Secret | PI_SSH_KNOWN_HOSTS | Verified known_hosts entry |

Never commit private keys, production env files, or secrets. Restrict who can
modify the private control repository and its default branch. The public app repo
does not need these secrets.

## 4. Run intentionally

GitHub → private repo → Actions → **Deploy Kanakku** → Run workflow.

| Operation | Target |
|---|---|
| `preview-up` | `feature/my-theme` (latest branch commit) |
| `preview-down` | `feature/my-theme` |
| `preview-status` | `feature/my-theme` |
| `production-status` | `all`, `api` or `frontend` in Production scope |
| `production-up` | `all`, `api` or `frontend` in Production scope |
| `production-down` | `all`, `api` or `frontend` in Production scope |
| `production-redeploy` | `all`, `api` or `frontend` in Production scope |

Choose only the private repo's default branch in the workflow's branch selector.
Production operations use the existing Compose project. Status lists running and
stopped containers, down stops containers while preserving volumes, and up starts
existing containers. The `api` scope includes the API and worker. For status,
up and down, `all` includes the entire production stack. Redeploy with `all`
rebuilds the frontend, API and worker using the existing `redeploy.sh`. Redeploy
fetches **master**, requires a clean, fast-forwardable checkout and running database
and Redis containers. After stopping the entire stack, run `production-up all`
before redeploying. Rebuilding preserves production volumes, but migrations can
change the live schema, so take a normal backup before production changes.

Local use (from a trusted checkout with the appropriate configuration exported)
is still possible:

```sh
bash infra/scripts/preview.sh up feature/my-theme
bash infra/scripts/preview.sh status feature/my-theme
bash infra/scripts/preview.sh down feature/my-theme
KANAKKU_PROD_DIR=/path/to/kanakku bash infra/scripts/deploy.sh production-status all
KANAKKU_PROD_DIR=/path/to/kanakku bash infra/scripts/deploy.sh production-down all
KANAKKU_PROD_DIR=/path/to/kanakku bash infra/scripts/deploy.sh production-up all
KANAKKU_PROD_DIR=/path/to/kanakku bash infra/scripts/deploy.sh production-redeploy api
```

See [preview configuration](../../docs/preview-deployments.md) for lifecycle,
isolation, fixture behavior, validation and troubleshooting.
