#!/usr/bin/env bash
# Turn an old hostname into a permanent redirect to its replacement, on the VPS that serves it.
#
# Companion to add-hostname.sh: that one makes NEW serve the site alongside OLD (cert expanded to cover both);
# this one then removes OLD from the live server blocks and adds dedicated :80/:443 blocks that redirect
# OLD -> NEW (path and query preserved), reusing the same certificate.
#
# Safe by default: without --apply it only prints the planned diff. Backup + `nginx -t` + auto-rollback on --apply.
#
#   redirect-hostname.sh --server root@72.60.129.41 --old sooq.falhad.dev --new sooq.farhad.work          # dry run
#   redirect-hostname.sh --server root@72.60.129.41 --old sooq.falhad.dev --new sooq.farhad.work --apply  # do it
#
# Flags:
#   --server USER@HOST   ssh target (required)
#   --old NAME           hostname that becomes a redirect (required; must be in the vhost's server_name)
#   --new NAME           redirect target host, without scheme (required; must still be served by the vhost)
#   --site FILE          vhost file in /etc/nginx/sites-available (default: same as --old)
#   --cert-name NAME     certbot certificate covering OLD (default: same as --old)
#   --code N             redirect status: 308 keeps the method (POST stays POST), 301 is the classic one (default 308)
#   --to-url URL         full target prefix instead of https://NEW (e.g. https://farh.ad); path+query are appended
#   --apply              actually change the server
#   -h, --help           this text
set -euo pipefail

SERVER="" OLD="" NEW="" SITE="" CERT="" CODE=308 TO="" APPLY=0
usage() { sed -n '2,24p' "$0" | sed 's/^# \{0,1\}//'; }
while [[ $# -gt 0 ]]; do
  case "$1" in
    --server) SERVER="$2"; shift 2 ;;
    --old) OLD="$2"; shift 2 ;;
    --new) NEW="$2"; shift 2 ;;
    --site) SITE="$2"; shift 2 ;;
    --cert-name) CERT="$2"; shift 2 ;;
    --code) CODE="$2"; shift 2 ;;
    --to-url) TO="$2"; shift 2 ;;
    --apply) APPLY=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "unknown flag: $1" >&2; usage >&2; exit 2 ;;
  esac
done
[[ -n "$SERVER" && -n "$OLD" && ( -n "$NEW" || -n "$TO" ) ]] || { usage >&2; exit 2; }
[[ "$CODE" =~ ^30[1278]$ ]] || { echo "--code must be 301, 302, 307 or 308" >&2; exit 2; }
SITE="${SITE:-$OLD}"; CERT="${CERT:-$OLD}"; TO="${TO:-https://$NEW}"

if [[ -t 1 && -z "${NO_COLOR:-}" ]]; then B=$'\e[1m'; G=$'\e[32m'; Y=$'\e[33m'; R=$'\e[31m'; N=$'\e[0m'; else B="" G="" Y="" R="" N=""; fi

remote() {
  ssh -o BatchMode=yes -o ConnectTimeout=10 "$SERVER" bash -s -- "$OLD" "$NEW" "$SITE" "$CERT" "$CODE" "$TO" "$APPLY" <<'REMOTE'
set -euo pipefail
OLD="$1"; NEW="$2"; SITE="$3"; CERT="$4"; CODE="$5"; TO="$6"; APPLY="$7"
F="/etc/nginx/sites-available/$SITE"
[[ -f "$F" ]] || { echo "ERROR: $F not found" >&2; exit 1; }
re_old="${OLD//./\\.}"
grep -qE "server_name[^;]*[[:space:]]${re_old}[[:space:];]" "$F" || { echo "ERROR: '$OLD' not in a server_name of $F (already redirected?)" >&2; exit 1; }
[[ -z "$NEW" ]] || grep -qE "server_name[^;]*[[:space:]]${NEW//./\\.}[[:space:];]" "$F" || { echo "ERROR: '$NEW' is not served by $F — run add-hostname.sh first" >&2; exit 1; }
CERTDIR="/etc/letsencrypt/live/$CERT"
[[ -f "$CERTDIR/fullchain.pem" ]] || { echo "ERROR: no cert at $CERTDIR" >&2; exit 1; }
openssl x509 -in "$CERTDIR/fullchain.pem" -noout -ext subjectAltName 2>/dev/null | grep -q "DNS:$OLD" || { echo "ERROR: cert $CERT does not cover $OLD" >&2; exit 1; }

TMP="$(mktemp)"; trap 'rm -f "$TMP"' EXIT
# 1) drop OLD from every server_name that lists it   2) append dedicated redirect blocks for OLD
sed -E "/server_name/ s/[[:space:]]${re_old}([[:space:];])/\1/" "$F" > "$TMP"
cat >> "$TMP" <<EOF

# --- legacy hostname: ${OLD} -> ${TO} (added by redirect-hostname.sh)
server {
    listen 80;
    listen [::]:80;
    server_name ${OLD};
    return ${CODE} ${TO}\$request_uri;
}
server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name ${OLD};
    ssl_certificate ${CERTDIR}/fullchain.pem;
    ssl_certificate_key ${CERTDIR}/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
    return ${CODE} ${TO}\$request_uri;
}
EOF
echo "--- planned diff for $F"; diff -u "$F" "$TMP" || true
if [[ "$APPLY" != 1 ]]; then echo "DRY RUN — nothing changed."; exit 0; fi

BK="/root/nginx-backup-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$BK"; cp -a "$F" "$BK/"
echo "backup: $BK/$SITE"
cp "$TMP" "$F"
if ! nginx -t 2>&1; then echo "nginx -t failed — restoring"; cp -a "$BK/$SITE" "$F"; exit 1; fi
systemctl reload nginx
echo "APPLIED. rollback: cp -a $BK/$SITE $F && nginx -t && systemctl reload nginx"
REMOTE
}

echo "${B}== redirect $OLD -> $TO on $SERVER ($( ((APPLY)) && echo "${R}APPLY${N}${B}" || echo "${Y}dry run${N}${B}" ), $CODE)${N}"
remote
if ((APPLY)); then
  IP="${SERVER#*@}"
  for sch in http https; do
    port=80; [[ $sch == https ]] && port=443
    out="$(curl -s -o /dev/null -w '%{http_code} -> %{redirect_url}' --resolve "$OLD:$port:$IP" --max-time 15 "$sch://$OLD/some/path?x=1" || true)"
    echo "${G}verify${N} $sch://$OLD/some/path?x=1 => $out"
  done
  if [[ -n "$NEW" ]]; then
    echo "${G}verify${N} new host still serves: https://$NEW/ => $(curl -s -o /dev/null -w '%{http_code}' --resolve "$NEW:443:$IP" --max-time 15 "https://$NEW/" || true)"
  fi
fi
