/*
 * KotionTwin — adversaire ordinateur pour Anticorps (absent du jeu d'origine, qui se jouait
 * uniquement en ligne à deux).
 *
 * Il tourne dans la copie du jeu du joueur 2 (FlashVar ai=1), cachée par la page hôte, et envoie
 * exactement les mêmes messages qu'un joueur humain (Place, ShowWeapon, PlayShot, PlayNext) :
 * la copie du joueur 1 ne voit aucune différence.
 *
 * Tir : il simule la trajectoire de la capsule antibiotique (même physique que pix.Missile :
 * vent, gravité, collision au pixel sur la carte) pour des centaines d'angles et de puissances,
 * quelques-unes par image, et garde le tir qui fait le plus de dégâts aux cosmos adverses sans
 * toucher les siens. Un peu d'imprécision le rend battable.
 */
import Common;

class Ai {

	public static var on : Bool = (Std.string(untyped flash.Lib._root.ai) == "1");
	// imprécision (radians, fraction de puissance) ; FlashVar aiLevel = 0 (facile) à 2 (difficile)
	static var LEVEL : Int = { var l = Std.parseInt(Std.string(untyped flash.Lib._root.aiLevel)); if( l == null ) 1 else l; };

	public static var DEBUG = (Std.string(untyped flash.Lib._root.aiDebug) == "1");
	static var place : mod.Place;
	static var placeWait : Int;
	static var cosmo : pix.Cosmo;
	static var step : Int = 0;	// 0 rien, 1 attente, 2 recherche, 3 visée, 4 tir envoyé, 5 fin de tour
	static var wait : Int;
	static var walked : Bool;
	static var walkDir : Int;
	static var walkLeft : Int;
	static var stack : Array<Int>;
	static var cands : Array<{a:Float,p:Float}>;
	static var best : {a:Float,p:Float,score:Float,type:Int,act:Int};

	// ------------------------------------------------------------------ placement
	public static function onPlace( m : Mode ) {
		if( !on ) return;
		place = cast m;
		placeWait = 30;
	}

	static function updatePlace() {
		if( place == null ) return;
		if( place.flDeath ) { place = null; return; }
		if( placeWait-- > 0 ) return;
		var p : Dynamic = place;
		if( p.step == 0 ) {
			if( p.timer != null ) return;
			p.select(0);	// premier cosmo : posé directement au point de départ
			placeWait = 15;
			return;
		}
		if( p.step != 1 ) return;
		var ghost : pix.Cosmo = p.cosmo;
		var ref = Game.me.myCosmos[0];
		if( ref == ghost ) return;
		var tries = [];
		var r = 20;
		while( r <= 90 ) {
			var n = Std.int(r / 4);
			for( i in 0...n ) tries.push({ a : i * 6.28 / n + Math.random(), r : r });
			r += 14;
		}
		for( t in tries ) {
			ghost.placeAt(Std.int(ref.x + Math.cos(t.a) * t.r), Std.int(ref.y + Math.sin(t.a) * t.r - 20));
			if( ghost.gid != null && p.isIn(ghost.x, ghost.y) ) {
				place = null;
				p.validate();
				return;
			}
		}
		// rien trouvé : à côté du premier cosmo
		ghost.placeAt(ref.x, ref.y - 10);
		place = null;
		p.validate();
	}

	// ------------------------------------------------------------------ tour de jeu
	public static function startTurn( c : pix.Cosmo ) {
		if( !on ) return;
		cosmo = c;
		step = 1;
		wait = 25;
		walked = false;
	}

	// appelé par Cosmo.giveHand après une action : on finit le tour
	public static function afterShot( c : pix.Cosmo ) {
		cosmo = c;
		step = 5;
		wait = 20;
	}

	public static function update() {
		if( !on ) return;
		updatePlace();
		switch( step ) {
		case 1:
			if( !Game.me.flReady || wait-- > 0 ) return;
			initSearch();
		case 2:
			search();
		case 3:
			if( wait-- > 0 ) return;
			fire();
		case 6:
			walk();
		case 5:
			if( !Game.me.flReady || wait-- > 0 ) return;
			step = 0;
			cosmo.next();
		}
	}

	static function actionIndex( m : Mod ) : Null<Int> {
		for( i in 0...cosmo.actions.length ) {
			var o = cosmo.actions[i];
			if( o.mod == m && o.ammo != 0 ) return i;
		}
		return null;
	}

