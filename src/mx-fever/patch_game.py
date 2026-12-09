#!/usr/bin/env python3
"""Retouche du game.swf d'origine de Fever (Muxxu, version française) pour KotionTwin.

Le jeu met à jour lui-même son état (Loader.majAction) à chaque action envoyée au
serveur : la page n'a donc qu'à enregistrer cet état. Deux retouches :
  1. World.send(action) : à la fin, après Loader.me.majAction(...), ajout de
     ExternalInterface.call("ktFeverSave", haxe.Serializer(Loader.me.data))
  2. player.Jumper (transition entre micro-jeux) : au premier duel, le constructeur
     lançait et dessinait les 100 micro-jeux d'un coup pour la mosaïque de la
     transition (plus de 15 s dans Ruffle, qui coupe alors le script). Il n'en
     prépare plus que LOAD_PER_JUMP à chaque transition : la mosaïque se remplit
     au fil des duels.
Les noms du SWF sont obfusqués : les méthodes sont retrouvées par leur contenu
(chaînes '/game/action', '/game/start', '__d').
Usage : patch_game.py game.swf sortie.swf
"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'tools'))
sys.path.insert(0, os.path.join(HERE, '..', 'mx-snake'))
from abc_patch import swf_read, swf_write, u30, Abc, Reader, replace_body
from abcdump import ABC, R
from patch_game import instrs, body_header

LOAD_PER_JUMP = 4

def add_package_ns(data, name):
    abc = Abc(bytes(data))
    i = abc.find_ns(0x16, name)
    if i is not None: return data
    si = abc.add_string(name); data = bytearray(abc.data)
    abc = Abc(bytes(data))
    r = Reader(data, abc.str_end); cpos = r.p; n = r.u30(); hl = r.p - cpos
    for _ in range(n - 1): r.u8(); r.u30()
    data[r.p:r.p] = bytes([0x16]) + u30(si)
    data[cpos:cpos + hl] = u30(n + 1)
    return data

def methods_with_string(a, s):
    si = a.strs.index(s); out = []
    for mi, mm in enumerate(a.methods):
        b = mm['body']
        if b and any(op == 0x2c and R(bb, 1).u30() == si for o, op, bb in instrs(a, b)): out.append(mi)
    return out

def main(src, dst):
    ver, header, tags = swf_read(src)
    ti = max((i for i, t in enumerate(tags) if t[0] in (72, 82)), key=lambda i: len(tags[i][1]))
    code, data = tags[ti]; prefix = b''
    if code == 82:
        e = data.index(b'\0', 4); prefix = data[:e + 1]; data = data[e + 1:]
    data = add_package_ns(bytearray(data), 'flash.external')
    abc = Abc(bytes(data))
    q_ei = abc.add_qname('flash.external', 'ExternalInterface')
    q_call = abc.add_qname('', 'call')
    q_tostr = abc.add_qname('', 'toString')
    s_cb = abc.add_string('ktFeverSave')
    data = bytearray(abc.data); a = ABC(bytes(data))

    # Loader.data : champ affecté par le rappel de Codec.load('/game/start') (receiveData)
    [m_req] = methods_with_string(a, '/game/start')
    ins = instrs(a, a.methods[m_req]['body'])
    cb_name = R(ins[-4][2], 1).u30()          # getproperty receiveData (avant coerce Function / callpropvoid)
    assert ins[-4][1] == 0x66, ins[-4]
    cb = a.mname(cb_name)
    m_recv = None
    for inst in a.inst:
        for t in inst['traits']:
            if 'method' in t and a.mname(t['name']) == cb: m_recv = t['method']
    rins = instrs(a, a.methods[m_recv]['body'])
    assert [x[1] for x in rins] == [0xd0, 0x30, 0x5e, 0xd1, 0x68, 0x47], rins
    q_data = R(rins[4][2], 1).u30()

    # haxe.Serializer : repris de Codec.serialize (méthode qui construit le sérialiseur)
    [m_load] = methods_with_string(a, '__d')
    ser_cls = ser_meth = None
    for mi, mm in enumerate(a.methods):
        b = mm['body']
        if not b or len(mm['params']) != 2: continue
        ii = instrs(a, b)
        ops = [x[1] for x in ii]
        if ops[:4] == [0xd0, 0x30, 0x5d, 0x4a] and 0x10 in ops and ops.count(0x4f) == 2:
            calls = [x for x in ii if x[1] == 0x4f]
            if any(x[1] == 0x46 and a.mname(R(x[2], 1).u30()) == 'toString' for x in ii):
                ser_cls = R(ii[2][2], 1).u30(); ser_meth = R(calls[1][2], 1).u30(); break
    assert ser_cls, 'sérialiseur introuvable'

    # World.send : injection avant le returnvoid final
    [m_send] = methods_with_string(a, '/game/action')
    body = a.methods[m_send]['body']; ins = instrs(a, body)
    assert ins[-1][1] == 0x47
    k = max(j for j, x in enumerate(ins) if x[1] == 0x60)   # getlex Loader
    loader_me = ins[k][2] + ins[k + 1][2]                    # getlex Loader ; getproperty me
    inject = (bytes([0x60]) + u30(q_ei) + bytes([0x2c]) + u30(s_cb)
              + bytes([0x5d]) + u30(ser_cls) + bytes([0x4a]) + u30(ser_cls) + u30(0)
              + bytes([0x2a]) + loader_me + bytes([0x66]) + u30(q_data)
              + bytes([0x4f]) + u30(ser_meth) + u30(1)
              + bytes([0x46]) + u30(q_tostr) + u30(0)
              + bytes([0x4f]) + u30(q_call) + u30(2))
    at = ins[-1][0]
    (_, ms, lc, isd, msd, clen), cstart = body_header(data, a.body_pos[m_send])
    data = bytearray(replace_body(bytes(data), m_send, body[:at] + inject + body[at:], max(ms, 6), lc, isd, msd))
    print('World.send : %d octets injectés' % len(inject))

    # 2. Jumper.new : « while (loadMapId < XMAX*YMAX) loadMap(); » -> LOAD_PER_JUMP appels
    a = ABC(bytes(data)); found = 0
    for inst in a.inst:
        m = inst['iinit']; body = a.methods[m]['body']
        if not body: continue
        ins = instrs(a, body); ops = [x[1] for x in ins]
        pat = [0x10, 0x09, 0x60, 0x4f, 0x60, 0x66, 0x60, 0x66, 0x60, 0x66, 0xc7, 0x15]
        for j in range(len(ops) - len(pat)):
            if ops[j:j + len(pat)] == pat and R(ins[j + 3][2], 1).u30() and ins[j + 3][2][-1] == 0:
                start, end = ins[j][0], ins[j + 11][0] + len(ins[j + 11][2])
                call = ins[j + 2][2] + ins[j + 3][2]          # getlex Jumper ; callpropvoid loadMap 0
                # loadMap() rend la main sans rien faire quand tout est déjà dessiné
                newcode = body[:start] + call * LOAD_PER_JUMP + body[end:]
                (_, ms, lc, isd, msd, clen), cstart = body_header(data, a.body_pos[m])
                data = bytearray(replace_body(bytes(data), m, newcode, ms, lc, isd, msd))
                found += 1; break
    assert found == 1, found
    print('Jumper : %d micro-jeux préparés par transition' % LOAD_PER_JUMP)
    tags[ti] = [code, prefix + bytes(data)]
    swf_write(dst, ver, header, tags)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
