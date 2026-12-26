#!/usr/bin/env bash
# Builds TurboClean 9000 for Windows, Mac and Linux, makes the zips, and (with --push) publishes the
# update to the GitHub repo so that every installed copy picks it up the next time it is opened.
# Lives in lahde/ of the update repo; the repo root holds manifest.json + resources.neu that installed copies read.
# Usage: ./release.sh            build + zips only
#        ./release.sh --push     also publish manifest.json + resources.neu to the update repo and post a note on the notice board
#        ILMO="Viesti" ./release.sh --push   the same with your own note (it must not spoil the prank)
#        ILMO=- ./release.sh --push          the same without any notice-board message
# Bump "version" in app/neutralino.config.json before every release: installed copies only update to a higher version.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"; APP="$ROOT/app"; PKG="$ROOT/pkg"; OUT="$ROOT/downloads"; REPO_DIR="$(cd "$ROOT/.." && pwd)"
NEU="$ROOT/node_modules/.bin/neu"
[ -x "$NEU" ] || (cd "$ROOT" && npm ci --silent)
[ -f "$APP/bin/neutralino-linux_x64" ] || (cd "$APP" && "$NEU" update >/dev/null)
VER=$(python3 -c "import json;print(json.load(open('$APP/neutralino.config.json'))['version'])")
URL=$(grep -o "const UPD_URL='[^']*'" "$APP/resources/index.html" | cut -d"'" -f2)
case "$URL" in *__*) echo "UPD_URL is not set in index.html"; exit 1;; esac
BASE="${URL%/manifest.json}"
SHOWN=$(echo "$VER" | cut -d. -f2-3)
grep -q "const VERS='$SHOWN'" "$APP/resources/index.html" || { echo "Set const VERS='$SHOWN' in index.html (the version shown on screen)"; exit 1; }
echo "Version $VER  ->  $BASE"
# en.html (English + Thai subtitles) is generated from index.html; stop if any Finnish text lacks a translation
node "$APP/../kieli/rakenna.js" || { echo "Translations missing: run node lahde/kieli/poimi.js and add them to lahde/kieli/en.json"; exit 1; }

cd "$APP"; rm -rf dist; "$NEU" build --release >/dev/null
D="$APP/dist/TurboClean9000"
M="$PKG/macapp/TurboClean9000.app/Contents/MacOS"; mkdir -p "$PKG/win" "$PKG/linux" "$M"
cp "$D/TurboClean9000-win_x64.exe" "$PKG/win/TurboClean9000.exe"
cp "$D/TurboClean9000-linux_x64" "$PKG/linux/TurboClean9000"; chmod +x "$PKG/linux/TurboClean9000"
cp "$D/TurboClean9000-mac_universal" "$M/TurboClean9000"
for d in "$PKG/win" "$PKG/linux" "$M"; do cp "$D/resources.neu" "$d/resources.neu"; done
for d in win linux macapp; do cp "$PKG/README.txt" "$PKG/$d/LUEMINUT.txt"; done
mkdir -p "$OUT"; rm -f "$OUT"/TurboClean9000-*.zip
(cd "$PKG/win" && zip -qr -X "$OUT/TurboClean9000-Windows.zip" .)
(cd "$PKG/linux" && zip -qr -X "$OUT/TurboClean9000-Linux.zip" .)
(cd "$PKG/macapp" && zip -qr -X "$OUT/TurboClean9000-Mac.zip" .)
echo "Zips: $(ls "$OUT")"

[ "${1:-}" = "--push" ] || exit 0
SUM=$(sha256sum "$D/resources.neu" | cut -d' ' -f1)
cp "$D/resources.neu" "$REPO_DIR/resources.neu"
python3 - "$REPO_DIR/manifest.json" "$VER" "$BASE/resources.neu" "$SUM" <<'PY'
import json,sys
p,v,u,s=sys.argv[1:]
json.dump({"applicationId":"fun.turboclean.prank","version":v,"resourcesURL":u,"data":{"sha256":s}},open(p,"w"),indent=2)
PY
# notice board: ILMO="..." writes that message, otherwise a default note about this version
if [ "${ILMO:-}" = "-" ]; then echo "Notice board: no message (ILMO=-)"; elif [ -n "${ILMO:-}" ]; then python3 "$ROOT/ilmoita.py" "$ILMO"; else python3 "$ROOT/ilmoita.py" --versio "$VER"; fi
cd "$REPO_DIR"; git add manifest.json resources.neu lahde CLAUDE.md ilmoitustaulu.json
git commit -q -m "TurboClean $VER" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01GDD8M3RqTimiwwkuzNUHaD" && for i in 1 2 3 4; do git push -q origin HEAD && break || sleep $((2**i)); done
echo "Published $VER ($SUM)"
