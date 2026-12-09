#!/bin/sh
# Recompile le client de combat de La Brute (Haxe 2.07, Flash 8) à partir de l'archive Motion Twin.
# Usage : src/mx-la-brute/build.sh <WebGamesArchives> <haxe-2.07 racine dpkg -x>
# Haxe 2.07 : http://old-releases.ubuntu.com/ubuntu/pool/universe/h/haxe/haxe_2.7+20110131-3_amd64.deb (dpkg -x).
set -e
ARCH="$1"; HX="$2"
ICI="$(cd "$(dirname "$0")" && pwd)"; DEPOT="$ICI/../.."
LB="$ARCH/Muxxu/LaBrute"
T="$(mktemp -d)"
cp -r "$LB/fla/client/src" "$T/client"; cp -r "$LB/src/com" "$T/com"; cp -r "$ICI/haxe" "$T/kt"
python3 "$ICI/patch_client.py" "$T"
export HAXE_LIBRARY_PATH="$HX/usr/share/haxe/std"
"$HX/usr/bin/haxe" -swf "$T/code.swf" -swf-version 8 -swf-header 500:300:40:FCE3BC -main Manager \
	-cp "$T/kt" -cp "$T/client" -cp "$T/com" -cp "$ARCH/libs-haxe2" --flash-strict -D no-swf-compress
python3 "$DEPOT/tools/swfmerge.py" "$T/code.swf" "$DEPOT/games/mx-la-brute/swf/client.swf" "$LB/fla/client/swf/gfx.swf"
rm -rf "$T"
