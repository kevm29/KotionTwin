#!/bin/sh
# Recompile un jeu CaféJeux (Haxe 2 -> Flash 8 / AVM1) avec le vrai Haxe 2.07 et l'API CaféJeux
# recréée (platforms/cafejeux/api), puis fusionne ses graphismes comme le faisait swfmake.
#
#   platforms/cafejeux/build.sh <WebGamesArchives> <racine haxe 2.07> <jeu> [jeu ...]
#
# Haxe 2.07 : http://old-releases.ubuntu.com/ubuntu/pool/universe/h/haxe/haxe_2.7+20110131-3_amd64.deb
# (dpkg -x haxe.deb <racine>). Sortie : games/cj-<jeu>/game.swf (300×300, 40 i/s).
set -e
DEPOT=$(cd "$(dirname "$0")/../.." && pwd)
WGA=$(cd "$1" && pwd); H=$(cd "$2" && pwd); shift 2
export HAXE_LIBRARY_PATH="$H/usr/share/haxe/std:."
for g in "$@"; do
  J="$WGA/CafeJeux/games/$g"
  T=$(mktemp -d)
  cp -r "$J/src" "$T/src"
  # retouches propres au jeu (patch.py <dossier des sources>)
  [ -f "$DEPOT/src/cj-$g/patch.py" ] && python3 "$DEPOT/src/cj-$g/patch.py" "$T/src"
  [ -d "$DEPOT/src/cj-$g/hx" ] && cp -r "$DEPOT/src/cj-$g/hx/." "$T/src/"
  "$H/usr/bin/haxe" -swf "$T/code.swf" -swf-version 8 -swf-header 300:300:40:0 -D no-swf-compress \
    --flash-strict -main Main Game -cp "$T/src" -cp "$DEPOT/platforms/cafejeux/api" -cp "$WGA/libs-haxe2"
  mkdir -p "$DEPOT/games/cj-$g"
  # bibliothèques graphiques listées dans le swfmake.xml d'origine
  # (Bandas/Marbils n'ont pas de swfmake.xml : seulement swf/gfx.swf)
  if [ -f "$J/swfmake.xml" ]; then
    LIBS=$(grep -o 'include file="[^"]*"' "$J/swfmake.xml" | sed 's/include file="//;s/"$//' | sed "s#^#$J/#")
  else
    LIBS="$J/swf/gfx.swf"
  fi
  python3 "$DEPOT/tools/swfmerge.py" "$T/code.swf" "$DEPOT/games/cj-$g/game.swf" $LIBS
  rm -rf "$T"
done
