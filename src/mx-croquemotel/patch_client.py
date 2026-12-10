#!/usr/bin/env python3
"""Retouches du client Flash de CroqueMotel (flash/src/Game.hx) pour KotionTwin.
Usage : patch_client.py <dossier copié contenant flash/src>"""
import sys, os
d = sys.argv[1]
p = os.path.join(d, 'flash/src/Game.hx')
s = open(p, encoding='utf-8-sig').read()

def rep(old, new, count=1):
    global s
    if s.count(old) < 1:
        raise SystemExit('motif introuvable : ' + old[:60])
    s = s.replace(old, new, count)

# Visite d'hôtels d'amis : pas en solo (et Haxe 2.07 refuse la fermeture).
a = s.index('\t\t\tcase P_VIEW_HOTEL(_) :\n\t\t\t\tvar h = new haxe.Http')
b = s.index('\t\t\tdefault:\n', a)
s = s[:a] + s[b:]

# Haxe 2.07 (AS3) : un switch « inline » renvoyant un enum est mal typé (erreur #1034).
rep('\tinline function getDecoPos(d:DecoItem) : DecoPosition {', '\tfunction getDecoPos(d:DecoItem) : DecoPosition {')

open(p, 'w', encoding='utf-8').write(s)
