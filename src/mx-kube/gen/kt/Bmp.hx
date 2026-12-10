package kt;
// KotionTwin : BitmapData minimal en JavaScript pour exécuter World.hx / Generator.hx de Kube hors de Flash.
// Pixels ARGB (alpha non prémultiplié, mais un alpha nul efface la couleur comme dans Flash).
// perlinNoise : portage de l'implémentation de Ruffle (core/src/bitmap/turbulence.rs), elle-même calquée sur Flash.
class Bmp {
	public var width : Int;
	public var height : Int;
	public var transparent : Bool;
	public var data : Array<Int>;
	public var rect : Rect;
	var lastFill : Rect;
	var lastFillColor : Int;

	public function new( w : Int, h : Int, transparent = true, fill : Int = 0xFFFFFFFF ) {
		width = w; height = h; this.transparent = transparent;
		if( !transparent ) fill |= 0xFF000000;
		if( (fill >>> 24) == 0 ) fill = 0;
		data = new Array();
		var n = w * h;
		for( i in 0...n ) data.push(fill);
		rect = new Rect(0, 0, w, h);
	}

	public function dispose() { data = null; }
	public function lock() {}
	public function unlock() {}

	public function clone() {
		var b = new Bmp(width, height, transparent, 0);
		b.data = data.copy();
		return b;
	}

	public inline function getPixel32( x : Int, y : Int ) : Int {
		return (x < 0 || y < 0 || x >= width || y >= height) ? 0 : data[x + y * width];
	}

	public inline function getPixel( x : Int, y : Int ) : Int {
		return getPixel32(x, y) & 0xFFFFFF;
	}

	public inline function setPixel32( x : Int, y : Int, c : Int ) {
		if( x >= 0 && y >= 0 && x < width && y < height ) {
			if( !transparent ) c |= 0xFF000000 else if( (c >>> 24) == 0 ) c = 0;
			data[x + y * width] = c;
		}
	}

	public function getVector( r : Rect ) : Array<Int> {
		return data.copy();
	}

	public function setVector( r : Rect, v : Array<Int> ) {
		for( i in 0...data.length ) {
			var c = v[i];
			if( !transparent ) c |= 0xFF000000 else if( (c >>> 24) == 0 ) c = 0;
			data[i] = c;
		}
	}

	// threshold(source, rect, point, ">", t, color, mask, false) : seul l'opérateur « > » sert dans Kube.
	public function threshold( src : Bmp, r : Rect, p : Point, op : String, t : Int, color : Int, mask : Int, copySource : Bool ) {
		var tm = t & mask;
		for( i in 0...data.length )
			if( (src.data[i] & mask) > tm ) data[i] = color;
		return 0;
	}

	public function floodFill( x : Int, y : Int, color : Int ) {
		if( !transparent ) color |= 0xFF000000 else if( (color >>> 24) == 0 ) color = 0;
		var w = width, h = height, d = data;
		var target = d[x + y * w];
		var minX = x, maxX = x, minY = y, maxY = y;
		if( target != color ) {
			var stack = [x + y * w];
			d[x + y * w] = color;
			while( stack.length > 0 ) {
				var a = stack.pop();
				var px = a % w, py = Std.int(a / w);
				if( px < minX ) minX = px; if( px > maxX ) maxX = px;
				if( py < minY ) minY = py; if( py > maxY ) maxY = py;
				if( px > 0 && d[a - 1] == target ) { d[a - 1] = color; stack.push(a - 1); }
				if( px < w - 1 && d[a + 1] == target ) { d[a + 1] = color; stack.push(a + 1); }
				if( py > 0 && d[a - w] == target ) { d[a - w] = color; stack.push(a - w); }
				if( py < h - 1 && d[a + w] == target ) { d[a + w] = color; stack.push(a + w); }
			}
		}
		lastFill = new Rect(minX, minY, maxX - minX + 1, maxY - minY + 1);
		lastFillColor = color;
	}

	// Kube ne l'appelle que juste après un floodFill de la même couleur (couleur temporaire unique).
	public function getColorBoundsRect( mask : Int, color : Int, findColor : Bool ) : Rect {
		if( lastFill != null && lastFillColor == color && mask == 0xFFFFFFFF ) return lastFill;
		var minX = width, minY = height, maxX = -1, maxY = -1;
		for( y in 0...height )
			for( x in 0...width )
				if( (data[x + y * width] & mask) == (color & mask) ) {
					if( x < minX ) minX = x; if( x > maxX ) maxX = x;
					if( y < minY ) minY = y; if( y > maxY ) maxY = y;
				}
		return maxX < 0 ? new Rect() : new Rect(minX, minY, maxX - minX + 1, maxY - minY + 1);
	}

	static inline function clamp( v : Float ) : Int {
		var i = Std.int(v);
		return i < 0 ? 0 : (i > 255 ? 255 : i);
	}

