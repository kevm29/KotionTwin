#!/usr/bin/env python3
"""Retouches des sources de Bandas (CaféJeux) avant compilation. Usage : patch.py <dossier src>"""
import sys, os
SRC = sys.argv[1]

def patch(rel, old, new, count=1):
    p = os.path.join(SRC, rel)
    s = open(p, encoding='latin-1').read()
    if s.count(old) != count:
        sys.exit(f'patch.py : motif introuvable ({s.count(old)}x) dans {rel} : {old[:60]!r}')
    open(p, 'w', encoding='latin-1').write(s.replace(old, new))

# Haxe 2.07 refuse de modifier une variable de boucle (splice(i--,1) dans Game.movePart) :
# même boucle écrite avec un while.
patch('Game.hx', '\t\t\t\tfor( i in 0...Const.PARTNUM ){', '\t\t\t\tvar i = -1; while( ++i < Const.PARTNUM ){', 4)

# ---- adversaire ordinateur (hx/Ai.hx), actif seulement avec la FlashVar ai=1
patch('Game.hx', '\tpublic function main() {\n', '\tpublic function main() {\n\t\tAi.update(this);\n')

# Après un splice, la boucle de 30 miettes lisait des cases vides du tableau : Ruffle plante
# (« unreachable ») en modifiant _y/_xscale d'un clip inexistant. On saute les cases vides.
for side in ('Up', 'Down', 'Left', 'Right'):
    patch('Game.hx', f'\t\t\t\t\tvar p = parts{side}[i];\n', f'\t\t\t\t\tvar p = parts{side}[i];\n\t\t\t\t\tif( p == null ) break;\n')
