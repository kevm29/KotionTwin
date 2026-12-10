import Protocol;
import WorldData;

// Faux serveur d'Odyssey pour KotionTwin (le serveur d'origine manque dans l'archive).
// Compilé en JavaScript ; la page l'appelle via window.KtOdy. Le monde (mers, îles, lieux, PNJ) est
// RÉINVENTÉ et généré à partir d'une graine ; seules les données des héros, monstres et compétences
// viennent du jeu (extraites de game.swf, window.KtOdyData).

typedef Hero = {
	var id : Int;
	var type : String;
	var xp : Int;
	var skills : Array<String>;
	var knowledge : Int;
	var awakening : Int;
	var grid : Null<Int>;
	var specials : Array<String>;
	var team : Bool;
}

typedef FightInfo = {
	var fid : Int;
	var iid : Int;
	var pid : Int;
	var boss : Bool;
	var dif : Int;
	var monsters : Array<String>;
}

typedef State = {
	var v : Int;
	var seed : Int;
	var heroes : Array<Hero>;
	var nextId : Int;
	var gold : Int;
	var food : Int;
	var foodMax : Int;
	var potions : Int;
	var sea : Int;
	var unlocked : Int;
	var boat : { x : Int, y : Int, move : Int };
	var lastMove : Int;
	var used : Array<Array<Int>>;
	var visited : Array<Int>;
	var frags : Array<Int>;
	var cur : { iid : Int, pid : Int };
	var fight : FightInfo;
	var pending : String;
	var wind : Int;
	var fights : Int;
	var wins : Int;
	var score : Int;
	var won : Bool;
	var log : Array<String>;
}

typedef Isl = {
	var id : Int;
	var sea : Int;
	var x : Int;
	var y : Int;
	var w : Int;
	var h : Int;
	var name : String;
	var seed : Int;
	var tiles : Array<Int>;
	var kinds : Array<_PK>;
	var gen : Generator;
	var frag : Bool;
	var last : Bool;
	var order : Int;
}

class KtServer {

	public static inline var SEAS = 6;
	public static inline var SW = 12;
	public static inline var SH = 8;
	static var COLS = 3;
	static var START_XP = 12;
	static var MAX_TEAM = 3;

	static var SEA_NAMES = ["Mer du Destin", "Mer des Brumes", "Mer d'Hypérion", "Mer des Tritons", "Mer de Tartan", "Mer de Chronos"];
	static var ISLAND_NAMES = [
		["Île de l'Oracle", "Île Rékiphie", "Îlot de Minakton", "Île aux Épaves", "Île des Galupins", "Îlot Pétrel"],
		["Île Brumeuse", "Îlot de Kalyx", "Île des Ronces", "Île Sargasse", "Îlot du Phare", "Île Mélanthe"],
		["Île d'Hypérion", "Îlot Ardent", "Île des Statues", "Île Dorée", "Îlot de Sélos", "Île Cendrée"],
		["Île de Tristan", "Îlot des Coraux", "Île des Algues", "Île Nacrée", "Îlot de Thétis", "Île Écumante"],
		["Île de Tartan", "Îlot du Cyclope", "Île Fumante", "Île des Forges", "Îlot Noir", "Île des Titans"],
		["Île de Chronos", "Îlot du Sablier", "Île Oubliée", "Île des Âges", "Îlot d'Éon", "Île Ultime"],
	];
	static var BOSSES = ["BIG_SNAKE", "HYPERION_EMISSARY", "TRISTAN", "MINOTAUR", "TARTAR_CYCLOP", "KEVINATHAN"];
	static var FINAL_BOSS = "CHRONOS";
	static var FRAGS = [3, 3, 3, 3, 3, 1];

	static var S : State;
	static var DB : Dynamic;
	static var seaCache : IntHash<Array<Isl>>;
	static var texts : Hash<String>;

	// ------------------------------------------------------------------ outils

	static function db() : Dynamic {
		if( DB == null ) DB = untyped window.KtOdyData;
		return DB;
	}

	static function heroDb( type : String ) : Dynamic {
		var a : Array<Dynamic> = db().heroes;
		for( h in a ) if( h.id == type ) return h;
		return null;
	}

	static function skillDb( id : String ) : Dynamic {
		var a : Array<Dynamic> = db().skills;
		for( s in a ) if( s.id == id ) return s;
		return null;
	}

	static function monsterDb( id : String ) : Dynamic {
		var a : Array<Dynamic> = db().monsters;
		for( m in a ) if( m.id == id ) return m;
		return null;
	}

	static function heroName( type : String ) {
		return type;
	}

	public static function level( xp : Int ) : Int {
		return Std.int(Math.pow(xp, 1 / 2));
	}

	public static function xpFor( lvl : Int ) : Int {
		return lvl * lvl;
	}

	static function gridMax( h : Hero ) : Int {
		return (6 + h.knowledge) * (6 + h.awakening);
	}

	static function gridOf( h : Hero ) : Int {
		return h.grid == null ? gridMax(h) : h.grid;
	}

	static function esc( s : String ) {
		return StringTools.htmlEscape(s);
	}

	static function addLog( s : String ) {
		S.log.unshift(s);
		if( S.log.length > 30 ) S.log.pop();
	}

	// ------------------------------------------------------------------ monde

	static function seaPos( s : Int ) {
		var row = Std.int(s / COLS);
		var col = s % COLS;
		if( row % 2 == 1 ) col = COLS - 1 - col;
		return { x : col * SW, y : row * SH };
	}

	static function seaAt( cx : Int, cy : Int ) : Int {
		for( s in 0...SEAS ) {
			var p = seaPos(s);
			if( cx >= p.x && cy >= p.y && cx < p.x + SW && cy < p.y + SH ) return s;
		}
		return -1;
	}

