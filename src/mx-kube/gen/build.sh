#!/bin/sh
# Recompile games/mx-kube/js/gen.js (générateur de monde d'origine) avec Haxe 2.07.
# Usage : build.sh <WebGamesArchives> <haxe 2.07 extrait du .deb>
# ex. : build.sh /tmp/arch/wga /tmp/hx2/root
set -e
WGA=$1; HX=$2
HERE=$(cd "$(dirname "$0")" && pwd)
TMP=$(mktemp -d)
python3 "$HERE/patch_gen.py" "$WGA/Muxxu/Kube/client/src" "$TMP/gsrc"
cp "$HERE/../haxe/Common.hx" "$TMP/gsrc/"
cd "$HERE"
HAXE_LIBRARY_PATH=$HX/usr/share/haxe/std $HX/usr/bin/haxe -js "$TMP/gen.js" -main KtGen -cp . -cp "$TMP/gsrc" -cp "$WGA/libs-haxe2" -D tora
cp "$TMP/gen.js" "$HERE/../../../games/mx-kube/js/gen.js"
rm -rf "$TMP"
echo "gen.js reconstruit"