	public function colorTransform( r : Rect, ct : ColorTransform ) {
		for( i in 0...data.length ) {
			var c = data[i];
			var a = clamp((c >>> 24) * ct.am + ct.ao);
			if( a == 0 ) { data[i] = 0; continue; }
			var rr = clamp(((c >> 16) & 0xFF) * ct.rm + ct.ro);
			var g = clamp(((c >> 8) & 0xFF) * ct.gm + ct.go);
			var b = clamp((c & 0xFF) * ct.bm + ct.bo);
			data[i] = (a << 24) | (rr << 16) | (g << 8) | b;
		}
	}

	// Lueur intérieure noire (GlowFilter(0,1,8,8,1,3,true)) appliquée à une forme blanche opaque :
	// la couleur devient l'alpha flouté (3 passes de flou en boîte, comme la qualité 3 de Flash).
	public function innerGlowBlack( blur : Int ) {
		var w = width, h = height;
		var a = new Array<Float>();
		for( i in 0...data.length ) a.push((data[i] >>> 24) / 255.0);
		var r = blur >> 1;
		for( pass in 0...3 ) {
			a = boxH(a, w, h, r);
			a = boxV(a, w, h, r);
		}
		for( i in 0...data.length ) {
			var c = data[i];
			if( (c >>> 24) == 0 ) continue;
			var m = a[i];
			if( m > 1 ) m = 1;
			var v = clamp(m * 255 + 0.5);
			data[i] = (c & 0xFF000000) | (v << 16) | (v << 8) | v;
		}
	}

	static function boxH( a : Array<Float>, w : Int, h : Int, r : Int ) {
		var o = new Array<Float>();
		var n = r * 2 + 1;
		for( y in 0...h ) {
			var base = y * w;
			var s = 0.0;
			for( x in -r...r + 1 ) if( x >= 0 && x < w ) s += a[base + x];
			for( x in 0...w ) {
				o[base + x] = s / n;
				var xo = x - r, xi = x + r + 1;
				if( xo >= 0 ) s -= a[base + xo];
				if( xi < w ) s += a[base + xi];
			}
		}
		return o;
	}

	static function boxV( a : Array<Float>, w : Int, h : Int, r : Int ) {
		var o = new Array<Float>();
		untyped o.length = a.length;
		var n = r * 2 + 1;
		for( x in 0...w ) {
			var s = 0.0;
			for( y in -r...r + 1 ) if( y >= 0 && y < h ) s += a[x + y * w];
			for( y in 0...h ) {
				o[x + y * w] = s / n;
				var yo = y - r, yi = y + r + 1;
				if( yo >= 0 ) s -= a[x + yo * w];
				if( yi < h ) s += a[x + yi * w];
			}
		}
		return o;
	}

	// draw(bitmap, identité, null, MULTIPLY)
	public function multiply( src : Bmp ) {
		for( i in 0...data.length ) {
			var s = src.data[i];
			var sa = s >>> 24;
			if( sa == 0 ) continue;
			var c = data[i];
			var r = (c >> 16) & 0xFF, g = (c >> 8) & 0xFF, b = c & 0xFF;
			var r2 = Std.int(r * ((s >> 16) & 0xFF) / 255), g2 = Std.int(g * ((s >> 8) & 0xFF) / 255), b2 = Std.int(b * (s & 0xFF) / 255);
			r = Std.int(r + (r2 - r) * sa / 255); g = Std.int(g + (g2 - g) * sa / 255); b = Std.int(b + (b2 - b) * sa / 255);
			data[i] = (c & 0xFF000000) | (r << 16) | (g << 8) | b;
		}
	}

	// ---- perlinNoise (Ruffle) ----
	static inline var RAND_M = 2147483647.0;
	static inline var RAND_A = 16807.0;
	static inline var RAND_Q = 127773.0;
	static inline var RAND_R = 2836.0;
	static inline var BSIZE = 256;
	static inline var PERLIN_N = 4096;

	static function setupSeed( seed : Float ) : Float {
		if( seed <= 0 ) seed = -(fmod(seed, RAND_M - 1)) + 1;
		if( seed > RAND_M - 1 ) seed = RAND_M - 1;
		return seed;
	}
	static inline function fmod( a : Float, b : Float ) : Float {
		// reste tronqué vers zéro, comme % en Rust sur des entiers
		return a - b * (a < 0 ? Math.ceil(a / b) : Math.floor(a / b));
	}
	static inline function idiv( a : Float, b : Float ) : Float {
		return a < 0 ? Math.ceil(a / b) : Math.floor(a / b);
	}
	static function random( seed : Float ) : Float {
		var r = RAND_A * fmod(seed, RAND_Q) - RAND_R * idiv(seed, RAND_Q);
		if( r <= 0 ) r += RAND_M;
		return r;
	}

	var lattice : Array<Int>;
	var grad : Array<Array<Float>>;	// [canal][(i*2)+j]