	public static function islands( sea : Int ) : Array<Isl> {
		if( seaCache == null ) seaCache = new IntHash();
		var c = seaCache.get(sea);
		if( c != null ) return c;
		var g = new Generator(1, 1, S.seed * 7 + sea * 1013 + 1);
		var out : Array<Isl> = [];
		var occ = [];
		for( i in 0...SW * SH ) occ.push(false);
		var names = ISLAND_NAMES[sea];
		var count = names.length;
		var tries = 0;
		while( out.length < count && tries < 3000 ) {
			tries++;
			var w = 1 + (g.rnd(10) < 4 ? 1 : 0);
			var h = 1 + (g.rnd(10) < 4 ? 1 : 0);
			if( out.length == 0 ) { w = 2; h = 2; }
			var x = 1 + g.rnd(SW - w - 1);
			var y = 1 + g.rnd(SH - h - 1);
			if( out.length == 0 && sea == 0 ) { x = 2; y = 2; }
			var ok = true;
			for( dx in -1...w + 1 ) for( dy in -1...h + 1 ) {
				var xx = x + dx, yy = y + dy;
				if( xx >= 0 && yy >= 0 && xx < SW && yy < SH && occ[xx + yy * SW] ) ok = false;
			}
			if( !ok ) continue;
			for( dx in 0...w ) for( dy in 0...h ) occ[x + dx + (y + dy) * SW] = true;
			var id = sea * 10 + out.length;
			out.push({ id : id, sea : sea, x : x, y : y, w : w, h : h, name : names[out.length], seed : g.rnd(0x1000000),
				tiles : [g.rnd(6), g.rnd(14), g.rnd(14)], kinds : null, gen : null, frag : false, last : false, order : out.length });
		}
		// îles à fragment de carte : les plus éloignées du départ
		var fr = FRAGS[sea];
		var sorted = out.copy();
		sorted.sort(function(a, b) return (b.x + b.y) - (a.x + a.y));
		for( i in 0...fr ) sorted[i].frag = true;
		if( sea == SEAS - 1 ) sorted[0].last = true;
		for( i in out ) buildIsland(i);
		seaCache.set(sea, out);
		return out;
	}

	static function buildIsland( i : Isl ) {
		var g = new Generator(i.w * Const.ISIZE, i.h * Const.ISIZE, i.seed);
		var area = i.w * i.h;
		var n = (area == 1 ? 6 : 5 + area * 2) + g.rnd(2);
		var kinds : Array<_PK> = [PPort];
		var others : Array<_PK> = [];
		var nm = Std.int((n - 1) * 0.45);
		for( k in 0...nm ) others.push(PMonsters);
		others.push(PGold(g.rnd(3)));
		if( area > 1 ) others.push(PGold(g.rnd(3)));
		others.push(g.rnd(2) == 0 ? PInn : PFountain);
		if( g.rnd(3) == 0 || i.order == 1 ) others.push(PMerchant);
		if( g.rnd(4) == 0 ) others.push(PShrine);
		if( g.rnd(4) == 0 ) others.push(PLibrary);
		if( g.rnd(3) == 0 || (i.sea == 0 && i.order < 3) ) others.push(PPnj("hero"));
		others.push(PRumor(g.rnd(1000)));
		if( g.rnd(2) == 0 ) others.push(PObject(g.rnd(2) == 0 ? "potion" : "food"));
		while( others.length < n - 1 - (i.frag ? 1 : 0) ) others.push(g.rnd(3) == 0 ? PEmpty : PMonsters);
		// mélange
		for( k in 0...others.length ) {
			var j = g.rnd(others.length);
			var t = others[k]; others[k] = others[j]; others[j] = t;
		}
		for( o in others ) kinds.push(o);
		if( i.frag ) kinds.push(PBoss(i.last ? FINAL_BOSS : BOSSES[i.sea]));
		if( i.sea == 0 && i.order == 0 ) kinds[1] = PPnj("oracle");
		var tries = 0;
		while( !g.generate(kinds) ) {
			tries++;
			if( tries > 30 ) {
				kinds.splice(kinds.length - 2, 1);
				tries = 0;
			}
		}
		// le boss : le plus loin du port
		i.gen = g;
		i.kinds = kinds;
	}

	static function getIsland( iid : Int ) : Isl {
		for( i in islands(Std.int(iid / 10)) ) if( i.id == iid ) return i;
		return null;
	}

	static function usedBits( iid : Int ) : Bits {
		var a = S.used[iid];
		if( a == null ) { a = []; S.used[iid] = a; }
		return untyped new Bits(a);
	}

	static function isVisited( iid : Int ) {
		for( v in S.visited ) if( v == iid ) return true;
		return false;
	}

	static function isCleared( i : Isl, pid : Int, used : Bits ) {
		if( pid == 0 ) return true;
		return used.get(pid);
	}

	static function openSegs( i : Isl, used : Bits ) : Bits {
		var b = new Bits();
		var segs = i.gen.segs;
		var n = Std.int(segs.length / 3);
		for( s in 0...n ) {
			var a = segs[s * 3], c = segs[s * 3 + 1];
			if( isCleared(i, a, used) || isCleared(i, c, used) ) b.set(s);
		}
		return b;
	}

	static function islandState( i : Isl ) : IslandState {
		if( !isVisited(i.id) ) return SEFree;
		var used = usedBits(i.id);
		for( p in 1...i.gen.pts.length ) if( !used.get(p) ) return SEExplored;
		return SECompleted;
	}

	static function mapIsland( i : Isl ) : MapIsland {
		var mi : MapIsland = { x : i.x, y : i.y, w : i.w, h : i.h, e : islandState(i), id : i.id, name : i.name,
			bmp : null, segs : null, pts : null, tiles : i.tiles, seed : i.seed };
		i.gen.saveTo(mi);
		return mi;
	}

	static function mapSea( s : Int ) : MapSea {
		var p = seaPos(s);
		var l = new List();
		for( i in islands(s) ) l.add(mapIsland(i));
		return { id : s, x : p.x, y : p.y, w : SW, h : SH, il : l, name : SEA_NAMES[s] };
	}

