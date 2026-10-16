#!/usr/bin/env bash
# Add a new hostname to an existing nginx vhost on a VPS and extend its Let's Encrypt cert.
#
# Safe by default: without --apply it only prints the planned diff. Nothing on the server changes.
# Old hostname keeps working (the new one is added alongside it, cert is expanded, not replaced).
#
#   add-hostname.sh --server root@72.60.129.41 --old sooq.falhad.dev --new sooq.farhad.work          # dry run
#   add-hostname.sh --server root@72.60.129.41 --old sooq.falhad.dev --new sooq.farhad.work --apply  # do it
#
# Flags:
#   --server USER@HOST   ssh target (required)
#   --old NAME           existing hostname in server_name (required)
#   --new NAME           hostname to add (required)
#   --site FILE          vhost file name in /etc/nginx/sites-available (default: same as --old)
#   --cert-name NAME     certbot certificate name (default: same as --old)
#   --apply              actually change the server
#   -h, --help           this text
set -euo pipefail

SERVER="" OLD="" NEW="" SITE="" CERT="" APPLY=0
usage() { sed -n '2,19p' "$0" | sed 's/^# \{0,1\}//'; }
while [[ $# -gt 0 ]]; do
  case "$1" in
    --server) SERVER="$2"; shift 2 ;;
    --old) OLD="$2"; shift 2 ;;
    --new) NEW="$2"; shift 2 ;;
    --site) SITE="$2"; shift 2 ;;
    --cert-name) CERT="$2"; shift 2 ;;
    --apply) APPLY=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "unknown flag: $1" >&2; usage >&2; exit 2 ;;
  esac
done
[[ -n "$SERVER" && -n "$OLD" && -n "$NEW" ]] || { usage >&2; exit 2; }
SITE="${SITE:-$OLD}"; CERT="${CERT:-$OLD}"

if [[ -t 1 && -z "${NO_COLOR:-}" ]]; then B=$'\e[1m'; G=$'\e[32m'; Y=$'\e[33m'; R=$'\e[31m'; N=$'\e[0m'; else B="" G="" Y="" R="" N=""; fi
say() { printf '%s\n' "$*"; }

# Everything below runs on the server; variables are passed as positional args, not interpolated.
remote() {
  ssh -o BatchMode=yes -o ConnectTimeout=10 "$SERVER" bash -s -- "$OLD" "$NEW" "$SITE" "$CERT" "$APPLY" <<'REMOTE'
set -euo pipefail
OLD="$1"; NEW="$2"; SITE="$3"; CERT="$4"; APPLY="$5"
F="/etc/nginx/sites-available/$SITE"
[[ -f "$F" ]] || { echo "ERROR: $F not found" >&2; exit 1; }
grep -qE "server_name[^;]*[[:space:]]${OLD//./\\.}[[:space:];]" "$F" || { echo "ERROR: '$OLD' not in a server_name of $F" >&2; exit 1; }
if grep -qE "server_name[^;]*[[:space:]]${NEW//./\\.}[[:space:];]" "$F"; then echo "ALREADY: $NEW already in $F"; ALREADY=1; else ALREADY=0; fi

TMP="$(mktemp)"; trap 'rm -f "$TMP"' EXIT
# Append NEW right after OLD in every server_name directive that lists OLD.
sed -E "/server_name/ s/([[:space:]])${OLD//./\\.}([[:space:];])/\1${OLD} ${NEW}\2/" "$F" > "$TMP"
echo "--- planned diff for $F"; diff -u "$F" "$TMP" || true

# Ownership guard: refuse if NEW is already served by a different vhost file.
OTHER="$(grep -lE "server_name[^;]*[[:space:]]${NEW//./\\.}[[:space:];]" /etc/nginx/sites-enabled/* 2>/dev/null | grep -v "/$SITE\$" || true)"
[[ -z "$OTHER" ]] || { echo "ERROR: $NEW already served by: $OTHER" >&2; exit 1; }

if [[ "$APPLY" != 1 ]]; then
  echo "--- certbot (not run): certbot --nginx --cert-name $CERT -d $OLD -d $NEW --expand"
  echo "DRY RUN — nothing changed."; exit 0
fi

BK="/root/nginx-backup-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$BK"; cp -a "$F" "$BK/"
echo "backup: $BK/$SITE"
if [[ "$ALREADY" == 0 ]]; then cp "$TMP" "$F"; fi
if ! nginx -t 2>&1; then echo "nginx -t failed — restoring"; cp -a "$BK/$SITE" "$F"; exit 1; fi
systemctl reload nginx
# certbot's nginx authenticator needs the name present and DNS resolving to this host.
if ! certbot --nginx --non-interactive --cert-name "$CERT" -d "$OLD" -d "$NEW" --expand --redirect 2>&1 | tail -15; then
  echo "certbot failed — restoring vhost"; cp -a "$BK/$SITE" "$F"; nginx -t && systemctl reload nginx; exit 1
fi
nginx -t 2>&1 && systemctl reload nginx
echo "APPLIED. rollback: cp -a $BK/$SITE $F && nginx -t && systemctl reload nginx"
REMOTE
}

say "${B}== $OLD -> +$NEW on $SERVER ($( ((APPLY)) && echo "${R}APPLY${N}${B}" || echo "${Y}dry run${N}${B}" ))${N}"
remote
if ((APPLY)); then
  IP="${SERVER#*@}"
  code="$(curl -s -o /dev/null -w '%{http_code}' --resolve "$NEW:443:$IP" --max-time 15 "https://$NEW/" || true)"
  old="$(curl -s -o /dev/null -w '%{http_code}' --resolve "$OLD:443:$IP" --max-time 15 "https://$OLD/" || true)"
  say "${G}verify${N} https://$NEW/ -> $code   (old https://$OLD/ -> $old)"
fi
