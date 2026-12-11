#!/usr/bin/env python3
"""Retouche du client Flash d'origine de Teacher Story (client.fr.swf) pour KotionTwin.

Le client contient déjà toute la logique d'un cours (logic.Solver), mais le serveur d'origine, qui gardait l'état
du professeur et des élèves entre deux cours, n'existe plus. Une seule retouche de bytecode :

  Manager.jsCall (rappel ExternalInterface « _js ») : la branche « mousewheel », inutilisée, appelle désormais
  ExternalInterface.call("ktDump", haxe.Serializer(useCache, useEnumIndex).serialize(this.solver)).
  La page appelle player._js("mousewheel", []) pour lire l'état exact du Solver (professeur, élèves, tour, fin du
  cours) et en déduire le résultat du cours.

Les noms sont obfusqués (obfu9) : ils sont retrouvés à partir d'instructions existantes
(Codec.serialize pour haxe.Serializer, sendAction pour le champ solver).
Usage : patch_client.py client.fr.swf sortie.swf
"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
from abc_patch import swf_read, swf_write, u30, Abc, replace_body
from abcdump import ABC, R, OPS

def instrs(code):
    r = R(code); out = []
    while r.p < len(code):
        st = r.p; op = r.u8(); args = OPS[op][1]
        for c in args:
            if c in 'msiduf': r.u30()
            elif c in 'bB': r.u8()
            elif c == 'o': r.s24()
            elif c == 'L':
                r.s24(); n = r.u30(); [r.s24() for _ in range(n + 1)]
        out.append((st, op, bytes(code[st:r.p])))
    return out

def body_header(data, pos):
    r = R(data, pos[0]); vals = [r.u30() for _ in range(6)]
    return vals, r.p

def arg(b):
    return R(b, 1).u30()

def clean(n):
    """Noms obfusqués : on retire les caractères de contrôle (comme le désassembleur texte)."""
    return ''.join(c for c in n if c >= ' ')

def N(a, i):
    return clean(a.mname(i))

def main(src, dst):
    ver, header, tags = swf_read(src)
    ti = max((i for i, t in enumerate(tags) if t[0] in (72, 82)), key=lambda i: len(tags[i][1]))
    code, data = tags[ti]
    prefix = b''
    if code == 82:
        e = data.index(b'\0', 4); prefix = data[:e + 1]; data = data[e + 1:]
    abc = Abc(bytes(data)); s_dump = abc.add_string('ktDump'); data = bytearray(abc.data)
    a = ABC(bytes(data))
    s_info = a.strs.index('studentinfo'); s_wheel = a.strs.index('mousewheel')
    s_ext = a.strs.index('_tu')

    js = ser = send = None
    for i, mm in enumerate(a.methods):
        c = mm.get('body')
        if not c: continue
        ii = instrs(c)
        pushes = [arg(b) for (o, op, b) in ii if op == 0x2c]
        if s_info in pushes and s_wheel in pushes: js = (i, ii, c)
        if s_ext in pushes and any(op == 0x60 and N(a, arg(b)) == 'flash.system.Capabilities' for (o, op, b) in ii): send = (i, ii)
        # Codec.serialize : findpropstrict S ; constructprop S 0 ; coerce ; setlocal3 ; getlocal3 ; pushtrue ; initproperty useEnumIndex
        for k in range(len(ii) - 1):
            if ii[k][1] == 0x5d and ii[k + 1][1] == 0x4a and N(a, arg(ii[k][2])) == 'Z.c)m':
                ser = (i, ii)
    assert js and ser and send, (bool(js), bool(ser), bool(send))

    # haxe.Serializer : findpropstrict / constructprop ; serialize / toString : callpropvoid & callproperty de Codec
    ii = ser[1]
    k = next(k for k in range(len(ii) - 1) if ii[k][1] == 0x5d and ii[k + 1][1] == 0x4a and N(a, arg(ii[k][2])) == 'Z.c)m')
    new_ser = ii[k][2] + ii[k + 1][2]
    call_ser = next(b for (o, op, b) in ii if op == 0x4f and N(a, arg(b)) == 'd$')
    m_enum = next(arg(b) for (o, op, b) in ii if op == 0x68 and N(a, arg(b)) == '!Az')   # useEnumIndex
    to_str = next(b for (o, op, b) in ii if op == 0x46 and N(a, arg(b)) == 'toString')
    # useCache (champ « zR ») : un multiname qui y accède dans une méthode du Serializer
    m_cache = None
    for mm in a.methods:
        c = mm.get('body')
        if not c: continue
        for (o, op, b) in instrs(c):
            if op in (0x66, 0x68, 0x61) and N(a, arg(b)) == 'zR': m_cache = arg(b); break
        if m_cache: break
    assert m_cache
    # champ solver du Manager (« iLa ») : findproperty iLa ; getproperty iLa ; getproperty turn juste avant '_r'
    ii = send[1]
    s_r = a.strs.index('_r')
    k = next(k for k, (o, op, b) in enumerate(ii) if op == 0x2c and arg(b) == s_r)
    get_solver = ii[k + 2][2]
    assert ii[k + 2][1] == 0x66, 'getproperty solver attendu'
    print('solver =', N(a, arg(get_solver)))

    # ExternalInterface / call 2 dans jsCall voisin (_updateGold)
    ei = call = None
    for mm in a.methods:
        c = mm.get('body')
        if not c: continue
        x = instrs(c)
        for p in range(len(x) - 3):
            if x[p][1] == 0x60 and N(a, arg(x[p][2])) == 'flash.external.ExternalInterface' and x[p + 3][1] == 0x4f:
                ei, call = x[p][2], x[p + 3][2]; break
        if ei: break
    assert ei

    m, ii, body = js
    k = next(k for k, (o, op, b) in enumerate(ii) if op == 0x2c and arg(b) == s_wheel)
    # « pushstring 'mousewheel' ; ifne ->X ; jump ->fin » : on fait pointer le jump vers le code ajouté
    jmp_at, jop, _ = ii[k + 2]
    assert jop == 0x10, 'jump attendu après ifne'
    inject = (ei + bytes([0x2c]) + u30(s_dump) + new_ser +
              bytes([0x2a, 0x26, 0x61]) + u30(m_cache) +           # dup ; pushtrue ; setproperty useCache
              bytes([0x2a, 0x26, 0x61]) + u30(m_enum) +            # dup ; pushtrue ; setproperty useEnumIndex
              bytes([0x2a, 0xd0]) + get_solver + call_ser +         # dup ; getlocal0 ; getproperty solver ; serialize
              to_str + call + bytes([0x47]))                         # toString ; ExternalInterface.call ; returnvoid
    at = len(body)
    off = at - (jmp_at + 4)
    newbody = bytearray(body) + inject
    newbody[jmp_at:jmp_at + 4] = bytes([0x10]) + off.to_bytes(3, 'little', signed=True)
    (_, ms, lc, isd, msd, clen), cstart = body_header(data, a.body_pos[m])
    data = bytearray(replace_body(bytes(data), m, bytes(newbody), max(ms, 6), lc, isd, msd))
    print('jsCall : %d octets ajoutés (méthode %d)' % (len(inject), m))

    tags[ti] = [code, prefix + bytes(data)]
    swf_write(dst, ver, header, tags)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