	static function current() : MapCurrent {
		if( S.cur == null ) return null;
		var i = getIsland(S.cur.iid);
		var used = usedBits(i.id);
		return { iid : i.id, pid : S.cur.pid, segs : openSegs(i, used), pts : used.copy(), e : islandState(i) };
	}

	static function target() {
		var best = null, bd = 1e9;
		var bx = S.boat.x / Const.BSIZE, by = S.boat.y / Const.BSIZE;
		var sp = seaPos(S.sea);
		for( i in islands(S.sea) ) {
			if( !i.frag || islandState(i) == SECompleted ) continue;
			var used = usedBits(i.id);
			if( used.get(i.kinds.length - 1) ) continue;
			var cx = sp.x + i.x + i.w * 0.5, cy = sp.y + i.y + i.h * 0.5;
			var d = (cx - bx) * (cx - bx) + (cy - by) * (cy - by);
			if( d < bd ) { bd = d; best = { x : Std.int(cx * 2), y : Std.int(cy * 2) }; }
		}
		return best;
	}

	// ------------------------------------------------------------------ état

	public static function newGame( type : String, seed : Int ) {
		seaCache = null;
		var p = seaPos(0);
		S = {
			v : 1, seed : seed, heroes : [], nextId : 1, gold : 30, food : 20, foodMax : 20, potions : 2,
			sea : 0, unlocked : 0, boat : { x : (p.x + 6) * Const.BSIZE, y : (p.y + 5) * Const.BSIZE, move : 0 }, lastMove : 0,
			used : [], visited : [], frags : [0, 0, 0, 0, 0, 0], cur : null, fight : null, pending : null,
			wind : 2, fights : 0, wins : 0, score : 0, won : false, log : [],
		};
		addHero(type, START_XP);
		addLog("Votre aventure commence en " + SEA_NAMES[0] + ".");
	}

	static function addHero( type : String, xp : Int ) : Hero {
		var h : Hero = { id : S.nextId++, type : type, xp : xp, skills : [], knowledge : 0, awakening : 0, grid : null, specials : null, team : teamCount() < MAX_TEAM };
		S.heroes.push(h);
		return h;
	}

	static function teamCount() {
		var n = 0;
		for( h in S.heroes ) if( h.team ) n++;
		return n;
	}

	static function team() : Array<Hero> {
		var a = [];
		for( h in S.heroes ) if( h.team ) a.push(h);
		return a;
	}

	static function fighters() : Array<Hero> {
		var a = [];
		for( h in team() ) if( gridOf(h) > 0 ) a.push(h);
		return a;
	}

	public static function load( s : String ) : Bool {
		seaCache = null;
		if( s == null || s == "" ) return false;
		var st : State = haxe.Unserializer.run(s);
		if( st == null || st.v != 1 ) return false;
		S = st;
		if( S.fight != null ) {
			// combat interrompu (page fermée) : considéré comme une fuite
			S.fight = null;
		}
		return true;
	}

	public static function save() : String {
		return haxe.Serializer.run(S);
	}

	// ------------------------------------------------------------------ textes

	static function initTexts() {
		if( texts != null ) return texts;
		texts = new Hash();
		var t = [
			"t_potion", "Potions de runes : cliquez pour en boire une (rend toutes ses runes à un héros).",
			"t_food", "Vivres : la navigation consomme des rations. Sans vivres, vos héros s'affaiblissent.",
			"t_gold", "Or : trouvé sur les îles et sur les monstres vaincus.",
			"t_maps", "Fragments de carte de cette mer : réunissez-les tous pour passer à la mer suivante.",
			"t_compass", "Fragments de carte supplémentaires.",
			"loading", "Chargement du combat…",
			"saving", "Enregistrement…",
			"fight_heal", "<span class='info'>Combat en cours. Vos runes s'épuisent ? <a href='#' data-act='runes'>Boire une potion de runes</a></span>",
			"runes_turn", "Attendez votre tour pour boire une potion.",
			"runes_cancel", "Impossible de boire une potion maintenant.",
			"err_init_fight", "Le combat n'a pas pu démarrer : ::e::",
			"buy", "Acheter", "cancel", "Annuler", "confirm", "Valider", "yes", "Oui", "no", "Non",
			"img", "img/",
		];
		var k = 0;
		while( k < t.length ) { texts.set(t[k], t[k + 1]); k += 2; }
		return texts;
	}

	// ------------------------------------------------------------------ init / actions

	public static function init() : String {
		var sea = mapSea(S.sea);
		var cur = current();
		S.wind = Std.random(8);
		var init : MapInit = {
			adm : false,
			boat : { x : S.boat.x, y : S.boat.y, speed : 1, move : S.boat.move },
			cli : "swf/game.swf",
			cur : cur,
			infos : infos(),
			target : target(),
			load : "kt",
			sea : sea,
			texts : initTexts(),
		};
		return haxe.Serializer.run(init);
	}

	static function infos( ?popGold : Null<Int> ) : MapInfos {
		return {
			wind : S.wind, tokens : S.potions, potions : S.potions, menuHtml : menu(),
			mapMax : FRAGS[S.sea], map : S.frags[S.sea], gold : S.gold, food : S.food, foodMax : S.foodMax, popGold : popGold,
		};
	}

	static function refresh( ?popGold : Null<Int> ) {
		return RRefresh(infos(popGold));
	}

	public static function action( s : String ) : String {
		var a : Act = haxe.Unserializer.run(s);
		var r = doAction(a);
		return haxe.Serializer.run(r);
	}

	static function doAction( a : Act ) : Result {
		switch( a ) {
		case AMoveTo(x, y, move):
			return RMove(moveBoat(x, y, move));
		case ALoad(x, y, move):
			return changeSea(x, y, move);
		case ARequestDebark(iid):
			var i = getIsland(iid);
			S.pending = "debark:" + iid;
			return RMulti([refresh(), RRunAction("debark")]);
		case ASelectIsland(x, y, move, iid):
			moveBoat(x, y, move);
			return debark(iid);
		case AMoveToPlaces(pl):
			return movePlaces(pl);
		case AAction(act, param):
			return placeAction(act, param);
		case AUsePotion(hid):
			return usePotion(hid);
		case AReloadActions:
			return refresh();
		case AHealRunes(fid):
			if( S.fight == null || S.fight.fid != fid || S.potions <= 0 )
				return RMessage("potion", "Vous n'avez plus de potion de runes.");
			S.potions--;
			return RMulti([RHealGame(fid, S.potions), refresh()]);
		case AEndFight(fid, data):
			return endFight(fid, data);
		case ALogError(fid, msg):
			S.fight = null;
			return refresh();
		}
	}

