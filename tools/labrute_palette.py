#!/usr/bin/env python3
"""Rend perso.swf et mini_perso.swf (La Brute) indépendants de BitmapData.draw.

Les deux SWF lisent leurs palettes de couleurs en dessinant le clip « palette » dans un BitmapData puis en
lisant ses pixels (getPixel32). Ruffle ne sait faire BitmapData.draw qu'avec le rendu wgpu (WebGPU ou WebGL2) :
avec les rendus WebGL et Canvas, la brute disparaît ou Ruffle plante. Ce script ajoute, avant le code du SWF,
un petit script AVM1 qui masque flash.display.BitmapData sur le scénario de la brute par une imitation : draw()
retient l'image du clip palette, getPixel32() renvoie la couleur relevée dans src/mx-la-brute/palettes.json
(palettes extraites des SWF d'origine avec le rendu wgpu). Le reste du SWF n'est pas modifié.

Usage : python3 tools/labrute_palette.py palettes.json entree.swf sortie.swf
"""
import json, struct, sys, zlib, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from as1c import compile_source

def shim(pal):
    return '''
var ktPal = %s;
function KtBD(w, h) { this.f = 0; }
KtBD.prototype.draw = function (mc) { this.f = mc._currentframe - 1; };
KtBD.prototype.getPixel32 = function (x, y) {
	var p = ktPal[this.f %% ktPal.length];
	var r = p[Math.floor((y - 7) / 15)];
	if (r == undefined) return 0;
	var c = r[Math.floor((x - 7) / 15)];
	if (c == undefined) return 0;
	return c | 0xFF000000;
};
KtBD.prototype.dispose = function () {};
this.flash = { display: { BitmapData: KtBD }, external: _global.flash.external, geom: _global.flash.geom, filters: _global.flash.filters };
''' % json.dumps(pal)

def main(palf, src, dst):
    pal = json.load(open(palf))
    d = open(src, 'rb').read()
    sig = d[:3]
    body = zlib.decompress(d[8:]) if sig == b'CWS' else d[8:]
    nb = body[0] >> 3
    p = (5 + 4 * nb + 7) // 8 + 4
    head, tags = body[:p], body[p:]
    acts = compile_source(shim(pal))
    new = struct.pack('<HI', (12 << 6) | 0x3F, len(acts)) + acts
    # insérer avant le premier DoAction (12) ou, à défaut, avant le premier ShowFrame (1)
    q = 0; at = None
    while q < len(tags):
        h = struct.unpack('<H', tags[q:q + 2])[0]; t = h >> 6; l = h & 0x3F; s = 2
        if l == 0x3F: l = struct.unpack('<I', tags[q + 2:q + 6])[0]; s = 6
        if t in (12, 1) and at is None: at = q
        if t == 12: at = q; break
        if t == 0: break
        q += s + l
    out = head + tags[:at] + new + tags[at:]
    full = out
    data = (b'CWS' if sig == b'CWS' else b'FWS') + d[3:4] + struct.pack('<I', len(full) + 8) + (zlib.compress(full) if sig == b'CWS' else full)
    open(dst, 'wb').write(data)
    print(dst, 'script palette inséré (%d octets)' % len(acts))

if __name__ == '__main__':
    main(*sys.argv[1:4])
