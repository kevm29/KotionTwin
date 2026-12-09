#!/bin/sh
# Recompile Intrusion (Muxxu) pour KotionTwin :
#   games/mx-intrusion/swf/client.swf  (client Flash d'origine, Haxe 2.07, Flash 8)
#   games/mx-intrusion/js/gen.js       (com/MissionGen.hx compilé en JavaScript : missions identiques à celles du SWF)
#   games/mx-intrusion/js/donnees.js   (virus, chipsets, objets de valeur)
# Usage : src/mx-intrusion/build.sh <WebGamesArchives> <haxe-2.07 racine dpkg -x>
# Haxe 2.07 : http://old-releases.ubuntu.com/ubuntu/pool/universe/h/haxe/haxe_2.7+20110131-3_amd64.deb (dpkg -x).
set -e
ARCH="$1"; HX="$2"
ICI="$(cd "$(dirname "$0")" && pwd)"; DEPOT="$ICI/../.."
I="$ARCH/Muxxu/Intrusion"; OUT="$DEPOT/games/mx-intrusion"
T="$(mktemp -d)"
cp -r "$I/client" "$I/com" "$I/xml" "$T/"
python3 "$ICI/patch_client.py" "$T"
python3 "$ICI/mkres.py" "$T"
export HAXE_LIBRARY_PATH="$HX/usr/share/haxe/std"
# hxml d'origine, sans ../base/com ni tpl/ (absents), sans compression (Haxe 2.07 ne sait pas) ni swfmake.
sed -e '/-cp ..\/base\/com/d' -e '/tpl\/fr/d' -e '/-cmd/d' -e 's#-swf client/swf/_code.swf#-swf code.swf#' \
	"$I/Intrusion.client.hxml" > "$T/build.hxml"
printf -- '-cp %s\n-cp %s\n-D no-swf-compress\n' "$ICI/haxe" "$ARCH/libs-haxe2" >> "$T/build.hxml"
(cd "$T" && "$HX/usr/bin/haxe" build.hxml)
python3 "$DEPOT/tools/swfmerge.py" "$T/code.swf" "$OUT/swf/client.swf" "$I/client/swf/_gfx.swf"
"$HX/usr/bin/haxe" -cp "$ICI/haxe" -cp "$T/com" -cp "$ARCH/libs-haxe2" -js "$OUT/js/gen.js" -main IntrusionGen \
	-resource "$I/xml/fsNames.fr.xml@xml_fsNames_fr" -resource "$I/xml/texts.fr.xml@xml_texts_fr" -resource "$I/xml/names.fr.xml@xml_names_fr"
python3 "$ICI/mkdata.py" "$I" "$OUT/js/donnees.js"
rm -rf "$T"
