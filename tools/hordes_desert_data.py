#!/usr/bin/env python3
"""Génère games/hordes/desert-data.js : les données des règles du désert (module js/desert.js).

Usage :
    python3 -I tools/hordes_desert_data.py <WebGamesArchives/Hordes> [<dépôt MyHordes>] [games/hordes]

- Lit xml/fr (const.xml, locale.xml, outside_buildings.xml, explodrops.xml, tools.xml) et
  fla/exploration/lang.fr.xml (noms des ruines) dans l'archive Motion Twin.
- Si le dépôt MyHordes est donné, copie aussi quelques icônes (camping, ruines, marqueurs).
- Les textes de locale.xml ne sont exportés que s'ils sont cités dans js/desert*.js sous la forme TD("Id").

Fichier à part de data.js pour que les modules Hordes développés en parallèle ne se gênent pas.
"""
import glob
import json
import os
import re
import shutil
import sys
import xml.etree.ElementTree as ET

ARGS = sys.argv[1:]
SRC, REST = ARGS[0], ARGS[1:]
MH = REST.pop(0) if REST and os.path.isdir(os.path.join(REST[0], 'assets')) else None
OUT = REST[0] if REST else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'games', 'hordes')
XML = os.path.join(SRC, 'xml', 'fr')


def read_xml(path):
    b = open(path, 'rb').read()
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


def num(v):
    try:
        f = float(v)
        return int(f) if f.is_integer() else f
    except (TypeError, ValueError):
        return None


tools = {t.attrib['id']: t.attrib['key'] for t in read_xml(os.path.join(XML, 'tools.xml')).iter('tool')}
const = {c.attrib['id']: num(c.attrib['v']) for c in read_xml(os.path.join(XML, 'const.xml')).iter('c')}
KEEP = ('CampBagItem', 'CampUpgradeItem', 'CampDefenseAction', 'CampMaxDefense', 'CampLoss', 'CampTombBonus',
        'CampNightBonus', 'HeroKickPower', 'RescueDistance', 'MaxTownPortalDistance', 'HideToolsCost',
        'GarbageSearchChance', 'MaxGarbageSearches', 'ExploMinSpawnRadius', 'MaxExploPlanDropUncommon',
        'MaxExploPlanDropRare', 'MaxExploPlanDropEpic', 'DefaultExploRoomRscDrop', 'ExploRoomCount',
        'ExplorationDailyZombieGrow', 'ExplorationSearchChance', 'GathererBonus', 'SquadLimit', 'ScoutLevels',
        'MaxScoutLevel', 'UserControl', 'MaxNormalOutsideBuilding')

# défense de camping des bâtiments (attribut def, 10 par défaut ; OutsideBuilding.baseDefense)
camp_def = {}
for b in read_xml(os.path.join(XML, 'outside_buildings.xml')).iter('building'):
    camp_def[int(b.attrib['id'])] = num(b.attrib.get('def')) if b.attrib.get('def') is not None else 10

# ruines explorables (ExploKind : Bunker, Hotel, Hospital)
ed = read_xml(os.path.join(XML, 'explodrops.xml'))
names = {}
lang = os.path.join(SRC, 'fla', 'exploration', 'lang.fr.xml')
if os.path.exists(lang):
    for t in read_xml(lang).iter('t'):
        if t.attrib['id'].startswith('building_'):
            names[int(t.attrib['id'][9:])] = [clean(l) for l in (t.text or '').split('\n') if clean(l)]


def tool_list(node):
    if node is None:
        return []
    out = []
    for t in node.iter('tool'):
        k = t.attrib.get('key') or tools.get(t.attrib.get('id'))
        if k:
            out.append(k)
    return out