	static function initSearch() {
		cands = [];
		var na = 90;
		for( i in 0...na ) {
			var a = -3.14159 + (i + 0.5) * 6.28318 / na;
			var pw = 0.25;
			while( pw <= 1.0001 ) { cands.push({ a : a, p : pw }); pw += 0.075; }
		}
		best = null;
		// tir direct au fusil (portée en ligne droite) : on l'évalue tout de suite
		var sg = actionIndex(Shotgun);
		if( sg != null ) {
			for( e in Game.me.cosmos ) {
				if( e.flMine ) continue;
				var a = Math.atan2(e.y - 3 - (cosmo.y + cosmo.head.y), e.x - (cosmo.x + cosmo.head.x));
				var hit = simLine(a);
				if( hit == null ) continue;
				var s = scoreAt(hit.x, hit.y, 15, 25) * 1.6;	// deux tirs possibles
				if( best == null || s > best.score ) best = { a : a, p : 1.0, score : s, type : 11, act : sg };
			}
		}
		step = 2;
	}

	static function search() {
		var bz = actionIndex(Bazooka);
		var n = 18;
		while( n-- > 0 && cands.length > 0 ) {
			var c = cands.pop();
			if( bz == null ) { cands = []; break; }
			var hit = simMissile(c.a, c.p);
			if( hit == null ) continue;
			var s = scoreAt(hit.x, hit.y, 50, 50);
			var dx = hit.x - cosmo.x, dy = hit.y - cosmo.y;
			if( dx * dx + dy * dy < 70 * 70 ) s -= 30;
			if( best == null || s > best.score ) best = { a : c.a, p : c.p, score : s, type : 0, act : bz };
		}
		if( cands.length > 0 ) return;
		if( DEBUG ) MMApi.print("ia : meilleur " + Std.string(best) + " vent " + Game.me.wind + " cosmo " + cosmo.x + "," + cosmo.y + " carte " + Game.me.mapWidth + "x" + Game.me.mapHeight + " test " + Std.string(simMissile(-1.2, 0.6)));
		// aucun tir ne fait de dégâts : on avance d'abord vers l'adversaire le plus proche
		if( !walked && (best == null || best.score < 8) && startWalk() ) return;
		if( best == null || best.score <= 0 ) {
			// rien d'utile : on passe
			step = 0;
			cosmo.next();
			return;
		}
		cosmo.lastActionId = best.act;
		MMApi.queueMessage(ShowWeapon(best.type));
		cosmo.aimAt(best.a);
		step = 3;
		wait = 30;
	}

	static function startWalk() : Bool {
		walked = true;
		if( cosmo.state != Ground ) return false;
		var near : pix.Cosmo = null;
		var nd = 1e9;
		for( c in Game.me.cosmos ) {
			if( c.flMine ) continue;
			var d = Math.abs(c.x - cosmo.x) + Math.abs(c.y - cosmo.y);
			if( d < nd ) { nd = d; near = c; }
		}
		if( near == null || Math.abs(near.x - cosmo.x) < 40 ) return false;
		walkDir = if( near.x > cosmo.x ) 1 else -1;
		walkLeft = 30 + Std.random(40);
		stack = [];
		step = 6;
		return true;
	}

	// même déroulé que mod.ac.Move : un pas par image, pile envoyée à l'autre joueur
	static function walk() {
		var ox = cosmo.x;
		var oy = cosmo.y;
		stack.push(walkDir);
		cosmo.walk(walkDir);
		if( !cosmo.checkBalance() ) {
			MMApi.queueMessage(PlayStack(stack));
			MMApi.queueMessage(PlayJump(cosmo.ga, 1.5));
			step = 0;	// la main revient par Cosmo.giveHand -> afterShot
			return;
		}
		// bloqué, ou au bord du vide : on s'arrête là
		var stuck = (cosmo.x == ox && cosmo.y == oy);
		var dx = cosmo.x - ox, dy = cosmo.y - oy;
		var nearEdge = cosmo.y > Game.me.mapHeight - 40;
		if( --walkLeft <= 0 || stuck || nearEdge ) {
			MMApi.queueMessage(PlayStack(stack));
			step = 2;
			wait = 10;
			reSearch();
		}
	}

	static function reSearch() {
		initSearch();
	}

