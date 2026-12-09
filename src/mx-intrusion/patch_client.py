#!/usr/bin/env python3
"""Retouches du client Intrusion (copie de travail) pour KotionTwin.
Usage : patch_client.py <copie de Muxxu/Intrusion>"""
import sys, os
R = sys.argv[1]

def patch(rel, old, new):
    p = os.path.join(R, rel)
    s = open(p, encoding='latin-1').read()
    if old not in s:
        sys.exit('motif introuvable dans %s : %r' % (rel, old[:60]))
    open(p, 'w', encoding='latin-1').write(s.replace(old, new, 1))

# 1. Mission absente des paramètres : le SWF la tire lui-même (comme le mode debug d'origine).
patch('client/src/UserTerminal.hx', """			#if debug
				if ( Manager.STANDALONE ) {
					var mg = new MissionGen(TD.texts, TD.fsNames, TD.names);
					mdata = mg.generate(gameLevel,seed);
					Manager.PARAMS._m = mdata;
					for (i in 0...5)
						mdata._cards.add("1234 "+Std.random(9999999));
				}
			#end""", """				if ( mdata==null ) {
					var mg = new MissionGen(TD.texts, TD.fsNames, TD.names);
					mdata = mg.generate(gameLevel,seed);
					Manager.PARAMS._m = mdata;
				}""")

# 2. Data.spread boucle sans fin quand aucun système n'a de PACK (missions tutoriel).
patch('client/src/GNetwork.hx', "		var spread = Data.spread(seed, total, pool.length, 5, 20, 25);",
      "		if ( pool.length==0 ) return; // KotionTwin\n		var spread = Data.spread(seed, total, pool.length, 5, 20, 25);")

# 3. Les services YouTube / Yahoo d'aperçu des vidéos et images n'existent plus.
for fn in ('loadVideo', 'loadImage'):
    patch('client/src/Live.hx', "	public static function %s(f:FSNode) {\n" % fn,
          "	public static function %s(f:FSNode) {\n		if ( f!=null ) { UserTerminal.CNX.JsMain.print.call([f.name,Lang.get.ExternalError]); return; } // KotionTwin\n" % fn)

# 4. Traces et exceptions vers la console du navigateur.
patch('client/src/Boot.hx', 'haxe.Log.setColor(0xFFFF00);',
      'haxe.Log.setColor(0xFFFF00);\n\t\thaxe.Log.trace = function(v:Dynamic,?i:haxe.PosInfos) { flash.external.ExternalInterface.call("console.log", "[Intrusion] " + (if(i!=null) i.fileName+":"+i.lineNumber+" " else "") + Std.string(v)); };')
patch('client/src/Manager.hx', "		term.update();\n	}",
      '		try { term.update(); } catch(e:Dynamic) { trace("exception "+Std.string(e)+" "+haxe.Stack.toString(haxe.Stack.exceptionStack())); }\n	}')

# 5. Fin de partie et erreur fatale : appel direct de la page au lieu de getURL("javascript:…"),
#    qui fait sortir le navigateur du plein écran.
patch('client/src/UserTerminal.hx', "\t\t\t\tflash.Lib.getURL(url);\n\t\t\tcase SEND_NOT_OK",
      '\t\t\t\tflash.external.ExternalInterface.call("ktIntrusionDebrief"); // KotionTwin\n\t\t\tcase SEND_NOT_OK')
patch('client/src/UserTerminal.hx', "\t\t\t\t#else\n\t\t\t\t\tflash.Lib.getURL(url);",
      '\t\t\t\t#else\n\t\t\t\t\tflash.external.ExternalInterface.call("ktIntrusionQuit"); // KotionTwin')
patch('client/src/Manager.hx', "flash.Lib.getURL(Manager.PARAMS._errorUrl);",
      'flash.external.ExternalInterface.call("ktIntrusionQuit"); // KotionTwin')