	// ------------------------------------------------------------------ navigation

	static function moveBoat( x : Int, y : Int, move : Int ) {
		S.boat = { x : x, y : y, move : move };
		var rations = Std.int(move / Const.FOOD_DIST) - Std.int(S.lastMove / Const.FOOD_DIST);
		if( move < S.lastMove ) rations = 0;
		S.lastMove = move;
		var used = 0;
		for( k in 0...rations ) {
			if( S.food > 0 ) { S.food--; used++; }
			else hunger();
		}
		return { used : used, food : S.food, max : S.foodMax, dist : 0 };
	}

	static function hunger() {
		for( h in team() ) {
			var g = gridOf(h);
			var loss = Std.int(gridMax(h) / 10);
			if( g - loss < 1 ) loss = g - 1;
			if( loss > 0 ) h.grid = g - loss;
		}
		addLog("Plus de vivres : vos héros s'affaiblissent !");
	}

	static function changeSea( x : Int, y : Int, move : Int ) : Result {
		moveBoat(x, y, move);
		var cx = Math.floor(x / Const.BSIZE), cy = Math.floor(y / Const.BSIZE);
		var s = seaAt(cx, cy);
		if( s < 0 || s == S.sea )
			return RMulti([RSea(null), RMessage("sail", "Au-delà s'étend la mer de Nuages infinie. Mieux vaut ne pas s'y perdre.")]);
		if( s > S.unlocked ) {
			var need = FRAGS[S.sea] - S.frags[S.sea];
			var txt = s == S.sea + 1
				? "Le brouillard est trop épais pour s'aventurer en " + SEA_NAMES[s] + ". Il vous manque encore " + need + " fragment" + (need > 1 ? "s" : "") + " de carte de " + SEA_NAMES[S.sea] + "."
				: "Ces eaux vous sont encore inconnues.";
			return RMulti([RSea(null), RMessage("hmap", txt)]);
		}
		S.sea = s;
		S.wind = Std.random(8);
		addLog("Vous entrez en " + SEA_NAMES[s] + ".");
		return RMulti([RSea(mapSea(s)), refresh()]);
	}

	static function debark( iid : Int ) : Result {
		var i = getIsland(iid);
		if( i == null ) return refresh();
		S.pending = null;
		var first = !isVisited(iid);
		if( first ) S.visited.push(iid);
		S.cur = { iid : iid, pid : 0 };
		var r = [RMap(current()), refresh()];
		if( first ) {
			addLog("Vous débarquez sur " + i.name + ".");
			if( i.sea == 0 && i.order == 0 && S.wins == 0 )
				r.push(RDialog(oracleIntro()));
		}
		return RMulti(r);
	}

	static function leave() : Result {
		S.cur = null;
		S.pending = null;
		return RMulti([RMap(null), refresh()]);
	}

	// ------------------------------------------------------------------ île

	static function curIsland() : Isl {
		return S.cur == null ? null : getIsland(S.cur.iid);
	}

	static function movePlaces( pl : Array<Int> ) : Result {
		var i = curIsland();
		if( i == null ) return refresh();
		var used = usedBits(i.id);
		var open = openSegs(i, used);
		var pos = S.cur.pid;
		for( p in pl ) {
			if( !linked(i, open, pos, p) ) break;
			pos = p;
		}
		S.cur.pid = pos;
		S.pending = null;
		return arrive(i);
	}

	static function linked( i : Isl, open : Bits, a : Int, b : Int ) {
		if( a == b ) return true;
		var segs = i.gen.segs;
		for( s in 0...Std.int(segs.length / 3) )
			if( open.get(s) && ((segs[s * 3] == a && segs[s * 3 + 1] == b) || (segs[s * 3] == b && segs[s * 3 + 1] == a)) )
				return true;
		return false;
	}

	// arrivée sur un lieu : effets automatiques
	static function arrive( i : Isl ) : Result {
		var pid = S.cur.pid;
		var used = usedBits(i.id);
		var k = i.kinds[pid];
		var r : Array<Result> = [];
		var pop : Null<Int> = null;
		if( !used.get(pid) && pid > 0 ) {
			switch( k ) {
			case PGold(n):
				var g = (n + 1) * (8 + 6 * i.sea) + Std.random(5);
				S.gold += g;
				pop = g;
				used.set(pid);
				addLog("Vous trouvez " + g + " pièces d'or.");
			case PEmpty:
				used.set(pid);
			case PObject(o):
				used.set(pid);
				if( o == "potion" ) {
					S.potions++;
					r.push(RMessage("potion", "Vous trouvez une potion de runes !"));
				} else {
					S.food = S.foodMax;
					r.push(RMessage("food", "Vous trouvez une réserve de vivres : vos cales sont pleines."));
				}
			case PRumor(n):
				used.set(pid);
				r.push(RDialog(rumor(i, n)));
			case PPnj(p):
				if( p == "oracle" ) {
					used.set(pid);
					r.push(RDialog(oracleTalk()));
				} else {
					var rec = recruit(i);
					used.set(pid);
					if( rec != null ) r.push(rec);
				}
			case PInn, PFountain, PMerchant, PShrine, PLibrary:
				// action à choisir dans le menu ; le lieu reste disponible
				if( k == PFountain || k == PShrine || k == PLibrary ) { } else used.set(pid);
			default:
			}
		}
		r.unshift(RMap(current()));
		r.push(refresh(pop));
		return RMulti(r);
	}

