import Protocol;
import Shop;
import Quest;
import _Hotel;
import mt.deepnight.deprecated.TalentTree;

// Faux serveur de CroqueMotel pour KotionTwin : la logique d'origine (Solver & co) tourne dans le navigateur.
// Exposé en JavaScript sous window.KtHotel. La sauvegarde est l'hôtel sérialisé (haxe.Serializer),
// gardée par la page dans le localStorage ; « off » est le décalage d'horloge (bouton « Avancer le temps »).
class KtServer {
	public static var DATA_URL = ".";
	// Les jetons Muxxu (monnaie payante) n'existent pas en solo : tout se paie en C€, 1 jeton = TOKEN C€.
	public static var TOKEN = 15;
	public static var CALL_PRICE = Const.CLIENT_CALL * TOKEN;
	static var hotel : _Hotel;

	public static function goal(g:String) {}

	// Appel d'un client (5 jetons à l'origine) : payé en argent de l'hôtel.
	public static function useTokens(n:Int):Bool {
		if (hotel == null || hotel._money < n * TOKEN) return false;
		hotel._money -= n * TOKEN;
		return true;
	}

	static function now(off:Float) : Date {
		return Date.fromTime(Date.now().getTime() + (off == null ? 0 : off));
	}

	static function load(save:String, d:Date) : _Hotel {
		if (save == null || save == "")
			return Solver.newHotel(d, false);
		return haxe.Unserializer.run(save);
	}

	// Action du client Flash : renvoie { save, reponse } ; reponse = Rsult sérialisé pour Codec.load.
	public static function action(save:String, act:String, off:Float) : Dynamic {
		var t = now(off);
		hotel = load(save, t);
		var data : Dynamic = haxe.Unserializer.run(act);
		var a : _PlayerAction = data._a;
		var fl = hotel._floors, w = hotel._width;
		var solver = new Solver(hotel, t);
		hotel = solver.solve(a);
		var r : _RsltEnum = switch(a) {
			case P_INIT : R_INIT(Solver.getInitData(hotel));
			default : R_ACTION(fl != hotel._floors || w != hotel._width);
		}
		var res : Rsult = { _h : hotel, _rslt : r, _d : t };
		var out = haxe.Serializer.run(res);
		hotel._actionLog = new List();
		return { save : haxe.Serializer.run(hotel), reponse : out };
	}

	// --- Pages du site (refaites) ---------------------------------------------------------

	static function shopPrice(s:ShopItem) {
		return s.money + s.tokens * TOKEN;
	}

	static function questHtml(h:_Hotel, solver:Solver) : String {
		if (!h.hasQuest()) return null;
		return untyped solver.getQuestHtml(h.getQuest());
	}

	// État complet pour la page : compteurs, mission, supermarché, recherche, sponsors.
	public static function state(save:String, off:Float) : Dynamic {
		var t = now(off);
		hotel = load(save, t);
		var h = hotel;
		var solver = new Solver(h, t);
		var shop = new ShopXml(h);
		var items = [];
		for (s in shop.getSorted())
			switch(s.effect) {
				case S_Money(_) : // détournement de fonds : payé en jetons, sans objet en solo
				default :
					items.push({ id : s.id, name : s.name, desc : s.desc, cat : s.cat, icon : s.icon, price : shopPrice(s),
						staff : Type.enumIndex(s.effect) == 2 });
			}
		var tree = h.getTree();
		var talents = [];
		for (t in TalentXml.ALL)
			talents.push({ id : t.id, name : t.name, desc : t.desc, icon : t.icon, lvl : t.lvl, max : t.max,
				value : tree.getValue(t), available : tree.isAvailable(t) });
		talents.sort(function(a, b) { return a.lvl != b.lvl ? a.lvl - b.lvl : Reflect.compare(a.id, b.id); });
		var camps = [];
		var i = 0;
		for (c in h.getCampaigns(t)) {
			var bought = false;
			for (b in h._campaigns) if (b.id == i) bought = true;
			camps.push({ i : i, name : c.name, desc : c.desc, cost : c.cost, bought : bought });
			i++;
		}
		var inv = [];
		for (k in h._items.keys())
			if (h._items.get(k) > 0) {
				var it = Type.createEnumIndex(_Item, k);
				inv.push({ name : T.getItemText(it)._name, n : h._items.get(k), icon : "item_" + Std.string(it).substr(1).toLowerCase() });
			}
		return {
			name : h._name, money : h._money, fame : h._fame, level : h.getLevelForDisplay(), stars : h._stars,
			tax : h.getTax(), taxDays : _Hotel.countDaysUntilTax(t), active : h._active,
			rpoints : h._rpoints, treeUsed : tree.used, treeMax : h.getTreeMax(), stepReq : TalentTree.STEP_REQ,
			staff : h._staff.length, rooms : h.countRealRooms(), clients : Lambda.count(h._clients),
			quest : questHtml(h, solver), questId : h._questId,
			shop : items, talents : talents, campaigns : camps, inventory : inv,
			canRetreat : h.canRetreat(), retreatLevel : h.getRetreatLevelReq(), retreatRooms : h.getRetreatRoomReq(),
			callPrice : CALL_PRICE, date : t, gameLog : Lambda.array(h._gameLog),
		};
	}

