#!/usr/bin/env python3
"""Extrait de xml/fr/locale.xml (archive Hordes) les textes appelés par TX("Id") dans games/hordes/js/perso.js.

    python3 tools/hordes_perso_textes.py WebGamesArchives/Hordes

Écrit games/hordes/js/perso-textes.js (window.HORDES_PERSO_TEXTES). Fichier séparé de data.js pour ne pas
entrer en conflit avec les autres modules qui régénèrent data.js.
"""
import json, os, re, sys
import xml.etree.ElementTree as ET

SRC = sys.argv[1]
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'games', 'hordes', 'js')
raw = open(os.path.join(SRC, 'xml', 'fr', 'locale.xml'), 'rb').read().decode('utf-8-sig')
raw = re.sub(r'<\?xml[^>]*\?>', '', raw)
raw = re.sub(r'<!--.*?-->', '', raw, flags=re.S)
raw = re.sub(r'="([^"]*)"(?=[A-Za-z_])', r'="\1" ', raw).replace('::ignore::', '')
raw = re.sub(r'&(?!(amp|lt|gt|quot|apos|#\d+);)', '&amp;', raw)
texts = {t.attrib.get('id'): re.sub(r'\s+', ' ', ''.join(t.itertext())).strip() for t in ET.fromstring(raw).iter('t')}

js = open(os.path.join(HERE, 'perso.js'), encoding='utf-8').read()
ids = sorted(set(re.findall(r'''\bTX\(\s*['"]([A-Za-z0-9_]+)['"]''', js)))
ids += sorted(set(re.findall(r"'(W_[A-Za-z]+|DT_[A-Za-z]+)'", js)) - set(ids))
out, missing = {}, []
for i in ids:
    if i in texts: out[i] = texts[i]
    else: missing.append(i)
with open(os.path.join(HERE, 'perso-textes.js'), 'w', encoding='utf-8') as f:
    f.write('/* Textes d\'origine de Hordes (Motion Twin, xml/fr/locale.xml, CC BY-NC-SA 4.0) utilisés par perso.js.\n'
            '   Généré par tools/hordes_perso_textes.py : ne pas modifier à la main. */\n')
    f.write('window.HORDES_PERSO_TEXTES = ' + json.dumps(out, ensure_ascii=False, indent=0, sort_keys=True) + ';\n')
print(len(out), 'textes', '| manquants :', missing)
