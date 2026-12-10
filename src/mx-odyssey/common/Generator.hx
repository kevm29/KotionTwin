import Protocol;

// Générateur d'îles RECONSTITUÉ pour KotionTwin (l'original manque dans l'archive).
// Produit pour MapIsland : bmp (niveau 0..3 par tuile), pts (lieux), segs (chemins), tiles.
// Déterministe et identique en Flash et en JavaScript (xorshift 32 bits, pas de flottants
// dans les tirages).
class Generator {

	var w : Int;
	var h : Int;
	var s : Int;
	public var lv : Array<Int>;
	public var pts : Array<IslandPoint>;
	public var segs : Array<Int>;
	public var tiles : Array<Int>;

	public function new( w : Int, h : Int, seed : Int ) {
		this.w = w;
		this.h = h;
		s = (seed ^ 0x5DEECE6) | 1;
		for( i in 0...5 ) rnd(2);
	}

	public function rnd( n : Int ) : Int {
		var x = s;
		x ^= x << 13;
		x ^= x >>> 17;
		x ^= x << 5;
		s = x;
		var v = x & 0x3FFFFFFF;
		return n <= 0 ? 0 : v % n;
	}

	// bruit de valeur sur une grille de pas « step », valeurs 0..1000
	function noise( step : Int ) : Array<Int> {
		var gw = Std.int(w / step) + 2;
		var gh = Std.int(h / step) + 2;
		var g = [];
		for( i in 0...gw * gh ) g.push(rnd(1001));
		var out = [];
		for( y in 0...h )
			for( x in 0...w ) {
				var gx = Std.int(x / step), gy = Std.int(y / step);
				var fx = x - gx * step, fy = y - gy * step;
				var a = g[gx + gy * gw], b = g[gx + 1 + gy * gw];
				var c = g[gx + (gy + 1) * gw], d = g[gx + 1 + (gy + 1) * gw];
				var top = a * (step - fx) + b * fx;
				var bot = c * (step - fx) + d * fx;
				out.push(Std.int((top * (step - fy) + bot * fy) / (step * step)));
			}
		return out;
	}

	public function generate( places : Array<_PK> ) : Bool {
		var n1 = noise(5), n2 = noise(3), n3 = noise(4);
		lv = [];
		var cx = (w - 1) * 0.5, cy = (h - 1) * 0.5;
		for( y in 0...h )
			for( x in 0...w ) {
				var p = x + y * w;
				var dx = (x - cx) / (cx - 1.5), dy = (y - cy) / (cy - 1.5);
				var d = Std.int(Math.sqrt(dx * dx + dy * dy) * 1000);
				var v = 1150 - d + Std.int((n1[p] - 500) * 0.55 + (n2[p] - 500) * 0.2);
				var l = 0;
				if( x >= 2 && y >= 2 && x < w - 2 && y < h - 2 && v > 400 ) {
					l = 1;
					if( v > 620 && n3[p] > 420 ) l = 2;
					if( l == 2 && v > 760 && n2[p] > 560 ) l = 3;
				}
				lv.push(l);
			}
		// lieux
		var cand = [];
		for( y in 3...h - 3 )
			for( x in 3...w - 3 ) {
				var ok = true;
				for( d in [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, -1], [1, -1], [-1, 1]] )
					if( lv[x + d[0] + (y + d[1]) * w] == 0 ) { ok = false; break; }
				if( ok ) cand.push(x + y * w);
			}
		if( cand.length < places.length * 2 ) return false;
		pts = [];
		// le port : le plus au sud
		var best = cand[0];
		for( c in cand ) if( Std.int(c / w) > Std.int(best / w) || (Std.int(c / w) == Std.int(best / w) && rnd(2) == 0) ) best = c;
		var minDist = (w < 20 || h < 20) ? 3 : 4;
		for( k in places ) {
			var pos = -1;
			if( pts.length == 0 ) pos = best else {
				var tries = 0;
				while( tries++ < 400 ) {
					var c = cand[rnd(cand.length)];
					var x = c % w, y = Std.int(c / w);
					var ok = true;
					for( p in pts ) {
						var d = (p.x > x ? p.x - x : x - p.x) + (p.y > y ? p.y - y : y - p.y);
						if( d < minDist || (p.x == x || p.y == y) && d < minDist + 2 ) { ok = false; break; }
					}
					if( ok ) { pos = c; break; }
				}
			}
			if( pos < 0 ) return false;
			pts.push({ x : pos % w, y : Std.int(pos / w), k : k });
		}
		// chemins : arbre couvrant minimal (distance de Manhattan) + quelques boucles
		segs = [];
		var inTree = [true];
		for( i in 1...pts.length ) inTree.push(false);
		var edges = [];
		for( step in 1...pts.length ) {
			var bi = -1, bj = -1, bd = 100000;
			for( i in 0...pts.length ) if( inTree[i] )
				for( j in 0...pts.length ) if( !inTree[j] ) {
					var d = dist(i, j);
					if( d < bd ) { bd = d; bi = i; bj = j; }
				}
			inTree[bj] = true;
			edges.push([bi, bj]);
		}
		var extra = Std.int(pts.length / 4);
		for( e in 0...extra ) {
			var i = rnd(pts.length), j = rnd(pts.length);
			if( i == j || dist(i, j) > 16 ) continue;
			var dup = false;
			for( ed in edges ) if( (ed[0] == i && ed[1] == j) || (ed[0] == j && ed[1] == i) ) dup = true;
			if( !dup ) edges.push([i, j]);
		}
		for( e in edges ) {
			segs.push(e[0]);
			segs.push(e[1]);
			segs.push(0);
			// la terre sous le chemin
			var p1 = pts[e[0]], p2 = pts[e[1]];
			var x = p1.x, y = p1.y;
			while( x != p2.x || y != p2.y ) {
				if( x < p2.x ) x++ else if( x > p2.x ) x-- else if( y < p2.y ) y++ else y--;
				for( d in [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] ) {
					var p = x + d[0] + (y + d[1]) * w;
					if( lv[p] == 0 ) lv[p] = 1;
				}
			}
		}
		return true;
	}

	function dist( i : Int, j : Int ) {
		var a = pts[i], b = pts[j];
		return (a.x > b.x ? a.x - b.x : b.x - a.x) + (a.y > b.y ? a.y - b.y : b.y - a.y);
	}

	public function saveTo( i : MapIsland ) {
		var b = haxe.io.Bytes.alloc(lv.length);
		for( p in 0...lv.length ) b.set(p, lv[p]);
		i.bmp = b;
		var sb = haxe.io.Bytes.alloc(segs.length);
		for( p in 0...segs.length ) sb.set(p, segs[p]);
		i.segs = sb;
		i.pts = pts;
	}
}
