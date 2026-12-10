#!/bin/sh
# Odyssey (Muxxu) pour KotionTwin : recompile la carte Flash d'origine (fla/map/src) avec les pièces
# reconstituées (common/, map/) et compile le faux serveur (srv/) en JavaScript.
# Usage : src/mx-odyssey/build.sh <WebGamesArchives> <racine haxe 2.07 extraite par dpkg -x>
# Haxe 2.07 : http://old-releases.ubuntu.com/ubuntu/pool/universe/h/haxe/haxe_2.7+20110131-3_amd64.deb
set -e
ARCH=$(cd "$1" && pwd)
HX=$(cd "$2" && pwd)
ICI=$(cd "$(dirname "$0")" && pwd)
OUT="$ICI/../../games/mx-odyssey"
H="$ARCH/Muxxu/Odyssey"
T=$(mktemp -d)
export HAXE_LIBRARY_PATH="$HX/usr/share/haxe/std"
mkdir -p "$OUT/swf" "$OUT/js"

unz() { python3 -c "import zlib,sys;d=open(sys.argv[1],'rb').read();open(sys.argv[2],'wb').write(b'FWS'+d[3:8]+(zlib.decompress(d[8:]) if d[:1]==b'C' else d[8:]))" "$1" "$2"; }
cmp9() { python3 -c "import zlib,sys;d=open(sys.argv[1],'rb').read();open(sys.argv[2],'wb').write(b'CWS'+d[3:8]+zlib.compress(d[8:],9))" "$1" "$2"; }

# --- Carte (client Flash 10)
cp -r "$H/fla/map/src" "$T/map"
mkdir -p "$T/lib"
python3 "$ICI/patch_map.py" "$T/map" "$ARCH/libs-haxe2" "$T/lib"
unz "$H/fla/map/swf/gfx.swf" "$T/gfx.swf"
unz "$H/fla/map/swf/ui.swf" "$T/ui.swf"
(cd "$T" && "$HX/usr/bin/haxe" -cp map -cp "$ARCH/libs-haxe2" -cp lib -cp "$ICI/common" -cp "$ICI/map" \
	-swf9 map.swf -swf-header 660:400:40:9AB2B6 --flash-strict -swf-version 10 -main Main -D no-swf-compress \
	-swf-lib gfx.swf -swf-lib ui.swf)
cmp9 "$T/map.swf" "$OUT/swf/map.swf"

# --- Client de combat : SWF d'origine tel quel
cp "$H/fla/client/swf/game.swf" "$OUT/swf/game.swf"

# --- Faux serveur (JavaScript)
if [ -d "$ICI/srv" ]; then
(cd "$T" && "$HX/usr/bin/haxe" -cp "$ARCH/libs-haxe2" -cp "$ICI/common" -cp "$ICI/srv" -js serveur.js -main KtServer)
cp "$T/serveur.js" "$OUT/js/serveur.js"
fi
[ -n "$KEEP" ] && echo "$T" || rm -rf "$T"
echo "OK -> $OUT"
