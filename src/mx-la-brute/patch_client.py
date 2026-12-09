#!/usr/bin/env python3
"""Retouches minimales des sources d'origine du client de combat (appelé par build.sh)."""
import sys, pathlib
t = pathlib.Path(sys.argv[1])
g = t / 'client' / 'Game.hx'
s = g.read_text(encoding='latin-1')
old = "\t\tarena.fight();\n\t\thistory = arena.history;\n\t}\n\n\n\tfunction demo"
assert old in s, 'Game.hx : point d\'accroche introuvable'
s = s.replace(old, "\t\tarena.fight();\n\t\thistory = arena.history;\n\t\tKtDebug.send(history, arena.teamWin);\n\t}\n\n\n\tfunction demo", 1)
g.write_text(s, encoding='latin-1')
