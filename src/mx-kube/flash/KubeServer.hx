// KotionTwin : faux serveur Kube, en local dans le SWF.
// Remplace le serveur Muxxu (absent de l'archive) : monde généré par le client à partir de la graine,
// modifications du joueur (« patches »), inventaire, énergie, position et tutoriel sauvegardés
// dans un SharedObject (localStorage du navigateur avec Ruffle).
import Common;

class KubeServer {

	static inline var IMAX = 100;			// kubes max par type dans l'inventaire
	static inline var REGEN_MS = 3000;		// une action d'énergie regagnée toutes les 3 s
	static var so : flash.net.SharedObject;
	static var protos : List<tora.Protocol> = new List();
	static var chunks : Hash<haxe.io.Bytes> = new Hash();
	static var chunkOrder : Array<String> = [];
	static var patches : Hash<IntHash<Int>>;
	static var inv : Array<Null<Int>>;
	static var last : Array<Int>;
	static var saveTimer : haxe.Timer;
	static var regenTimer : haxe.Timer;
	static var spawnFix : Bool;
	public static var data : GameData;

	public static function log( s : String ) {
		try flash.external.ExternalInterface.call("ktKubeLog", s) catch( e : Dynamic ) {}
	}

	static function js( f : String, ?a : Dynamic, ?b : Dynamic ) : Dynamic {
		try return flash.external.ExternalInterface.call(f, a, b) catch( e : Dynamic ) {}
		return null;
	}

	public static function getData() : GameData {
		so = flash.net.SharedObject.getLocal("kotiontwin_kube", "/");
		var s : Dynamic = so.data;
		if( s.seed == null || js("ktKubeNewGame") == true ) {
			for( f in Reflect.fields(so.data) ) Reflect.deleteField(so.data, f);
			s.seed = Std.random(10000) + 1;
			s.x = (256 + 128) * GameConst.PREC;
			s.y = (256 + 128) * GameConst.PREC;
			s.z = 0;
			s.swim = null;
			s.pow = GameConst.POWER;
			s.time = Date.now().getTime();
			s.inv = [];
			s.tuto = 0;
			s.patches = {};
			s.taken = 0;
			s.put = 0;
			s.dolmens = [];
			s.force = true;
			spawnFix = true;
		}
		// énergie regagnée pendant l'absence
		var now = Date.now().getTime();
		var gain = Std.int((now - s.time) / REGEN_MS) * GameConst.BLOCK_POWER;
		s.pow = Std.int(Math.min(GameConst.POWER, s.pow + gain));
		s.time = now;
		inv = [];
		var sinv : Array<Dynamic> = s.inv;
		for( i in 0...sinv.length ) inv[i] = sinv[i];
		patches = new Hash();
		for( k in Reflect.fields(s.patches) ) {
			var b : flash.utils.ByteArray = Reflect.field(s.patches, k);
			var h = new IntHash();
			b.position = 0;
			while( b.bytesAvailable >= 4 ) {
				var a = b.readUnsignedInt();
				h.set(a >>> 8, a & 0xFF);
			}
			patches.set(k, h);
		}
		data = {
			_u : s.seed,
			_s : "kotiontwin",
			_x : s.x,
			_y : s.y,
			_z : s.z,
			_pow : s.pow,
			_swim : s.swim,
			_force : s.force == true,
			_inv : inv.copy(),
			_imax : IMAX,
			_uid : 1,
			_flags : GameConst.FLAG_DIRECTION,
			_tuto : s.tuto,
			_replay : null,
		};
		s.force = false;
		regenTimer = new haxe.Timer(REGEN_MS);
		regenTimer.run = regen;
		saveSoon();
		return data;
	}

	static function regen() {
		var k = Kube.inst;
		if( k == null || k.interf == null ) return;
		var p : Int = k.interf.power;
		if( p < GameConst.POWER ) {
			p += GameConst.BLOCK_POWER;
			if( p > GameConst.POWER ) p = GameConst.POWER;
			k.interf.power = p;
		}
		so.data.pow = p;
		so.data.time = Date.now().getTime();
	}

	public static function register( p : tora.Protocol ) {
		protos.add(p);
	}

	public static function anyProto() {
		for( p in protos ) if( !p.closed ) return p;
		return null;
	}

	static function answer( p : tora.Protocol, a : _Answer ) {
		if( !p.closed ) p.onMessage(a);
	}

