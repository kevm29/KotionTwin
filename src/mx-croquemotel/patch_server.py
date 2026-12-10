#!/usr/bin/env python3
"""Prépare com/ (logique serveur de CroqueMotel) pour une compilation Haxe 2 -js.
Usage : patch_server.py <dossier com copié>
Les blocs « #if neko » deviennent « #if (neko||js) » ; les lectures de fichiers XML passent par KtFiles
(ressources embarquées) ; les gabarits templo (absents de l'archive) passent par KtTpl."""
import re, sys, os
d = sys.argv[1]

def edit(name, fn):
    p = os.path.join(d, name)
    s = open(p, encoding='utf-8-sig').read()
    s2 = fn(s)
    open(p, 'w', encoding='utf-8').write(s2)

def common(s):
    s = re.sub(r'#if\s+neko\b', '#if (neko||js)', s)
    s = s.replace('#if (neko)', '#if (neko||js)').replace('#if (neko || local)', '#if (neko||js||local)')
    s = s.replace('#elseif neko', '#elseif (neko||js)')
    s = re.sub(r'neko\.io\.File\.getContent\(Config\.TPL\+"\.\./\.\./xml/"\+Config\.LANG\+"/(\w+)\.xml"\)', r'KtFiles.get("\1")', s)
    return s

for f in os.listdir(d):
    if f.endswith('.hx'):
        edit(f, common)

def solver(s):
    s = s.replace('#if flash\n\tShould not be compiled in flash !\n#end', '')
    # gabarits : rendu délégué à KtTpl (JS de la page)
    a = s.index('\tprivate function template( file:String, ?data:Dynamic ){')
    b = s.index('\tprivate function swapRoom(', a)
    s = s[:a] + '\tprivate function template( file:String, ?data:Dynamic ){\n\t\treturn KtTpl.render(file, data, hotel, this);\n\t}\n\n' + s[b:]
    a = s.index('\tpublic static function removeUnderscores(')
    b = s.index('\tprivate function template(', a)
    s = s[:a] + s[b:]
    return s
edit('Solver.hx', solver)

def hotel(s):
    # Haxe 2 -js ne sait pas compiler « return if (...) { try ... } else null; »
    a = s.index('\tpublic function getQuest() {')
    b = s.index('\tpublic function hasQuest()', a)
    body = s[a:b]
    body = re.sub(r'return\s*\n\s*if \( QuestXml', 'if ( QuestXml', body, count=1)
    body = re.sub(r'\n\s*else\s*\n\s*null;', '\n\t\treturn null;', body, count=1)
    return s[:a] + body + s[b:]
edit('_Hotel.hx', hotel)