	static function fire() {
		var err = [0.09, 0.04, 0.012][LEVEL];
		if( err == null ) err = 0.04;
		var a = best.a + (Math.random() * 2 - 1) * err;
		var p = Math.max(0.1, Math.min(1, best.p + (Math.random() * 2 - 1) * err));
		if( DEBUG ) { a = best.a; p = best.p; MMApi.print("ia : prévu " + Std.string(if( best.type == 0 ) simMissile(a, p) else simLine(a))); }
		step = 4;
		if( best.type == 11 )
			MMApi.sendMessage(PlayShot(best.type, best.act, a));
		else
			MMApi.sendMessage(PlayShot(best.type, best.act, a, p));
	}

	// ------------------------------------------------------------------ simulation
	static function solid( x : Int, y : Int ) : Bool {
		if( y > Game.me.mapHeight ) return false;
		var px : Int = Game.me.misCol.mapBmp.getPixel32(x, y);
		return ((px >>> 24) & 0xFF) >= 50;
	}

	// même départ que Cosmo.newShot : à (ray cosmo + ray tir + 1) px de la tête
	static function start( a : Float, shotRay : Float ) {
		var d = cosmo.ray + shotRay + 1;
		return { x : Std.int(cosmo.x + cosmo.head.x + Math.cos(a) * d), y : Std.int(cosmo.y + cosmo.head.y + Math.sin(a) * d) };
	}

	static function simMissile( a : Float, pw : Float ) : {x:Int,y:Int} {
		var s = start(a, 6);
		var x : Float = s.x + 0.5;
		var y : Float = s.y + 0.5;
		if( solid(s.x, s.y) ) return { x : s.x, y : s.y };
		var vx = Math.cos(a) * pw * 30;
		var vy = Math.sin(a) * pw * 30;
		for( f in 0...400 ) {
			vx += Game.me.wind;
			vy += 0.3;
			var n = Std.int(Math.max(Math.abs(vx), Math.abs(vy))) + 1;
			for( i in 0...n ) {
				x += vx / n;
				y += vy / n;
				var ix = Math.floor(x), iy = Math.floor(y);
				if( solid(ix, iy) ) return { x : ix, y : iy };
			}
			if( y > Game.me.mapHeight + 30 ) return null;
		}
		return null;
	}

	static function simLine( a : Float ) : {x:Int,y:Int} {
		var s = start(a, 0);
		var x : Float = s.x + 0.5, y : Float = s.y + 0.5;
		var ca = Math.cos(a), sa = Math.sin(a);
		for( i in 0...500 ) {
			x += ca; y += sa;
			var ix = Math.floor(x), iy = Math.floor(y);
			if( solid(ix, iy) ) return { x : ix, y : iy };
			// le fusil touche les cosmos qu'il croise ? Non : il explose au premier obstacle,
			// on considère l'impact juste derrière un cosmo comme un coup au but.
			for( e in Game.me.cosmos ) {
				if( e.flMine || e == cosmo ) continue;
				var dx = e.x - ix, dy = e.y - 3 - iy;
				if( dx * dx + dy * dy < 25 ) return { x : ix, y : iy };
			}
		}
		return null;
	}

	// même formule que Game.rayDamage
	static function scoreAt( x : Int, y : Int, damage : Float, radius : Float ) : Float {
		var s = 0.0;
		for( c in Game.me.cosmos ) {
			var dx = c.x + Math.cos(c.ga) * 2 - x;
			var dy = c.y + Math.sin(c.ga) * 2 - y;
			var dist = Math.sqrt(dx * dx + dy * dy);
			if( dist >= radius ) continue;
			var coef = 1 - (dist - 6) / (radius + c.ray);
			if( coef > 1 ) coef = 1;
			if( coef < 0 ) coef = 0;
			var d = coef * damage;
			if( c.flMine ) s -= d * 1.6 + (if( d >= c.hp ) 60 else 0);
			else s += Math.min(d, c.hp) + (if( d >= c.hp ) 40 else 0);
		}
		// aucun dégât possible : on creuse vers l'adversaire le plus proche (jusqu'à 5 points)
		var near = 1e9;
		for( c in Game.me.cosmos ) {
			if( c.flMine ) continue;
			var dx = c.x - x, dy = c.y - y;
			var dist = Math.sqrt(dx * dx + dy * dy);
			if( dist < near ) near = dist;
		}
		if( near < 500 ) s += 5 * (1 - near / 500);
		return s;
	}
}