	// Commande d'une page du site : { save, ok, msg }.
	public static function site(save:String, off:Float, cmd:String, arg:Dynamic) : Dynamic {
		var t = now(off);
		hotel = load(save, t);
		var h = hotel;
		var solver = new Solver(h, t);
		var msg : String = null;
		try {
			switch(cmd) {
				case "buy" :
					var shop = new ShopXml(h);
					var s = shop.items.get(Std.int(arg));
					if (s == null) throw L_ERROR(T.get.Forbidden);
					switch(s.effect) { case S_Money(_) : throw L_ERROR(T.get.Forbidden); default : }
					var p = shopPrice(s);
					if (h._money < p) throw L_ERROR(T.format.NotEnoughMoney({ _money : p, _currency : T.get.Currency }));
					h._money -= p;
					solver.applyShopItem(shop, s);
					msg = T.get.BuySuccessful;
				case "rename" :
					var n = StringTools.trim(Std.string(arg));
					if (n.length == 0) throw L_ERROR(T.get.Forbidden);
					if (n.length > Const.HOTEL_NAME_LIMIT) n = n.substr(0, Const.HOTEL_NAME_LIMIT);
					h._name = n;
					solver.validateGoal(G_Rename);
				case "talent" :
					var tal = TalentXml.ALL.get(Std.string(arg));
					if (tal == null) throw L_ERROR(T.get.Forbidden);
					if (h._rpoints <= 0) throw L_ERROR(T.get.NeedXp);
					var tree = h.getTree();
					if (tree.used >= h.getTreeMax()) throw L_ERROR(T.format.TreeMaxed({ _n : h.getTreeMax() }));
					if (!tree.isAvailable(tal) || !tree.changeTalent(tal, tree.getValue(tal) + 1)) throw L_ERROR(T.get.AddPointFailed);
					h._build = tree.points;
					h._rpoints--;
					solver.validateGoal(G_UseResearch);
				case "campaign" :
					var i = Std.int(arg);
					var c = h.getCampaigns(t)[i];
					if (c == null) throw L_ERROR(T.get.UnknownCampaign);
					for (b in h._campaigns) if (b.id == i) throw L_ERROR(T.get.UnknownCampaign);
					if (h._money < c.cost) throw L_ERROR(T.format.NotEnoughMoney({ _money : c.cost, _currency : T.get.Currency }));
					h._money -= c.cost;
					h._campaigns.add({ id : i, e : c.effect });
					msg = T.format.BuyCampaignSuccessful({ _sponsor : c.name });
				case "retreat" :
					if (!h.canRetreat()) throw L_ERROR(T.get.CantRetreat);
					var nh = Solver.newHotel(t, true);
					nh._stars = h._stars + 1;
					nh._fame = h._fame + Const.FAME_RETREAT;
					nh._name = h._name;
					h = hotel = nh;
					msg = T.get.Retreat;
				default :
					throw L_ERROR(T.get.Forbidden);
			}
			untyped solver.checkQuests();
		}
		catch (l:_Log) {
			switch(l) {
				case L_ERROR(m), L_MSG(m), L_FATAL(m) : return { save : save, ok : false, msg : m };
				default : return { save : save, ok : false, msg : Std.string(l) };
			}
		}
		catch (e:CriticalError) {
			return { save : save, ok : false, msg : Std.string(e) };
		}
		h._actionLog = new List();
		return { save : haxe.Serializer.run(h), ok : true, msg : msg };
	}

	static function main() {
		var g : Dynamic = untyped __js__("(typeof window!='undefined'?window:global)");
		g.KtHotel = { action : action, state : state, site : site, TOKEN : TOKEN };
	}
}
