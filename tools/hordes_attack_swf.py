#!/usr/bin/env python3
"""Prépare l'animation d'attaque de Hordes (games/hordes/swf/attack.swf).

Source : WebGamesArchives/Hordes/fla/attack/attack.swf (Flash 8 compilé, Motion Twin).
Le SWF d'origine affiche l'heure réelle du joueur dans l'incrustation « REC ».
On greffe au début de la 1re image un petit DoAction qui remplace
Date.prototype.getHours/getMinutes/getSeconds : l'horloge part de 00:00:00 au
lancement de l'animation, comme une caméra qui filme l'attaque de minuit.

Usage : python3 -I tools/hordes_attack_swf.py WebGamesArchives/Hordes/fla/attack/attack.swf games/hordes/swf/attack.swf
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from avm1 import Asm, read_swf, write_swf, do_action


def date_override(meth, divisor, modulo):
    """Date.prototype[meth] = function () { return Math.floor(getTimer() / divisor)  (getTimer = opcode GetTime) % modulo; }"""
    body = Asm()
    if divisor:
        body.op('GetTime').push(divisor).op('Divide')
        body.push(1, 'Math').op('GetVariable').push('floor').op('CallMethod')
        body.push(modulo).op('Modulo')
    else:
        body.push(0)
    body.op('Return')
    a = Asm()
    a.get('Date.prototype').push(meth)
    a.func('', [], body)
    a.op('SetMember')
    return a


def main(src, dst):
    swf = read_swf(src)
    a = Asm()
    for part in (date_override('getHours', 0, 0),
                 date_override('getMinutes', 60000, 60),
                 date_override('getSeconds', 1000, 60)):
        a.raw(part.assemble())
    # avant le premier DoAction (celui qui définit init/main), donc avant le premier ShowFrame
    i = next(k for k, (c, _) in enumerate(swf['tags']) if c == 12)
    swf['tags'].insert(i, do_action(a))
    write_swf(dst, swf)


if __name__ == '__main__':
    if len(sys.argv) != 3: sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
