#!/usr/bin/env python3
"""Génère les données et images du portage solo de Hordes.

Usage :
    python3 tools/hordes_data.py <WebGamesArchives/Hordes> <dépôt MyHordes> [games/hordes]

- Lit les XML (xml/fr) et le tableur ods/chantiers.ods de l'archive Motion Twin.
- Copie depuis MyHordes (assets CC BY-NC-SA 4.0) les icônes des objets, chantiers,
  ruines, états et fonds d'écran utilisés par le jeu.
- Écrit <sortie>/data.js (window.HORDES_DATA = {...}).

Les textes du jeu (locale.xml) ne sont exportés que s'ils sont cités dans js/*.js
sous la forme T("Identifiant") ou T('Identifiant').
"""
import glob
import html
import json
import os
import re
import shutil
import sys
import zipfile
import xml.etree.ElementTree as ET

SRC, MH = sys.argv[1], sys.argv[2]
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(__file__), '..', 'games', 'hordes')
XML = os.path.join(SRC, 'xml', 'fr')
MHIMG = os.path.join(MH, 'assets', 'img')


def read_xml(name):
    b = open(os.path.join(XML, name), 'rb').read()
    try:
        raw = b.decode('utf-8-sig')
    except UnicodeDecodeError:
        raw = b.decode('latin-1')
    raw = re.sub(r'<\?xml[^>]*\?>', '', raw)
    raw = re.sub(r'<!--.*?-->', '', raw, flags=re.S)
    # attributs collés (key="a"proba="1") dans quelques fichiers
    raw = re.sub(r'="([^"]*)"(?=[A-Za-z_])', r'="\1" ', raw)
    raw = raw.replace('::ignore::', '')
    # quelques fichiers contiennent des & non échappés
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


# ---------------------------------------------------------------- objets
items = []
for t in read_xml('tools.xml').iter('tool'):
    a = t.attrib
    it = {
        'id': int(a['id']), 'key': a['key'], 'name': a['name'], 'icon': a.get('icon', ''),
        'types': [x for x in a.get('types', '').split('|') if x],
        'desc': clean(t.text),
    }
    if a.get('action'): it['action'] = a['action']
    if a.get('replacement'): it['rep'] = a['replacement'].split('|')
    if a.get('parts'): it['parts'] = a['parts'].split('|')
    for k, nk in (('power', 'power'), ('loss_probability', 'loss'), ('broken', 'broken'), ('deco', 'deco'),
                  ('random', 'random'), ('transport', 'transport'), ('water', 'water')):
        if a.get(k) is not None: it[nk] = num(a[k], 0)
    if a.get('isHeavy') == '1': it['heavy'] = 1
    if a.get('hero') == '1': it['hero'] = 1
    if a.get('limit'): it['limit'] = a['limit']
    if a.get('lock'): it['lock'] = a['lock']
    items.append(it)
item_keys = {i['key'] for i in items}

# ---------------------------------------------------------------- listes de fouille
# les objets d'événements (mod="CHRISTMAS", "EASTER"...) sont laissés de côté
drop_list = [{'key': t.attrib['key'], 'p': int(t.attrib.get('proba', 1))}
             for t in read_xml('drop_list.xml').iter('tool') if t.attrib['key'] in item_keys and not t.attrib.get('mod')]

# icônes des ruines MyHordes, par identifiant Hordes (commentaires « // id N » du fichier de fixtures)
ruin_icons = {}
ruins_php = os.path.join(MH, 'packages', 'myhordes-fixtures', 'src', 'templates', 'Service', 'RuinDataService.php')
if os.path.exists(ruins_php):
    php = open(ruins_php, encoding='utf-8').read()
    for m in re.finditer(r'//\s*id\s+(\d+)\s*\n\s*"[^"]+"\s*=>\s*\[\s*"label"\s*=>\s*"[^"]*",\s*"icon"\s*=>\s*"([^"]+)"', php):
        ruin_icons[int(m.group(1))] = m.group(2)

outside = []
for b in read_xml('outside_buildings.xml').iter('building'):
    a = b.attrib
    ob = {'id': int(a['id']), 'name': a['name'], 'level': int(a.get('level', 0)),
          'probaMap': int(a.get('probaMap', 0)), 'probaEmpty': int(a.get('probaEmpty', 0)),
          'desc': clean(a.get('description', '')),
          'tools': [{'key': t.attrib['key'], 'p': int(t.attrib.get('proba', 1))}
                    for t in b.iter('tool') if t.attrib['key'] in item_keys and not t.attrib.get('mod')]}
    if ob['id'] in ruin_icons: ob['icon'] = ruin_icons[ob['id']]
    outside.append(ob)