	static function placeAction( act : String, param : String ) : Result {
		if( act == null && S.pending != null ) return pendingAnswer(param);
		if( act == "debark" ) {
			if( S.pending != null && S.pending.substr(0, 7) == "debark:" ) return debark(Std.parseInt(S.pending.substr(7)));
			return refresh();
		}
		var i = curIsland();
		if( i == null ) return refresh();
		var pid = S.cur.pid;
		var used = usedBits(i.id);
		var k = i.kinds[pid];
		switch( act ) {
		case "leave":
			return leave();
		case "fight", "hunt":
			return startFight(i, pid);
		case "inn":
			var price = innPrice();
			if( S.gold < price ) return RMessage("gold", "L'aubergiste vous regarde de travers : il faut " + price + " pièces d'or.");
			S.gold -= price;
			healAll(1.0);
			return RMulti([RHeal, RMessage("sleep", "Une bonne nuit à l'auberge : vos héros récupèrent toutes leurs runes."), refresh()]);
		case "rest":
			if( S.food >= 3 ) S.food -= 3
			else if( fighters().length > 0 ) return RMessage("food", "Il faut 3 rations pour camper.");
			healAll(0.35);
			return RMulti([RHeal, RMessage("sleep", "Vous campez au port : vos héros récupèrent un peu de leurs runes."), refresh()]);
		case "fountain":
			if( used.get(pid) ) return refresh();
			used.set(pid);
			healAll(0.6);
			return RMulti([RHeal, RMessage("heal", "L'eau de la fontaine est fraîche et revigorante."), RMap(current()), refresh()]);
		case "food":
			var n = S.foodMax - S.food;
			var price = n * 2;
			if( n <= 0 ) return RMessage("food", "Vos cales sont déjà pleines.");
			if( S.gold < price ) {
				n = Std.int(S.gold / 2);
				price = n * 2;
			}
			if( n <= 0 ) return RMessage("gold", "Vous n'avez pas assez d'or.");
			S.gold -= price;
			S.food += n;
			return RMulti([RMessage("food", "Vous achetez " + n + " rations pour " + price + " pièces d'or."), refresh()]);
		case "potion":
			var price = potionPrice();
			if( S.gold < price ) return RMessage("gold", "Une potion coûte " + price + " pièces d'or.");
			S.gold -= price;
			S.potions++;
			return RMulti([RMessage("potion", "Vous achetez une potion de runes."), refresh()]);
		case "hold":
			var price = 40 + 20 * S.sea;
			if( S.gold < price ) return RMessage("gold", "Agrandir la cale coûte " + price + " pièces d'or.");
			S.gold -= price;
			S.foodMax += 5;
			return RMulti([RMessage("food", "Votre cale peut maintenant contenir " + S.foodMax + " rations."), refresh()]);
		case "shrine", "library":
			if( used.get(pid) ) return refresh();
			S.pending = act + ":" + i.id + ":" + pid;
			var hl = [];
			for( h in S.heroes ) {
				if( act == "shrine" && h.awakening >= 15 ) continue;
				if( act == "library" && h.knowledge >= 12 ) continue;
				hl.push({ id : h.id, name : h.type, frame : h.type.toLowerCase() });
			}
			if( hl.length == 0 ) return RMessage(act, "Aucun de vos héros ne peut plus en profiter.");
			while( hl.length > 3 ) hl.pop();
			var txt = act == "shrine"
				? "Le sanctuaire éveille l'esprit d'un héros : sa grille gagne une ligne. Qui doit prier ?"
				: "Les grimoires de la bibliothèque enrichissent la connaissance d'un héros : sa grille gagne une colonne. Qui doit étudier ?";
			return RSelectHero(txt, hl, false);
		}
		return refresh();
	}

	static function pendingAnswer( param : String ) : Result {
		var p = S.pending.split(":");
		S.pending = null;
		if( param == null || param == "no" ) return refresh();
		if( p[0] == "shrine" || p[0] == "library" ) {
			var hid = Std.parseInt(param.substr(2));
			var h = null;
			for( x in S.heroes ) if( x.id == hid ) h = x;
			if( h == null ) return refresh();
			var iid = Std.parseInt(p[1]), pid = Std.parseInt(p[2]);
			usedBits(iid).set(pid);
			if( p[0] == "shrine" ) h.awakening++ else h.knowledge++;
			h.grid = null;
			h.specials = null;
			addLog(h.type + (p[0] == "shrine" ? " gagne un point d'éveil." : " gagne un point de connaissance."));
			return RMulti([RMessage(p[0] == "shrine" ? "shrine" : "library", h.type + (p[0] == "shrine" ? " sent son esprit s'éveiller : grille plus haute !" : " a beaucoup appris : grille plus large !")), RMap(current()), refresh()]);
		}
		return refresh();
	}

	static function innPrice() return 10 + 8 * S.sea
	static function potionPrice() return 25 + 10 * S.sea

	static function healAll( f : Float ) {
		for( h in S.heroes ) {
			var m = gridMax(h);
			var g = gridOf(h) + Math.ceil(m * f);
			if( g >= m ) { h.grid = null; h.specials = null; } else h.grid = g;
		}
	}

	static function usePotion( hid : Null<Int> ) : Result {
		if( S.potions <= 0 ) return RMessage("potion", "Vous n'avez pas de potion de runes.");
		if( hid == null ) {
			var hl = [];
			for( h in team() ) hl.push({ id : h.id, name : h.type, frame : h.type.toLowerCase() });
			return RSelectHero("Quel héros doit boire la potion de runes ?", hl, true);
		}
		for( h in S.heroes ) if( h.id == hid ) {
			S.potions--;
			h.grid = null;
			h.specials = null;
			return RMulti([RMessage("potion", h.type + " retrouve toutes ses runes."), refresh()]);
		}
		return refresh();
	}

	// ------------------------------------------------------------------ PNJ

