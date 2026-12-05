#!/usr/bin/env python3
"""Génère games/hordes/data-ville.js : données des règles de la ville de Hordes.

Usage :
    python3 tools/hordes_ville_data.py <WebGamesArchives/Hordes> [games/hordes]

Exporte depuis l'archive Motion Twin (xml/fr) :
- cityUpgrades.xml : niveaux des évolutions de chantiers votées par la ville ;
- home.xml : améliorations de maison des héros (rangements, verrou, cuisine, coin sieste…) ;
- const.xml : constantes utilisées par js/ville.js ;
- locale.xml : textes d'origine cités dans js/ville.js sous la forme T('Identifiant').

Séparé de tools/hordes_data.py pour que le module ville reste indépendant du moteur.
"""
import json
import os
import re
import sys
import xml.etree.ElementTree as ET

SRC = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', 'games', 'hordes')
XML = os.path.join(SRC, 'xml', 'fr')


def read_xml(name):
    b = open(os.path.join(XML, name), 'rb').read()
    try:
        raw = b.decode('utf-8-sig')
    except UnicodeDecodeError:
        raw = b.decode('latin-1')
    raw = re.sub(r'<\?xml[^>]*\?>', '', raw)
    raw = re.sub(r'<!--.*?-->', '', raw, flags=re.S)
    raw = re.sub(r'="([^"]*)"(?=[A-Za-z_])', r'="\1" ', raw)
    raw = re.sub(r'&(?!(amp|lt|gt|quot|apos|#\d+);)', '&amp;', raw)
    return ET.fromstring(raw)


def clean(t):
    return re.sub(r'\s+', ' ', (t or '')).strip()


def num(v, default=None):
    if v is None or v == '':
        return default
    try:
        f = float(v)
        return int(f) if f.is_integer() else f
    except ValueError:
        return default


def reqs(v):
    out = []
    for part in (v or '').split(';'):
        if ':' in part:
            k, n = part.split(':')
            out.append({'key': k.strip(), 'n': int(n)})
    return out


# évolutions de chantiers (XmlData.initCityUpgrades) : levels[n] = {desc, v, v2, v3}
ups = {}
for up in read_xml('cityUpgrades.xml').iter('up'):
    levels = {}
    for l in up.iter('l'):
        levels[int(l.attrib['n'])] = {'desc': clean(l.attrib.get('desc')), 'v': num(l.attrib.get('v')),
                                      'v2': num(l.attrib.get('v2')), 'v3': num(l.attrib.get('v3'))}
    top = max(levels)
    ups[up.attrib['parent']] = [levels.get(i) for i in range(top + 1)]

# améliorations de maison (HomeUpgradeXml) : premier niveau dans <u>, niveaux suivants dans <l>
home = []
for u in read_xml('home.xml').iter('u'):
    a = u.attrib

    def level(x, base=None):
        base = base or {}
        return {'pa': num(x.get('pa'), base.get('pa', 0)), 'def': num(x.get('def'), 0), 'cap': num(x.get('cap'), 0),
                'reqs': reqs(x.get('reqs')), 'limit': num(x.get('limit'), base.get('limit', 1)),
                'desc': clean(x.get('desc')) or None}
    first = level(a)
    levels = [first] + [level(l.attrib, first) for l in u.iter('l')]
    home.append({'key': a['key'], 'name': clean(a['name']), 'desc': clean(a.get('desc')), 'icon': a.get('icon'),
                 'act': clean(a.get('actName')) or None, 'lock': a.get('lock') == '1', 'alarm': a.get('alarm') == '1',
                 'hide': a.get('hide') == '1', 'levels': levels})

const = {c.attrib['id']: num(c.attrib['v']) for c in read_xml('const.xml').iter('c')}
KEEP = ('PetConversion', 'CadaverConversion', 'CatapultCost', 'BigDoorLockMin', 'NapGain', 'RepairRatio',
        'MaxUpgradeLevel', 'MaxOddCityDefense', 'MapBaseRegen', 'GuardianHomeDefBonus')

used = set(re.findall(r'''\bT\(\s*["']([A-Za-z0-9_]+)["']''',
                      open(os.path.join(OUT, 'js', 'ville.js'), encoding='utf-8').read()))
texts = {}
for t in read_xml('locale.xml').iter('t'):
    if t.attrib.get('id') in used:
        texts[t.attrib['id']] = clean(''.join(t.itertext()))
missing = sorted(used - set(texts))
if missing:
    print('textes absents de locale.xml :', ', '.join(missing))

data = {'source': 'Motion Twin, Hordes (WebGamesArchives, CC BY-NC-SA 4.0)', 'up': ups, 'home': home,
        'const': {k: const[k] for k in KEEP if k in const}, 'texts': texts}
with open(os.path.join(OUT, 'data-ville.js'), 'w', encoding='utf-8') as f:
    f.write('/* Généré par tools/hordes_ville_data.py depuis WebGamesArchives/Hordes (Motion Twin, CC BY-NC-SA 4.0). */\n')
    f.write('window.HORDES_VILLE = ')
    json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    f.write(';\n')
print('évolutions :', len(ups), '· améliorations de maison :', len(home), '· textes :', len(texts),
      '· constantes :', ', '.join('%s=%s' % (k, data['const'][k]) for k in data['const']))