# ---------------------------------------------------------------- chantiers (tableur)
def ods_sheet(path, name):
    x = zipfile.ZipFile(path).read('content.xml').decode('utf-8')
    x = re.sub(r'<office:annotation.*?</office:annotation>', '', x, flags=re.S)
    i = x.find('table:name="%s"' % name)
    s = x[i:x.find('</table:table>', i)]
    rows = []
    for r in re.findall(r'<table:table-row[^>]*?(?:/>|>.*?</table:table-row>)', s, re.S):
        cells = []
        for attrs, body in re.findall(r'<table:(?:covered-)?table-cell([^>]*?)(?:/>|>(.*?)</table:(?:covered-)?table-cell>)', r, re.S):
            m = re.search(r'number-columns-repeated="(\d+)"', attrs)
            n = min(int(m.group(1)), 60) if m else 1
            v = re.search(r'office:value="([^"]+)"', attrs)
            t = ' '.join(re.sub(r'<[^>]+>', '', p) for p in re.findall(r'<text:p[^>]*>(.*?)</text:p>', body or '', re.S))
            cells += [v.group(1) if v else html.unescape(t)] * n
        rows.append(cells)
    return rows

ods = os.path.join(SRC, 'ods', 'chantiers.ods')
rows = ods_sheet(ods, 'Chantiers')
head = rows[0]
col = {h: i for i, h in enumerate(head)}
RES = [('bois1', 'wood'), ('metal1', 'metal'), ('bois2', 'wbeam'), ('metal2', 'mbeam'), ('vis', 'mecaParts'),
       ('beton', 'concrWall'), ('tole', 'plate'), ('eau', 'water'), ('tube', 'tube'), ('explo', 'explo'),
       ('electro', 'electro')]
bxml = {b.attrib['key']: b for b in read_xml('buildings.xml').iter('b')}
buildings = []
for r in rows[1:]:
    r = r + [''] * (len(head) - len(r))
    key = r[col['key']].strip()
    if not key or not r[col['id']].strip():
        continue
    res = []
    for c, k in RES:
        q = num(r[col[c]], 0)
        if q: res.append({'key': k, 'n': q})
    raw = r[col['_raw']].strip()
    if raw:
        for part in raw.replace(';', ',').split(','):
            part = part.strip()
            if not part: continue
            n, k = (part.split('*', 1) if '*' in part else ('1', part))
            res.append({'key': k.strip(), 'n': int(n)})
    if any(x['key'] not in item_keys for x in res):
        continue
    bx = bxml.get(key)
    b = {'key': key, 'id': int(num(r[col['id']])), 'name': r[col['nom/chantier']].strip(),
         'parent': r[col['parent']].strip() or None, 'drop': r[col['drop']].strip() or 'b',
         'pa': num(r[col['PA']], 0), 'def': num(r[col['def']], 0), 'res': res,
         'temp': bool(r[col['isTmp']].strip()), 'mod': r[col['mod']].strip() or None}
    if bx is not None:
        b['icon'] = bx.attrib.get('icon')
        b['desc'] = clean(bx.text)
    buildings.append(b)

attacks = [num(r[2], 0) for r in ods_sheet(ods, 'Attaques')[1:] if r and r[0].strip().isdigit()]

# veilleurs (ods/veilleurs.ods) : défense de base, bonus de métier et d'état, défense apportée par chaque objet
vods = os.path.join(SRC, 'ods', 'veilleurs.ods')
guard = {'base': num(ods_sheet(vods, 'Resume')[1][1], 10), 'jobs': {}, 'status': {}, 'weapons': {}}
for r in ods_sheet(vods, 'Jobs')[1:]:
    if len(r) > 3 and r[0].strip() and not r[0].startswith('$'): guard['jobs'][r[0].strip()] = {'def': num(r[2], 0), 'surv': num(r[3], 0)}
for r in ods_sheet(vods, 'Status')[1:]:
    if len(r) > 2 and r[0].strip().startswith('is'): guard['status'][r[0].strip()] = {'def': num(r[1], 0), 'surv': num(r[2], 0)}
for r in ods_sheet(vods, 'Weapons')[1:]:
    if len(r) > 6 and r[0].strip() in item_keys and num(r[6]) is not None: guard['weapons'][r[0].strip()] = num(r[6], 0)

# ---------------------------------------------------------------- divers
jobs = [{'id': int(j.attrib['id']), 'key': j.attrib['key'], 'name': j.attrib['name'], 'icon': j.attrib.get('icon'),
         'desc': clean(j.text)} for j in read_xml('jobs.xml').iter('job')]
home = [{'level': int(u.attrib['level']), 'name': u.attrib['name'], 'pa': int(u.attrib['pa']),
         'def': int(u.attrib['def']), 'icon': u.attrib.get('icon'),
         'req': [{'key': p.split(':')[0], 'n': int(p.split(':')[1])} for p in u.attrib.get('require', '').split(';') if p]}
        for u in read_xml('home_upgrades.xml').iter('up')]
names = read_xml('names.xml')
groups = {g.attrib['name']: [clean(t.text) for t in g.iter('t') if clean(t.text)] for g in names.iter('group')}
quotes = [clean(q.text) for q in read_xml('quotes.xml').iter('quote') if clean(q.text)]
const = {c.attrib['id']: num(c.attrib['v']) for c in read_xml('const.xml').iter('c')}

used = set()
for f in glob.glob(os.path.join(OUT, 'js', '*.js')):
    used |= set(re.findall(r'''\bT\(\s*["']([A-Za-z0-9_]+)["']''', open(f, encoding='utf-8').read()))
