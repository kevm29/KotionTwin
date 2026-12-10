#!/usr/bin/env python3
"""Retouches du client Kube (Muxxu/Kube/client/src) pour KotionTwin. Usage : patch_client.py <copie de client/src>"""
import sys, os
src = sys.argv[1]

def patch(name, pairs):
    p = os.path.join(src, name)
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        if a not in s:
            sys.exit('motif introuvable dans %s : %r' % (name, a[:60]))
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

# Photo.hx dépend de la lib format (absente) et envoyait les photos au site : remplacée par un bouchon.
os.remove(os.path.join(src, 'Photo.hx'))

patch('Kube.hx', [
    # Haxe 2.07 n'accepte pas `this` implicite dans une fonction locale.
    ("root.stage.addEventListener(flash.events.KeyboardEvent.KEY_DOWN, function(e:flash.events.KeyboardEvent) if( e.keyCode == K.HOME || e.keyCode == K.ENTER ) toggleFullScreen());",
     "var me0 = this;\n\t\troot.stage.addEventListener(flash.events.KeyboardEvent.KEY_DOWN, function(e:flash.events.KeyboardEvent) if( e.keyCode == K.HOME || e.keyCode == K.ENTER ) me0.toggleFullScreen());"),
    # Signature des textures : l'ordre de BlockKind est reconstitué, on signale l'écart au lieu de bloquer.
    ("if( this.level.sign != CUR_SIGN ) {", "if( this.level.sign != CUR_SIGN ) KubeServer.log(\"signature des textures \" + this.level.sign);\n\t\tif( false ) {"),
    # Textes : client.xml embarqué (le site Muxxu les passait en flashvar).
    ("if( tstr != null ) texts = haxe.Unserializer.run(tstr);",
     "if( tstr != null ) texts = haxe.Unserializer.run(tstr);\n\t\t\tif( texts == null ) texts = KubeTexts.load();"),
])

patch('Interface.hx', [
    # Informations de zone : page du site Muxxu (absente) -> texte local.
    ("var url = game.texts.infos.split(\"::zx::\")",
     "setInfos('<div class=\"zone\">Zone [' + curMap.zx + '][' + curMap.zy + ']</div>');\n\t\tif( true ) return;\n\t\tvar url = game.texts.infos.split(\"::zx::\")"),
])

patch('Tuto.hx', [
    # Pas de zones appartenant à d'autres joueurs en solo : étapes « zone protégée » sautées.
    ("text(g.texts.tuto_zone_pout);", "next(); return;\n\t\t\ttext(g.texts.tuto_zone_pout);"),
    ("if( text(g.texts.tuto_zone_p) ) {", "next(); return;\n\t\t\tif( text(g.texts.tuto_zone_p) ) {"),
])

# Mini-carte et jauge d'énergie : à l'origine un second SWF (minimap.swf) dans la page, relié par JavaScript.
# Ici le Minimap intégré (prévu pour le plein écran) est affiché en permanence à droite de la vue 3D.
patch('Interface.hx', [
    ("\t\tminimap = haxe.remoting.FlashJsConnection.connect(\"cnx\",\"minimap\").api;\n\t\tminimap.setErrorHandler(function(e) me.curMap.redraw = true);\n", ""),
    ("\t\ts.visible = false;\n\t\ts.mask = mask;", "\t\ts.x = mask.x = Kube.KT_MAP_X;\n\t\ts.mask = mask;"),
    ("\t\t\tminimap._showDir.call([]);\n", ""),
    ("\t\t\tminimap._draw.call([haxe.io.Bytes.ofData(b), px, py]);\n", ""),
    ("minimap._set.call(infos, function(_) me.curMap.wait = false);", "me.curMap.wait = false;"),
])
patch('Kube.hx', [
    ("\tstatic var inst : Kube;", "\tstatic var inst : Kube;\n\tpublic static var KT_MAP_X = 0;"),
    ("inst = new Kube(mc,stage.stageWidth - Interface.WIDTH,stage.stageHeight,texts);",
     "KT_MAP_X = stage.stageWidth - Interface.WIDTH;\n\t\tinst = new Kube(mc,stage.stageWidth - Interface.WIDTH * 2,stage.stageHeight,texts);"),
])

# Mesures de performance (compilation avec -D ktdebug).
patch('Kube.hx', [
    ("\t\tinterf.initMiniMap();\n\t\tinitLevel();\n\t\tinitBytes();\n",
     "\t\tinterf.initMiniMap();\n\t\t#if ktdebug var t0 = flash.Lib.getTimer(); #end\n\t\tinitLevel();\n\t\t#if ktdebug KubeServer.log(\"initLevel \" + (flash.Lib.getTimer() - t0)); t0 = flash.Lib.getTimer(); #end\n\t\tinitBytes();\n\t\t#if ktdebug KubeServer.log(\"initBytes \" + (flash.Lib.getTimer() - t0)); #end\n"),
    ("\tfunction update(_) {\n", "\t#if ktdebug static var ktFrames = 0; #end\n\tfunction update(_) {\n\t\t#if ktdebug if( ++ktFrames % 50 == 0 ) KubeServer.log(\"fps \" + Std.int(mt.Timer.fps()) + \" pos \" + Std.int(px+cx) + \",\" + Std.int(py+cy) + \",\" + Std.int(pz)); #end\n"),
])
