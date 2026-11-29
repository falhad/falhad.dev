#!/usr/bin/env bash
# One-time server setup for the blog receiver of falhad.dev (contentflow posts).
# Creates the folder for posts (outside the deploy folder), /etc/farh-blog.env with a random webhook secret,
# and a systemd drop-in so falhad-app reads them. It does not restart the app: run scripts/deploy.sh after.
# Safe by default: without --apply it only prints the plan.
#
#   scripts/enable-blog.sh [--server USER@HOST] [--apply]
set -euo pipefail
SERVER="root@72.60.129.41" APPLY=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --server) SERVER="$2"; shift 2 ;;
    --apply) APPLY=1; shift ;;
    -h|--help) sed -n '2,8p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "unknown argument: $1" >&2; exit 2 ;;
  esac
done
cat <<PLAN
Plan on $SERVER:
  - mkdir /var/lib/farh-blog/posts
  - create /etc/farh-blog.env (mode 600) if missing: BLOG_DATA_DIR, CONTENTFLOW_ENGINE_URL, CONTENTFLOW_WEBHOOK_SECRET (random)
  - create /etc/systemd/system/falhad-app.service.d/blog.conf (EnvironmentFile=/etc/farh-blog.env) and daemon-reload
PLAN
if [[ "$APPLY" != 1 ]]; then echo "dry run (add --apply)"; exit 0; fi
ssh -o BatchMode=yes "$SERVER" bash -s <<'REMOTE'
set -euo pipefail
mkdir -p /var/lib/farh-blog/posts
if [[ ! -f /etc/farh-blog.env ]]; then
  umask 177
  cat > /etc/farh-blog.env <<ENV
BLOG_DATA_DIR=/var/lib/farh-blog
CONTENTFLOW_ENGINE_URL=http://127.0.0.1:18700
CONTENTFLOW_WEBHOOK_SECRET=$(openssl rand -hex 32)
ENV
  chmod 600 /etc/farh-blog.env
  echo "created /etc/farh-blog.env"
else
  echo "/etc/farh-blog.env exists: left untouched"
fi
mkdir -p /etc/systemd/system/falhad-app.service.d
printf '[Service]\nEnvironmentFile=/etc/farh-blog.env\n' > /etc/systemd/system/falhad-app.service.d/blog.conf
systemctl daemon-reload
echo "drop-in installed; restart falhad-app (scripts/deploy.sh) to apply"
REMOTE