	static function oracleIntro() : DialogInfos {
		return { id : "oracle", name : "L'Oracle", skin : Type.enumIndex(KSpecial), flags : [],
			texts : [
				"Bienvenue, voyageur. Les dieux de l'Olympe t'ont mené jusqu'à mon île, au milieu de la mer de Nuages.",
				"Six mers s'étendent devant toi. Dans chacune, des fragments de carte sont gardés par de terribles créatures.",
				"Réunis-les pour percer le brouillard qui mène à la mer suivante. Au bout du voyage, Chronatorgh t'attend.",
				"Parcours les chemins de chaque île : combats les monstres pour ouvrir la route, ramasse l'or, et repose-toi à l'auberge.",
			] };
	}

	static function oracleTalk() : DialogInfos {
		return { id : "oracle", name : "L'Oracle", skin : Type.enumIndex(KSpecial), flags : [],
			texts : [
				"Je te conseille de te rendre au plus vite sur l'île aux Épaves, les courants y ramènent souvent de nombreux trésors.",
				"Et n'oublie pas : un héros sans runes ne peut plus combattre. Les potions de runes sont précieuses.",
			] };
	}

	static var RUMORS = [
		"On raconte que la boussole indique toujours l'île où dort le prochain fragment de carte.",
		"Les sanctuaires éveillent l'esprit des héros. Plus de lignes dans la grille, plus de puissance !",
		"Un marchand ambulant vend des potions de runes à prix d'or. Elles valent bien leur prix.",
		"Le vent souffle dans une direction différente chaque jour : naviguer contre lui consomme plus de vivres.",
		"Les bibliothèques renferment des grimoires qui élargissent la grille d'un héros.",
		"Certains héros errent sur les îles, en quête d'un capitaine. Peut-être accepteront-ils de vous suivre ?",
		"Le seigneur cobra garde jalousement un fragment de carte de la mer du Destin.",
		"Chronatorgh, maître du temps, attend les aventuriers au bout de la sixième mer.",
		"Les monstres des mers lointaines sont bien plus coriaces : renforcez votre équipage avant de partir.",
	];

	static function rumor( i : Isl, n : Int ) : DialogInfos {
		var skins = [KOld, KMan, KWomen, KBoy, KGirl, KMonk];
		var names = ["Un vieux pêcheur", "Un marin", "Une voyageuse", "Un mousse", "Une petite fille", "Un moine"];
		var k = n % skins.length;
		return { id : "pnj" + i.id + "_" + n, name : names[k], skin : Type.enumIndex(skins[k]), flags : [],
			texts : [RUMORS[n % RUMORS.length]] };
	}

	static function recruit( i : Isl ) : Result {
		var all : Array<Dynamic> = db().heroes;
		var free = [];
		for( h in all ) {
			var have = false;
			for( x in S.heroes ) if( x.type == h.id ) have = true;
			if( !have ) free.push(h.id);
		}
		if( free.length == 0 ) return null;
		var type : String = free[(i.seed + i.id) % free.length];
		var xp = 0;
		for( h in S.heroes ) if( h.xp > xp ) xp = h.xp;
		var h = addHero(type, Std.int(Math.max(START_XP, xp * 0.8)));
		addLog(type + " rejoint votre équipage.");
		var txt = h.team ? "Il rejoint immédiatement votre équipe de combat." : "Votre équipe de combat est complète (3 héros) : vous pourrez l'y placer depuis la liste des héros.";
		return RDialog({ id : type.toLowerCase(), name : type, skin : Type.enumIndex(KSpecial), flags : [],
			texts : ["Un capitaine ! Enfin ! Je m'appelle " + type + " et je cherchais un navire pour quitter cette île.", "Je me joins à vous. " + txt] });
	}

	// ------------------------------------------------------------------ combats

	static function difficulty( i : Isl, pid : Int ) : Int {
		var p = i.gen.pts[pid], port = i.gen.pts[0];
		var d = (p.x > port.x ? p.x - port.x : port.x - p.x) + (p.y > port.y ? p.y - port.y : port.y - p.y);
		return 1 + i.sea * 4 + Std.int(i.order * 0.6) + Std.int(d / 10);
	}

	static function pickMonsters( dif : Int, seed : Int ) : Array<String> {
		var g = new Generator(1, 1, seed);
		var all : Array<Dynamic> = db().monsters;
		var pool = [];
		var cap = Std.int(Math.max(10, dif * 7));
		for( m in all ) {
			var l : Int = m.lvl;
			if( l >= 100 ) continue;
			var isBoss = false;
			for( b in BOSSES ) if( b == m.id ) isBoss = true;
			if( isBoss ) continue;
			if( l <= cap ) pool.push(m);
		}
		var budget = dif * 10;
		var out = [];
		var tries = 0;
		while( budget > 0 && out.length < 6 && tries++ < 200 ) {
			var m = pool[g.rnd(pool.length)];
			var l : Int = m.lvl;
			if( budget - l < -5 ) continue;
			out.push(m.id);
			budget -= l;
		}
		if( out.length == 0 ) out.push("BLOB");
		return out;
	}

	static function startFight( i : Isl, pid : Int ) : Result {
		var used = usedBits(i.id);
		var k = i.kinds[pid];
		var boss = null;
		switch( k ) {
		case PMonsters:
			if( used.get(pid) ) return refresh();
		case PBoss(m):
			if( used.get(pid) ) return refresh();
			boss = m;
		default:
			return refresh();
		}
		var f = fighters();
		if( f.length == 0 ) return RMessage("death", "Tous vos héros sont épuisés. Reposez-vous à l'auberge, au port, ou buvez une potion de runes.");
		var dif = difficulty(i, pid);
		var mons = pickMonsters(boss == null ? dif : Std.int(dif * 0.5), i.seed + pid * 31 + S.fights);
		if( boss != null ) {
			if( boss == FINAL_BOSS ) mons = [];
			mons.push(boss);
		}
		S.fights++;
		S.fight = { fid : S.fights, iid : i.id, pid : pid, boss : boss != null, dif : dif + (boss != null ? 5 : 0), monsters : mons };
		var hs = [];
		for( h in f ) hs.push({ type : h.type, id : h.id, name : null, skills : h.skills, knowledge : h.knowledge, awakening : h.awakening, grid : h.grid, specials : h.specials });
		var g = new Generator(1, 1, i.seed + pid);
		var spec = { heroes : hs, monsters : mons, tuto : false,
			loc : { wid : (i.sea * 2 + g.rnd(3)) % 14, bg : g.rnd(5), mood : g.rnd(5), colorSet : g.rnd(5), seed : g.rnd(10000) } };
		return RMulti([RFight(S.fight.fid, haxe.Serializer.run(spec)), refresh()]);
	}

