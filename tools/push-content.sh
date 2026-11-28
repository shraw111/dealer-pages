#!/usr/bin/env bash
# Uploads the sample pages in content/ to da.live and previews them on aem.page.
# Run from the repo root on a machine with a browser: it opens an Adobe sign-in once.
set -euo pipefail
ORG=shraw111
SITE=dealer-pages
if [ "$#" -gt 0 ]; then PAGES=("$@"); else PAGES=(nav footer index northgate/nav riverside/nav hillcrest/nav
  northgate/weekend-sale northgate/finance-offer northgate/autumn-offer riverside/winter-health-check hillcrest/open-day); fi

echo "Signing in to Adobe (a browser window opens)..."
TOKEN=$(npx -y github:adobe-rnd/da-auth-helper token)

for page in "${PAGES[@]}"; do
  code=$(curl -s -o /dev/null -w '%{http_code}' -X PUT \
    -H "Authorization: Bearer $TOKEN" \
    -F "data=@content/$page.html;type=text/html" \
    "https://admin.da.live/source/$ORG/$SITE/$page.html")
  preview_path=$page
  [ "$page" = "index" ] && preview_path=""
  pcode=$(curl -s -o /dev/null -w '%{http_code}' -X POST \
    -H "Authorization: Bearer $TOKEN" \
    "https://admin.hlx.page/preview/$ORG/$SITE/main/$preview_path")
  printf '%-32s upload %s  preview %s\n' "$page" "$code" "$pcode"
done

echo
echo "Open: https://main--$SITE--$ORG.aem.page/northgate/weekend-sale"
