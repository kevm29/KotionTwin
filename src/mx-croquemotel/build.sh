#!/bin/sh
# Recompile CroqueMotel (Muxxu, 2011) pour KotionTwin :
#   games/mx-croquemotel/swf/client.swf  (client Flash 10 d'origine, Haxe 2.07, avec les graphismes _gfx.swf)
#   games/mx-croquemotel/js/serveur.js   (logique du serveur d'origine, com/Solver.hx & co, compilée en JavaScript)
# Usage : src/mx-croquemotel/build.sh <WebGamesArchives> <haxe-2.07 racine dpkg -x>
# Haxe 2.07 : http://old-releases.ubuntu.com/ubuntu/pool/universe/h/haxe/haxe_2.7+20110131-3_amd64.deb (dpkg -x).
set -e
ARCH="$1"; HX="$2"
ICI="$(cd "$(dirname "$0")" && pwd)"; DEPOT="$ICI/../.."
H="$ARCH/Muxxu/Hotel"; OUT="$DEPOT/games/mx-croquemotel"
T="$(mktemp -d)"
mkdir -p "$OUT/swf" "$OUT/js" "$T/lib/mt/deepnight"
cp -r "$H/com" "$H/flash" "$H/xml" "$T/"
cp -r "$ICI/lib/." "$T/lib/"
# Tweenie de libs-haxe2 est plus récent que Haxe 2.07 (Reflect.setProperty/getProperty).
sed -e 's/Reflect\.setProperty/Reflect.setField/g; s/Reflect\.getProperty/Reflect.field/g' \
	"$ARCH/libs-haxe2/mt/deepnight/Tweenie.hx" > "$T/lib/mt/deepnight/Tweenie.hx"
# Haxe 2.07 ne lit pas _gfx.swf compressé : on le décompresse.
python3 -c "import zlib,sys;d=open(sys.argv[1],'rb').read();open(sys.argv[2],'wb').write(b'FWS'+d[3:8]+zlib.decompress(d[8:]))" \
	"$H/flash/swf/_gfx.swf" "$T/gfx.swf"
export HAXE_LIBRARY_PATH="$HX/usr/share/haxe/std"

# --- Client Flash (le dernier -cp est prioritaire)
python3 "$ICI/patch_client.py" "$T"
(cd "$T" && "$HX/usr/bin/haxe" -cp com -cp flash/src -cp flash/miniTpl -cp "$ARCH/libs-haxe2" -cp lib -cp "$ICI/cli" \
	-swf client.swf -swf-header 650:520:30:FFFFFF --flash-strict -swf-version 10 -main Main -D prod -D no-swf-compress \
	-swf-lib gfx.swf \
	-resource xml/fr/texts.xml@fr.texts.xml -resource xml/fr/lang.xml@fr.lang.xml \
	-resource flash/miniTpl/fr/roomTip.mtt@fr.roomTip.mtt -resource flash/miniTpl/fr/clientTip.mtt@fr.clientTip.mtt \
	-resource flash/miniTpl/fr/itemTip.mtt@fr.itemTip.mtt)
# Compression zlib (CWS) : Haxe 2.07 ne sait pas le faire lui-même.
python3 -c "import zlib,sys;d=open(sys.argv[1],'rb').read();open(sys.argv[2],'wb').write(b'CWS'+d[3:8]+zlib.compress(d[8:],9))" \
	"$T/client.swf" "$OUT/swf/client.swf"

# --- Serveur en JavaScript
mkdir "$T/srv" && cp -r "$H/com" "$H/xml" "$T/srv/"
python3 "$ICI/patch_server.py" "$T/srv/com"
(cd "$T/srv" && "$HX/usr/bin/haxe" -cp com -cp "$ARCH/libs-haxe2" -cp "$T/lib" -cp "$ICI/srv" -js serveur.js -main KtServer \
	-resource "$H/xml/fr/lang.xml@lang" -resource "$H/xml/fr/texts.xml@texts" -resource "$H/xml/fr/shop.xml@shop" \
	-resource "$H/xml/fr/quests.xml@quests" -resource "$H/xml/fr/talents.xml@talents")
cp "$T/srv/serveur.js" "$OUT/js/serveur.js"
rm -rf "$T"
