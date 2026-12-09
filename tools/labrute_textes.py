#!/usr/bin/env python3
"""Extrait les textes français de La Brute (Muxxu/LaBrute/src/com/Lang.hx, UTF-8)
vers games/mx-la-brute/js/textes.js.

Usage : python3 tools/labrute_textes.py <WebGamesArchives>/Muxxu/LaBrute/src/com/Lang.hx
"""
import json, re, sys, pathlib

src = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8-sig')
# bloc français : de Reflect.setField(Lang,"fr" jusqu'au bloc suivant
debut = src.index('Reflect.setField(Lang,"fr"')
fin = src.index('Reflect.setField(Lang,', debut + 10)
bloc = src[debut:fin]
bloc = re.sub(r'#if neko|#end', '', bloc)
bloc = re.sub(r'//[^\n"]*\n', '\n', bloc)  # commentaires en fin de ligne (hors chaînes)

def chaines(txt):
    out = []
    for m in re.finditer(r'"((?:[^"\\]|\\.)*)"', txt):
        out.append(json.loads('"' + m.group(1).replace("\\'", "'") + '"'))
    return out

res = {}
for cle in ['CARACS', 'SUPERS', 'PERMANENTS', 'WEAPONS', 'FOLLOWERS', 'TALENTS', 'MISC', 'DESCRIPTIONS', 'DESCADVANCED']:
    m = re.search(cle + r'\s*:\s*\[(.*?)\]\s*,?\s*(?=[A-Z]+\s*:|\}\);)', bloc, re.S)
    res[cle] = chaines(m.group(1))

assert len(res['PERMANENTS']) == 27 and len(res['SUPERS']) == 10 and len(res['WEAPONS']) == 28, {k: len(v) for k, v in res.items()}
assert len(res['DESCRIPTIONS']) == 42 and len(res['DESCADVANCED']) == 42, {k: len(v) for k, v in res.items()}
dest = pathlib.Path(__file__).resolve().parent.parent / 'games/mx-la-brute/js/textes.js'
dest.write_text('/* Textes français de La Brute (Muxxu/LaBrute/src/com/Lang.hx, Motion Twin, CC BY-NC-SA 4.0).\n'
                ' * Généré par tools/labrute_textes.py : ne pas modifier à la main. */\n'
                'window.LaBruteTextes = ' + json.dumps(res, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
print(dest, {k: len(v) for k, v in res.items()})
