/*
 * KotionTwin — adversaire ordinateur pour Bandas (absent du jeu d'origine, qui se jouait
 * uniquement en ligne à deux).
 *
 * Il tourne dans la copie du jeu du joueur 2 (FlashVar ai=1), cachée par la page hôte, et joue
 * avec les mêmes fonctions que la souris (Card.choose, Game.doMove) ou envoie les mêmes messages
 * qu'un humain (UseCard) : la copie du joueur 1 ne voit aucune différence.
 *
 * Il simule le plateau avec exactement les règles de Cell.move (ordre de parcours, poussées,
 * chutes, pierres, pièges) et de Game.checkBorder (le gâteau rétrécit), essaie chaque direction
 * et chaque biscuit utile (enclume, conversion, pétrification, pelle à tarte, solo, renforts,
 * double charge, relais, sieste) puis regarde la meilleure réponse de l'adversaire.
 * Il ne voit pas les pièges cachés de l'adversaire.
 *
 * Niveaux (FlashVar aiLevel) : 0 facile (un coup d'avance, du hasard, peu de biscuits),
 * 1 moyen (réponse de l'adversaire), 2 difficile (trois coups d'avance pour les meilleurs coups).
 */
import Common;

class AiBoard {
	public static var N = 7;
	public var st : Array<Int>;	// 0 libre, 1 occupé, 2 détruit, 3 piégé
	public var tm : Array<Int>;	// 0 Bananas, 1 Orange
	public var sn : Array<Bool>;	// pétrifié
	public var x0 : Int;
	public var x1 : Int;
	public var y0 : Int;
	public var y1 : Int;
	public var moved : Int;
	var mined : Array<Int>;

	public function new() {
		st = new Array();
		tm = new Array();
		sn = new Array();
		mined = new Array();
	}

	public function copy() : AiBoard {
		var b = new AiBoard();
		b.st = st.copy();
		b.tm = tm.copy();
		b.sn = sn.copy();
		b.x0 = x0; b.x1 = x1; b.y0 = y0; b.y1 = y1;
		return b;
	}

	// Cell.move
	function cellMove( x : Int, y : Int, d : Int, t : Int ) : Bool {
		var k = y * N + x;
		if( st[k] != 1 ) return true;
		if( sn[k] ) return false;
		if( t < 0 || tm[k] == t ) {
			var nx = x; var ny = y;
			if( d == 0 ) ny--; else if( d == 1 ) ny++; else if( d == 2 ) nx--; else nx++;
			if( nx < 0 || ny < 0 || nx >= N || ny >= N || st[ny * N + nx] == 2 ) {
				st[k] = 0;
				moved++;
			} else {
				var nk = ny * N + nx;
				if( st[nk] == 3 ) {
					mined.push(nk);
					st[k] = 0;
					moved++;
				} else {
					if( st[nk] == 1 && !cellMove(nx, ny, d, -1) ) return false;
					st[nk] = 1;
					tm[nk] = tm[k];
					sn[nk] = false;
					st[k] = 0;
					moved++;
				}
			}
		}
		return true;
	}

	// Game.onMessage(Move) : même ordre de parcours que le jeu
	public function move( d : Int, t : Int ) {
		mined = new Array();
		moved = 0;
		if( d == 1 ) {
			var i = N - 1;
			while( i >= 0 ) { for( j in 0...N ) cellMove(j, i, d, t); i--; }
		} else if( d == 3 ) {
			for( i in 0...N ) { var j = N - 1; while( j >= 0 ) { cellMove(j, i, d, t); j--; } }
		} else {
			for( i in 0...N ) for( j in 0...N ) cellMove(j, i, d, t);
		}
		for( k in mined ) st[k] = 2;
	}

	public function solo( x : Int, y : Int, d : Int, t : Int ) {
		mined = new Array();
		moved = 0;
		cellMove(x, y, d, t);
		for( k in mined ) st[k] = 2;
	}

	// nombre de fruits [bananas, orange, bananas pétrifiés, orange pétrifiés]
	public function counts() : Array<Int> {
		var c = [0, 0, 0, 0];
		for( k in 0...N * N ) if( st[k] == 1 ) {
			c[tm[k]]++;
			if( sn[k] ) c[tm[k] + 2]++;
		}
		return c;
	}