texts = {}
for t in read_xml('locale.xml').iter('t'):
    if t.attrib.get('id') in used:
        texts[t.attrib['id']] = clean(''.join(t.itertext()))

data = {
    'source': 'Motion Twin, Hordes (WebGamesArchives, CC BY-NC-SA 4.0)',
    'items': items, 'guard': guard, 'dropList': drop_list, 'outside': outside, 'buildings': buildings, 'attacks': attacks,
    'jobs': jobs, 'home': home, 'quotes': quotes, 'texts': texts,
    'names': {k: groups[k] for k in groups if k in ('cityPrefixes', 'citySuffixes', 'cityAdjectives')},
    'const': {k: const[k] for k in ('PA', 'DefaultBagCapacity', 'DefaultTrunkCapacity', 'BaseDefense', 'GatherChance',
                                    'GathererBonus', 'GatherTime', 'GatherTimeShort', 'OverflowGatherChance', 'DropCount',
                                    'BDropCount', 'WrestleChance', 'UserControl', 'StepsForThirst', 'MapWater',
                                    'MapRandWater', 'TastyBonus', 'ZombieGrowThreshold', 'ZombieSpreaded', 'ZombieSeeds',
                                    'MinZombiesOnSmallMap', 'ZombieStartIterations', 'KillsDeducedFromZombies',
                                    'BuriedChance', 'Diggers', 'MaxOutsideBuildingsRNE', 'CityMinSpawnRadius',
                                    'OverThresholdGrowChance', 'MapRegenDropCount', 'MapRegenBDropCount',
                                    'MapRegenSaturate', 'MaxPlayers', 'CigaretChance', 'GuardianDeathChance', 'GuardianImpactChance', 'GuardianChanceLost', 'RepairRatio', 'WaterLost', 'HeroDefBonus')
              if k in const},
}
missing = [k for k in ('cityPrefixes',) if k not in data['names']]
print('groupes de noms :', ', '.join(groups.keys()))

# ---------------------------------------------------------------- images MyHordes
def copy(src_rel, dst_rel):
    s = os.path.join(MHIMG, src_rel)
    if not os.path.exists(s):
        return False
    d = os.path.join(OUT, 'img', dst_rel)
    os.makedirs(os.path.dirname(d), exist_ok=True)
    shutil.copyfile(s, d)
    return True

lost = []
for it in items:
    if it['icon'] and not copy('item/item_%s.gif' % it['icon'], 'item/%s.gif' % it['icon']):
        lost.append(it['icon'])
        it.pop('icon')
for b in buildings:
    ic = b.get('icon')
    if not ic: continue
    if copy('building/%s.gif' % ic, 'building/%s.gif' % ic):
        continue
    if ic.startswith('item_') and copy('item/%s.gif' % ic, 'building/%s.gif' % ic):
        continue
    b.pop('icon')
for ob in outside:
    if ob.get('icon') and not copy('ruin/%s.gif' % ob['icon'], 'ruin/%s.gif' % ob['icon']):
        ob.pop('icon')
copy('ruin/burried.gif', 'ruin/burried.gif')
for j in jobs:
    copy('professions/%s.gif' % {'basic': 'basic', 'collec': 'dig', 'eclair': 'vest', 'guardian': 'shield',
                                 'hunter': 'book', 'tamer': 'tamer', 'tech': 'tech'}[j['key']], 'job/%s.gif' % j['key'])
for h in home:
    copy('home/home_lv%d.gif' % h['level'], 'home/%d.gif' % h['level'])
for f in os.listdir(os.path.join(MHIMG, 'status')):
    copy('status/' + f, 'status/' + f)
for f in ('bg_content.jpg', 'bg_zone_map.jpg', 'bg_zone_map_night.jpg', 'beyond/outerworld.jpg', 'beyond/city.jpg',
          'beyond/night_city.jpg', 'beyond/night_outerworld.jpg', 'bg_menu.jpg', 'flavor_bg.jpg'):
    copy('background/' + f, 'bg/' + os.path.basename(f))
for f in ('ap_small_fr.gif', 'def.gif', 'death.gif', 'home.gif', 'lock.gif', 'buried.gif', 'arrowUp.png',
          'arrowDown.png', 'arrowLeft.png', 'arrowRight.png', 'exit.gif', 'attacked.gif', 'fist.gif'):
    copy('icons/' + f, 'icons/' + f)
for f in os.listdir(os.path.join(MHIMG, 'log')):
    copy('log/' + f, 'log/' + f)
copy('zombie_anim.gif', 'icons/zombie_anim.gif')

os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, 'data.js'), 'w', encoding='utf-8') as f:
    f.write('// Généré par tools/hordes_data.py : ne pas modifier à la main.\n')
    f.write('window.HORDES_DATA = ')
    json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    f.write(';\n')
print('objets', len(items), '| icônes manquantes', len(lost), lost[:30])
print('chantiers', len(buildings), '| ruines', len(outside), '| attaques', len(attacks), '| textes', len(texts))