	static function endFight( fid : Int, data : String ) : Result {
		var f = S.fight;
		if( f == null || f.fid != fid ) return RMulti([RMap(current()), refresh()]);
		S.fight = null;
		var gc : Dynamic = null;
		try gc = haxe.Unserializer.run(data) catch( e : Dynamic ) gc = null;
		var win = false;
		var st : Array<Dynamic> = null;
		if( gc != null ) {
			win = gc._w == true || gc.w == true;
			st = gc._st != null ? gc._st : gc.st;
		}
		// runes restantes
		if( st != null )
			for( o in st ) {
				var hid : Int = o._id != null ? o._id : o.id;
				var g : Int = o._g != null ? o._g : o.g;
				for( h in S.heroes ) if( h.id == hid ) {
					h.grid = g;
					var sp : Array<Dynamic> = o._s != null ? o._s : o.s;
					var a : Array<String> = [];
					if( sp != null ) for( x in sp ) a.push(Std.string(x));
					h.specials = a;
				}
			}
		var i = getIsland(f.iid);
		var r : Array<Result> = [];
		if( win ) {
			S.wins++;
			usedBits(i.id).set(f.pid);
			// expérience
			var t = team();
			var xp = Math.ceil(f.dif / Math.max(1, t.length)) + (f.boss ? f.dif : 0);
			var gold = f.dif * 2 + Std.random(f.dif + 1);
			S.gold += gold;
			S.score += f.dif * 10;
			var ups = [];
			for( h in t ) {
				var old = level(h.xp);
				h.xp += xp;
				if( level(h.xp) > old ) ups.push(h.type + " passe au niveau " + level(h.xp));
			}
			addLog("Victoire ! +" + xp + " XP, +" + gold + " or.");
			var msg = "Victoire ! Chaque héros gagne " + xp + " points d'expérience et vous ramassez " + gold + " pièces d'or.";
			if( ups.length > 0 ) msg += "<br/>" + ups.join(", ") + " : de nouvelles compétences sont disponibles !";
			r.push(RMessage("fight", msg));
			if( f.boss ) {
				if( i.last ) {
					S.won = true;
					S.score += 5000;
					r.push(RWin(winInfos()));
				} else {
					S.frags[i.sea]++;
					S.score += 500;
					var need = FRAGS[i.sea] - S.frags[i.sea];
					var txt = "Le gardien est vaincu ! Vous récupérez un fragment de carte de " + SEA_NAMES[i.sea] + ".";
					if( need > 0 ) txt += " Encore " + need + " à trouver."
					else {
						if( S.unlocked < i.sea + 1 ) S.unlocked = i.sea + 1;
						txt += " La carte est complète : la route vers " + SEA_NAMES[i.sea + 1] + " est ouverte !";
					}
					addLog(txt);
					r.push(RMessage("map", txt));
				}
			}
		} else {
			addLog("Défaite face aux monstres.");
			r.push(RMessage("death", "Vos héros battent en retraite… Reposez-vous avant de retenter votre chance."));
		}
		r.unshift(RMap(current()));
		r.push(refresh());
		return RMulti(r);
	}

	static function winInfos() : WinInfos {
		var heroes = [];
		for( h in S.heroes ) heroes.push({ id : h.type.toLowerCase(), name : h.type, level : level(h.xp) });
		return {
			texts : [
				"Chronatorgh est vaincu ! Le temps reprend son cours sur la mer de Nuages.",
				"Votre équipage",
				"Niveau",
				"Votre voyage",
				"Remerciements",
				"Jeu original|Motion Twin (Muxxu, 2011)",
				"Version solo|KotionTwin",
				"Merci d'avoir joué !",
				"Votre score : " + S.score,
				"Vous pouvez continuer à explorer|ou recommencer une nouvelle aventure",
				"Odyssey",
				"Cliquez pour continuer",
			],
			pnjs : [{ id : "oracle", name : "L'Oracle", skin : Type.enumIndex(KSpecial) }],
			heroes : heroes,
			stats : [S.fights + " combats, " + S.wins + " victoires", S.visited.length + " îles visitées"],
		};
	}

	// ------------------------------------------------------------------ menu (HTML)

	static function btn( act : String, icon : String, label : String, ?extra : String ) {
		return "<a href='#' class='act' data-act='" + act + "'><img src='img/icons/icon_" + icon + ".png' alt=''/> " + label + (extra == null ? "" : " <small>" + extra + "</small>") + "</a>";
	}

