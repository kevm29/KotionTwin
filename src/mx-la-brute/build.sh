#!/bin/sh
# Recompile les SWF de La Brute (Haxe 2.07, Flash 8) à partir de l'archive Motion Twin :
#   swf/client.swf (combat), swf/inventory.swf (fiche de la brute), swf/tournoi.swf (tableau du tournoi).
# Usage : src/mx-la-brute/build.sh <WebGamesArchives> <haxe-2.07 racine dpkg -x>
# Haxe 2.07 : http://old-releases.ubuntu.com/ubuntu/pool/universe/h/haxe/haxe_2.7+20110131-3_amd64.deb (dpkg -x).
# Haxe 2.07 ne sait ni compresser (-D no-swf-compress) ni lire ces gfx.swf (-swf-lib) :
# le code est compilé seul puis fusionné avec les graphismes par tools/swfmerge.py, comme le faisait swfmake.
set -e
ARCH="$1"; HX="$2"
ICI="$(cd "$(dirname "$0")" && pwd)"; DEPOT="$ICI/../.."
LB="$ARCH/Muxxu/LaBrute"; OUT="$DEPOT/games/mx-la-brute/swf"
T="$(mktemp -d)"
cp -r "$LB/fla/client/src" "$T/client"; cp -r "$LB/src/com" "$T/com"; cp -r "$ICI/haxe" "$T/kt"
mkdir -p "$T/inv" "$T/tour"; cp "$LB/fla/inventory/Inventory.hx" "$T/inv/"; cp "$LB/fla/tournoi/Tournoi.hx" "$T/tour/"
python3 "$ICI/patch_client.py" "$T"
export HAXE_LIBRARY_PATH="$HX/usr/share/haxe/std"
hx() { "$HX/usr/bin/haxe" -swf-version 8 --flash-strict -D no-swf-compress -cp "$T/kt" -cp "$T/com" -cp "$ARCH/libs-haxe2" "$@"; }
hx -swf "$T/client.swf" -swf-header 500:300:40:FCE3BC -main Manager -cp "$T/client"
python3 "$DEPOT/tools/swfmerge.py" "$T/client.swf" "$OUT/client.swf" "$LB/fla/client/swf/gfx.swf"
hx -swf "$T/inventory.swf" -swf-header 310:600:40:FFFFFF -main Inventory -cp "$T/inv"
python3 "$DEPOT/tools/swfmerge.py" "$T/inventory.swf" "$OUT/inventory.swf" "$LB/fla/inventory/gfx.swf"
hx -swf "$T/tournoi.swf" -swf-header 800:600:40:FFFFFF -main Tournoi -cp "$T/tour"
python3 "$DEPOT/tools/swfmerge.py" "$T/tournoi.swf" "$OUT/tournoi.swf" "$LB/fla/tournoi/gfx.swf"
rm -rf "$T"