	static function broadcast( p : tora.Protocol, a : _Answer ) {
		for( q in protos ) if( !q.closed && q != p ) q.onMessage(a);
	}

	static function key( x : Int, y : Int ) {
		return x + "_" + y;
	}

	static function patchBytes( k : String ) {
		var h = patches.get(k);
		var b = new haxe.io.BytesBuffer();
		if( h != null )
			for( a in h.keys() ) {
				var x = a & 0xFF, y = (a >> 8) & 0xFF, z = a >> 16;
				b.addByte(x); b.addByte(y); b.addByte(z); b.addByte(h.get(a));
			}
		b.addByte(0); b.addByte(0); b.addByte(0); b.addByte(0);
		return b.getBytes();
	}

	static function sendMap( p : tora.Protocol, x : Int, y : Int ) {
		var k = key(x, y);
		var src = chunks.get(k);
		var copy = haxe.io.Bytes.alloc(src.length);
		copy.blit(0, src, 0, src.length);
		var zones = [];
		for( i in 0...1 << ((GameConst.XYBITS - GameConst.ZONEBITS) * 2) ) zones.push(null);
		answer(p, AMap(x, y, copy, patchBytes(k), zones));
	}

	public static function handle( p : tora.Protocol, cmd : _Cmd ) {
		log("t=" + flash.Lib.getTimer() + " " + Type.enumConstructor(cmd));
		var s : Dynamic = so.data;
		switch( cmd ) {
		case CWatch(x, y):
			if( chunks.exists(key(x, y)) ) sendMap(p, x, y) else answer(p, AGenerate(x, y));
		case CLoad(x, y):
			if( chunks.exists(key(x, y)) ) sendMap(p, x, y) else answer(p, AGenerate(x, y));
		case CGenLevel(x, y, bytes):
			var k = key(x, y);
			chunks.set(k, bytes);
			chunkOrder.remove(k);
			chunkOrder.push(k);
			while( chunkOrder.length > 9 ) chunks.remove(chunkOrder.shift());
			if( spawnFix ) findLand(x, y, bytes);
			sendMap(p, x, y);
		case CSetBlocks(infos):
			var res = new Array<Null<Int>>();
			var i = 0;
			while( i + 4 < infos.length ) {
				var x = infos[i], y = infos[i+1], z = infos[i+2], old = infos[i+3], nb = infos[i+4];
				i += 5;
				setBlock(x, y, z, nb);
				if( old != 0 ) { addInv(old, 1); s.taken++; }
				if( nb != 0 ) { addInv(nb, -1); s.put++; }
				last = [x, y, z, old, nb];
				res.push(null);
				broadcast(p, ASet(x, y, z, nb));
			}
			s.pow = Kube.inst.interf.power;
			answer(p, ABlocks(res));
			saveSoon();
			js("ktKubeStats", s.taken, s.put);
		case CUndo:
			if( last == null ) {
				answer(p, ABlocks([]));
				return;
			}
			var x = last[0], y = last[1], z = last[2], old = last[3], nb = last[4];
			last = null;
			setBlock(x, y, z, old);
			if( old != 0 ) addInv(old, -1);
			if( nb != 0 ) addInv(nb, 1);
			answer(p, ABlocks([old]));
			saveSoon();
		case CSavePos(x, y, z, swim), CTeleport(x, y, z, swim):
			s.x = x; s.y = y; s.z = z; s.swim = swim;
			answer(p, APosSaved);
			saveSoon();
		case CUpdateTuto(phase):
			s.tuto = phase;
			answer(p, ANothing);
			saveSoon();
		case CPing(id):
			answer(p, APong(id));
		case CGameOver(reason):
			// noyé ou brûlé : retour au dernier point sûr (position sauvegardée), sans perte d'inventaire
			s.force = true;
			s.swim = null;
			saveNow();
			answer(p, ARedirect("javascript:ktKubeGameOver('" + Type.enumConstructor(reason) + "')"));
		case CActiveKube(x, y, z):
			var k = blockAt(x, y, z);
			switch( k ) {
			case BDolmen:
				var dols : Array<String> = s.dolmens;
				var id = (x >> 2) + "_" + (y >> 2);
				var found = false;
				for( d in dols ) if( d == id ) found = true;
				if( !found ) {
					dols.push(id);
					saveSoon();
					answer(p, AMessage("Dolmen découvert ! (" + dols.length + " dolmen" + (dols.length > 1 ? "s" : "") + " trouvé" + (dols.length > 1 ? "s" : "") + ")", false));
				} else
					answer(p, AMessage("Vous avez déjà découvert ce dolmen.", false));
			case BChest:
				// coffre : quelques kubes au hasard, puis il disparaît
				var gift = [BAmethyste, BEmeraude, BRubis, BSaphir, BGold, BLight, BShade, BFog, BTeleport, BJump, BMulticol, BCrate];
				var got = [];
				for( i in 0...3 ) {
					var b = gift[Std.random(gift.length)];
					var idx = Type.enumIndex(b) + 1;
					if( addInv(idx, 1) ) {
						got.push(idx);
						Kube.inst.interf.updateInventory(Kube.inst.level.blocks[idx], 1);
					}
				}
				setBlock(x, y, z, 0);
				answer(p, AMessage("Le coffre contenait " + got.length + " kube" + (got.length > 1 ? "s" : "") + " !", false));
				broadcast(null, ASet(x, y, z, 0));
				saveSoon();
			case BMessage:
				answer(p, AMessage("Les messages des autres joueurs ne sont plus disponibles.", false));
			default:
				answer(p, ANothing);
			}
		case CDoCheck(_, _, _):
			answer(p, ANothing);
		default:
			answer(p, ANothing);
		}
	}

