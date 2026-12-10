#!/usr/bin/env python3
"""Prépare World.hx et Generator.hx (Muxxu/Kube/client/src) pour la cible JavaScript de Haxe 2.07.
Usage : patch_gen.py <client/src> <dossier de sortie>"""
import sys, os, re
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)

def rep(s, a, b, name, count=1):
    if a not in s: sys.exit('motif introuvable dans %s : %r' % (name, a[:70]))
    return s.replace(a, b) if count == 0 else s.replace(a, b, count)

w = open(os.path.join(src, 'World.hx'), encoding='utf-8').read()
# partie de visualisation (#if !tora ... #end) inutile
w = w[:w.index('\t#if !tora\n\n\tstatic var root')] + '}\n'
w = w.replace('flash.display.BitmapData', 'kt.Bmp').replace('flash.geom.Point', 'kt.Point').replace('flash.geom.ColorTransform', 'kt.ColorTransform').replace('flash.Memory', 'kt.Mem')
w = rep(w, 'var bytes = zmap.getPixels(zmap.rect);', 'var bytes = zmap.getVector(zmap.rect);', 'World')
w = rep(w, '\t\tbytes.position = 0;\n\t\tzmap.setPixels(zmap.rect,bytes);', '\t\tzmap.setVector(zmap.rect,bytes);', 'World')
w = rep(w, 'dist.applyFilter(dist,dist.rect,P0,new flash.filters.GlowFilter(0,1,8,8,1,3,true));', 'dist.innerGlowBlack(8);', 'World')
w = rep(w, 'hmap.draw(new flash.display.Bitmap(dist),new flash.geom.Matrix(),null,flash.display.BlendMode.MULTIPLY);', 'hmap.multiply(dist);', 'World')
open(os.path.join(out, 'World.hx'), 'w', encoding='utf-8').write(w)

g = open(os.path.join(src, 'Generator.hx'), encoding='utf-8').read()
g = rep(g, 'private typedef Table<T> = flash.Vector<T>', 'private typedef Table<T> = Array<T>', 'Generator')
g = rep(g, 'private typedef Bitmap = flash.display.BitmapData', 'private typedef Bitmap = kt.Bmp', 'Generator')
g = g.replace('flash.display.BitmapData', 'kt.Bmp').replace('flash.geom.Point', 'kt.Point').replace('Level.FORCE', 'KtGen.FORCE')
g = rep(g, 'lavas = new Table(nkind);', 'lavas = cast kt.Vec.zeros(nkind);', 'Generator')
g = rep(g, 'heights = new Table(nkind);', 'heights = cast kt.Vec.zeros(nkind);', 'Generator')
g = rep(g, 't = new Table(XYSIZE * XYSIZE * ZSIZE);', 't = kt.Vec.alloc(XYSIZE * XYSIZE * ZSIZE);', 'Generator')
g = rep(g, 'var hmap = new Table((XYSIZE + DETSIZE*2) * (XYSIZE + DETSIZE*2));', 'var hmap : Table<Int> = kt.Vec.alloc((XYSIZE + DETSIZE*2) * (XYSIZE + DETSIZE*2));', 'Generator')
g = g.replace('new Table()', 'new Array()')
g = rep(g, 'flash.Vector.ofArray(Lambda.array(', '(Lambda.array(', 'Generator')
# Reflect.field ne lie pas la méthode à l'objet en JavaScript : fermeture explicite.
g = rep(g, 'var fun = try Reflect.field(g,Type.enumConstructor(k)) catch( e : Dynamic ) null;',
        'var fname = Type.enumConstructor(k);\n\t\t\tvar fun : Void -> Void = (Reflect.field(g,fname) == null) ? null : untyped __js__("$closure")(g,fname);', 'Generator')
g = g.replace('var i : UInt = 1;', 'var i : Int = 1;')
g = g.replace('var gems = [BAmethyste', 'var gems : Array<BlockKind> = [BAmethyste')
open(os.path.join(out, 'Generator.hx'), 'w', encoding='utf-8').write(g)
