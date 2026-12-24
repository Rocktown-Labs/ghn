#!/usr/bin/env bash
set -euo pipefail
web=$1
api=$2
fetch_page() {
  curl --fail --silent --show-error --location --retry 5 --retry-all-errors --retry-delay 4 --max-time 25 "$1"
}
fetch_page "$api/api/launch" | jq -e '.bundles | type=="boolean"'
for route in / /shop /shop/5 /cart /about /policies /privacy; do
  fetch_page "$web$route" | grep -aE '<(html|!DOCTYPE html)' >/dev/null
done
