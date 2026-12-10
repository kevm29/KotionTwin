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

# Compétences offertes (ajout KotionTwin) : Gladiator.GIFTS[id] = indices dans Data.BONUS_WEIGHTS, ajoutés à la fin
# de setLevels (après les niveaux : les niveaux passés et futurs restent ceux d'origine), sauf si déjà acquis.
# Le site les passe dans le champ _gift de chaque brute (client) ou des données de la fiche (inventory).
gp = t / 'com' / 'Gladiator.hx'
s = gp.read_text(encoding='latin-1')
old = "\tpublic static var SHIELD_VALUE = 45;\n"
assert old in s, 'Gladiator.hx : SHIELD_VALUE introuvable'
s = s.replace(old, old + "\tpublic static var GIFTS : Hash<Array<Int>> = new Hash();\n"
	"\tpublic static function setGift( id : Int, g : Dynamic ) { if( g != null ) GIFTS.set(Std.string(id), g); }\n", 1)
old = "\t\t\tlvl++;\n\t\t}\n\t\tapplyMulti();\n"
assert old in s, 'Gladiator.hx : fin de setLevels introuvable'
s = s.replace(old, "\t\t\tlvl++;\n\t\t}\n"
	"\t\tvar gifts = GIFTS.get(Std.string(id));\n"
	"\t\tif( gifts != null && fol == null ) for( gi in gifts ) {\n"
	"\t\t\tvar gb = Data.BONUS_WEIGHTS[gi].id;\n"
	"\t\t\tvar owned = false;\n"
	"\t\t\tfor( x in bonus ) if( Type.enumEq(x,gb) ) owned = true;\n"
	"\t\t\tif( !owned ) addBonus(gb);\n"
	"\t\t}\n"
	"\t\tapplyMulti();\n", 1)
gp.write_text(s, encoding='latin-1')

g = t / 'client' / 'Game.hx'
s = g.read_text(encoding='latin-1')
old = "\t\tvar arena = new Arena(data._seed);\n"
assert old in s, 'Game.hx : création de l\'arène introuvable'
s = s.replace(old, "\t\tfor( g in data._glads ) Gladiator.setGift(g._s, Reflect.field(g,\"_gift\"));\n" + old, 1)
g.write_text(s, encoding='latin-1')

ip = t / 'inv' / 'Inventory.hx'
s = ip.read_text(encoding='latin-1')
old = "\t\tgl = new Gladiator(data._s);\n"
assert old in s, 'Inventory.hx : création de la brute introuvable'
s = s.replace(old, "\t\tGladiator.setGift(data._s, Reflect.field(data,\"_gift\"));\n" + old, 1)
ip.write_text(s, encoding='latin-1')
