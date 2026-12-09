#!/usr/bin/env python3
"""Données de la page Intrusion (virus, chipsets, objets de valeur) tirées des XML de l'archive.
Usage : mkdata.py <Muxxu/Intrusion> <sortie donnees.js>"""
import sys, json, re, xml.etree.ElementTree as ET
R, OUT = sys.argv[1], sys.argv[2]
def txt(e): return re.sub(r'\s+', ' ', (e.text or '')).strip()
virus = []
for cat in ET.parse(R + '/xml/virus.xml').getroot().iter('cat'):
    for v in cat.iter('v'):
        a = v.attrib
        virus.append({
            'id': a['id'], 'name': a.get('name', a['id']), 'desc': txt(v), 'cat': cat.get('id'), 'catName': cat.get('name'),
            'target': a.get('t', '_file'), 'power': int(a.get('p', 0)), 'info': int(a.get('info', 0)), 'cc': int(a.get('cc', 0)),
            'uses': int(a['use']) if 'use' in a else None, 'price': int(a.get('pr', 9999)), 'level': int(a.get('l', 1)),
            'start': 'start' in a, 'recom': 'recom' in a,
        })
chips = [{'id': c.get('id'), 'name': c.get('name'), 'desc': txt(c), 'price': int(c.get('pr')), 'level': int(c.get('l', 1))}
         for c in ET.parse(R + '/xml/chipsets.xml').getroot().iter('c')]
vals = {v.get('id'): {'name': v.get('name'), 'v': int(v.get('v'))} for v in ET.parse(R + '/xml/valuables.xml').getroot().iter('v')}
with open(OUT, 'w', encoding='utf-8') as f:
    f.write('// Généré par src/mx-intrusion/mkdata.py à partir de Muxxu/Intrusion/xml (Motion Twin, CC BY-NC-SA 4.0).\n')
    f.write('var INTRUSION_DATA = ' + json.dumps({'virus': virus, 'chipsets': chips, 'valuables': vals}, ensure_ascii=False, indent=0) + ';\n')