	static function blockAt( x : Int, y : Int, z : Int ) : BlockKind {
		var k = Kube.inst;
		var w = k.getWatch(x >> GameConst.XYBITS, y >> GameConst.XYBITS);
		if( w == null || w.data == null ) return null;
		return w.getBlock(x, y, z);
	}

	static function setBlock( x : Int, y : Int, z : Int, b : Int ) {
		var mx = x >> GameConst.XYBITS, my = y >> GameConst.XYBITS;
		var k = key(mx, my);
		var h = patches.get(k);
		if( h == null ) { h = new IntHash(); patches.set(k, h); }
		var lx = x & ((1 << GameConst.XYBITS) - 1), ly = y & ((1 << GameConst.XYBITS) - 1);
		h.set(lx | (ly << 8) | (z << 16), b);
		var bytes = new flash.utils.ByteArray();
		for( a in h.keys() ) bytes.writeUnsignedInt((a << 8) | h.get(a));
		Reflect.setField(so.data.patches, k, bytes);
	}

	static function addInv( idx : Int, n : Int ) {
		var c = inv[idx];
		if( c == null ) c = 0;
		if( n > 0 && c >= IMAX ) return false;
		c += n;
		if( c < 0 ) c = 0;
		inv[idx] = c;
		so.data.inv = inv.copy();
		return true;
	}

	// Première partie : placer le joueur sur la terre ferme la plus proche du centre de la carte.
	static function findLand( mx : Int, my : Int, bytes : haxe.io.Bytes ) {
		var k = Kube.inst;
		var ax = Std.int(k.px + k.cx), ay = Std.int(k.py + k.cy);
		if( (ax >> GameConst.XYBITS) != mx || (ay >> GameConst.XYBITS) != my ) return;
		spawnFix = false;
		var raw = new flash.utils.ByteArray();
		raw.writeBytes(bytes.getData());
		raw.uncompress();
		var water = Type.enumIndex(BWater) + 1, lava = Type.enumIndex(BLava) + 1;
		var lx = ax & 0xFF, ly = ay & 0xFF;
		var ZS = 1 << GameConst.ZBITS;
		for( r in 0...60 )
			for( dx in -r...r + 1 )
				for( dy in -r...r + 1 ) {
					if( Std.int(Math.max(Math.abs(dx), Math.abs(dy))) != r ) continue;
					var x = lx + dx, y = ly + dy;
					if( x < 2 || y < 2 || x > 253 || y > 253 ) continue;
					var z = ZS - 1;
					var top = 0;
					while( z > 0 ) {
						top = raw[x | (y << 8) | (z << 16)];
						if( top != 0 ) break;
						z--;
					}
					if( top != 0 && top != water && top != lava && z >= 1 ) {
						k.px += dx;
						k.py += dy;
						k.pz = z + 1;
						return;
					}
				}
	}

	static function saveSoon() {
		if( saveTimer != null ) return;
		saveTimer = haxe.Timer.delay(saveNow, 500);
	}

	static function saveNow() {
		saveTimer = null;
		try so.flush() catch( e : Dynamic ) log("sauvegarde impossible : " + Std.string(e));
	}
}
