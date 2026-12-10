#!/usr/bin/env python3
"""Haxe 2.07 refuse l'accès à « this » (membres d'instance) dans une fonction locale, alors que
les sources de Motion Twin (Haxe 2.08+) le font partout. Ce script réécrit chaque fonction locale :
membre d'instance -> me.membre, this -> me, et ajoute « var me = this; » en tête de la méthode.

Usage : fix_closures.py fichier.hx [Membre,Hérité,...]
"""
import re, sys

TOK = re.compile(r'''(?P<c>//[^\n]*|/\*.*?\*/)|(?P<s>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(?P<re>~/(?:\\.|[^/\\\n])*/[gimsu]*)|(?P<i>[A-Za-z_][A-Za-z0-9_]*)|(?P<n>0x[0-9A-Fa-f]+|\d+(?:\.\d+)?(?:[eE][-+]?\d+)?)|(?P<p>\S)''', re.S)

def tokens(src):
    out = []
    for m in TOK.finditer(src):
        k = m.lastgroup
        if k == 'c': continue
        out.append((k, m.group(), m.start(), m.end()))
    return out

def match(toks, i, o, c):
    d = 0
    for j in range(i, len(toks)):
        t = toks[j][1]
        if toks[j][0] != 'p': continue
        if t == o: d += 1
        elif t == c:
            d -= 1
            if d == 0: return j
    raise SystemExit('accolade non fermée')

def expr_end(toks, i):
    # fin d'une expression (corps de fonction locale sans accolades)
    d = 0
    for j in range(i, len(toks)):
        k, t = toks[j][0], toks[j][1]
        if k != 'p': continue
        if t in '([{': d += 1
        elif t in ')]}':
            if d == 0: return j - 1
            d -= 1
        elif t in ',;' and d == 0: return j - 1
    return len(toks) - 1

def process(src, extra):
    toks = tokens(src)
    edits = []  # (pos, end, text)
    i = 0
    n = len(toks)
    while i < n:
        if toks[i][1] == 'class' and i + 1 < n and toks[i+1][0] == 'i':
            j = i
            while toks[j][1] != '{': j += 1
            cend = match(toks, j, '{', '}')
            # membres
            members = set(extra); statics = set()
            k = j + 1; mods = []
            depth = 0
            while k < cend:
                t = toks[k][1]
                if toks[k][0] == 'p' and t in '({[': depth += 1
                elif toks[k][0] == 'p' and t in ')}]':
                    depth -= 1
                    if depth == 0 and t == '}': mods = []
                elif depth == 0:
                    if t in ('var', 'function') and toks[k+1][0] == 'i':
                        name = toks[k+1][1]
                        (statics if 'static' in mods else members).add(name)
                        mods = []
                    elif t in ('static', 'public', 'private', 'inline', 'override', 'dynamic'):
                        mods.append(t)
                    elif t == ';': mods = []
                k += 1
            members -= statics
            members -= {'new', 'function', 'var', 'this', 'super'}
            # méthodes
            k = j + 1; mods = []; depth = 0
            while k < cend:
                t = toks[k][1]
                if toks[k][0] == 'p' and t in '({[': depth += 1
                elif toks[k][0] == 'p' and t in ')}]': depth -= 1
                elif depth == 0 and t in ('static',): mods.append(t)
                elif depth == 0 and t == ';': mods = []
                elif depth == 0 and t == 'function' and toks[k+1][0] == 'i':
                    is_static = 'static' in mods
                    mods = []
                    p0 = k + 2
                    while toks[p0][1] != '(': p0 += 1
                    p1 = match(toks, p0, '(', ')')
                    b = p1 + 1
                    while b < cend and toks[b][1] not in ('{', ';'): b += 1
                    if toks[b][1] == ';': k = b; continue
                    bend = match(toks, b, '{', '}')
                    if not is_static:
                        locals_ = set(t2[1] for t2 in toks[p0:p1] if t2[0] == 'i')
                        need = rewrite(toks, b + 1, bend, members, locals_, edits, False)
                        if need:
                            edits.append((toks[b][3], toks[b][3], ' var me = this;'))
                    k = bend + 1
                    continue
                k += 1
            i = cend + 1
            continue
        i += 1
    # appliquer
    edits.sort(key=lambda e: -e[0])
    for s, e, txt in edits:
        src = src[:s] + txt + src[e:]
    return src

def rewrite(toks, a, b, members, locals_, edits, inclosure):
    """Parcourt toks[a:b] ; dans une fonction locale, préfixe les membres. Renvoie True si réécrit."""
    locals_ = set(locals_)
    need = False
    k = a
    while k < b:
        kind, t = toks[k][0], toks[k][1]
        if t == 'var' and toks[k+1][0] == 'i':
            locals_.add(toks[k+1][1]); k += 2
            continue
        if t == 'for' and toks[k+1][1] == '(' and toks[k+2][0] == 'i':
            locals_.add(toks[k+2][1])
        if t == 'catch' and toks[k+1][1] == '(' and toks[k+2][0] == 'i':
            locals_.add(toks[k+2][1])
        if t == 'function':
            j = k + 1
            if toks[j][0] == 'i':
                locals_.add(toks[j][1]); j += 1
            while toks[j][1] != '(': j += 1
            pend = match(toks, j, '(', ')')
            params = set(t2[1] for t2 in toks[j:pend] if t2[0] == 'i')
            body = pend + 1
            # type de retour éventuel
            if toks[body][1] == ':':
                body += 2
            if toks[body][1] == '{':
                bend = match(toks, body, '{', '}')
            else:
                bend = expr_end(toks, body)
            # variables déclarées dans la fonction locale
            inner = set(locals_) | params
            if rewrite(toks, body, bend + 1, members, inner, edits, True): need = True
            k = bend + 1
            continue
        if inclosure and kind == 'i':
            prev = toks[k-1][1] if k > 0 else ''
            nxt = toks[k+1][1] if k + 1 < len(toks) else ''
            if t == 'this':
                edits.append((toks[k][2], toks[k][3], 'me')); need = True
            elif t in members and t not in locals_ and prev != '.' and not (nxt == ':' and prev in ('{', ',')) and prev != 'var':
                edits.append((toks[k][2], toks[k][2], 'me.')); need = True
        k += 1
    return need

if __name__ == '__main__':
    f = sys.argv[1]
    extra = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] else []
    src = open(f, encoding='utf-8-sig').read()
    out = process(src, extra)
    if out != src:
        open(f, 'w', encoding='utf-8').write(out)
        print('retouché', f)