	static function menu() : String {
		if( S.fight != null ) return "";
		if( S.cur == null ) {
			if( S.pending != null && S.pending.substr(0, 7) == "debark:" ) {
				var i = getIsland(Std.parseInt(S.pending.substr(7)));
				return "<h3>" + esc(i.name) + "</h3>" + btn("debark", "debark", "Débarquer") + btn("cancel", "cancel", "Reprendre la mer");
			}
			return "<h3>" + esc(SEA_NAMES[S.sea]) + "</h3><p class='info'>Cliquez sur la mer pour naviguer, sur une île pour y accoster.</p>" +
				(S.potions > 0 ? btn("potion", "potion", "Boire une potion de runes") : "");
		}
		var i = curIsland();
		var pid = S.cur.pid;
		var used = usedBits(i.id);
		var k = i.kinds[pid];
		var h = "<h3>" + esc(i.name) + " — " + placeName(k) + "</h3>";
		switch( k ) {
		case PPort:
			h += btn("do_leave", "sail", "Reprendre la mer");
			h += btn("do_rest", "sleep", "Camper au port", "3 rations, rend un peu de runes");
			h += btn("do_food", "food", "Acheter des vivres", "2 or la ration");
		case PMonsters:
			if( used.get(pid) ) h += "<p class='info'>Les monstres ont été vaincus.</p>";
			else h += "<p class='info'>Des monstres bloquent le passage. Niveau de danger : " + difficulty(i, pid) + ".</p>" + btn("do_fight", "fight", "Combattre");
		case PBoss(m):
			var md = monsterDb(m);
			if( used.get(pid) ) h += "<p class='info'>Le gardien a été vaincu.</p>";
			else h += "<p class='info'>" + esc(md == null ? m : md.name) + " garde un fragment de carte !</p>" + btn("do_fight", "fight", "Affronter le gardien");
		case PInn:
			h += btn("do_inn", "sleep", "Dormir à l'auberge", innPrice() + " or, rend toutes les runes");
			h += btn("do_food", "food", "Acheter des vivres", "2 or la ration");
		case PFountain:
			if( used.get(pid) ) h += "<p class='info'>La fontaine est tarie.</p>";
			else h += btn("do_fountain", "heal", "Boire à la fontaine", "rend des runes à tous");
		case PMerchant:
			h += btn("do_potion", "potion", "Acheter une potion de runes", potionPrice() + " or");
			h += btn("do_food", "food", "Acheter des vivres", "2 or la ration");
			h += btn("do_hold", "sail", "Agrandir la cale", (40 + 20 * S.sea) + " or, +5 rations");
		case PShrine:
			if( used.get(pid) ) h += "<p class='info'>Le sanctuaire est silencieux.</p>";
			else h += btn("do_shrine", "shrine", "Prier au sanctuaire", "+1 éveil pour un héros");
		case PLibrary:
			if( used.get(pid) ) h += "<p class='info'>Vous avez lu tous les grimoires.</p>";
			else h += btn("do_library", "library", "Étudier les grimoires", "+1 connaissance pour un héros");
		default:
			h += "<p class='info'>Cliquez sur un lieu relié par un chemin pour vous y rendre.</p>";
		}
		if( S.potions > 0 ) h += btn("potion", "potion", "Boire une potion de runes");
		return h;
	}

	static function placeName( k : _PK ) {
		return switch( k ) {
			case PPort: "Port";
			case PMonsters: "Monstres";
			case PBoss(_): "Gardien";
			case PGold(_): "Trésor";
			case PInn: "Auberge";
			case PFountain: "Fontaine";
			case PMerchant: "Marchand";
			case PShrine: "Sanctuaire";
			case PLibrary: "Bibliothèque";
			case PPnj(_): "Habitant";
			case PRumor(_): "Voyageur";
			case PObject(_): "Objet";
			default: "Chemin";
		};
	}

	// ------------------------------------------------------------------ API pour la page

	public static function state() : Dynamic {
		var hs = [];
		for( h in S.heroes ) {
			var d = heroDb(h.type);
			var lvl = level(h.xp);
			var spent = 0;
			for( s in h.skills ) { var sd = skillDb(s); if( sd != null ) spent += sd.price; }
			var sks = [];
			var list : Array<Dynamic> = d == null ? [] : d.skills;
			for( s in list ) {
				var sd = skillDb(s);
				var have = false;
				for( x in h.skills ) if( x == s ) have = true;
				sks.push({ id : s, name : sd == null ? s : sd.name, desc : sd == null ? "" : sd.desc, price : sd == null ? 1 : sd.price, have : have });
			}
			hs.push({ id : h.id, type : h.type, xp : h.xp, level : lvl, xpCur : h.xp - xpFor(lvl), xpNext : xpFor(lvl + 1) - xpFor(lvl),
				points : lvl - spent, skills : sks, knowledge : h.knowledge, awakening : h.awakening,
				grid : gridOf(h), gridMax : gridMax(h), team : h.team });
		}
		return { heroes : hs, gold : S.gold, food : S.food, foodMax : S.foodMax, potions : S.potions, sea : S.sea, seaName : SEA_NAMES[S.sea],
			frags : S.frags, fragsMax : FRAGS, unlocked : S.unlocked, fights : S.fights, wins : S.wins, score : S.score, won : S.won,
			log : S.log, fighting : S.fight != null, onIsland : S.cur != null };
	}

	public static function learn( hid : Int, skill : String ) : String {
		for( h in S.heroes ) if( h.id == hid ) {
			if( S.fight != null ) return "Impossible pendant un combat.";
			for( x in h.skills ) if( x == skill ) return "Compétence déjà apprise.";
			var d = heroDb(h.type);
			var ok = false;
			var list : Array<Dynamic> = d.skills;
			for( s in list ) if( s == skill ) ok = true;
			if( !ok ) return "Compétence inconnue.";
			var spent = 0;
			for( s in h.skills ) spent += skillDb(s).price;
			if( level(h.xp) - spent < skillDb(skill).price ) return "Pas assez de points de compétence.";
			h.skills.push(skill);
			h.grid = null;
			h.specials = null;
			addLog(h.type + " apprend « " + skillDb(skill).name + " ».");
			return null;
		}
		return "Héros introuvable.";
	}

	public static function setTeam( hid : Int, on : Bool ) : String {
		if( S.fight != null ) return "Impossible pendant un combat.";
		for( h in S.heroes ) if( h.id == hid ) {
			if( on && !h.team && teamCount() >= MAX_TEAM ) return "L'équipe de combat compte déjà 3 héros.";
			if( !on && h.team && teamCount() <= 1 ) return "Il faut au moins un héros dans l'équipe.";
			h.team = on;
			return null;
		}
		return "Héros introuvable.";
	}

	static function main() {
		var api = {
			newGame : newGame, load : load, save : save, init : init, action : action, state : state,
			learn : learn, setTeam : setTeam, level : level,
		};
		untyped window.KtOdy = api;
	}
}
