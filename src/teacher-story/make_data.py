#!/usr/bin/env python3
"""Génère games/teacher-story/js/donnees.js à partir des tables de jeu du client d'origine.

gameData.json : tables (feuilles de data.ods) décodées depuis les ressources binaires de client.fr.swf par la
communauté Eternaltwin (dépôt gitlab.com/Dylan57/teacher-story-extra, « Google-data Teacher Story/Files/ts-gamedata »,
licence CC BY-NC-SA 4.0). Les identifiants des énumérations y sont des index (« <enum _TAction @3> ») : ce sont ceux
qu'attend le client Flash, dont les noms de constructeurs sont obfusqués.
"""
import json, re, os, sys
here = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(here, 'gameData.json'), encoding='utf8'))
TABLES = {',v{M\x02': 'actions', '\x0eD5W\x03': 'etats', '+#\x17\x17\x02': 'actionsEleves', '_-d\x10\x03': 'caracteres',
          ';\x1c;`\x02': 'objets', 'ZNTz\x01': 'collection', 'qE\x0eR\x02': 'competences', '%h\x177\x03': 'assistants'}
# noms obfusqués des champs (même hachage partout dans le client)
FIELDS = {'\x19wZP': 'prio', 'Qx8v\x02': 'minLevel', '-\x7f\x197': 'action', '-\x197': 'action', 'VoA+\x03': 'onForcedLevel',
          'lg\x7f\x1c\x02': 'subjects', 'lg\x1c\x02': 'subjects', '/S^`\x01': 'shortName', 'x\x074!\x02': 'worldMod',
          'CN\x16\x12': 'cooldown', 'NV\x10U': 'modKnow', '\x0bi}\x7f\x03': 'modResist', '\x0bi}\x03': 'modResist'}
ENUM = re.compile(r'<enum (\S+) @(\d+)>')
def conv(v):
    if isinstance(v, str):
        m = ENUM.fullmatch(v)
        return int(m.group(2)) if m else v
    if isinstance(v, list): return [conv(x) for x in v]
    return v
out = {}
for k, rows in d.items():
    name = TABLES[k]; tab = []
    for r in rows:
        o = {}
        for f, v in r.items():
            f2 = FIELDS.get(f, f)
            if f2 == 'stance' or f2 == 'type': o[f2] = conv(v)
            else: o[f2] = conv(v)
        tab.append(o)
    tab.sort(key=lambda o: o['id'])
    assert [o['id'] for o in tab] == list(range(len(tab))), name
    out[name] = tab
dst = os.path.join(here, '..', '..', 'games', 'teacher-story', 'js', 'donnees.js')
with open(dst, 'w', encoding='utf8') as f:
    f.write('/* Teacher Story — tables du jeu d\'origine (data.ods), générées par src/teacher-story/make_data.py. */\n')
    f.write('window.KtTsData = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('écrit', dst, os.path.getsize(dst))
