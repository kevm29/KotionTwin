#!/usr/bin/env python3
"""Planche de textures des kubes pour la version HTML5 de Kube.
Reprend la logique de Level.new (client Flash) : texture de base <Nom>, puis ud.<Nom> (dessus et dessous),
lr.<Nom> (côtés), u.<Nom> (dessus), d.<Nom> (dessous) ; texture rouge si rien n'existe.
Chaque texture est tournée de 180 degrés, comme le faisait le client. 3 cases de 16 px par kube : côtés, dessus, dessous.
Usage : mkatlas.py <dossier des PNG extraits de client/gfx.swf> sortie.png  (ordre des kubes = BlockKind de Common.hx)"""
import sys, os, re
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
common = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'haxe', 'Common.hx'), encoding='utf-8').read()
kinds = re.findall(r'^\t(B\w+);', common[common.index('enum BlockKind'):], re.M)
kinds = kinds[:kinds.index('BNoel') + 1]
def load(n):
    p = os.path.join(src, n + '.png')
    return Image.open(p).convert('RGBA').rotate(180) if os.path.exists(p) else None
red = Image.new('RGBA', (16, 16), (255, 0, 0, 255))
cols = 24
rows = (len(kinds) * 3 + cols - 1) // cols
atlas = Image.new('RGBA', (cols * 16, rows * 16), (0, 0, 0, 0))
for i, c in enumerate(kinds):
    base = load(c) or red
    lr = u = d = base
    t = load('ud.' + c)
    if t: u = d = t
    t = load('lr.' + c)
    if t: lr = t
    t = load('u.' + c)
    if t: u = t
    t = load('d.' + c)
    if t: d = t
    for j, im in enumerate((lr, u, d)):
        k = i * 3 + j
        atlas.paste(im, ((k % cols) * 16, (k // cols) * 16))
atlas.save(out)
print(len(kinds), 'kubes', atlas.size)