	// Game.checkVictory : -1 en cours, 0/1 équipe gagnante, 2 nul
	public function result() : Int {
		var c = counts();
		if( c[0] == 0 && c[1] == 0 ) return 2;
		if( c[0] == 0 ) return 1;
		if( c[1] == 0 ) return 0;
		if( c[0] == c[2] && c[1] == c[3] ) return 2;
		return -1;
	}

	function lineAlive( k0 : Int, step : Int ) : Bool {
		var k = k0;
		for( i in 0...N ) {
			if( st[k] == 1 && !sn[k] ) return true;
			k += step;
		}
		return false;
	}

	function kill( k0 : Int, step : Int ) {
		var k = k0;
		for( i in 0...N ) { st[k] = 2; k += step; }
	}

	// Game.checkBorder
	public function shrink() {
		while( y0 <= y1 && !lineAlive(y0 * N, 1) ) { kill(y0 * N, 1); y0++; }
		while( y1 >= y0 && !lineAlive(y1 * N, 1) ) { kill(y1 * N, 1); y1--; }
		while( x0 <= x1 && !lineAlive(x0, N) ) { kill(x0, N); x0++; }
		while( x1 >= x0 && !lineAlive(x1, N) ) { kill(x1, N); x1--; }
	}

	// fin d'animation : victoire, rétrécissement, victoire
	public function settle() : Int {
		var r = result();
		if( r >= 0 ) return r;
		shrink();
		return result();
	}
}

class Ai {

	public static var on : Bool = (Std.string(untyped flash.Lib._root.ai) == "1");
	static var LEVEL : Int = { var l = Std.parseInt(Std.string(untyped flash.Lib._root.aiLevel)); if( l == null ) 1 else l; };
	public static var DEBUG = (Std.string(untyped flash.Lib._root.aiDebug) == "1");

	static var DIRS = [Up, Down, Left, Right];
	static var N = 7;
	// numéros des biscuits (Card)
	static var ENCLUME = 0; static var CELERITE = 1; static var CONFISCATION = 2; static var RENFORT = 3;
	static var DESORDRE = 4; static var PETRIFICATION = 5; static var VACHETTE = 6; static var CONVERSION = 7;
	static var CHARGE = 8; static var ENTRACTE = 9; static var SOLO = 10; static var PIEGE = 11;
	// ordre de préférence au moment de choisir les biscuits
	static var DRAFT = [0, 7, 6, 8, 1, 5, 10, 3, 9, 4, 2, 11];

	static var wait : Int = 30;
	static var me : Int;	// mon équipe (0 Bananas, 1 Orange)

	public static function update( g : Game ) {
		if( !on ) return;
		if( MMApi.isMyTurn() != true ) { wait = 30; return; }
		if( g.cards == null || (untyped g.victorySent) ) return;
		if( g.anim.length > 0 || g.justSendMove || MMApi.busy() ) { if( wait < 12 ) wait = 12; return; }
		if( wait-- > 0 ) return;
		wait = 20;
		if( g.cards.length > 0 ) draft(g) else play(g);
	}

	// ------------------------------------------------------------------ choix des biscuits
	static function draft( g : Game ) {
		var best : Card = null;
		var bestRank = 999;
		for( c in g.cards ) {
			var r = if( LEVEL == 0 ) Std.random(12) else rank(c.type);
			if( r < bestRank ) { bestRank = r; best = c; }
		}
		if( best != null ) best.choose();
	}

	static function rank( t : Int ) : Int {
		for( i in 0...DRAFT.length ) if( DRAFT[i] == t ) return i;
		return 99;
	}

	// ------------------------------------------------------------------ partie
	static function board( g : Game ) : AiBoard {
		var b = new AiBoard();
		for( i in 0...N ) for( j in 0...N ) {
			var c = g.grid[i][j];
			var k = i * N + j;
			b.st[k] = switch( c.status ) { case Free: 0; case Used: 1; case Destroy: 2; case Mined: if( c.displayMine ) 3 else 0; };
			b.tm[k] = if( c.status == Used && c.fruit.team == Orange ) 1 else 0;
			b.sn[k] = (c.status == Used && c.fruit.stoned);
		}
		b.x0 = g.min_x; b.x1 = g.max_x; b.y0 = g.min_y; b.y1 = g.max_y;
		return b;
	}