	function initTurbulence( s : Int ) {
		var seed = setupSeed(s);
		lattice = [];
		grad = [];
		for( k in 0...4 ) {
			var g = [];
			for( i in 0...BSIZE ) {
				lattice[i] = i;
				for( j in 0...2 ) {
					seed = random(seed);
					g[i * 2 + j] = (fmod(seed, BSIZE + BSIZE) - BSIZE) / BSIZE;
				}
				var n = Math.sqrt(g[i * 2] * g[i * 2] + g[i * 2 + 1] * g[i * 2 + 1]);
				g[i * 2] /= n;
				g[i * 2 + 1] /= n;
			}
			grad.push(g);
		}
		var i = BSIZE - 1;
		while( i >= 1 ) {
			var k = lattice[i];
			seed = random(seed);
			var j = Std.int(fmod(seed, BSIZE));
			lattice[i] = lattice[j];
			lattice[j] = k;
			i--;
		}
		for( i in 0...BSIZE + 2 ) {
			lattice[BSIZE + i] = lattice[i];
			for( k in 0...4 ) {
				grad[k][(BSIZE + i) * 2] = grad[k][i * 2];
				grad[k][(BSIZE + i) * 2 + 1] = grad[k][i * 2 + 1];
			}
		}
	}

	static inline function scurve( t : Float ) { return t * t * (3. - 2. * t); }
	static inline function lerp( t : Float, a : Float, b : Float ) { return a + t * (b - a); }

	inline function noise2( ch : Int, vx : Float, vy : Float ) : Float {
		var t = vx + PERLIN_N;
		var bx0 = Std.int(t);
		var bx1 = bx0 + 1;
		var rx0 = t - bx0;
		var rx1 = rx0 - 1.0;
		t = vy + PERLIN_N;
		var by0 = Std.int(t);
		var by1 = by0 + 1;
		var ry0 = t - by0;
		var ry1 = ry0 - 1.0;
		bx0 &= 0xFF; bx1 &= 0xFF; by0 &= 0xFF; by1 &= 0xFF;
		var i = lattice[bx0];
		var j = lattice[bx1];
		var b00 = lattice[i + by0];
		var b10 = lattice[j + by0];
		var b01 = lattice[i + by1];
		var b11 = lattice[j + by1];
		var sx = scurve(rx0);
		var sy = scurve(ry0);
		var g = grad[ch];
		var u = rx0 * g[b00 * 2] + ry0 * g[b00 * 2 + 1];
		var v = rx1 * g[b10 * 2] + ry0 * g[b10 * 2 + 1];
		var a = lerp(sx, u, v);
		u = rx0 * g[b01 * 2] + ry1 * g[b01 * 2 + 1];
		v = rx1 * g[b11 * 2] + ry1 * g[b11 * 2 + 1];
		var b = lerp(sx, u, v);
		return lerp(sy, a, b);
	}

	inline function turbulence( ch : Int, px : Float, py : Float, fx : Float, fy : Float, octaves : Int, fractal : Bool, offsets : Array<Point> ) : Float {
		var sum = 0.0, ratio = 1.0;
		for( o in 0...octaves ) {
			var off = offsets[o];
			var ox = off == null ? 0.0 : off.x, oy = off == null ? 0.0 : off.y;
			var n = noise2(ch, (px + ox) * fx * ratio, (py + oy) * fy * ratio);
			sum += (fractal ? n : Math.abs(n)) / ratio;
			ratio *= 2.0;
		}
		return sum;
	}

	public function perlinNoise( bx : Float, by : Float, octaves : Int, seed : Int, stitch : Bool, fractal : Bool, channels : Int = 7, gray : Bool = false, ?offsets : Array<Point> ) {
		if( offsets == null ) offsets = [];
		initTurbulence(seed);
		var fx = bx == 0 ? 0.0 : 1.0 / bx, fy = by == 0 ? 0.0 : 1.0 / by;
		var p = 0;
		var noise = [0.0, 0.0, 0.0, 0.0];
		for( y in 0...height )
			for( x in 0...width ) {
				if( gray ) {
					var n = turbulence(0, x, y, fx, fy, octaves, fractal, offsets);
					noise[0] = noise[1] = noise[2] = n;
					noise[3] = (channels & 8) != 0 ? turbulence(1, x, y, fx, fy, octaves, fractal, offsets) : 1.0;
				} else {
					var ch = 0;
					for( c in 0...4 ) {
						noise[c] = c == 3 ? 1.0 : -1.0;
						if( (channels & (1 << c)) != 0 ) {
							noise[c] = turbulence(ch, x, y, fx, fy, octaves, fractal, offsets);
							ch++;
						}
					}
				}
				var col = [0, 0, 0, 0];
				for( c in 0...4 ) {
					var v = fractal ? ((noise[c] * 255.0 + 255.0) + 0.5) / 2.0 : (noise[c] * 255.0) + 0.5;
					var i = Std.int(v);
					col[c] = i < 0 ? 0 : (i > 255 ? 255 : i);
				}
				if( !transparent ) col[3] = 255;
				// canaux Flash : 1 = rouge, 2 = vert, 4 = bleu, 8 = alpha
				var c = (col[3] << 24) | (col[0] << 16) | (col[1] << 8) | col[2];
				if( col[3] == 0 ) c = 0;
				data[p++] = c;
			}
	}
}
