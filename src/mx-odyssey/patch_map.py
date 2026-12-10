#!/usr/bin/env python3
"""Retouches de la source de la carte d'Odyssey (fla/map/src) pour KotionTwin."""
import sys, os
D = sys.argv[1]

def patch(f, a, b, count=1):
    p = os.path.join(D, f)
    s = open(p, encoding='utf-8').read()
    if s.count(a) < 1:
        raise SystemExit('motif absent dans %s : %r' % (f, a[:60]))
    s = s.replace(a, b) if count == 0 else s.replace(a, b, count)
    open(p, 'w', encoding='utf-8').write(s)

INHERIT = {'Gold.hx': 'root,kill,update,coef,timer', 'Wind.hx': 'root,kill,update,coef,timer'}

# La mini-carte était un autre SWF (qmap) relié par FlashJsConnection : on passe par la page.
patch('Main.hx', 'qmap = haxe.remoting.FlashJsConnection.connect("cnx", "qmap").api;',
      'qmap = haxe.remoting.ExternalConnection.jsConnect("cnx", ctx).qmap;')
patch('Main.hx', 'public var qmap : haxe.remoting.AsyncConnection;', 'public var qmap : haxe.remoting.Connection;')

# Haxe 2.07 : fonction locale nommée récursive refusée.
patch('View.hx', 'function rec(p:Place,d:Int) {', 'var rec = null;\n\t\trec = function(p:Place,d:Int) {')

# Haxe 2.07 : « new X().f() » refusé.
patch('Main.hx', 'new Codec().unserialize(msg)', '(new Codec()).unserialize(msg)')

# Haxe 2.07 : pas d'accès à « this » dans une fonction locale -> fix_closures.py (me.membre).
import subprocess, glob
ICI = os.path.dirname(os.path.abspath(__file__))
for f in sorted(glob.glob(os.path.join(D, '*.hx')) + glob.glob(os.path.join(D, 'fx', '*.hx'))):
    subprocess.check_call([sys.executable, os.path.join(ICI, 'fix_closures.py'), f, INHERIT.get(os.path.basename(f), '')])

# Bibliothèques libs-haxe2 plus récentes que Haxe 2.07 : copies retouchées dans LIB.
LIBSRC, LIBOUT = sys.argv[2], sys.argv[3]
def libpatch(f, pairs):
    src = os.path.join(LIBSRC, f); dst = os.path.join(LIBOUT, f)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    s = open(src, encoding='utf-8-sig').read()
    for a, b in pairs:
        if a not in s: raise SystemExit('motif absent dans %s : %r' % (f, a[:60]))
        s = s.replace(a, b)
    open(dst, 'w', encoding='utf-8').write(s)
libpatch('mt/fx/Flash.hx', [('{str:Float,bl:Float,?color:Int}', '{str:Float,bl:Float,color:Null<Int>}')])

# Images : chemins absolus du site Muxxu -> dossier du jeu (texte « img » fourni par le serveur).
patch('Dialog.hx', '"/img/', 'Main.DATA.texts.get("img") + "', 0)
# Pas de navigation vers la racine du site Muxxu.
patch('Main.hx', 'RMessage("cancel",Std.string(err),"/")', 'RMessage("cancel",Std.string(err))')
patch('Dialog.hx', 'flash.Lib.getURL(new flash.net.URLRequest("/"),"_self");', 'flash.external.ExternalInterface.call("ktOdyWinClosed"); cleanup();')