	// note d'une position, du point de vue de l'équipe me
	static function evalBoard( b : AiBoard, r : Int ) : Float {
		if( r == me ) return 1000;
		if( r == 2 ) return 0;
		if( r >= 0 ) return -1000;
		var s = 0.0;
		for( i in 0...N ) for( j in 0...N ) {
			var k = i * N + j;
			if( b.st[k] != 1 ) continue;
			var v = if( b.sn[k] ) 6.0 else 10.0;
			// un fruit au bord du gâteau peut être poussé dehors
			if( !b.sn[k] && (i == b.y0 || i == b.y1 || j == b.x0 || j == b.x1) ) v -= 1.0;
			if( b.tm[k] == me ) s += v else s -= v;
		}
		return s;
	}

	// coup simple (ou doublé) de l'équipe t, puis fin d'animation ; renvoie le résultat
	static function doMoves( b : AiBoard, d : Int, t : Int, times : Int ) : Int {
		var r = -1;
		for( n in 0...times ) {
			b.move(d, t);
			r = b.settle();
			if( r >= 0 ) return r;
		}
		return r;
	}

	// valeur après la meilleure réponse de l'adversaire (et notre réplique au niveau difficile)
	static function reply( b : AiBoard, r : Int, depth : Int ) : Float {
		if( r >= 0 || depth == 0 ) return evalBoard(b, r);
		var worst = 99999.0;
		for( od in 0...4 ) {
			var b2 = b.copy();
			var r2 = doMoves(b2, od, 1 - me, 1);
			var v : Float;
			if( r2 >= 0 || depth == 1 ) v = evalBoard(b2, r2);
			else {
				v = -99999.0;
				for( md in 0...4 ) {
					var b3 = b2.copy();
					var r3 = doMoves(b3, md, me, 1);
					var v3 = reply(b3, r3, depth - 2);
					if( v3 > v ) v = v3;
				}
			}
			if( v < worst ) worst = v;
		}
		return worst;
	}

	static var cands : Array<{ v : Float, card : Card, x : Int, y : Int, d : Int, b : AiBoard, r : Int }>;

	static function add( card : Card, x : Int, y : Int, d : Int, b : AiBoard, r : Int ) {
		var depth = if( LEVEL == 0 ) 0 else 1;
		var v = reply(b, r, depth);
		if( LEVEL == 0 ) v += Std.random(16);
		else v += Std.random(100) / 100;
		// garder ses biscuits pour quand ils rapportent vraiment
		if( card != null ) v -= if( LEVEL == 0 ) 12 else 6;
		cands.push({ v : v, card : card, x : x, y : y, d : d, b : b, r : r });
	}

	// essaie les 4 directions après un biscuit (b déjà modifié)
	static function addMoves( card : Card, x : Int, y : Int, b : AiBoard, times : Int ) {
		for( d in 0...4 ) {
			var b2 = b.copy();
			var r = doMoves(b2, d, me, times);
			add(card, x, y, d, b2, r);
		}
	}

