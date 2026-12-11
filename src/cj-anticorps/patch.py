#!/usr/bin/env python3
"""Retouches des sources d'Anticorps (CaféJeux) avant compilation. Usage : patch.py <dossier src>"""
import sys, os
SRC = sys.argv[1]

def patch(rel, old, new, count=1):
    p = os.path.join(SRC, rel)
    s = open(p, encoding='latin-1').read()
    if s.count(old) != count:
        sys.exit(f'patch.py : motif introuvable ({s.count(old)}x) dans {rel} : {old[:60]!r}')
    open(p, 'w', encoding='latin-1').write(s.replace(old, new))

# Les options de partie CaféJeux (cartes débloquées) allaient au-delà des 7 cartes du jeu :
# on ne tire que parmi les cartes qui existent (1 à 6, la 0 étant la carte par défaut).
patch('Game.hx', 'for( i in 0...10 ){\n\t\t\tif( a[0][i] && a[1][i] )mapList.push(i+1);',
      'for( i in 0...Cs.MAP_INFOS.length-1 ){\n\t\t\tif( a[0][i] && a[1][i] )mapList.push(i+1);')

# ---- adversaire ordinateur (hx/Ai.hx), actif seulement avec la FlashVar ai=1
patch('Game.hx', '\t\tMMApi.sendQueue();\n\n\t\t//mcTracer', '\t\tAi.update();\n\t\tMMApi.sendQueue();\n\n\t\t//mcTracer')
patch('Game.hx', 'setMod(PlaceCosmo);', 'Ai.onPlace(setMod(PlaceCosmo));', 2)
patch('Game.hx', '\t\t\t\t\tsetMod(PlayStart,currentCosmo);',
      '\t\t\t\t\tif( Ai.on ){ setMod(Watch,currentCosmo); Ai.startTurn(currentCosmo); }\n\t\t\t\t\telse setMod(PlayStart,currentCosmo);')
patch('mod/Place.hx', '\t\tcosmo.updateMousePlace();', '\t\tif( !Ai.on ) cosmo.updateMousePlace();', 2)
patch('pix/Cosmo.hx', '\t\tx = Std.int(Game.me.map._xmouse);\n\t\ty = Std.int(Game.me.map._ymouse-10);',
      '\t\tplaceAt( Std.int(Game.me.map._xmouse), Std.int(Game.me.map._ymouse-10) );\n\t}\n\tpublic function placeAt( px:Int, py:Int ){\n\t\tx = px;\n\t\ty = py;')
patch('pix/Cosmo.hx', '\t\tif(!flMine || !MMApi.hasControl() || MMApi.isReconnecting() )return;\n\t\tvar mode',
      '\t\tif(!flMine || !MMApi.hasControl() || MMApi.isReconnecting() )return;\n\t\tif( Ai.on ){ Ai.afterShot(this); return; }\n\t\tvar mode')
patch('pix/Missile.hx', '\tfunction explode(){\n', '\tfunction explode(){\n\t\tif( Ai.DEBUG ) MMApi.print("impact " + x + "," + y);\n')