explo = []
for idx, (kind, tag) in enumerate((('bunker', 'bunker'), ('hotel', 'hotel'), ('hospital', 'hospital'))):
    n = ed.find(tag)
    explo.append({'kind': kind, 'id': 100 + idx, 'names': names.get(idx, []),
                  'common': tool_list(n.find('common')), 'unusual': tool_list(n.find('unusual')),
                  'rare': tool_list(n.find('rare')),
                  'plans': [p.attrib['key'] for p in n.find('plans').iter('plan')] if n.find('plans') is not None else []})

used = set()
for f in glob.glob(os.path.join(OUT, 'js', 'desert*.js')):
    used |= set(re.findall(r'''\bTD\(\s*["']([A-Za-z0-9_]+)["']''', open(f, encoding='utf-8').read()))
texts = {}
for t in read_xml(os.path.join(XML, 'locale.xml')).iter('t'):
    if t.attrib.get('id') in used:
        texts[t.attrib['id']] = clean(''.join(t.itertext()))
missing = sorted(used - set(texts))

data = {
    'source': 'Motion Twin, Hordes (WebGamesArchives, CC BY-NC-SA 4.0)',
    'const': {k: const[k] for k in KEEP if k in const},
    'campDef': camp_def,
    'explo': explo,
    'texts': texts,
}

# icônes et décors MyHordes (CC BY-NC-SA 4.0)
if MH:
    img = os.path.join(MH, 'assets', 'img')

    def cp(src, dst):
        sp = os.path.join(img, src)
        if not os.path.exists(sp):
            print('absent :', src)
            return
        d = os.path.join(OUT, 'img', dst)
        os.makedirs(os.path.dirname(d), exist_ok=True)
        shutil.copyfile(sp, d)

    for src, dst in (('heroskill/small_camp.gif', 'desert/camp.gif'), ('icons/small_hero.gif', 'desert/hero.gif'),
                     ('icons/hide.gif', 'desert/hide.gif'), ('icons/small_trash_red.png', 'desert/trash.png'),
                     ('icons/escort_on.gif', 'desert/escort.gif'), ('icons/small_enter.gif', 'desert/enter.gif'),
                     ('icons/small_exit.gif', 'desert/exit.gif'), ('icons/oxygen_small.gif', 'desert/oxygen.gif'),
                     ('icons/small_exploration.gif', 'desert/explo.gif'), ('explore/you.gif', 'desert/you.gif'),
                     ('explore/zombie.gif', 'desert/zombie.gif'), ('explore/dead.png', 'desert/dead.png'),
                     ('ruin/hospital.gif', 'ruin/hospital.gif')):
        cp(src, dst)
    for i in range(1, 13):
        cp('tags/tag_%d.gif' % i, 'tag/%d.gif' % i)
    # décors des ruines : couloirs (bits O N E S), pièce et sortie, réduits en JPEG pour alléger le site
    try:
        from PIL import Image
        for kind in ('bunker', 'hotel', 'hospital'):
            for f in sorted(glob.glob(os.path.join(img, 'explore', kind, '*.png'))):
                n = os.path.basename(f)[:-4]
                if not (re.fullmatch(r'[01]{4}', n) or n in ('room', 'exit')):
                    continue
                im = Image.open(f).convert('RGBA')
                bg = Image.new('RGB', im.size, (20, 14, 10))
                bg.paste(im, (0, 0), im)
                d = os.path.join(OUT, 'img', 'explo', kind, n + '.jpg')
                os.makedirs(os.path.dirname(d), exist_ok=True)
                bg.resize((240, 240), Image.LANCZOS).save(d, quality=72)
    except ImportError:
        print('Pillow absent : décors des ruines non générés')

with open(os.path.join(OUT, 'desert-data.js'), 'w', encoding='utf-8') as f:
    f.write('// Généré par tools/hordes_desert_data.py : ne pas modifier à la main.\n')
    f.write('window.HORDES_DESERT = ')
    json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    f.write(';\n')
print('textes', len(texts), 'manquants', missing, '| ruines', [(e['kind'], len(e['names']), len(e['plans'])) for e in explo])