	static function play( g : Game ) {
		var t0 = flash.Lib.getTimer();
		me = if( g.myTeam == Bananas ) 0 else 1;
		var base = board(g);
		var opp = 1 - me;
		cands = new Array();
		var charged = (g.effect.charge == true);
		addMoves(null, 0, 0, base, if( charged ) 2 else 1);

		var cardsOk = !g.effect.oneUsed && g.effect.confiscation == null && g.effect.celerite == null
			&& !(LEVEL == 0 && Std.random(2) == 0);
		if( cardsOk ) {
			var seen = new Array();
			for( c in g.myCards ) {
				if( (untyped c.used) == true || (untyped c.mc) == null ) continue;
				if( seen[c.type] ) continue;	// deux biscuits identiques : un seul essai
				seen[c.type] = true;
				var t = c.type;
				if( t == ENCLUME || t == PETRIFICATION || t == CONVERSION ) {
					for( k in 0...N * N ) if( base.st[k] == 1 && base.tm[k] == opp ) {
						if( t == PETRIFICATION && base.sn[k] ) continue;
						var b = base.copy();
						if( t == ENCLUME ) b.st[k] = 2;
						else if( t == PETRIFICATION ) b.sn[k] = true;
						else { b.tm[k] = me; }
						var r = b.settle();
						if( r >= 0 ) add(c, k % N, Std.int(k / N), 0, b, r) else addMoves(c, k % N, Std.int(k / N), b, 1);
					}
				} else if( t == VACHETTE ) {
					for( x in base.x0...base.x1 + 1 ) {
						var b = base.copy();
						for( y in base.y0...base.y1 + 1 ) if( b.st[y * N + x] == 1 ) b.st[y * N + x] = 0;
						var r = b.settle();
						if( r >= 0 ) add(c, x, 0, 0, b, r) else addMoves(c, x, 0, b, 1);
					}
				} else if( t == SOLO ) {
					for( k in 0...N * N ) if( base.st[k] == 1 && base.tm[k] == me && !base.sn[k] ) {
						for( d in 0...4 ) {
							var b = base.copy();
							b.solo(k % N, Std.int(k / N), d, me);
							add(c, k % N, Std.int(k / N), d, b, b.settle());
						}
					}
				} else if( t == RENFORT ) {
					var rnd = Std.random(1000);
					var b = base.copy();
					var free = new Array();
					for( k in 0...N * N ) if( b.st[k] == 0 ) free.push(k);
					for( i in 0...3 ) {
						if( free.length == 0 ) break;
						var k = free.splice(rnd % free.length, 1)[0];
						b.st[k] = 1; b.tm[k] = me; b.sn[k] = false;
					}
					addMoves(c, rnd, 0, b, 1);
				} else if( t == CHARGE ) {
					addMoves(c, 0, 0, base, 2);
				} else if( t == CELERITE ) {
					// deux coups : on note le meilleur second coup
					for( d in 0...4 ) {
						var b = base.copy();
						var r = doMoves(b, d, me, 1);
						if( r >= 0 ) { add(c, 0, 0, d, b, r); continue; }
						var bestV = -99999.0;
						var bestB = b;
						for( d2 in 0...4 ) {
							var b2 = b.copy();
							var r2 = doMoves(b2, d2, me, 1);
							var v = evalBoard(b2, r2);
							if( v > bestV ) { bestV = v; bestB = b2; }
						}
						add(c, 0, 0, d, bestB, bestB.result());
					}
				} else if( t == ENTRACTE ) {
					// passer son tour, utile seulement quand tous les coups font perdre des fruits
					add(c, 0, 0, -1, base.copy(), -1);
				}
			}
		}

		cands.sort(function(a, b) { return if( a.v < b.v ) 1 else if( a.v > b.v ) -1 else 0; });
		// niveau difficile : on regarde plus loin pour les meilleurs coups
		if( LEVEL >= 2 ) {
			var n = if( cands.length < 4 ) cands.length else 4;
			for( i in 0...n ) {
				var c = cands[i];
				c.v = reply(c.b, c.r, 3) + Std.random(100) / 100 - (if( c.card != null ) 6 else 0);
			}
			var top = cands.slice(0, n);
			top.sort(function(a, b) { return if( a.v < b.v ) 1 else if( a.v > b.v ) -1 else 0; });
			cands = top;
		}
		var best = cands[0];
		if( DEBUG ) MMApi.print("ia " + cands.length + " coups en " + (flash.Lib.getTimer() - t0) + " ms : "
			+ (if( best.card == null ) "" else "biscuit " + best.card.type + " (" + best.x + "," + best.y + ") ") + "dir " + best.d + " note " + best.v);
		act(g, best);
	}

	static function act( g : Game, c : { v : Float, card : Card, x : Int, y : Int, d : Int, b : AiBoard, r : Int } ) {
		var card = c.card;
		if( card == null ) {
			(untyped g).doMove(DIRS[c.d]);
			return;
		}
		untyped card.used = true;
		g.effect.oneUsed = true;
		g.cardEndMyTurn();
		var t = card.type;
		if( t == CELERITE ) {
			g.effect.celerite = card;
			card.remove();
			(untyped g).doMove(DIRS[c.d]);
		} else if( t == ENTRACTE ) {
			MMApi.endTurn(UseCard(card.pos, null, null));
		} else if( t == RENFORT ) {
			MMApi.sendMessage(UseCard(card.pos, c.x, null));
		} else if( t == CHARGE ) {
			MMApi.sendMessage(UseCard(card.pos, null, null));
		} else if( t == VACHETTE ) {
			MMApi.sendMessage(UseCard(card.pos, c.x, null));
		} else {
			MMApi.sendMessage(UseCard(card.pos, c.x, c.y));
		}
		// le coup qui suit sera choisi à nouveau une fois le biscuit joué (plateau réel)
		wait = 15;
	}
}
