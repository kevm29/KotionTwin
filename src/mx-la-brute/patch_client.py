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

# Choix supplémentaires et armes au placard (ajouts KotionTwin) :
# - Gladiator.ALTS[id] : octets, 1 bit par niveau ; bit à 1 = le niveau a été tiré dans la 2e paire de choix
#   (graine décalée de 9973 + niveau juste avant le tirage), ce qui donne 4 choix par niveau au lieu de 2.
# - Gladiator.OFFS[id] : numéros d'armes (enumIndex) rangées au placard, retirées de la brute après les niveaux.
#   La fiche (inventory) ne les retire pas : elle les grise, et un clic appelle ktArme(n) dans la page.
gp = t / 'com' / 'Gladiator.hx'
s = gp.read_text(encoding='latin-1')
old = "\tpublic static var GIFTS : Hash<Array<Int>> = new Hash();\n"
assert old in s
s = s.replace(old, old + "\tpublic static var ALTS : Hash<Array<Int>> = new Hash();\n"
	"\tpublic static var OFFS : Hash<Array<Int>> = new Hash();\n"
	"\tpublic static function setAlt( id : Int, a : Dynamic ) { if( a != null ) ALTS.set(Std.string(id), a); }\n"
	"\tpublic static function setOff( id : Int, a : Dynamic ) { if( a != null ) OFFS.set(Std.string(id), a); }\n", 1)
old = "\t\twhile(lvl<n) {\n\t\t\tvar l = nextLevel();\n"
assert old in s, 'Gladiator.hx : boucle de setLevels introuvable'
s = s.replace(old, "\t\tvar alts = ALTS.get(Std.string(id));\n"
	"\t\twhile(lvl<n) {\n"
	"\t\t\tif( alts != null && fol == null && (lvl>>3) < alts.length && ((alts[lvl>>3]>>(lvl&7))&1) > 0 )\n"
	"\t\t\t\tseed.addSeed(9973+lvl);\n"
	"\t\t\tvar l = nextLevel();\n", 1)
old = "\t\t\tif( !owned ) addBonus(gb);\n\t\t}\n"
assert old in s
s = s.replace(old, old +
	"\t\tvar offs = OFFS.get(Std.string(id));\n"
	"\t\tif( offs != null && fol == null ) {\n"
	"\t\t\tvar keep = [];\n"
	"\t\t\tfor( w in weapons ) {\n"
	"\t\t\t\tvar off = false;\n"
	"\t\t\t\tfor( o in offs ) if( o == Type.enumIndex(w) ) off = true;\n"
	"\t\t\t\tif( !off ) keep.push(w);\n"
	"\t\t\t}\n"
	"\t\t\tweapons = keep;\n"
	"\t\t}\n", 1)
gp.write_text(s, encoding='latin-1')

g = t / 'client' / 'Game.hx'
s = g.read_text(encoding='latin-1')
old = "\t\tfor( g in data._glads ) Gladiator.setGift(g._s, Reflect.field(g,\"_gift\"));\n"
assert old in s
s = s.replace(old, "\t\tfor( g in data._glads ) { Gladiator.setGift(g._s, Reflect.field(g,\"_gift\")); Gladiator.setAlt(g._s, Reflect.field(g,\"_alt\")); Gladiator.setOff(g._s, Reflect.field(g,\"_off\")); }\n", 1)
g.write_text(s, encoding='latin-1')

ip = t / 'inv' / 'Inventory.hx'
s = ip.read_text(encoding='latin-1')
old = "\t\tGladiator.setGift(data._s, Reflect.field(data,\"_gift\"));\n"
assert old in s
s = s.replace(old, old + "\t\tGladiator.setAlt(data._s, Reflect.field(data,\"_alt\"));\n", 1)
old = "\t\tfor( wp in gl.weapons ){\n\t\t\tvar id = Type.enumIndex(wp);\n\t\t\tweapons[id-1]._visible = true;\n\t\t}\n"
assert old in s, 'Inventory.hx : affichage des armes introuvable'
s = s.replace(old, "\t\tvar offs : Array<Int> = Reflect.field(data,\"_off\");\n"
	"\t\tfor( wp in gl.weapons ){\n"
	"\t\t\tvar id = Type.enumIndex(wp);\n"
	"\t\t\tvar mc = weapons[id-1];\n"
	"\t\t\tmc._visible = true;\n"
	"\t\t\tif( offs != null ) for( o in offs ) if( o == id ) mc._alpha = 25;\n"
	"\t\t\tktHit(mc);\n"
	"\t\t\tmc.onRollOver = callback(ktCall,\"ktArmeSurvol\",id);\n"
	"\t\t\tmc.onRollOut = callback(ktCall,\"ktArmeSurvol\",-1);\n"
	"\t\t\tmc.onDragOut = mc.onRollOut;\n"
	"\t\t\tmc.onRelease = callback(ktCall,\"ktArme\",id);\n"
	"\t\t}\n", 1)
old = "\tfunction initIcons(){\n"
assert old in s
s = s.replace(old, "\tfunction ktCall( f : String, id : Int ) { flash.external.ExternalInterface.call(f, id); }\n\n"
	# zone de survol = rectangle de l'arme (sinon seuls ses pixels réagissent, ce qui est très fin pour les petites armes)
	"\tfunction ktHit( mc : MC ) {\n"
	"\t\tvar b = mc.getBounds(mc);\n"
	"\t\tvar h = mc.createEmptyMovieClip(\"ktHit\", 9999);\n"
	"\t\th.beginFill(0xFF0000, 100);\n"
	"\t\th.moveTo(b.xMin, b.yMin); h.lineTo(b.xMax, b.yMin); h.lineTo(b.xMax, b.yMax); h.lineTo(b.xMin, b.yMax); h.lineTo(b.xMin, b.yMin);\n"
	"\t\th.endFill();\n"
	"\t\th._visible = false;\n"
	"\t\tmc.hitArea = h;\n"
	"\t}\n\n" + old, 1)
ip.write_text(s, encoding='latin-1')

# Fin de combat : getURL("javascript:ktBruteFin()") fait « naviguer » la page, ce qui fait sortir le site
# du plein écran (Firefox notamment). On appelle directement la page par ExternalInterface.
ep = t / 'client' / 'st' / 'EndFight.hx'
s = ep.read_text(encoding='latin-1')
old = '\t\t\tflash.Lib.getURL(Game.me.data._end,"_self");\n'
assert old in s, 'EndFight.hx : getURL introuvable'
s = s.replace(old, '\t\t\tflash.external.ExternalInterface.call("ktBruteFin");\n', 1)
ep.write_text(s, encoding='latin-1')
