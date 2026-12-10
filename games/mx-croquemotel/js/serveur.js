$estr = function() { return js.Boot.__string_rec(this,''); }
if(typeof haxe=='undefined') haxe = {}
if(!haxe.xml) haxe.xml = {}
if(!haxe.xml._Fast) haxe.xml._Fast = {}
haxe.xml._Fast.NodeAccess = function(x) { if( x === $_ ) return; {
	this.__x = x;
}}
haxe.xml._Fast.NodeAccess.__name__ = ["haxe","xml","_Fast","NodeAccess"];
haxe.xml._Fast.NodeAccess.prototype.__x = null;
haxe.xml._Fast.NodeAccess.prototype.resolve = function(name) {
	var x = this.__x.elementsNamed(name).next();
	if(x == null) {
		var xname = this.__x.nodeType == Xml.Document?"Document":this.__x.getNodeName();
		throw xname + " is missing element " + name;
	}
	return new haxe.xml.Fast(x);
}
haxe.xml._Fast.NodeAccess.prototype.__class__ = haxe.xml._Fast.NodeAccess;
haxe.xml._Fast.AttribAccess = function(x) { if( x === $_ ) return; {
	this.__x = x;
}}
haxe.xml._Fast.AttribAccess.__name__ = ["haxe","xml","_Fast","AttribAccess"];
haxe.xml._Fast.AttribAccess.prototype.__x = null;
haxe.xml._Fast.AttribAccess.prototype.resolve = function(name) {
	if(this.__x.nodeType == Xml.Document) throw "Cannot access document attribute " + name;
	var v = this.__x.get(name);
	if(v == null) throw this.__x.getNodeName() + " is missing attribute " + name;
	return v;
}
haxe.xml._Fast.AttribAccess.prototype.__class__ = haxe.xml._Fast.AttribAccess;
haxe.xml._Fast.HasAttribAccess = function(x) { if( x === $_ ) return; {
	this.__x = x;
}}
haxe.xml._Fast.HasAttribAccess.__name__ = ["haxe","xml","_Fast","HasAttribAccess"];
haxe.xml._Fast.HasAttribAccess.prototype.__x = null;
haxe.xml._Fast.HasAttribAccess.prototype.resolve = function(name) {
	if(this.__x.nodeType == Xml.Document) throw "Cannot access document attribute " + name;
	return this.__x.exists(name);
}
haxe.xml._Fast.HasAttribAccess.prototype.__class__ = haxe.xml._Fast.HasAttribAccess;
haxe.xml._Fast.HasNodeAccess = function(x) { if( x === $_ ) return; {
	this.__x = x;
}}
haxe.xml._Fast.HasNodeAccess.__name__ = ["haxe","xml","_Fast","HasNodeAccess"];
haxe.xml._Fast.HasNodeAccess.prototype.__x = null;
haxe.xml._Fast.HasNodeAccess.prototype.resolve = function(name) {
	return this.__x.elementsNamed(name).hasNext();
}
haxe.xml._Fast.HasNodeAccess.prototype.__class__ = haxe.xml._Fast.HasNodeAccess;
haxe.xml._Fast.NodeListAccess = function(x) { if( x === $_ ) return; {
	this.__x = x;
}}
haxe.xml._Fast.NodeListAccess.__name__ = ["haxe","xml","_Fast","NodeListAccess"];
haxe.xml._Fast.NodeListAccess.prototype.__x = null;
haxe.xml._Fast.NodeListAccess.prototype.resolve = function(name) {
	var l = new List();
	{ var $it0 = this.__x.elementsNamed(name);
	while( $it0.hasNext() ) { var x = $it0.next();
	l.add(new haxe.xml.Fast(x));
	}}
	return l;
}
haxe.xml._Fast.NodeListAccess.prototype.__class__ = haxe.xml._Fast.NodeListAccess;
haxe.xml.Fast = function(x) { if( x === $_ ) return; {
	if(x.nodeType != Xml.Document && x.nodeType != Xml.Element) throw "Invalid nodeType " + x.nodeType;
	this.x = x;
	this.node = new haxe.xml._Fast.NodeAccess(x);
	this.nodes = new haxe.xml._Fast.NodeListAccess(x);
	this.att = new haxe.xml._Fast.AttribAccess(x);
	this.has = new haxe.xml._Fast.HasAttribAccess(x);
	this.hasNode = new haxe.xml._Fast.HasNodeAccess(x);
}}
haxe.xml.Fast.__name__ = ["haxe","xml","Fast"];
haxe.xml.Fast.prototype.x = null;
haxe.xml.Fast.prototype.name = null;
haxe.xml.Fast.prototype.innerData = null;
haxe.xml.Fast.prototype.innerHTML = null;
haxe.xml.Fast.prototype.node = null;
haxe.xml.Fast.prototype.nodes = null;
haxe.xml.Fast.prototype.att = null;
haxe.xml.Fast.prototype.has = null;
haxe.xml.Fast.prototype.hasNode = null;
haxe.xml.Fast.prototype.elements = null;
haxe.xml.Fast.prototype.getName = function() {
	return this.x.nodeType == Xml.Document?"Document":this.x.getNodeName();
}
haxe.xml.Fast.prototype.getInnerData = function() {
	var it = this.x.iterator();
	if(!it.hasNext()) throw this.getName() + " does not have data";
	var v = it.next();
	if(it.hasNext()) throw this.getName() + " does not only have data";
	if(v.nodeType != Xml.PCData && v.nodeType != Xml.CData) throw this.getName() + " does not have data";
	return v.getNodeValue();
}
haxe.xml.Fast.prototype.getInnerHTML = function() {
	var s = new StringBuf();
	{ var $it0 = this.x.iterator();
	while( $it0.hasNext() ) { var x = $it0.next();
	s.b[s.b.length] = x.toString();
	}}
	return s.b.join("");
}
haxe.xml.Fast.prototype.getElements = function() {
	var it = this.x.elements();
	return { hasNext : $closure(it,"hasNext"), next : function() {
		var x = it.next();
		if(x == null) return null;
		return new haxe.xml.Fast(x);
	}};
}
haxe.xml.Fast.prototype.__class__ = haxe.xml.Fast;
haxe.StackItem = { __ename__ : ["haxe","StackItem"], __constructs__ : ["CFunction","Module","FilePos","Method","Lambda"] }
haxe.StackItem.CFunction = ["CFunction",0];
haxe.StackItem.CFunction.toString = $estr;
haxe.StackItem.CFunction.__enum__ = haxe.StackItem;
haxe.StackItem.Module = function(m) { var $x = ["Module",1,m]; $x.__enum__ = haxe.StackItem; $x.toString = $estr; return $x; }
haxe.StackItem.FilePos = function(s,file,line) { var $x = ["FilePos",2,s,file,line]; $x.__enum__ = haxe.StackItem; $x.toString = $estr; return $x; }
haxe.StackItem.Method = function(classname,method) { var $x = ["Method",3,classname,method]; $x.__enum__ = haxe.StackItem; $x.toString = $estr; return $x; }
haxe.StackItem.Lambda = function(v) { var $x = ["Lambda",4,v]; $x.__enum__ = haxe.StackItem; $x.toString = $estr; return $x; }
haxe.Stack = function() { }
haxe.Stack.__name__ = ["haxe","Stack"];
haxe.Stack.callStack = function() {
	return haxe.Stack.makeStack("$s");
}
haxe.Stack.exceptionStack = function() {
	return haxe.Stack.makeStack("$e");
}
haxe.Stack.toString = function(stack) {
	var b = new StringBuf();
	{
		var _g = 0;
		while(_g < stack.length) {
			var s = stack[_g];
			++_g;
			b.b[b.b.length] = "\nCalled from ";
			haxe.Stack.itemToString(b,s);
		}
	}
	return b.b.join("");
}
haxe.Stack.itemToString = function(b,s) {
	var $e = s;
	switch( $e[1] ) {
	case 0:
	{
		b.b[b.b.length] = "a C function";
	}break;
	case 1:
	var m = $e[2];
	{
		b.b[b.b.length] = "module ";
		b.b[b.b.length] = m;
	}break;
	case 2:
	var line = $e[4], file = $e[3], s1 = $e[2];
	{
		if(s1 != null) {
			haxe.Stack.itemToString(b,s1);
			b.b[b.b.length] = " (";
		}
		b.b[b.b.length] = file;
		b.b[b.b.length] = " line ";
		b.b[b.b.length] = line;
		if(s1 != null) b.b[b.b.length] = ")";
	}break;
	case 3:
	var meth = $e[3], cname = $e[2];
	{
		b.b[b.b.length] = cname;
		b.b[b.b.length] = ".";
		b.b[b.b.length] = meth;
	}break;
	case 4:
	var n = $e[2];
	{
		b.b[b.b.length] = "local function #";
		b.b[b.b.length] = n;
	}break;
	}
}
haxe.Stack.makeStack = function(s) {
	var a = (function($this) {
		var $r;
		try {
			$r = eval(s);
		}
		catch( $e0 ) {
			{
				var e = $e0;
				$r = [];
			}
		}
		return $r;
	}(this));
	var m = new Array();
	{
		var _g1 = 0, _g = a.length - (s == "$s"?2:0);
		while(_g1 < _g) {
			var i = _g1++;
			var d = a[i].split("::");
			m.unshift(haxe.StackItem.Method(d[0],d[1]));
		}
	}
	return m;
}
haxe.Stack.prototype.__class__ = haxe.Stack;
_CampaignEffect = { __ename__ : ["_CampaignEffect"], __constructs__ : ["CE_Vip","CE_Client"] }
_CampaignEffect.CE_Vip = function(n) { var $x = ["CE_Vip",0,n]; $x.__enum__ = _CampaignEffect; $x.toString = $estr; return $x; }
_CampaignEffect.CE_Client = function(n) { var $x = ["CE_Client",1,n]; $x.__enum__ = _CampaignEffect; $x.toString = $estr; return $x; }
_Hotel = function(date,fl_custom) { if( date === $_ ) return; {
	var w = fl_custom?1:3;
	var f = fl_custom?1:3;
	this._createDate = date;
	this._id = Std.random(999999);
	this._name = T.get.resolve("DefaultHotelName");
	this._money = Const.STARTING_MONEY;
	this._floors = f;
	this._width = w;
	this._lastDate = date;
	this._rooms = new Array();
	this._clientQueue = new List();
	this._clients = new IntHash();
	this._actionLog = new List();
	this._gameLog = new List();
	this._debugLog = new List();
	this._items = new IntHash();
	this._friends = new List();
	this._staff = new List();
	this._lastClient = date;
	this._nextClient = DateTools.delta(date,DateTools.hours(8));
	this._questId = -1;
	this._questGoals = new List();
	this._uniqId = 0;
	this._uniqClientId = 0;
	this._debugDate = null;
	this._v = _Hotel.DATA_VERSION;
	this._design = new IntHash();
	this._deco = new List();
	this._level = 0;
	this._active = false;
	this._rpoints = 0;
	this._build = new Hash();
	this._fame = 1;
	this._campaigns = new List();
	this._stars = 0;
	this.resetEvent(date);
	this.setQuest(0);
	{
		var _g1 = 0, _g = this._floors;
		while(_g1 < _g) {
			var floor = _g1++;
			this._rooms[floor] = new Array();
		}
	}
	{
		var _g1 = 0, _g = this._floors;
		while(_g1 < _g) {
			var f1 = _g1++;
			{
				var _g3 = 0, _g2 = this._width;
				while(_g3 < _g2) {
					var x = _g3++;
					var tr = f1 == 0?_TypeRoom._TR_NONE:_TypeRoom._TR_BEDROOM;
					this._rooms[f1][x] = new _Room(this._uniqId++,tr,f1);
				}
			}
		}
	}
	this._rooms[0][this._width - 1].setType(_TypeRoom._TR_LOBBY);
	if(Config.DEBUG) {
		{ var $it0 = QuestXml.ALL.iterator();
		while( $it0.hasNext() ) { var q = $it0.next();
		if(q._repeatable) {
			this._questId = q._id;
			break;
		}
		}}
		this._level = 10;
		this._rpoints = Const.LAB_MAX_TREE_POINTS;
		this._staff.add(new _Staff(this._uniqId++));
		this._staff.add(new _Staff(this._uniqId++));
		this._staff.add(new _Staff(this._uniqId++));
		this._staff.add(new _Staff(this._uniqId++));
		this._staff.add(new _Staff(this._uniqId++));
		this._staff.add(new _Staff(this._uniqId++));
		this._money = 50000;
	}
	if(fl_custom) this._money += Const.BUILD_ROOM_COST * 6;
	this.generateDesign();
}}
_Hotel.__name__ = ["_Hotel"];
_Hotel.isClosedTime = function(d) {
	var stamp = d.getTime();
	return stamp >= mt.deepnight.Lib.setTime(d,0,null,null).getTime() && stamp < mt.deepnight.Lib.setTime(d,_Hotel.WAKEUP_HOUR,null,null).getTime();
}
_Hotel.getItemText = function(it) {
	return T.getItemText(it);
}
_Hotel.countDaysUntilTax = function(now) {
	return mt.deepnight.Lib.countDaysUntil(now,Const.TAX_NIGHT);
}
_Hotel._canBuildRoom = function(r,l) {
	return (function($this) {
		var $r;
		var $e = r;
		switch( $e[1] ) {
		case 13:
		{
			$r = l >= 1;
		}break;
		case 9:
		{
			$r = l >= 1;
		}break;
		case 10:
		{
			$r = l >= 3;
		}break;
		case 11:
		{
			$r = l >= 4;
		}break;
		case 12:
		{
			$r = l >= 5;
		}break;
		case 7:
		case 8:
		case 6:
		case 5:
		case 4:
		{
			$r = l >= 2;
		}break;
		default:{
			$r = true;
		}break;
		}
		return $r;
	}(this));
}
_Hotel.prototype._createDate = null;
_Hotel.prototype._nextEvent = null;
_Hotel.prototype._rooms = null;
_Hotel.prototype._id = null;
_Hotel.prototype._name = null;
_Hotel.prototype._money = null;
_Hotel.prototype._floors = null;
_Hotel.prototype._width = null;
_Hotel.prototype._lastDate = null;
_Hotel.prototype._clientQueue = null;
_Hotel.prototype._clients = null;
_Hotel.prototype._actionLog = null;
_Hotel.prototype._gameLog = null;
_Hotel.prototype._items = null;
_Hotel.prototype._staff = null;
_Hotel.prototype._lastClient = null;
_Hotel.prototype._nextClient = null;
_Hotel.prototype._maxInQueue = null;
_Hotel.prototype._uniqId = null;
_Hotel.prototype._uniqClientId = null;
_Hotel.prototype._questId = null;
_Hotel.prototype._questGoals = null;
_Hotel.prototype._level = null;
_Hotel.prototype._active = null;
_Hotel.prototype._rpoints = null;
_Hotel.prototype._build = null;
_Hotel.prototype._friends = null;
_Hotel.prototype._campaigns = null;
_Hotel.prototype._debugDate = null;
_Hotel.prototype._debugLog = null;
_Hotel.prototype._v = null;
_Hotel.prototype._design = null;
_Hotel.prototype._color = null;
_Hotel.prototype._deco = null;
_Hotel.prototype._fame = null;
_Hotel.prototype._stars = null;
_Hotel.prototype.initWithSolver = function(solver,fl_custom) {
	solver.initQueue(this._lastDate,Const.FIRST_CLIENTS);
	var desk = solver.addDecoItem(_DecoType.DecoDesk);
	desk._floor = 0;
	desk._x = (this._width - 1) * 130 + 20;
	var tg = new TextGen(this._id);
	this._name = tg.get("hotelName");
	if(Config.DEBUG) {
		var _g = 0, _g1 = Type.getEnumConstructs(_Item);
		while(_g < _g1.length) {
			var key = _g1[_g];
			++_g;
			if(key != "_MONEY" && key != "_RESEARCH") solver.addItem(Type.createEnum(_Item,key),99);
		}
	}
	if(fl_custom) {
		var firstRepeatable = -1;
		{ var $it0 = QuestXml.ALL.iterator();
		while( $it0.hasNext() ) { var q = $it0.next();
		if(!q._repeatable) solver.gainQuestRewards(q);
		else if(firstRepeatable == -1) firstRepeatable = q._id;
		}}
		this._questId = firstRepeatable;
	}
	solver.solve(_PlayerAction.P_PING);
}
_Hotel.prototype.getCampaigns = function(now) {
	if(this._level == 0) return new Array();
	var seed = this._id + Std["int"](now.getHours() < _Hotel.WAKEUP_HOUR?mt.deepnight.Lib.setTime(DateTools.delta(now,-DateTools.days(1)),0,null,null).getTime():mt.deepnight.Lib.setTime(now,0,null,null).getTime());
	var rseed = new mt.Rand(0);
	rseed.initSeed(seed);
	var tg = new TextGen(seed);
	var all = new Array();
	{
		var _g1 = 0, _g = mt.deepnight.Range.makeInclusive(4,6).draw($closure(rseed,"random"));
		while(_g1 < _g) {
			var i = _g1++;
			var name = tg.get("sponsor");
			all[i] = this.getCampaign(name,i);
		}
	}
	return all;
}
_Hotel.prototype.getCampaign = function(name,i) {
	var seed = name.length;
	{
		var _g1 = 0, _g = name.length;
		while(_g1 < _g) {
			var i1 = _g1++;
			seed += name.charCodeAt(i1);
		}
	}
	var rseed = new mt.Rand(0);
	rseed.initSeed(seed);
	var c = { name : name, effect : null, cost : 0, desc : "???"};
	var elist = new mt.deepnight.RandList();
	elist.add("vip",15);
	elist.add("client",100);
	var fl_forceVip = Date.now().getTime() >= Date.fromString("2011-04-27 00:00:00").getTime();
	var e = i == 0 && fl_forceVip?"vip":elist.draw($closure(rseed,"random"));
	switch(e) {
	case "client":{
		var n = mt.deepnight.Range.makeInclusive(2,5).draw($closure(rseed,"random"));
		c.cost += Std["int"](n * Const.CLIENT_MONEY * 0.9);
		c.cost += n * this._stars * mt.deepnight.Range.makeInclusive(5,20).draw($closure(rseed,"random"));
		c.desc = (T.format.resolve("CE_Client"))({ _n : n, _time : _Hotel.WAKEUP_HOUR + "h"});
		c.effect = _CampaignEffect.CE_Client(n);
		c.cost += mt.deepnight.Range.makeInclusive(10,80).draw($closure(rseed,"random"));
	}break;
	case "vip":{
		var rlist = new mt.deepnight.RandList();
		rlist.add(1,120);
		rlist.add(2,50);
		rlist.add(3,5);
		rlist.add(4,1);
		var n = rlist.draw($closure(rseed,"random"));
		c.cost += (function($this) {
			var $r;
			switch(n) {
			case 1:{
				$r = 300;
			}break;
			case 2:{
				$r = 580;
			}break;
			case 3:{
				$r = 825;
			}break;
			case 4:{
				$r = 1040;
			}break;
			}
			return $r;
		}(this));
		c.cost += mt.deepnight.Range.makeInclusive(10,150).draw($closure(rseed,"random"));
		c.desc = (T.format.resolve("CE_Vip"))({ _n : n, _time : _Hotel.WAKEUP_HOUR + "h"});
		c.effect = _CampaignEffect.CE_Vip(n);
	}break;
	}
	return c;
}
_Hotel.prototype.getRetreatRoomReq = function() {
	return (function($this) {
		var $r;
		switch($this._stars) {
		case 0:{
			$r = 12;
		}break;
		case 1:{
			$r = 20;
		}break;
		case 2:{
			$r = 30;
		}break;
		case 3:{
			$r = 50;
		}break;
		case 4:{
			$r = 75;
		}break;
		case 5:{
			$r = 100;
		}break;
		default:{
			$r = 150;
		}break;
		}
		return $r;
	}(this));
}
_Hotel.prototype.getRetreatLevelReq = function() {
	return 4 + this._stars;
}
_Hotel.prototype.canRetreat = function() {
	return (this._level <= 0?1:this._level + 1) >= this.getRetreatLevelReq() && this._money >= 3000 && this.countRealRooms() >= this.getRetreatRoomReq();
}
_Hotel.prototype.canReset = function() {
	return this._stars == 0;
}
_Hotel.prototype.updateHotelData = function(now) {
	if(this._friends == null) this._friends = new List();
	var fl_updated = this._v < _Hotel.DATA_VERSION;
	while(this._v < _Hotel.DATA_VERSION) {
		switch(this._v) {
		}
		this._v++;
	}
	return fl_updated;
}
_Hotel.prototype.checkHotelData = function() {
	if(this._color == null || Const.NEON_COLORS[this._color] == null) this._color = 2;
	if(this.getQuest() == null) {
		var firstRepeat = -1;
		{ var $it0 = QuestXml.ALL.iterator();
		while( $it0.hasNext() ) { var q = $it0.next();
		if(q._repeatable) {
			firstRepeat = q._id;
			break;
		}
		}}
		this.setQuest(firstRepeat);
	}
}
_Hotel.prototype.isEmpty = function() {
	return this._clientQueue.length == Lambda.count(this._clients);
}
_Hotel.prototype.canReceiveFriendClients = function() {
	var n = 0;
	{ var $it0 = this._clientQueue.iterator();
	while( $it0.hasNext() ) { var cid = $it0.next();
	if(this._clients.get(cid)._type == _MonsterFamily._MF_GIFT) n++;
	}}
	return n + this._friends.length < Const.MAX_FRIEND_CLIENTS;
}
_Hotel.prototype.resetEvent = function(now) {
	var d = DateTools.hours(9) + DateTools.hours(Std.random(12));
	d += DateTools.seconds(Std.random(3600));
	this._nextEvent = DateTools.delta(now,d);
}
_Hotel.prototype.setQuest = function(id) {
	this._questId = id;
	if(this.hasQuest()) this._questGoals = QuestXml.ALL.get(id)._goals;
}
_Hotel.prototype.getQuest = function() {
	if(QuestXml.ALL.exists(this._questId)) {
		var q = haxe.Unserializer.run(haxe.Serializer.run(QuestXml.ALL.get(this._questId)));
		try {
			if(q._goals.length != this._questGoals.length) throw "length mismatch";
			{ var $it0 = q._goals.iterator();
			while( $it0.hasNext() ) { var g = $it0.next();
			{
				var fl_found = false;
				{ var $it1 = this._questGoals.iterator();
				while( $it1.hasNext() ) { var g2 = $it1.next();
				if(Type.enumEq(g._g,g2._g)) {
					fl_found = true;
					break;
				}
				}}
				if(!fl_found) throw "mismatch";
			}
			}}
			q._goals = this._questGoals;
		}
		catch( $e2 ) {
			if( js.Boot.__instanceof($e2,String) ) {
				var e = $e2;
				{
					this._questGoals = q._goals;
				}
			} else throw($e2);
		}
		return q;
	}
	return null;
}
_Hotel.prototype.hasQuest = function() {
	return QuestXml.ALL.exists(this._questId);
}
_Hotel.prototype.isInQueue = function(c) {
	if(!this._clients.exists(c._id)) return false;
	{ var $it0 = this._clientQueue.iterator();
	while( $it0.hasNext() ) { var qid = $it0.next();
	if(c._id == qid) return true;
	}}
	return false;
}
_Hotel.prototype.isStaying = function(c) {
	return !this._clients.exists(c._id)?false:!this.isInQueue(c);
}
_Hotel.prototype.getDate = function() {
	return this._debugDate != null?this._debugDate:this._lastDate;
}
_Hotel.prototype.generateDesign = function() {
	var odd = Std.random(999);
	var even = Std.random(999);
	var dhash = new IntHash();
	{
		var _g1 = 0, _g = this._floors;
		while(_g1 < _g) {
			var f = _g1++;
			var d = { _wall : 0, _wallColor : -1, _bottom : -1, _mid : -1};
			dhash.set(f,d);
		}
	}
	this._design = dhash;
}
_Hotel.prototype.getStaffCost = function() {
	var n = this._staff.length;
	var d = { money : 0, tokens : 0};
	switch(n) {
	case 0:{
		d.money = 150;
	}break;
	case 1:{
		d.money = 250;
	}break;
	case 2:{
		d.money = 500;
	}break;
	case 3:{
		d.money = 1000;
	}break;
	default:{
		d.tokens = 15 * (n - 1);
	}break;
	}
	return d;
}
_Hotel.prototype.getTaxFame = function() {
	var l = this._level <= 0?1:this._level + 1;
	return Const.FAME_TAX * (l <= 10?l:10);
}
_Hotel.prototype.getTax = function() {
	var t = this._level <= 0?100:this._level <= 4?this._level * 500:this._level == 5?this._level * 600:this._level == 6?this._level * 700:this._level == 7?this._level * 800:this._level == 8?this._level * 1000:this._level * 1500;
	t -= Math.round(t * this.getTalentRatio(TalentXml.get.resolve("taxDiscount")) * 0.20);
	return this._level <= 0?Math.floor(Math.max(1,Math.min(1,_Hotel.countDaysUntilTax(this._createDate) / 6) * t / 10)) * 10:t;
}
_Hotel.prototype.getItemDropChance = function(i) {
	var meta = haxe.rtti.Meta.getFields(_Item);
	return Reflect.field(meta,Std.string(i)).rand[0];
}
_Hotel.prototype.getTree = function() {
	return new mt.deepnight.deprecated.TalentTree(TalentXml.ALL,this._build,99);
}
_Hotel.prototype.countRealRooms = function() {
	var n = 0;
	{
		var _g1 = 0, _g = this._floors;
		while(_g1 < _g) {
			var f = _g1++;
			var _g3 = 0, _g2 = this._width;
			while(_g3 < _g2) {
				var x = _g3++;
				var t = this._rooms[f][x]._type;
				if(t != _TypeRoom._TR_VOID && t != _TypeRoom._TR_NONE && t != _TypeRoom._TR_LOBBY) n++;
			}
		}
	}
	return n;
}
_Hotel.prototype.countRooms = function(t) {
	var n = 0;
	{
		var _g1 = 0, _g = this._floors;
		while(_g1 < _g) {
			var f = _g1++;
			var _g3 = 0, _g2 = this._width;
			while(_g3 < _g2) {
				var x = _g3++;
				var rt = this._rooms[f][x]._type;
				if(rt != _TypeRoom._TR_VOID && (t == null || t == rt)) n++;
			}
		}
	}
	return n;
}
_Hotel.prototype.getExtensionCost = function() {
	var n = this.countRooms();
	var cost = n <= 9?0:n <= 12?50:n <= 15?250:n <= 18?500:Std["int"](n * n * 3 / 100) * 100;
	cost *= 1 - this.getTalentRatio(TalentXml.get.resolve("extendCost")) * 0.20;
	return Math.ceil(cost / 10) * 10;
}
_Hotel.prototype.getSpecialRoomCost = function() {
	var n = 0;
	{
		var _g = 0, _g1 = this._rooms;
		while(_g < _g1.length) {
			var floor = _g1[_g];
			++_g;
			var _g2 = 0;
			while(_g2 < floor.length) {
				var r = floor[_g2];
				++_g2;
				if(r._type != _TypeRoom._TR_VOID && _Room.isSpecialRoom(r._type)) n++;
			}
		}
	}
	return 200 + 100 * n;
}
_Hotel.prototype.getTalent = function(t) {
	return this._build.exists(t.id)?this._build.get(t.id):0;
}
_Hotel.prototype.getTalentRatio = function(t) {
	return this._build.exists(t.id)?this._build.get(t.id) / t.max:0;
}
_Hotel.prototype.reachedQuest = function(stepName) {
	if(!QuestXml.steps.exists(stepName)) throw "unknown step " + stepName + " [" + haxe.Stack.callStack().join("\n") + "]";
	return this._questId >= QuestXml.steps.get(stepName);
}
_Hotel.prototype.getTreeMax = function() {
	return Const.LAB_MAX_TREE_POINTS + this._stars * 5;
}
_Hotel.prototype.treeMaxed = function() {
	return this.getTree().used + this._rpoints >= Const.LAB_MAX_TREE_POINTS + this._stars * 5;
}
_Hotel.prototype.getNeonColor = function() {
	return Const.NEON_COLORS[this._color].c;
}
_Hotel.prototype.getTextColor = function() {
	return Const.NEON_COLORS[this._color].t;
}
_Hotel.prototype.countStaffDoing = function(job) {
	return Lambda.filter(this._staff,function(s) {
		return s._job == job;
	}).length;
}
_Hotel.prototype.getClientDelay = function(nstaff) {
	var hours = (function($this) {
		var $r;
		switch(nstaff) {
		case 0:{
			$r = 8;
		}break;
		case 1:{
			$r = 5;
		}break;
		case 2:{
			$r = 4;
		}break;
		case 3:{
			$r = 3;
		}break;
		case 4:{
			$r = 2;
		}break;
		case 5:{
			$r = 1;
		}break;
		default:{
			$r = 45 / 60;
		}break;
		}
		return $r;
	}(this));
	return DateTools.hours(hours);
}
_Hotel.prototype.getLevelForDisplay = function() {
	return this._level <= 0?1:this._level + 1;
}
_Hotel.prototype.canBuildRoom = function(r) {
	return _Hotel._canBuildRoom(r,this._level);
}
_Hotel.prototype.hasServices = function() {
	return this._level >= 1;
}
_Hotel.prototype.__class__ = _Hotel;
if(typeof mt=='undefined') mt = {}
if(!mt.deepnight) mt.deepnight = {}
if(!mt.deepnight.deprecated) mt.deepnight.deprecated = {}
mt.deepnight.deprecated.TalentTree = function(htalents,hpoints,l) { if( htalents === $_ ) return; {
	this.talents = htalents;
	this.points = hpoints;
	this.startPoints = new Hash();
	{ var $it0 = this.points.keys();
	while( $it0.hasNext() ) { var k = $it0.next();
	this.startPoints.set(k,this.points.get(k));
	}}
	this.limit = l;
	this.updateTotal();
}}
mt.deepnight.deprecated.TalentTree.__name__ = ["mt","deepnight","deprecated","TalentTree"];
mt.deepnight.deprecated.TalentTree.unserializePoints = function(s) {
	if(s == "") return new Hash();
	var c = new mt.BitCodec(s,true);
	var n = c.read(10);
	var h = new Hash();
	{
		var _g = 0;
		while(_g < n) {
			var i = _g++;
			var t = mt.db.Id.decode(c.read(15) << 15 | c.read(15));
			h.set(t,c.read(4));
		}
	}
	var crc = c.crcStr();
	if(crc != s.substr(-crc.length,crc.length)) throw "Invalid CRC";
	return h;
}
mt.deepnight.deprecated.TalentTree.serializePoints = function(h) {
	var c = new mt.BitCodec(null,true);
	var n = 0;
	{ var $it0 = h.iterator();
	while( $it0.hasNext() ) { var e = $it0.next();
	n++;
	}}
	c.write(10,n);
	{ var $it1 = h.keys();
	while( $it1.hasNext() ) { var k = $it1.next();
	{
		var i = mt.db.Id.encode(k);
		c.write(15,i >> 15);
		c.write(15,i & 32767);
		c.write(4,h.get(k));
	}
	}}
	return c.toString() + c.crcStr();
}
mt.deepnight.deprecated.TalentTree.prototype.talents = null;
mt.deepnight.deprecated.TalentTree.prototype.points = null;
mt.deepnight.deprecated.TalentTree.prototype.startPoints = null;
mt.deepnight.deprecated.TalentTree.prototype.limit = null;
mt.deepnight.deprecated.TalentTree.prototype.used = null;
mt.deepnight.deprecated.TalentTree.prototype.updateTotal = function() {
	var n = 0;
	{ var $it0 = this.points.iterator();
	while( $it0.hasNext() ) { var p = $it0.next();
	n += p;
	}}
	this.used = n;
}
mt.deepnight.deprecated.TalentTree.prototype.changeTalent = function(t,newValue) {
	if(this.isValid(t,newValue)) {
		this.points.set(t.id,newValue);
		this.updateTotal();
		return true;
	}
	else return false;
}
mt.deepnight.deprecated.TalentTree.prototype.getValue = function(t) {
	return this.points.exists(t.id)?this.points.get(t.id):0;
}
mt.deepnight.deprecated.TalentTree.prototype.getValueRatio = function(t) {
	return this.getValue(t) / (t.max == null?mt.deepnight.deprecated.TalentTree.DEFAULT_TALENT_MAX:t.max);
}
mt.deepnight.deprecated.TalentTree.prototype.isAvailable = function(t) {
	if(t.lvl * mt.deepnight.deprecated.TalentTree.STEP_REQ > this.used) return false;
	if(t.req != null) {
		var req = this.talents.get(t.req);
		var max = req.max == null?mt.deepnight.deprecated.TalentTree.DEFAULT_TALENT_MAX:req.max;
		if(this.points.get(t.req) < max) return false;
	}
	return true;
}
mt.deepnight.deprecated.TalentTree.prototype.isMaxed = function(t) {
	return this.getValueRatio(t) >= 1;
}
mt.deepnight.deprecated.TalentTree.prototype.isValid = function(changed,newValue) {
	if(changed != null) {
		if(newValue < 0 || newValue == null) return false;
		var o = this.startPoints.get(changed.id);
		if(o != null && o > newValue) return false;
	}
	var pcopy = new Hash();
	var total = 0;
	{ var $it0 = this.talents.iterator();
	while( $it0.hasNext() ) { var t = $it0.next();
	{
		pcopy.set(t.id,t == changed?newValue:this.getValue(t));
		var v = pcopy.get(t.id);
		total += v;
		if(v < 0 || t.max != null && v > t.max || t.max == null && v > mt.deepnight.deprecated.TalentTree.DEFAULT_TALENT_MAX) return false;
		if(v > 0 && this.used < t.lvl * mt.deepnight.deprecated.TalentTree.STEP_REQ) return false;
	}
	}}
	if(total > this.limit) return false;
	{ var $it1 = this.talents.iterator();
	while( $it1.hasNext() ) { var t = $it1.next();
	{
		if(t.req != null && pcopy.get(t.id) > 0) {
			var parent = this.talents.get(t.req);
			if(pcopy.get(parent.id) < parent.max) return false;
		}
	}
	}}
	{ var $it2 = this.points.keys();
	while( $it2.hasNext() ) { var key = $it2.next();
	if(!this.talents.exists(key)) return false;
	}}
	if(changed != null && this.used < changed.lvl * mt.deepnight.deprecated.TalentTree.STEP_REQ) return false;
	return true;
}
mt.deepnight.deprecated.TalentTree.prototype.__class__ = mt.deepnight.deprecated.TalentTree;
KtTpl = function() { }
KtTpl.__name__ = ["KtTpl"];
KtTpl.money = function(n) {
	return "<strong>" + n + "</strong> {money}";
}
KtTpl.list = function(l) {
	if(l == null) return [];
	if(Std["is"](l,Array)) return l;
	return Lambda.array(l);
}
KtTpl.render = function(file,data,hotel,solver) {
	var d = data;
	var h = new StringBuf();
	switch(file) {
	case "mini/quest.mtt":{
		var q = d.q;
		h.b[h.b.length] = "<div class='quest'><div class='qhead'>Mission en cours <span class='qcount'>" + d.done + " / " + d.total + "</span></div>";
		h.b[h.b.length] = "<p class='qdesc'>" + q._desc + "</p><ul class='qgoals'>";
		{
			var _g = 0, _g1 = KtTpl.list(d.todoList);
			while(_g < _g1.length) {
				var o = _g1[_g];
				++_g;
				h.b[h.b.length] = "<li class='todo'>" + o.name + (o.total > 1?" (" + o.done + "/" + o.total + ")":"") + "</li>";
			}
		}
		{
			var _g = 0, _g1 = KtTpl.list(d.doneList);
			while(_g < _g1.length) {
				var o = _g1[_g];
				++_g;
				h.b[h.b.length] = "<li class='done'>" + o.name + "</li>";
			}
		}
		h.b[h.b.length] = "</ul>";
		var qman = solver.qman;
		var rw = qman == null?"":qman.getRewardText(hotel);
		if(rw != "") h.b[h.b.length] = "<div class='qreward'>Récompense : " + StringTools.replace(StringTools.replace(rw," . ",""),"\n",", ") + "</div>";
		h.b[h.b.length] = "</div>";
	}break;
	case "mini/research.mtt":{
		h.b[h.b.length] = "<h2>Point de recherche !</h2><p>Vous avez obtenu votre premier <strong>point de recherche</strong>. ";
		h.b[h.b.length] = "Dépensez-le dans l'onglet <strong>Recherche</strong> (à côté de l'hôtel) pour débloquer une spécialité.</p>";
	}break;
	case "mini/clientInfos.mtt":{
		var c = d.client;
		h.b[h.b.length] = "<h2>" + c._name + "</h2>";
		if(c._job != null) h.b[h.b.length] = "<p class='ambiant'>" + c._job + "</p>";
		h.b[h.b.length] = "<p>Satisfaction : <strong>" + d.happyness + " / 10</strong></p>";
		h.b[h.b.length] = "<p>" + d.mrule + "</p>";
		h.b[h.b.length] = "<p>Départ prévu : " + d.leaveText + ".</p>";
		h.b[h.b.length] = "<p>Rapportera cette nuit : " + ("<strong>" + d.gain + "</strong> {money}") + ".</p>";
		if(d.servMin != null) h.b[h.b.length] = "<p>Demande de service en attente : encore <strong>" + d.servMin + " min</strong>.</p>";
		if(d.nextServ != null) h.b[h.b.length] = "<p>Prochaine demande de service vers <strong>" + d.nextServ + "</strong>.</p>";
	}break;
	case "mini/week.mtt":{
		h.b[h.b.length] = "<h2>Fin de semaine (" + d.date1 + " – " + d.date2 + ")</h2>";
		if(!d.active) h.b[h.b.length] = "<p>Votre hôtel n'a pas eu d'activité cette semaine : <strong>pas de taxe</strong> à payer.</p>";
		else if(d.success) h.b[h.b.length] = "<p>Le Consortium a prélevé la taxe hebdomadaire de " + ("<strong>" + d.tax + "</strong> {money}") + ". Votre hôtel passe au <strong>niveau supérieur</strong> !</p>";
		else h.b[h.b.length] = "<p class='bad'>Vous n'aviez pas les " + ("<strong>" + d.tax + "</strong> {money}") + " de la taxe hebdomadaire : votre hôtel reste au niveau " + d.level + ".</p>";
		if(d.help > 0) h.b[h.b.length] = "<p>Le Consortium vous accorde une aide de " + ("<strong>" + d.help + "</strong> {money}") + " pour repartir.</p>";
		h.b[h.b.length] = "<p>Caisse : " + ("<strong>" + d.before + "</strong> {money}") + " → " + ("<strong>" + d.after + "</strong> {money}") + "</p>";
	}break;
	case "mini/levelUp.mtt":{
		h.b[h.b.length] = "<h2>Niveau " + d.level + " !</h2><p>Votre hôtel gagne <strong>" + d.fame + "</strong> {fame} de prestige.</p>";
		var rooms = KtTpl.list(d.unlockedRooms);
		if(rooms.length > 0) {
			h.b[h.b.length] = "<p>Nouvelles pièces disponibles :</p><ul>";
			{
				var _g = 0;
				while(_g < rooms.length) {
					var r = rooms[_g];
					++_g;
					h.b[h.b.length] = "<li><strong>" + r._name + "</strong></li>";
				}
			}
			h.b[h.b.length] = "</ul>";
		}
	}break;
	case "mini/welcomeBack.mtt":{
		h.b[h.b.length] = "<h2>Bon retour !</h2><p>Pendant votre longue absence, le personnel a tout remis en état et le Consortium vous offre " + ("<strong>" + d.money + "</strong> {money}") + " pour relancer l'hôtel.</p>";
	}break;
	case "mini/midnight.mtt":{
		h.b[h.b.length] = "<h2>Nuit du " + d.date1 + " au " + d.date2 + "</h2><table class='night'>";
		{
			var _g = 0, _g1 = KtTpl.list(d.results);
			while(_g < _g1.length) {
				var r = _g1[_g];
				++_g;
				h.b[h.b.length] = "<tr><td>" + r.name + "</td><td>" + r.happyness + " / 10</td><td class='" + (r.gain >= 0?"good":"bad") + "'>" + (r.gain > 0?"+":"") + r.gain + " {money}</td></tr>";
			}
		}
		h.b[h.b.length] = "</table><p>Total : <strong>" + (d.gain > 0?"+":"") + d.gain + "</strong> {money}</p>";
	}break;
	default:{
		h.b[h.b.length] = "<p>" + file + "</p>";
	}break;
	}
	return h.b.join("");
}
KtTpl.prototype.__class__ = KtTpl;
EReg = function(r,opt) { if( r === $_ ) return; {
	opt = opt.split("u").join("");
	this.r = new RegExp(r,opt);
}}
EReg.__name__ = ["EReg"];
EReg.prototype.r = null;
EReg.prototype.match = function(s) {
	this.r.m = this.r.exec(s);
	this.r.s = s;
	this.r.l = RegExp.leftContext;
	this.r.r = RegExp.rightContext;
	return this.r.m != null;
}
EReg.prototype.matched = function(n) {
	return this.r.m != null && n >= 0 && n < this.r.m.length?this.r.m[n]:(function($this) {
		var $r;
		throw "EReg::matched";
		return $r;
	}(this));
}
EReg.prototype.matchedLeft = function() {
	if(this.r.m == null) throw "No string matched";
	if(this.r.l == null) return this.r.s.substr(0,this.r.m.index);
	return this.r.l;
}
EReg.prototype.matchedRight = function() {
	if(this.r.m == null) throw "No string matched";
	if(this.r.r == null) {
		var sz = this.r.m.index + this.r.m[0].length;
		return this.r.s.substr(sz,this.r.s.length - sz);
	}
	return this.r.r;
}
EReg.prototype.matchedPos = function() {
	if(this.r.m == null) throw "No string matched";
	return { pos : this.r.m.index, len : this.r.m[0].length};
}
EReg.prototype.split = function(s) {
	var d = "#__delim__#";
	return s.replace(this.r,d).split(d);
}
EReg.prototype.replace = function(s,by) {
	return s.replace(this.r,by);
}
EReg.prototype.customReplace = function(s,f) {
	var buf = new StringBuf();
	while(true) {
		if(!this.match(s)) break;
		buf.b[buf.b.length] = this.matchedLeft();
		buf.b[buf.b.length] = f(this);
		s = this.matchedRight();
	}
	buf.b[buf.b.length] = s;
	return buf.b.join("");
}
EReg.prototype.__class__ = EReg;
Xml = function(p) { if( p === $_ ) return; {
	null;
}}
Xml.__name__ = ["Xml"];
Xml.Element = null;
Xml.PCData = null;
Xml.CData = null;
Xml.Comment = null;
Xml.DocType = null;
Xml.Prolog = null;
Xml.Document = null;
Xml.parse = function(str) {
	var rules = [Xml.enode,Xml.epcdata,Xml.eend,Xml.ecdata,Xml.edoctype,Xml.ecomment,Xml.eprolog];
	var nrules = rules.length;
	var current = Xml.createDocument();
	var stack = new List();
	while(str.length > 0) {
		var i = 0;
		try {
			while(i < nrules) {
				var r = rules[i];
				if(r.match(str)) {
					switch(i) {
					case 0:{
						var x = Xml.createElement(r.matched(1));
						current.addChild(x);
						str = r.matchedRight();
						while(Xml.eattribute.match(str)) {
							x.set(Xml.eattribute.matched(1),Xml.eattribute.matched(3));
							str = Xml.eattribute.matchedRight();
						}
						if(!Xml.eclose.match(str)) {
							i = nrules;
							throw "__break__";
						}
						if(Xml.eclose.matched(1) == ">") {
							stack.push(current);
							current = x;
						}
						str = Xml.eclose.matchedRight();
					}break;
					case 1:{
						var x = Xml.createPCData(r.matched(0));
						current.addChild(x);
						str = r.matchedRight();
					}break;
					case 2:{
						if(current._children != null && current._children.length == 0) {
							var e = Xml.createPCData("");
							current.addChild(e);
						}
						else null;
						if(r.matched(1) != current._nodeName || stack.isEmpty()) {
							i = nrules;
							throw "__break__";
						}
						else null;
						current = stack.pop();
						str = r.matchedRight();
					}break;
					case 3:{
						str = r.matchedRight();
						if(!Xml.ecdata_end.match(str)) throw "End of CDATA section not found";
						var x = Xml.createCData(Xml.ecdata_end.matchedLeft());
						current.addChild(x);
						str = Xml.ecdata_end.matchedRight();
					}break;
					case 4:{
						var pos = 0;
						var count = 0;
						var old = str;
						try {
							while(true) {
								if(!Xml.edoctype_elt.match(str)) throw "End of DOCTYPE section not found";
								var p = Xml.edoctype_elt.matchedPos();
								pos += p.pos + p.len;
								str = Xml.edoctype_elt.matchedRight();
								switch(Xml.edoctype_elt.matched(0)) {
								case "[":{
									count++;
								}break;
								case "]":{
									count--;
									if(count < 0) throw "Invalid ] found in DOCTYPE declaration";
								}break;
								default:{
									if(count == 0) throw "__break__";
								}break;
								}
							}
						} catch( e ) { if( e != "__break__" ) throw e; }
						var x = Xml.createDocType(old.substr(10,pos - 11));
						current.addChild(x);
					}break;
					case 5:{
						if(!Xml.ecomment_end.match(str)) throw "Unclosed Comment";
						var p = Xml.ecomment_end.matchedPos();
						var x = Xml.createComment(str.substr(4,p.pos + p.len - 7));
						current.addChild(x);
						str = Xml.ecomment_end.matchedRight();
					}break;
					case 6:{
						var prolog = r.matched(0);
						var x = Xml.createProlog(prolog.substr(2,prolog.length - 4));
						current.addChild(x);
						str = r.matchedRight();
					}break;
					}
					throw "__break__";
				}
				i += 1;
			}
		} catch( e ) { if( e != "__break__" ) throw e; }
		if(i == nrules) {
			if(str.length > 10) throw "Xml parse error : Unexpected " + str.substr(0,10) + "...";
			else throw "Xml parse error : Unexpected " + str;
		}
	}
	if(!stack.isEmpty()) throw "Xml parse error : Unclosed " + stack.last().getNodeName();
	return current;
}
Xml.createElement = function(name) {
	var r = new Xml();
	r.nodeType = Xml.Element;
	r._children = new Array();
	r._attributes = new Hash();
	r.setNodeName(name);
	return r;
}
Xml.createPCData = function(data) {
	var r = new Xml();
	r.nodeType = Xml.PCData;
	r.setNodeValue(data);
	return r;
}
Xml.createCData = function(data) {
	var r = new Xml();
	r.nodeType = Xml.CData;
	r.setNodeValue(data);
	return r;
}
Xml.createComment = function(data) {
	var r = new Xml();
	r.nodeType = Xml.Comment;
	r.setNodeValue(data);
	return r;
}
Xml.createDocType = function(data) {
	var r = new Xml();
	r.nodeType = Xml.DocType;
	r.setNodeValue(data);
	return r;
}
Xml.createProlog = function(data) {
	var r = new Xml();
	r.nodeType = Xml.Prolog;
	r.setNodeValue(data);
	return r;
}
Xml.createDocument = function() {
	var r = new Xml();
	r.nodeType = Xml.Document;
	r._children = new Array();
	return r;
}
Xml.prototype.nodeType = null;
Xml.prototype.nodeName = null;
Xml.prototype.nodeValue = null;
Xml.prototype.parent = null;
Xml.prototype._nodeName = null;
Xml.prototype._nodeValue = null;
Xml.prototype._attributes = null;
Xml.prototype._children = null;
Xml.prototype._parent = null;
Xml.prototype.getNodeName = function() {
	if(this.nodeType != Xml.Element) throw "bad nodeType";
	return this._nodeName;
}
Xml.prototype.setNodeName = function(n) {
	if(this.nodeType != Xml.Element) throw "bad nodeType";
	return this._nodeName = n;
}
Xml.prototype.getNodeValue = function() {
	if(this.nodeType == Xml.Element || this.nodeType == Xml.Document) throw "bad nodeType";
	return this._nodeValue;
}
Xml.prototype.setNodeValue = function(v) {
	if(this.nodeType == Xml.Element || this.nodeType == Xml.Document) throw "bad nodeType";
	return this._nodeValue = v;
}
Xml.prototype.getParent = function() {
	return this._parent;
}
Xml.prototype.get = function(att) {
	if(this.nodeType != Xml.Element) throw "bad nodeType";
	return this._attributes.get(att);
}
Xml.prototype.set = function(att,value) {
	if(this.nodeType != Xml.Element) throw "bad nodeType";
	this._attributes.set(att,value);
}
Xml.prototype.remove = function(att) {
	if(this.nodeType != Xml.Element) throw "bad nodeType";
	this._attributes.remove(att);
}
Xml.prototype.exists = function(att) {
	if(this.nodeType != Xml.Element) throw "bad nodeType";
	return this._attributes.exists(att);
}
Xml.prototype.attributes = function() {
	if(this.nodeType != Xml.Element) throw "bad nodeType";
	return this._attributes.keys();
}
Xml.prototype.iterator = function() {
	if(this._children == null) throw "bad nodetype";
	return { cur : 0, x : this._children, hasNext : function() {
		return this.cur < this.x.length;
	}, next : function() {
		return this.x[this.cur++];
	}};
}
Xml.prototype.elements = function() {
	if(this._children == null) throw "bad nodetype";
	return { cur : 0, x : this._children, hasNext : function() {
		var k = this.cur;
		var l = this.x.length;
		while(k < l) {
			if(this.x[k].nodeType == Xml.Element) break;
			k += 1;
		}
		this.cur = k;
		return k < l;
	}, next : function() {
		var k = this.cur;
		var l = this.x.length;
		while(k < l) {
			var n = this.x[k];
			k += 1;
			if(n.nodeType == Xml.Element) {
				this.cur = k;
				return n;
			}
		}
		return null;
	}};
}
Xml.prototype.elementsNamed = function(name) {
	if(this._children == null) throw "bad nodetype";
	return { cur : 0, x : this._children, hasNext : function() {
		var k = this.cur;
		var l = this.x.length;
		while(k < l) {
			var n = this.x[k];
			if(n.nodeType == Xml.Element && n._nodeName == name) break;
			k++;
		}
		this.cur = k;
		return k < l;
	}, next : function() {
		var k = this.cur;
		var l = this.x.length;
		while(k < l) {
			var n = this.x[k];
			k++;
			if(n.nodeType == Xml.Element && n._nodeName == name) {
				this.cur = k;
				return n;
			}
		}
		return null;
	}};
}
Xml.prototype.firstChild = function() {
	if(this._children == null) throw "bad nodetype";
	return this._children[0];
}
Xml.prototype.firstElement = function() {
	if(this._children == null) throw "bad nodetype";
	var cur = 0;
	var l = this._children.length;
	while(cur < l) {
		var n = this._children[cur];
		if(n.nodeType == Xml.Element) return n;
		cur++;
	}
	return null;
}
Xml.prototype.addChild = function(x) {
	if(this._children == null) throw "bad nodetype";
	if(x._parent != null) x._parent._children.remove(x);
	x._parent = this;
	this._children.push(x);
}
Xml.prototype.removeChild = function(x) {
	if(this._children == null) throw "bad nodetype";
	var b = this._children.remove(x);
	if(b) x._parent = null;
	return b;
}
Xml.prototype.insertChild = function(x,pos) {
	if(this._children == null) throw "bad nodetype";
	if(x._parent != null) x._parent._children.remove(x);
	x._parent = this;
	this._children.insert(pos,x);
}
Xml.prototype.toString = function() {
	if(this.nodeType == Xml.PCData) return this._nodeValue;
	if(this.nodeType == Xml.CData) return "<![CDATA[" + this._nodeValue + "]]>";
	if(this.nodeType == Xml.Comment) return "<!--" + this._nodeValue + "-->";
	if(this.nodeType == Xml.DocType) return "<!DOCTYPE " + this._nodeValue + ">";
	if(this.nodeType == Xml.Prolog) return "<?" + this._nodeValue + "?>";
	var s = new StringBuf();
	if(this.nodeType == Xml.Element) {
		s.b[s.b.length] = "<";
		s.b[s.b.length] = this._nodeName;
		{ var $it0 = this._attributes.keys();
		while( $it0.hasNext() ) { var k = $it0.next();
		{
			s.b[s.b.length] = " ";
			s.b[s.b.length] = k;
			s.b[s.b.length] = "=\"";
			s.b[s.b.length] = this._attributes.get(k);
			s.b[s.b.length] = "\"";
		}
		}}
		if(this._children.length == 0) {
			s.b[s.b.length] = "/>";
			return s.b.join("");
		}
		s.b[s.b.length] = ">";
	}
	{ var $it1 = this.iterator();
	while( $it1.hasNext() ) { var x = $it1.next();
	s.b[s.b.length] = x.toString();
	}}
	if(this.nodeType == Xml.Element) {
		s.b[s.b.length] = "</";
		s.b[s.b.length] = this._nodeName;
		s.b[s.b.length] = ">";
	}
	return s.b.join("");
}
Xml.prototype.__class__ = Xml;
StringTools = function() { }
StringTools.__name__ = ["StringTools"];
StringTools.urlEncode = function(s) {
	return encodeURIComponent(s);
}
StringTools.urlDecode = function(s) {
	return decodeURIComponent(s.split("+").join(" "));
}
StringTools.htmlEscape = function(s) {
	return s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;");
}
StringTools.htmlUnescape = function(s) {
	return s.split("&gt;").join(">").split("&lt;").join("<").split("&amp;").join("&");
}
StringTools.startsWith = function(s,start) {
	return s.length >= start.length && s.substr(0,start.length) == start;
}
StringTools.endsWith = function(s,end) {
	var elen = end.length;
	var slen = s.length;
	return slen >= elen && s.substr(slen - elen,elen) == end;
}
StringTools.isSpace = function(s,pos) {
	var c = s.charCodeAt(pos);
	return c >= 9 && c <= 13 || c == 32;
}
StringTools.ltrim = function(s) {
	var l = s.length;
	var r = 0;
	while(r < l && StringTools.isSpace(s,r)) {
		r++;
	}
	if(r > 0) return s.substr(r,l - r);
	else return s;
}
StringTools.rtrim = function(s) {
	var l = s.length;
	var r = 0;
	while(r < l && StringTools.isSpace(s,l - r - 1)) {
		r++;
	}
	if(r > 0) {
		return s.substr(0,l - r);
	}
	else {
		return s;
	}
}
StringTools.trim = function(s) {
	return StringTools.ltrim(StringTools.rtrim(s));
}
StringTools.rpad = function(s,c,l) {
	var sl = s.length;
	var cl = c.length;
	while(sl < l) {
		if(l - sl < cl) {
			s += c.substr(0,l - sl);
			sl = l;
		}
		else {
			s += c;
			sl += cl;
		}
	}
	return s;
}
StringTools.lpad = function(s,c,l) {
	var ns = "";
	var sl = s.length;
	if(sl >= l) return s;
	var cl = c.length;
	while(sl < l) {
		if(l - sl < cl) {
			ns += c.substr(0,l - sl);
			sl = l;
		}
		else {
			ns += c;
			sl += cl;
		}
	}
	return ns + s;
}
StringTools.replace = function(s,sub,by) {
	return s.split(sub).join(by);
}
StringTools.hex = function(n,digits) {
	var s = "";
	var hexChars = "0123456789ABCDEF";
	do {
		s = hexChars.charAt(n & 15) + s;
		n >>>= 4;
	} while(n > 0);
	if(digits != null) while(s.length < digits) s = "0" + s;
	return s;
}
StringTools.fastCodeAt = function(s,index) {
	return s.cca(index);
}
StringTools.isEOF = function(c) {
	return c != c;
}
StringTools.prototype.__class__ = StringTools;
haxe.xml.Proxy = function(f) { if( f === $_ ) return; {
	this.__f = f;
}}
haxe.xml.Proxy.__name__ = ["haxe","xml","Proxy"];
haxe.xml.Proxy.prototype.__f = null;
haxe.xml.Proxy.prototype.resolve = function(k) {
	return this.__f(k);
}
haxe.xml.Proxy.prototype.__class__ = haxe.xml.Proxy;
if(typeof _T=='undefined') _T = {}
_T.AllData = function(f) { if( f === $_ ) return; {
	haxe.xml.Proxy.call(this,f);
}}
_T.AllData.__name__ = ["_T","AllData"];
_T.AllData.__super__ = haxe.xml.Proxy;
for(var k in haxe.xml.Proxy.prototype ) _T.AllData.prototype[k] = haxe.xml.Proxy.prototype[k];
_T.AllData.prototype.__class__ = _T.AllData;
_T.AllDataFormat = function(f) { if( f === $_ ) return; {
	haxe.xml.Proxy.call(this,f);
}}
_T.AllDataFormat.__name__ = ["_T","AllDataFormat"];
_T.AllDataFormat.__super__ = haxe.xml.Proxy;
for(var k in haxe.xml.Proxy.prototype ) _T.AllDataFormat.prototype[k] = haxe.xml.Proxy.prototype[k];
_T.AllDataFormat.prototype.__class__ = _T.AllDataFormat;
KtFiles = function() { }
KtFiles.__name__ = ["KtFiles"];
KtFiles.get = function(name) {
	return haxe.Resource.getString(name);
}
KtFiles.prototype.__class__ = KtFiles;
haxe.Resource = function() { }
haxe.Resource.__name__ = ["haxe","Resource"];
haxe.Resource.content = null;
haxe.Resource.listNames = function() {
	var names = new Array();
	{
		var _g = 0, _g1 = haxe.Resource.content;
		while(_g < _g1.length) {
			var x = _g1[_g];
			++_g;
			names.push(x.name);
		}
	}
	return names;
}
haxe.Resource.getString = function(name) {
	{
		var _g = 0, _g1 = haxe.Resource.content;
		while(_g < _g1.length) {
			var x = _g1[_g];
			++_g;
			if(x.name == name) {
				if(x.str != null) return x.str;
				var b = haxe.Unserializer.run(x.data);
				return b.toString();
			}
		}
	}
	return null;
}
haxe.Resource.getBytes = function(name) {
	{
		var _g = 0, _g1 = haxe.Resource.content;
		while(_g < _g1.length) {
			var x = _g1[_g];
			++_g;
			if(x.name == name) {
				if(x.str != null) return haxe.io.Bytes.ofString(x.str);
				return haxe.Unserializer.run(x.data);
			}
		}
	}
	return null;
}
haxe.Resource.prototype.__class__ = haxe.Resource;
Type = function() { }
Type.__name__ = ["Type"];
Type.getClass = function(o) {
	if(o == null) return null;
	if(o.__enum__ != null) return null;
	return o.__class__;
}
Type.getEnum = function(o) {
	if(o == null) return null;
	return o.__enum__;
}
Type.getSuperClass = function(c) {
	return c.__super__;
}
Type.getClassName = function(c) {
	var a = c.__name__;
	return a.join(".");
}
Type.getEnumName = function(e) {
	var a = e.__ename__;
	return a.join(".");
}
Type.resolveClass = function(name) {
	var cl;
	try {
		cl = eval(name);
	}
	catch( $e0 ) {
		{
			var e = $e0;
			{
				cl = null;
			}
		}
	}
	if(cl == null || cl.__name__ == null) return null;
	return cl;
}
Type.resolveEnum = function(name) {
	var e;
	try {
		e = eval(name);
	}
	catch( $e0 ) {
		{
			var err = $e0;
			{
				e = null;
			}
		}
	}
	if(e == null || e.__ename__ == null) return null;
	return e;
}
Type.createInstance = function(cl,args) {
	if(args.length <= 3) return new cl(args[0],args[1],args[2]);
	if(args.length > 8) throw "Too many arguments";
	return new cl(args[0],args[1],args[2],args[3],args[4],args[5],args[6],args[7]);
}
Type.createEmptyInstance = function(cl) {
	return new cl($_);
}
Type.createEnum = function(e,constr,params) {
	var f = Reflect.field(e,constr);
	if(f == null) throw "No such constructor " + constr;
	if(Reflect.isFunction(f)) {
		if(params == null) throw "Constructor " + constr + " need parameters";
		return f.apply(e,params);
	}
	if(params != null && params.length != 0) throw "Constructor " + constr + " does not need parameters";
	return f;
}
Type.createEnumIndex = function(e,index,params) {
	var c = Type.getEnumConstructs(e)[index];
	if(c == null) throw index + " is not a valid enum constructor index";
	return Type.createEnum(e,c,params);
}
Type.getInstanceFields = function(c) {
	var a = Reflect.fields(c.prototype);
	a.remove("__class__");
	return a;
}
Type.getClassFields = function(c) {
	var a = Reflect.fields(c);
	a.remove("__name__");
	a.remove("__interfaces__");
	a.remove("__super__");
	a.remove("prototype");
	return a;
}
Type.getEnumConstructs = function(e) {
	return e.__constructs__;
}
Type["typeof"] = function(v) {
	switch(typeof(v)) {
	case "boolean":{
		return ValueType.TBool;
	}break;
	case "string":{
		return ValueType.TClass(String);
	}break;
	case "number":{
		if(Math.ceil(v) == v % 2147483648.0) return ValueType.TInt;
		return ValueType.TFloat;
	}break;
	case "object":{
		if(v == null) return ValueType.TNull;
		var e = v.__enum__;
		if(e != null) return ValueType.TEnum(e);
		var c = v.__class__;
		if(c != null) return ValueType.TClass(c);
		return ValueType.TObject;
	}break;
	case "function":{
		if(v.__name__ != null) return ValueType.TObject;
		return ValueType.TFunction;
	}break;
	case "undefined":{
		return ValueType.TNull;
	}break;
	default:{
		return ValueType.TUnknown;
	}break;
	}
}
Type.enumEq = function(a,b) {
	if(a == b) return true;
	try {
		if(a[0] != b[0]) return false;
		{
			var _g1 = 2, _g = a.length;
			while(_g1 < _g) {
				var i = _g1++;
				if(!Type.enumEq(a[i],b[i])) return false;
			}
		}
		var e = a.__enum__;
		if(e != b.__enum__ || e == null) return false;
	}
	catch( $e0 ) {
		{
			var e = $e0;
			{
				return false;
			}
		}
	}
	return true;
}
Type.enumConstructor = function(e) {
	return e[0];
}
Type.enumParameters = function(e) {
	return e.slice(2);
}
Type.enumIndex = function(e) {
	return e[1];
}
Type.prototype.__class__ = Type;
haxe.Unserializer = function(buf) { if( buf === $_ ) return; {
	this.buf = buf;
	this.length = buf.length;
	this.pos = 0;
	this.scache = new Array();
	this.cache = new Array();
	this.setResolver(haxe.Unserializer.DEFAULT_RESOLVER);
}}
haxe.Unserializer.__name__ = ["haxe","Unserializer"];
haxe.Unserializer.initCodes = function() {
	var codes = new Array();
	{
		var _g1 = 0, _g = haxe.Unserializer.BASE64.length;
		while(_g1 < _g) {
			var i = _g1++;
			codes[haxe.Unserializer.BASE64.cca(i)] = i;
		}
	}
	return codes;
}
haxe.Unserializer.run = function(v) {
	return new haxe.Unserializer(v).unserialize();
}
haxe.Unserializer.prototype.buf = null;
haxe.Unserializer.prototype.pos = null;
haxe.Unserializer.prototype.length = null;
haxe.Unserializer.prototype.cache = null;
haxe.Unserializer.prototype.scache = null;
haxe.Unserializer.prototype.resolver = null;
haxe.Unserializer.prototype.setResolver = function(r) {
	if(r == null) this.resolver = { resolveClass : function(_) {
		return null;
	}, resolveEnum : function(_) {
		return null;
	}};
	else this.resolver = r;
}
haxe.Unserializer.prototype.getResolver = function() {
	return this.resolver;
}
haxe.Unserializer.prototype.get = function(p) {
	return this.buf.cca(p);
}
haxe.Unserializer.prototype.readDigits = function() {
	var k = 0;
	var s = false;
	var fpos = this.pos;
	while(true) {
		var c = this.buf.cca(this.pos);
		if(c != c) break;
		if(c == 45) {
			if(this.pos != fpos) break;
			s = true;
			this.pos++;
			continue;
		}
		if(c < 48 || c > 57) break;
		k = k * 10 + (c - 48);
		this.pos++;
	}
	if(s) k *= -1;
	return k;
}
haxe.Unserializer.prototype.unserializeObject = function(o) {
	while(true) {
		if(this.pos >= this.length) throw "Invalid object";
		if(this.buf.cca(this.pos) == 103) break;
		var k = this.unserialize();
		if(!Std["is"](k,String)) throw "Invalid object key";
		var v = this.unserialize();
		o[k] = v;
	}
	this.pos++;
}
haxe.Unserializer.prototype.unserializeEnum = function(edecl,tag) {
	var constr = Reflect.field(edecl,tag);
	if(constr == null) throw "Unknown enum tag " + Type.getEnumName(edecl) + "." + tag;
	if(this.buf.cca(this.pos++) != 58) throw "Invalid enum format";
	var nargs = this.readDigits();
	if(nargs == 0) {
		this.cache.push(constr);
		return constr;
	}
	var args = new Array();
	while(nargs > 0) {
		args.push(this.unserialize());
		nargs -= 1;
	}
	var e = constr.apply(edecl,args);
	this.cache.push(e);
	return e;
}
haxe.Unserializer.prototype.unserialize = function() {
	switch(this.buf.cca(this.pos++)) {
	case 110:{
		return null;
	}break;
	case 116:{
		return true;
	}break;
	case 102:{
		return false;
	}break;
	case 122:{
		return 0;
	}break;
	case 105:{
		return this.readDigits();
	}break;
	case 100:{
		var p1 = this.pos;
		while(true) {
			var c = this.buf.cca(this.pos);
			if(c >= 43 && c < 58 || c == 101 || c == 69) this.pos++;
			else break;
		}
		return Std.parseFloat(this.buf.substr(p1,this.pos - p1));
	}break;
	case 121:{
		var len = this.readDigits();
		if(this.buf.cca(this.pos++) != 58 || this.length - this.pos < len) throw "Invalid string length";
		var s = this.buf.substr(this.pos,len);
		this.pos += len;
		s = StringTools.urlDecode(s);
		this.scache.push(s);
		return s;
	}break;
	case 107:{
		return Math.NaN;
	}break;
	case 109:{
		return Math.NEGATIVE_INFINITY;
	}break;
	case 112:{
		return Math.POSITIVE_INFINITY;
	}break;
	case 97:{
		var buf = this.buf;
		var a = new Array();
		this.cache.push(a);
		while(true) {
			var c = this.buf.cca(this.pos);
			if(c == 104) {
				this.pos++;
				break;
			}
			if(c == 117) {
				this.pos++;
				var n = this.readDigits();
				a[a.length + n - 1] = null;
			}
			else a.push(this.unserialize());
		}
		return a;
	}break;
	case 111:{
		var o = { };
		this.cache.push(o);
		this.unserializeObject(o);
		return o;
	}break;
	case 114:{
		var n = this.readDigits();
		if(n < 0 || n >= this.cache.length) throw "Invalid reference";
		return this.cache[n];
	}break;
	case 82:{
		var n = this.readDigits();
		if(n < 0 || n >= this.scache.length) throw "Invalid string reference";
		return this.scache[n];
	}break;
	case 120:{
		throw this.unserialize();
	}break;
	case 99:{
		var name = this.unserialize();
		var cl = this.resolver.resolveClass(name);
		if(cl == null) throw "Class not found " + name;
		var o = Type.createEmptyInstance(cl);
		this.cache.push(o);
		this.unserializeObject(o);
		return o;
	}break;
	case 119:{
		var name = this.unserialize();
		var edecl = this.resolver.resolveEnum(name);
		if(edecl == null) throw "Enum not found " + name;
		return this.unserializeEnum(edecl,this.unserialize());
	}break;
	case 106:{
		var name = this.unserialize();
		var edecl = this.resolver.resolveEnum(name);
		if(edecl == null) throw "Enum not found " + name;
		this.pos++;
		var index = this.readDigits();
		var tag = Type.getEnumConstructs(edecl)[index];
		if(tag == null) throw "Unknown enum index " + name + "@" + index;
		return this.unserializeEnum(edecl,tag);
	}break;
	case 108:{
		var l = new List();
		this.cache.push(l);
		var buf = this.buf;
		while(this.buf.cca(this.pos) != 104) l.add(this.unserialize());
		this.pos++;
		return l;
	}break;
	case 98:{
		var h = new Hash();
		this.cache.push(h);
		var buf = this.buf;
		while(this.buf.cca(this.pos) != 104) {
			var s = this.unserialize();
			h.set(s,this.unserialize());
		}
		this.pos++;
		return h;
	}break;
	case 113:{
		var h = new IntHash();
		this.cache.push(h);
		var buf = this.buf;
		var c = this.buf.cca(this.pos++);
		while(c == 58) {
			var i = this.readDigits();
			h.set(i,this.unserialize());
			c = this.buf.cca(this.pos++);
		}
		if(c != 104) throw "Invalid IntHash format";
		return h;
	}break;
	case 118:{
		var d = Date.fromString(this.buf.substr(this.pos,19));
		this.cache.push(d);
		this.pos += 19;
		return d;
	}break;
	case 115:{
		var len = this.readDigits();
		var buf = this.buf;
		if(this.buf.cca(this.pos++) != 58 || this.length - this.pos < len) throw "Invalid bytes length";
		var codes = haxe.Unserializer.CODES;
		if(codes == null) {
			codes = haxe.Unserializer.initCodes();
			haxe.Unserializer.CODES = codes;
		}
		var i = this.pos;
		var rest = len & 3;
		var size = (len >> 2) * 3 + (rest >= 2?rest - 1:0);
		var max = i + (len - rest);
		var bytes = haxe.io.Bytes.alloc(size);
		var bpos = 0;
		while(i < max) {
			var c1 = codes[buf.cca(i++)];
			var c2 = codes[buf.cca(i++)];
			bytes.b[bpos++] = (c1 << 2 | c2 >> 4) & 255;
			var c3 = codes[buf.cca(i++)];
			bytes.b[bpos++] = (c2 << 4 | c3 >> 2) & 255;
			var c4 = codes[buf.cca(i++)];
			bytes.b[bpos++] = (c3 << 6 | c4) & 255;
		}
		if(rest >= 2) {
			var c1 = codes[buf.cca(i++)];
			var c2 = codes[buf.cca(i++)];
			bytes.b[bpos++] = (c1 << 2 | c2 >> 4) & 255;
			if(rest == 3) {
				var c3 = codes[buf.cca(i++)];
				bytes.b[bpos++] = (c2 << 4 | c3 >> 2) & 255;
			}
		}
		this.pos += len;
		this.cache.push(bytes);
		return bytes;
	}break;
	case 67:{
		var name = this.unserialize();
		var cl = this.resolver.resolveClass(name);
		if(cl == null) throw "Class not found " + name;
		var o = Type.createEmptyInstance(cl);
		this.cache.push(o);
		o.hxUnserialize(this);
		if(this.buf.cca(this.pos++) != 103) throw "Invalid custom data";
		return o;
	}break;
	default:{
		null;
	}break;
	}
	this.pos--;
	throw "Invalid char " + this.buf.charAt(this.pos) + " at position " + this.pos;
}
haxe.Unserializer.prototype.__class__ = haxe.Unserializer;
Hash = function(p) { if( p === $_ ) return; {
	this.h = {}
	if(this.h.__proto__ != null) {
		this.h.__proto__ = null;
		delete(this.h.__proto__);
	}
	else null;
}}
Hash.__name__ = ["Hash"];
Hash.prototype.h = null;
Hash.prototype.set = function(key,value) {
	this.h["$" + key] = value;
}
Hash.prototype.get = function(key) {
	return this.h["$" + key];
}
Hash.prototype.exists = function(key) {
	try {
		key = "$" + key;
		return this.hasOwnProperty.call(this.h,key);
	}
	catch( $e0 ) {
		{
			var e = $e0;
			{
				
				for(var i in this.h)
					if( i == key ) return true;
			;
				return false;
			}
		}
	}
}
Hash.prototype.remove = function(key) {
	if(!this.exists(key)) return false;
	delete(this.h["$" + key]);
	return true;
}
Hash.prototype.keys = function() {
	var a = new Array();
	
			for(var i in this.h)
				a.push(i.substr(1));
		;
	return a.iterator();
}
Hash.prototype.iterator = function() {
	return { ref : this.h, it : this.keys(), hasNext : function() {
		return this.it.hasNext();
	}, next : function() {
		var i = this.it.next();
		return this.ref["$" + i];
	}};
}
Hash.prototype.toString = function() {
	var s = new StringBuf();
	s.b[s.b.length] = "{";
	var it = this.keys();
	{ var $it0 = it;
	while( $it0.hasNext() ) { var i = $it0.next();
	{
		s.b[s.b.length] = i;
		s.b[s.b.length] = " => ";
		s.b[s.b.length] = Std.string(this.get(i));
		if(it.hasNext()) s.b[s.b.length] = ", ";
	}
	}}
	s.b[s.b.length] = "}";
	return s.b.join("");
}
Hash.prototype.__class__ = Hash;
List = function(p) { if( p === $_ ) return; {
	this.length = 0;
}}
List.__name__ = ["List"];
List.prototype.h = null;
List.prototype.q = null;
List.prototype.length = null;
List.prototype.add = function(item) {
	var x = [item];
	if(this.h == null) this.h = x;
	else this.q[1] = x;
	this.q = x;
	this.length++;
}
List.prototype.push = function(item) {
	var x = [item,this.h];
	this.h = x;
	if(this.q == null) this.q = x;
	this.length++;
}
List.prototype.first = function() {
	return this.h == null?null:this.h[0];
}
List.prototype.last = function() {
	return this.q == null?null:this.q[0];
}
List.prototype.pop = function() {
	if(this.h == null) return null;
	var x = this.h[0];
	this.h = this.h[1];
	if(this.h == null) this.q = null;
	this.length--;
	return x;
}
List.prototype.isEmpty = function() {
	return this.h == null;
}
List.prototype.clear = function() {
	this.h = null;
	this.q = null;
	this.length = 0;
}
List.prototype.remove = function(v) {
	var prev = null;
	var l = this.h;
	while(l != null) {
		if(l[0] == v) {
			if(prev == null) this.h = l[1];
			else prev[1] = l[1];
			if(this.q == l) this.q = prev;
			this.length--;
			return true;
		}
		prev = l;
		l = l[1];
	}
	return false;
}
List.prototype.iterator = function() {
	return { h : this.h, hasNext : function() {
		return this.h != null;
	}, next : function() {
		if(this.h == null) return null;
		var x = this.h[0];
		this.h = this.h[1];
		return x;
	}};
}
List.prototype.toString = function() {
	var s = new StringBuf();
	var first = true;
	var l = this.h;
	s.b[s.b.length] = "{";
	while(l != null) {
		if(first) first = false;
		else s.b[s.b.length] = ", ";
		s.b[s.b.length] = Std.string(l[0]);
		l = l[1];
	}
	s.b[s.b.length] = "}";
	return s.b.join("");
}
List.prototype.join = function(sep) {
	var s = new StringBuf();
	var first = true;
	var l = this.h;
	while(l != null) {
		if(first) first = false;
		else s.b[s.b.length] = sep;
		s.b[s.b.length] = l[0];
		l = l[1];
	}
	return s.b.join("");
}
List.prototype.filter = function(f) {
	var l2 = new List();
	var l = this.h;
	while(l != null) {
		var v = l[0];
		l = l[1];
		if(f(v)) l2.add(v);
	}
	return l2;
}
List.prototype.map = function(f) {
	var b = new List();
	var l = this.h;
	while(l != null) {
		var v = l[0];
		l = l[1];
		b.add(f(v));
	}
	return b;
}
List.prototype.__class__ = List;
haxe.Log = function() { }
haxe.Log.__name__ = ["haxe","Log"];
haxe.Log.trace = function(v,infos) {
	js.Boot.__trace(v,infos);
}
haxe.Log.clear = function() {
	js.Boot.__clear_trace();
}
haxe.Log.prototype.__class__ = haxe.Log;
if(typeof js=='undefined') js = {}
js.Boot = function() { }
js.Boot.__name__ = ["js","Boot"];
js.Boot.__unhtml = function(s) {
	return s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;");
}
js.Boot.__trace = function(v,i) {
	var msg = i != null?i.fileName + ":" + i.lineNumber + ": ":"";
	msg += js.Boot.__unhtml(js.Boot.__string_rec(v,"")) + "<br/>";
	var d = document.getElementById("haxe:trace");
	if(d == null) alert("No haxe:trace element defined\n" + msg);
	else d.innerHTML += msg;
}
js.Boot.__clear_trace = function() {
	var d = document.getElementById("haxe:trace");
	if(d != null) d.innerHTML = "";
	else null;
}
js.Boot.__closure = function(o,f) {
	var m = o[f];
	if(m == null) return null;
	var f1 = function() {
		return m.apply(o,arguments);
	}
	f1.scope = o;
	f1.method = m;
	return f1;
}
js.Boot.__string_rec = function(o,s) {
	if(o == null) return "null";
	if(s.length >= 5) return "<...>";
	var t = typeof(o);
	if(t == "function" && (o.__name__ != null || o.__ename__ != null)) t = "object";
	switch(t) {
	case "object":{
		if(o instanceof Array) {
			if(o.__enum__ != null) {
				if(o.length == 2) return o[0];
				var str = o[0] + "(";
				s += "\t";
				{
					var _g1 = 2, _g = o.length;
					while(_g1 < _g) {
						var i = _g1++;
						if(i != 2) str += "," + js.Boot.__string_rec(o[i],s);
						else str += js.Boot.__string_rec(o[i],s);
					}
				}
				return str + ")";
			}
			var l = o.length;
			var i;
			var str = "[";
			s += "\t";
			{
				var _g = 0;
				while(_g < l) {
					var i1 = _g++;
					str += (i1 > 0?",":"") + js.Boot.__string_rec(o[i1],s);
				}
			}
			str += "]";
			return str;
		}
		var tostr;
		try {
			tostr = o.toString;
		}
		catch( $e0 ) {
			{
				var e = $e0;
				{
					return "???";
				}
			}
		}
		if(tostr != null && tostr != Object.toString) {
			var s2 = o.toString();
			if(s2 != "[object Object]") return s2;
		}
		var k = null;
		var str = "{\n";
		s += "\t";
		var hasp = o.hasOwnProperty != null;
		for( var k in o ) { ;
		if(hasp && !o.hasOwnProperty(k)) continue;
		if(k == "prototype" || k == "__class__" || k == "__super__" || k == "__interfaces__") continue;
		if(str.length != 2) str += ", \n";
		str += s + k + " : " + js.Boot.__string_rec(o[k],s);
		}
		s = s.substring(1);
		str += "\n" + s + "}";
		return str;
	}break;
	case "function":{
		return "<function>";
	}break;
	case "string":{
		return o;
	}break;
	default:{
		return String(o);
	}break;
	}
}
js.Boot.__interfLoop = function(cc,cl) {
	if(cc == null) return false;
	if(cc == cl) return true;
	var intf = cc.__interfaces__;
	if(intf != null) {
		var _g1 = 0, _g = intf.length;
		while(_g1 < _g) {
			var i = _g1++;
			var i1 = intf[i];
			if(i1 == cl || js.Boot.__interfLoop(i1,cl)) return true;
		}
	}
	return js.Boot.__interfLoop(cc.__super__,cl);
}
js.Boot.__instanceof = function(o,cl) {
	try {
		if(o instanceof cl) {
			if(cl == Array) return o.__enum__ == null;
			return true;
		}
		if(js.Boot.__interfLoop(o.__class__,cl)) return true;
	}
	catch( $e0 ) {
		{
			var e = $e0;
			{
				if(cl == null) return false;
			}
		}
	}
	switch(cl) {
	case Int:{
		return Math.ceil(o%2147483648.0) === o;
	}break;
	case Float:{
		return typeof(o) == "number";
	}break;
	case Bool:{
		return o === true || o === false;
	}break;
	case String:{
		return typeof(o) == "string";
	}break;
	case Dynamic:{
		return true;
	}break;
	default:{
		if(o == null) return false;
		return o.__enum__ == cl || cl == Class && o.__name__ != null || cl == Enum && o.__ename__ != null;
	}break;
	}
}
js.Boot.__init = function() {
	js.Lib.isIE = typeof document!='undefined' && document.all != null && typeof window!='undefined' && window.opera == null;
	js.Lib.isOpera = typeof window!='undefined' && window.opera != null;
	Array.prototype.copy = Array.prototype.slice;
	Array.prototype.insert = function(i,x) {
		this.splice(i,0,x);
	}
	Array.prototype.remove = Array.prototype.indexOf?function(obj) {
		var idx = this.indexOf(obj);
		if(idx == -1) return false;
		this.splice(idx,1);
		return true;
	}:function(obj) {
		var i = 0;
		var l = this.length;
		while(i < l) {
			if(this[i] == obj) {
				this.splice(i,1);
				return true;
			}
			i++;
		}
		return false;
	}
	Array.prototype.iterator = function() {
		return { cur : 0, arr : this, hasNext : function() {
			return this.cur < this.arr.length;
		}, next : function() {
			return this.arr[this.cur++];
		}};
	}
	if(String.prototype.cca == null) String.prototype.cca = String.prototype.charCodeAt;
	String.prototype.charCodeAt = function(i) {
		var x = this.cca(i);
		if(x != x) return null;
		return x;
	}
	var oldsub = String.prototype.substr;
	String.prototype.substr = function(pos,len) {
		if(pos != null && pos != 0 && len != null && len < 0) return "";
		if(len == null) len = this.length;
		if(pos < 0) {
			pos = this.length + pos;
			if(pos < 0) pos = 0;
		}
		else if(len < 0) {
			len = this.length + len - pos;
		}
		return oldsub.apply(this,[pos,len]);
	}
	$closure = js.Boot.__closure;
}
js.Boot.prototype.__class__ = js.Boot;
T = function() { }
T.__name__ = ["T"];
T.ALL = null;
T.init = function() {
	T.get = T.parse();
}
T.parse = function() {
	try {
		var raw = KtFiles.get("lang");
		var h = new Hash();
		var xml = Xml.parse(raw);
		var fast = new haxe.xml.Fast(xml.firstChild());
		{ var $it0 = fast.nodes.resolve("t").iterator();
		while( $it0.hasNext() ) { var n = $it0.next();
		h.set(n.att.resolve("id"),T.htmlize(n.getInnerHTML()));
		}}
		T.ALL = h;
		return new _T.AllData($closure(T.ALL,"get"));
	}
	catch( $e1 ) {
		{
			var e = $e1;
			{
				haxe.Log.trace(e,{ fileName : "T.hx", lineNumber : 37, className : "T", methodName : "parse"});
				throw "FAILED";
			}
		}
	}
}
T.htmlize = function(str) {
	str = T.replaceTag(str,"--","<strong class='bad'>","</strong>");
	str = T.replaceTag(str,"++","<strong class='good'>","</strong>");
	str = T.replaceTag(str,"*","<strong><span class='strong'>","</span></strong>");
	return str;
}
T.replaceTag = function(str,$char,open,close) {
	var list = str.split($char);
	if(list.length == 0) return str;
	str = "";
	var bool = true;
	var i = 0;
	{
		var _g = 0;
		while(_g < list.length) {
			var part = list[_g];
			++_g;
			if(i == list.length - 1) str += part;
			else if(i % 2 == 0) str += part + open;
			else str += part + close;
			i++;
		}
	}
	return str;
}
T._format = function(k) {
	return function(data) {
		var str = T.ALL.exists(k)?T.ALL.get(k):"#" + k + "#";
		{
			var _g = 0, _g1 = Reflect.fields(data);
			while(_g < _g1.length) {
				var field = _g1[_g];
				++_g;
				str = StringTools.replace(str,"::" + field.substr(1) + "::",Std.string(Reflect.field(data,field)));
			}
		}
		return str;
	}
}
T.getByKey = function(k) {
	return T.ALL.exists(k)?T.ALL.get(k):"#" + k + "#";
}
T.formatByKey = function(k,data) {
	return T.ALL.exists(k)?(T._format(k))(data):"#" + k + "#";
}
T.getClientRule = function(type) {
	return T.getByKey("Rule_" + Std.string(type).substr(4));
}
T.getItemText = function(item) {
	var raw = T.getByKey(Std.string(item).substr(1));
	if(raw.indexOf("|") < 0) raw += "||";
	raw = StringTools.replace(raw,"| ","|");
	var slist = raw.split("|");
	return { _name : StringTools.trim(slist[0]), _ambiant : StringTools.trim(slist[1]), _rule : StringTools.trim(slist[2])};
}
T.prototype.__class__ = T;
mt.deepnight.RandList = function(list) { if( list === $_ ) return; {
	this.drawList = new Array();
	this.fastDraw = false;
	this.fdrawList = new Array();
	this.allValuesReadOnly = new Array();
	this.defProba = 100;
	this.total = 0;
	if(list != null) {
		var _g = 0;
		while(_g < list.length) {
			var e = list[_g];
			++_g;
			this.add(e,1);
		}
	}
}}
mt.deepnight.RandList.__name__ = ["mt","deepnight","RandList"];
mt.deepnight.RandList.fromEnum = function(e,metaFieldName) {
	if(metaFieldName == null) metaFieldName = "proba";
	var n = Type.getEnumName(e);
	var r = new mt.deepnight.RandList();
	var a = haxe.rtti.Meta.getFields(e);
	{
		var _g = 0, _g1 = Type.getEnumConstructs(e);
		while(_g < _g1.length) {
			var k = _g1[_g];
			++_g;
			var p = Type.createEnum(e,k);
			r.add(p,Reflect.field(Reflect.field(a,k),metaFieldName)[0]);
		}
	}
	return r;
}
mt.deepnight.RandList.prototype.allValuesReadOnly = null;
mt.deepnight.RandList.prototype.drawList = null;
mt.deepnight.RandList.prototype.fdrawList = null;
mt.deepnight.RandList.prototype.total = null;
mt.deepnight.RandList.prototype.defProba = null;
mt.deepnight.RandList.prototype.fastDraw = null;
mt.deepnight.RandList.prototype.setFastDraw = function() {
	this.fastDraw = true;
	this.fdrawList = new Array();
	{
		var _g = 0, _g1 = this.drawList;
		while(_g < _g1.length) {
			var e = _g1[_g];
			++_g;
			var _g3 = 0, _g2 = e.proba;
			while(_g3 < _g2) {
				var i = _g3++;
				this.fdrawList.push(e.value);
			}
		}
	}
}
mt.deepnight.RandList.prototype.add = function(e,proba) {
	this.allValuesReadOnly.push(e);
	var proba1 = proba == null?this.defProba:proba;
	if(this.fastDraw) {
		var _g = 0;
		while(_g < proba1) {
			var i = _g++;
			this.fdrawList.push(e);
		}
	}
	else {
		this.drawList.push({ proba : proba1, value : e});
		this.total += proba1;
	}
}
mt.deepnight.RandList.prototype.remove = function(e) {
	if(this.fastDraw) this.fdrawList.remove(e);
	else {
		var i = 0;
		while(i < this.drawList.length) {
			if(this.drawList[i].value == e) {
				this.total -= this.drawList[i].proba;
				this.allValuesReadOnly.remove(e);
				this.drawList.splice(i,1);
			}
			else i++;
		}
	}
}
mt.deepnight.RandList.prototype.draw = function(randFunc) {
	if(randFunc == null) randFunc = $closure(Std,"random");
	if(this.fastDraw) {
		return this.fdrawList[randFunc(this.fdrawList.length)];
	}
	else {
		var n = randFunc(this.total);
		var prev = 0;
		{
			var _g = 0, _g1 = this.drawList;
			while(_g < _g1.length) {
				var e = _g1[_g];
				++_g;
				if(n < prev + e.proba) return e.value;
				prev += e.proba;
			}
		}
		return null;
	}
}
mt.deepnight.RandList.prototype.length = function() {
	return this.allValuesReadOnly.length;
}
mt.deepnight.RandList.prototype.count = function() {
	return this.drawList.length;
}
mt.deepnight.RandList.prototype.toString = function() {
	var list = new List();
	{
		var _g = 0, _g1 = this.drawList;
		while(_g < _g1.length) {
			var e = _g1[_g];
			++_g;
			list.add(e.value + " => " + Math.round(1000 * e.proba / this.total) / 10 + "%");
		}
	}
	return list.join("\n");
}
mt.deepnight.RandList.prototype.__class__ = mt.deepnight.RandList;
Reflect = function() { }
Reflect.__name__ = ["Reflect"];
Reflect.hasField = function(o,field) {
	if(o.hasOwnProperty != null) return o.hasOwnProperty(field);
	var arr = Reflect.fields(o);
	{ var $it0 = arr.iterator();
	while( $it0.hasNext() ) { var t = $it0.next();
	if(t == field) return true;
	}}
	return false;
}
Reflect.field = function(o,field) {
	var v = null;
	try {
		v = o[field];
	}
	catch( $e0 ) {
		{
			var e = $e0;
			null;
		}
	}
	return v;
}
Reflect.setField = function(o,field,value) {
	o[field] = value;
}
Reflect.callMethod = function(o,func,args) {
	return func.apply(o,args);
}
Reflect.fields = function(o) {
	if(o == null) return new Array();
	var a = new Array();
	if(o.hasOwnProperty) {
		
				for(var i in o)
					if( o.hasOwnProperty(i) )
						a.push(i);
			;
	}
	else {
		var t;
		try {
			t = o.__proto__;
		}
		catch( $e0 ) {
			{
				var e = $e0;
				{
					t = null;
				}
			}
		}
		if(t != null) o.__proto__ = null;
		
				for(var i in o)
					if( i != "__proto__" )
						a.push(i);
			;
		if(t != null) o.__proto__ = t;
	}
	return a;
}
Reflect.isFunction = function(f) {
	return typeof(f) == "function" && f.__name__ == null;
}
Reflect.compare = function(a,b) {
	return a == b?0:a > b?1:-1;
}
Reflect.compareMethods = function(f1,f2) {
	if(f1 == f2) return true;
	if(!Reflect.isFunction(f1) || !Reflect.isFunction(f2)) return false;
	return f1.scope == f2.scope && f1.method == f2.method && f1.method != null;
}
Reflect.isObject = function(v) {
	if(v == null) return false;
	var t = typeof(v);
	return t == "string" || t == "object" && !v.__enum__ || t == "function" && v.__name__ != null;
}
Reflect.deleteField = function(o,f) {
	if(!Reflect.hasField(o,f)) return false;
	delete(o[f]);
	return true;
}
Reflect.copy = function(o) {
	var o2 = { };
	{
		var _g = 0, _g1 = Reflect.fields(o);
		while(_g < _g1.length) {
			var f = _g1[_g];
			++_g;
			o2[f] = Reflect.field(o,f);
		}
	}
	return o2;
}
Reflect.makeVarArgs = function(f) {
	return function() {
		var a = new Array();
		{
			var _g1 = 0, _g = arguments.length;
			while(_g1 < _g) {
				var i = _g1++;
				a.push(arguments[i]);
			}
		}
		return f(a);
	}
}
Reflect.prototype.__class__ = Reflect;
mt.Rand = function(seed) { if( seed === $_ ) return; {
	this.seed = (seed < 0?-seed:seed) + 131;
}}
mt.Rand.__name__ = ["mt","Rand"];
mt.Rand.prototype.seed = null;
mt.Rand.prototype.clone = function() {
	var r = new mt.Rand(0);
	r.seed = this.seed;
	return r;
}
mt.Rand.prototype.random = function(n) {
	return ((this.seed = this.seed * 16807 % 2147483647) & 1073741823) % n;
}
mt.Rand.prototype.range = function(min,max,randSign) {
	if(randSign == null) randSign = false;
	return (min + ((this.seed = this.seed * 16807 % 2147483647) & 1073741823) % 10007 / 10007.0 * (max - min)) * (randSign?((this.seed = this.seed * 16807 % 2147483647) & 1073741823) % 2 * 2 - 1:1);
}
mt.Rand.prototype.irange = function(min,max,randSign) {
	if(randSign == null) randSign = false;
	return (min + ((this.seed = this.seed * 16807 % 2147483647) & 1073741823) % (max - min + 1)) * (randSign?((this.seed = this.seed * 16807 % 2147483647) & 1073741823) % 2 * 2 - 1:1);
}
mt.Rand.prototype.getSeed = function() {
	return Std["int"](this.seed) - 131;
}
mt.Rand.prototype.rand = function() {
	return ((this.seed = this.seed * 16807 % 2147483647) & 1073741823) % 10007 / 10007.0;
}
mt.Rand.prototype.sign = function() {
	return ((this.seed = this.seed * 16807 % 2147483647) & 1073741823) % 2 * 2 - 1;
}
mt.Rand.prototype.addSeed = function(d) {
	this.seed = (this.seed + d) % 2147483647 & 1073741823;
	if(this.seed == 0) this.seed = d + 1;
}
mt.Rand.prototype.initSeed = function(n,k) {
	if(k == null) k = 5;
	{
		var _g = 0;
		while(_g < k) {
			var i = _g++;
			n ^= n << 7 & 727393536;
			n ^= n << 15 & 462094336;
			n ^= n >>> 16;
			n &= 1073741823;
			var h = 5381;
			h = (h << 5) + h + (n & 255);
			h = (h << 5) + h + (n >> 8 & 255);
			h = (h << 5) + h + (n >> 16 & 255);
			h = (h << 5) + h + (n >> 24);
			n = h & 1073741823;
		}
	}
	this.seed = (n & 536870911) + 131;
}
mt.Rand.prototype["int"] = function() {
	return (this.seed = this.seed * 16807 % 2147483647) & 1073741823;
}
mt.Rand.prototype.__class__ = mt.Rand;
StringBuf = function(p) { if( p === $_ ) return; {
	this.b = new Array();
}}
StringBuf.__name__ = ["StringBuf"];
StringBuf.prototype.add = function(x) {
	this.b[this.b.length] = x;
}
StringBuf.prototype.addSub = function(s,pos,len) {
	this.b[this.b.length] = s.substr(pos,len);
}
StringBuf.prototype.addChar = function(c) {
	this.b[this.b.length] = String.fromCharCode(c);
}
StringBuf.prototype.toString = function() {
	return this.b.join("");
}
StringBuf.prototype.b = null;
StringBuf.prototype.__class__ = StringBuf;
ShopItemEffect = { __ename__ : ["ShopItemEffect"], __constructs__ : ["S_Item","S_Money","S_Staff","S_Pack"] }
ShopItemEffect.S_Item = function(i) { var $x = ["S_Item",0,i]; $x.__enum__ = ShopItemEffect; $x.toString = $estr; return $x; }
ShopItemEffect.S_Money = function(n) { var $x = ["S_Money",1,n]; $x.__enum__ = ShopItemEffect; $x.toString = $estr; return $x; }
ShopItemEffect.S_Staff = ["S_Staff",2];
ShopItemEffect.S_Staff.toString = $estr;
ShopItemEffect.S_Staff.__enum__ = ShopItemEffect;
ShopItemEffect.S_Pack = function(cat) { var $x = ["S_Pack",3,cat]; $x.__enum__ = ShopItemEffect; $x.toString = $estr; return $x; }
IntHash = function(p) { if( p === $_ ) return; {
	this.h = {}
	if(this.h.__proto__ != null) {
		this.h.__proto__ = null;
		delete(this.h.__proto__);
	}
	else null;
}}
IntHash.__name__ = ["IntHash"];
IntHash.prototype.h = null;
IntHash.prototype.set = function(key,value) {
	this.h[key] = value;
}
IntHash.prototype.get = function(key) {
	return this.h[key];
}
IntHash.prototype.exists = function(key) {
	return this.h[key] != null;
}
IntHash.prototype.remove = function(key) {
	if(this.h[key] == null) return false;
	delete(this.h[key]);
	return true;
}
IntHash.prototype.keys = function() {
	var a = new Array();
	
			for( x in this.h )
				a.push(x);
		;
	return a.iterator();
}
IntHash.prototype.iterator = function() {
	return { ref : this.h, it : this.keys(), hasNext : function() {
		return this.it.hasNext();
	}, next : function() {
		var i = this.it.next();
		return this.ref[i];
	}};
}
IntHash.prototype.toString = function() {
	var s = new StringBuf();
	s.b[s.b.length] = "{";
	var it = this.keys();
	{ var $it0 = it;
	while( $it0.hasNext() ) { var i = $it0.next();
	{
		s.b[s.b.length] = i;
		s.b[s.b.length] = " => ";
		s.b[s.b.length] = Std.string(this.get(i));
		if(it.hasNext()) s.b[s.b.length] = ", ";
	}
	}}
	s.b[s.b.length] = "}";
	return s.b.join("");
}
IntHash.prototype.__class__ = IntHash;
Std = function() { }
Std.__name__ = ["Std"];
Std["is"] = function(v,t) {
	return js.Boot.__instanceof(v,t);
}
Std.string = function(s) {
	return js.Boot.__string_rec(s,"");
}
Std["int"] = function(x) {
	if(x < 0) return Math.ceil(x);
	return Math.floor(x);
}
Std.parseInt = function(x) {
	var v = parseInt(x,10);
	if(v == 0 && x.charCodeAt(1) == 120) v = parseInt(x);
	if(isNaN(v)) return null;
	return v;
}
Std.parseFloat = function(x) {
	return parseFloat(x);
}
Std.random = function(x) {
	return Math.floor(Math.random() * x);
}
Std.prototype.__class__ = Std;
_Item = { __ename__ : ["_Item"], __constructs__ : ["_BUFFET","_RADIATOR","_STINK_BOMB","_HUMIDIFIER","_HIFI_SYSTEM","_OLD_BUFFET","_DJ","_PRESENT","_LABY_CUPBOARD","_MATTRESS","_FIREWORKS","_WALLET","_FRIEND","_REPAIR","_MONEY","_ISOLATION","_RANDPAINT","_RANDBOTTOM","_RANDTEXTURE","_RANDDECO","_RANDPAINTWARM","_RANDPAINTCOOL","_RESEARCH","_RESEARCH_GOLD","_PRESENT_XL"] }
_Item._BUFFET = ["_BUFFET",0];
_Item._BUFFET.toString = $estr;
_Item._BUFFET.__enum__ = _Item;
_Item._RADIATOR = ["_RADIATOR",1];
_Item._RADIATOR.toString = $estr;
_Item._RADIATOR.__enum__ = _Item;
_Item._STINK_BOMB = ["_STINK_BOMB",2];
_Item._STINK_BOMB.toString = $estr;
_Item._STINK_BOMB.__enum__ = _Item;
_Item._HUMIDIFIER = ["_HUMIDIFIER",3];
_Item._HUMIDIFIER.toString = $estr;
_Item._HUMIDIFIER.__enum__ = _Item;
_Item._HIFI_SYSTEM = ["_HIFI_SYSTEM",4];
_Item._HIFI_SYSTEM.toString = $estr;
_Item._HIFI_SYSTEM.__enum__ = _Item;
_Item._OLD_BUFFET = ["_OLD_BUFFET",5];
_Item._OLD_BUFFET.toString = $estr;
_Item._OLD_BUFFET.__enum__ = _Item;
_Item._DJ = ["_DJ",6];
_Item._DJ.toString = $estr;
_Item._DJ.__enum__ = _Item;
_Item._PRESENT = ["_PRESENT",7];
_Item._PRESENT.toString = $estr;
_Item._PRESENT.__enum__ = _Item;
_Item._LABY_CUPBOARD = ["_LABY_CUPBOARD",8];
_Item._LABY_CUPBOARD.toString = $estr;
_Item._LABY_CUPBOARD.__enum__ = _Item;
_Item._MATTRESS = ["_MATTRESS",9];
_Item._MATTRESS.toString = $estr;
_Item._MATTRESS.__enum__ = _Item;
_Item._FIREWORKS = ["_FIREWORKS",10];
_Item._FIREWORKS.toString = $estr;
_Item._FIREWORKS.__enum__ = _Item;
_Item._WALLET = ["_WALLET",11];
_Item._WALLET.toString = $estr;
_Item._WALLET.__enum__ = _Item;
_Item._FRIEND = ["_FRIEND",12];
_Item._FRIEND.toString = $estr;
_Item._FRIEND.__enum__ = _Item;
_Item._REPAIR = ["_REPAIR",13];
_Item._REPAIR.toString = $estr;
_Item._REPAIR.__enum__ = _Item;
_Item._MONEY = ["_MONEY",14];
_Item._MONEY.toString = $estr;
_Item._MONEY.__enum__ = _Item;
_Item._ISOLATION = ["_ISOLATION",15];
_Item._ISOLATION.toString = $estr;
_Item._ISOLATION.__enum__ = _Item;
_Item._RANDPAINT = ["_RANDPAINT",16];
_Item._RANDPAINT.toString = $estr;
_Item._RANDPAINT.__enum__ = _Item;
_Item._RANDBOTTOM = ["_RANDBOTTOM",17];
_Item._RANDBOTTOM.toString = $estr;
_Item._RANDBOTTOM.__enum__ = _Item;
_Item._RANDTEXTURE = ["_RANDTEXTURE",18];
_Item._RANDTEXTURE.toString = $estr;
_Item._RANDTEXTURE.__enum__ = _Item;
_Item._RANDDECO = ["_RANDDECO",19];
_Item._RANDDECO.toString = $estr;
_Item._RANDDECO.__enum__ = _Item;
_Item._RANDPAINTWARM = ["_RANDPAINTWARM",20];
_Item._RANDPAINTWARM.toString = $estr;
_Item._RANDPAINTWARM.__enum__ = _Item;
_Item._RANDPAINTCOOL = ["_RANDPAINTCOOL",21];
_Item._RANDPAINTCOOL.toString = $estr;
_Item._RANDPAINTCOOL.__enum__ = _Item;
_Item._RESEARCH = ["_RESEARCH",22];
_Item._RESEARCH.toString = $estr;
_Item._RESEARCH.__enum__ = _Item;
_Item._RESEARCH_GOLD = ["_RESEARCH_GOLD",23];
_Item._RESEARCH_GOLD.toString = $estr;
_Item._RESEARCH_GOLD.__enum__ = _Item;
_Item._PRESENT_XL = ["_PRESENT_XL",24];
_Item._PRESENT_XL.toString = $estr;
_Item._PRESENT_XL.__enum__ = _Item;
_Item.__meta__ = { fields : { _BUFFET : { rand : [10]}, _RADIATOR : { rand : [10]}, _STINK_BOMB : { rand : [10]}, _HUMIDIFIER : { rand : [10]}, _HIFI_SYSTEM : { rand : [10]}, _OLD_BUFFET : { rand : [0]}, _DJ : { rand : [0]}, _PRESENT : { rand : [20]}, _LABY_CUPBOARD : { rand : [4]}, _MATTRESS : { rand : [4]}, _FIREWORKS : { rand : [4]}, _WALLET : { rand : [4]}, _FRIEND : { rand : [10]}, _REPAIR : { rand : [2]}, _MONEY : { rand : [5]}, _ISOLATION : { rand : [4]}, _RANDPAINT : { rand : [0]}, _RANDBOTTOM : { rand : [0]}, _RANDTEXTURE : { rand : [0]}, _RANDDECO : { rand : [2]}, _RANDPAINTWARM : { rand : [0]}, _RANDPAINTCOOL : { rand : [0]}, _RESEARCH : { rand : [0]}, _RESEARCH_GOLD : { rand : [0]}, _PRESENT_XL : { rand : [0]}}};
ShopXml = function(hotel) { if( hotel === $_ ) return; {
	this.items = haxe.Unserializer.run(haxe.Serializer.run(ShopXml.BASE));
	{ var $it0 = this.items.iterator();
	while( $it0.hasNext() ) { var sitem = $it0.next();
	var $e = sitem.effect;
	switch( $e[1] ) {
	case 0:
	var item = $e[2];
	{
		null;
	}break;
	case 2:
	{
		var data = hotel.getStaffCost();
		sitem.money = data.money;
		sitem.tokens = data.tokens;
	}break;
	case 1:
	var n = $e[2];
	{
		sitem.desc = StringTools.replace(sitem.desc,"%",Std.string(n));
	}break;
	case 3:
	var catId = $e[2];
	{
		sitem.desc = StringTools.replace(sitem.desc,"%",sitem.cat);
	}break;
	}
	}}
}}
ShopXml.__name__ = ["ShopXml"];
ShopXml.init = function() {
	var raw = KtFiles.get("shop");
	if(raw == null || raw == "") throw "no shop data";
	var all = new IntHash();
	var xml = Xml.parse(raw);
	var fast = new haxe.xml.Fast(xml.firstChild());
	var id = 0;
	var catId = 0;
	{ var $it0 = fast.nodes.resolve("cat").iterator();
	while( $it0.hasNext() ) { var ncat = $it0.next();
	{
		{ var $it1 = ncat.nodes.resolve("p").iterator();
		while( $it1.hasNext() ) { var node = $it1.next();
		{
			var raw1 = StringTools.replace(node.att.resolve("id"),")","");
			var key = raw1.split("(")[0].toLowerCase();
			var data = raw1.split("(")[1];
			var p = { id : id, name : node.has.resolve("name")?node.att.resolve("name"):"?", desc : node.getInnerHTML() != null?node.getInnerHTML():"?", cat : ncat.att.resolve("name"), shortCat : ncat.has.resolve("short")?ncat.att.resolve("short"):null, catTag : ncat.att.resolve("tag"), catId : catId, effect : null, icon : node.has.resolve("icon")?StringTools.replace(ShopXml.ICON_PATH,"%",node.att.resolve("icon")):null, money : node.has.resolve("money")?Std.parseInt(node.att.resolve("money")):0, tokens : node.has.resolve("token")?Std.parseInt(node.att.resolve("token")):0, priority : node.has.resolve("priority")?Std.parseInt(node.att.resolve("priority")):0};
			switch(key) {
			case "staff":{
				p.effect = ShopItemEffect.S_Staff;
				p.money = 99999;
				p.tokens = 99999;
			}break;
			case "money":{
				p.effect = ShopItemEffect.S_Money(Std.parseInt(data));
			}break;
			case "item":{
				var it = Type.createEnum(_Item,"_" + data);
				var tdata = T.getItemText(it);
				p.effect = ShopItemEffect.S_Item(it);
				p.name = tdata._name;
				p.desc = tdata._rule;
				p.icon = StringTools.replace(ShopXml.ICON_PATH,"%","item_" + Std.string(it).substr(1).toLowerCase());
			}break;
			case "pack":{
				p.effect = ShopItemEffect.S_Pack(catId);
				p.desc = T.get.resolve("ShopPack");
			}break;
			default:{
				throw "unknown shop key " + key;
			}break;
			}
			all.set(id,p);
			id++;
		}
		}}
		catId++;
	}
	}}
	return all;
}
ShopXml.getCategories = function() {
	var all = new Hash();
	{ var $it0 = ShopXml.BASE.iterator();
	while( $it0.hasNext() ) { var sitem = $it0.next();
	all.set(sitem.catTag,{ id : sitem.catId, name : sitem.cat, 'short' : sitem.shortCat});
	}}
	return all;
}
ShopXml.getShortCategories = function() {
	var catHash = new IntHash();
	{ var $it0 = ShopXml.BASE.iterator();
	while( $it0.hasNext() ) { var sitem = $it0.next();
	var $e = sitem.effect;
	switch( $e[1] ) {
	case 0:
	var item = $e[2];
	{
		catHash.set(item[1],sitem.shortCat);
	}break;
	case 2:
	{
		null;
	}break;
	case 1:
	{
		null;
	}break;
	case 3:
	{
		null;
	}break;
	}
	}}
	return catHash;
}
ShopXml.prototype.items = null;
ShopXml.prototype.getSorted = function() {
	var allCats = new Array();
	{ var $it0 = this.items.iterator();
	while( $it0.hasNext() ) { var item = $it0.next();
	{
		if(allCats[item.catId] == null) allCats[item.catId] = new Array();
		allCats[item.catId].push(item);
	}
	}}
	{
		var _g = 0;
		while(_g < allCats.length) {
			var cat = allCats[_g];
			++_g;
			cat.sort(function(a,b) {
				if(a.priority < b.priority) return 1;
				if(a.priority > b.priority) return -1;
				if(a.name < b.name) return -1;
				if(a.name > b.name) return 1;
				return 0;
			});
		}
	}
	var $final = new Array();
	{
		var _g = 0;
		while(_g < allCats.length) {
			var cat = allCats[_g];
			++_g;
			var _g1 = 0;
			while(_g1 < cat.length) {
				var it = cat[_g1];
				++_g1;
				$final.push(it);
			}
		}
	}
	return $final;
}
ShopXml.prototype.__class__ = ShopXml;
haxe.Public = function() { }
haxe.Public.__name__ = ["haxe","Public"];
haxe.Public.prototype.__class__ = haxe.Public;
DateTools = function() { }
DateTools.__name__ = ["DateTools"];
DateTools.__format_get = function(d,e) {
	return (function($this) {
		var $r;
		switch(e) {
		case "%":{
			$r = "%";
		}break;
		case "b":{
			$r = ["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."][d.getMonth()];
		}break;
		case "B":{
			$r = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"][d.getMonth()];
		}break;
		case "a":{
			$r = ["dim.","lun.","mar.","mer.","jeu.","ven.","sam."][d.getDay()];
		}break;
		case "A":{
			$r = ["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"][d.getDay()];
		}break;
		case "C":{
			$r = StringTools.lpad(Std.string(Std["int"](d.getFullYear() / 100)),"0",2);
		}break;
		case "d":{
			$r = StringTools.lpad(Std.string(d.getDate()),"0",2);
		}break;
		case "D":{
			$r = DateTools.__format(d,"%m/%d/%y");
		}break;
		case "e":{
			$r = Std.string(d.getDate());
		}break;
		case "H":case "k":{
			$r = StringTools.lpad(Std.string(d.getHours()),e == "H"?"0":" ",2);
		}break;
		case "I":case "l":{
			$r = (function($this) {
				var $r;
				var hour = d.getHours() % 12;
				$r = StringTools.lpad(Std.string(hour == 0?12:hour),e == "I"?"0":" ",2);
				return $r;
			}($this));
		}break;
		case "m":{
			$r = StringTools.lpad(Std.string(d.getMonth() + 1),"0",2);
		}break;
		case "M":{
			$r = StringTools.lpad(Std.string(d.getMinutes()),"0",2);
		}break;
		case "n":{
			$r = "\n";
		}break;
		case "p":{
			$r = d.getHours() > 11?"PM":"AM";
		}break;
		case "r":{
			$r = DateTools.__format(d,"%I:%M:%S %p");
		}break;
		case "R":{
			$r = DateTools.__format(d,"%H:%M");
		}break;
		case "s":{
			$r = Std.string(Std["int"](d.getTime() / 1000));
		}break;
		case "S":{
			$r = StringTools.lpad(Std.string(d.getSeconds()),"0",2);
		}break;
		case "t":{
			$r = "\t";
		}break;
		case "T":{
			$r = DateTools.__format(d,"%H:%M:%S");
		}break;
		case "u":{
			$r = (function($this) {
				var $r;
				var t = d.getDay();
				$r = t == 0?"7":Std.string(t);
				return $r;
			}($this));
		}break;
		case "w":{
			$r = Std.string(d.getDay());
		}break;
		case "y":{
			$r = StringTools.lpad(Std.string(d.getFullYear() % 100),"0",2);
		}break;
		case "Y":{
			$r = Std.string(d.getFullYear());
		}break;
		default:{
			$r = (function($this) {
				var $r;
				throw "Date.format %" + e + "- not implemented yet.";
				return $r;
			}($this));
		}break;
		}
		return $r;
	}(this));
}
DateTools.__format = function(d,f) {
	var r = new StringBuf();
	var p = 0;
	while(true) {
		var np = f.indexOf("%",p);
		if(np < 0) break;
		r.b[r.b.length] = f.substr(p,np - p);
		r.b[r.b.length] = DateTools.__format_get(d,f.substr(np + 1,1));
		p = np + 2;
	}
	r.b[r.b.length] = f.substr(p,f.length - p);
	return r.b.join("");
}
DateTools.format = function(d,f) {
	return DateTools.__format(d,f);
}
DateTools.delta = function(d,t) {
	return Date.fromTime(d.getTime() + t);
}
DateTools.getMonthDays = function(d) {
	var month = d.getMonth();
	var year = d.getFullYear();
	if(month != 1) return DateTools.DAYS_OF_MONTH[month];
	var isB = year % 4 == 0 && year % 100 != 0 || year % 400 == 0;
	return isB?29:28;
}
DateTools.seconds = function(n) {
	return n * 1000.0;
}
DateTools.minutes = function(n) {
	return n * 60.0 * 1000.0;
}
DateTools.hours = function(n) {
	return n * 60.0 * 60.0 * 1000.0;
}
DateTools.days = function(n) {
	return n * 24.0 * 60.0 * 60.0 * 1000.0;
}
DateTools.parse = function(t) {
	var s = t / 1000;
	var m = s / 60;
	var h = m / 60;
	return { ms : t % 1000, seconds : Std["int"](s % 60), minutes : Std["int"](m % 60), hours : Std["int"](h % 24), days : Std["int"](h / 24)};
}
DateTools.make = function(o) {
	return o.ms + 1000.0 * (o.seconds + 60.0 * (o.minutes + 60.0 * (o.hours + 24.0 * o.days)));
}
DateTools.prototype.__class__ = DateTools;
Config = function() { }
Config.__name__ = ["Config"];
Config.prototype.__class__ = Config;
mt.deepnight.Day = { __ename__ : ["mt","deepnight","Day"], __constructs__ : ["Sunday","Monday","Tuesday","Wednersday","Thursday","Friday","Saturday"] }
mt.deepnight.Day.Sunday = ["Sunday",0];
mt.deepnight.Day.Sunday.toString = $estr;
mt.deepnight.Day.Sunday.__enum__ = mt.deepnight.Day;
mt.deepnight.Day.Monday = ["Monday",1];
mt.deepnight.Day.Monday.toString = $estr;
mt.deepnight.Day.Monday.__enum__ = mt.deepnight.Day;
mt.deepnight.Day.Tuesday = ["Tuesday",2];
mt.deepnight.Day.Tuesday.toString = $estr;
mt.deepnight.Day.Tuesday.__enum__ = mt.deepnight.Day;
mt.deepnight.Day.Wednersday = ["Wednersday",3];
mt.deepnight.Day.Wednersday.toString = $estr;
mt.deepnight.Day.Wednersday.__enum__ = mt.deepnight.Day;
mt.deepnight.Day.Thursday = ["Thursday",4];
mt.deepnight.Day.Thursday.toString = $estr;
mt.deepnight.Day.Thursday.__enum__ = mt.deepnight.Day;
mt.deepnight.Day.Friday = ["Friday",5];
mt.deepnight.Day.Friday.toString = $estr;
mt.deepnight.Day.Friday.__enum__ = mt.deepnight.Day;
mt.deepnight.Day.Saturday = ["Saturday",6];
mt.deepnight.Day.Saturday.toString = $estr;
mt.deepnight.Day.Saturday.__enum__ = mt.deepnight.Day;
Const = function() { }
Const.__name__ = ["Const"];
Const.allWallColors = function() {
	return Const.WALL_COLORS_WARM.concat(Const.WALL_COLORS_COOL);
}
Const.isEquipment = function(i) {
	return (function($this) {
		var $r;
		var $e = i;
		switch( $e[1] ) {
		case 17:
		case 16:
		case 20:
		case 21:
		case 18:
		case 19:
		case 7:
		case 24:
		case 22:
		case 23:
		case 13:
		case 14:
		{
			$r = false;
		}break;
		case 0:
		case 1:
		case 2:
		case 3:
		case 4:
		case 5:
		case 6:
		case 8:
		case 9:
		case 10:
		case 11:
		case 12:
		case 15:
		{
			$r = true;
		}break;
		}
		return $r;
	}(this));
}
Const.prototype.__class__ = Const;
Const.__interfaces__ = [haxe.Public];
if(typeof _TalentXml=='undefined') _TalentXml = {}
_TalentXml.DataGet = function(f) { if( f === $_ ) return; {
	haxe.xml.Proxy.call(this,f);
}}
_TalentXml.DataGet.__name__ = ["_TalentXml","DataGet"];
_TalentXml.DataGet.__super__ = haxe.xml.Proxy;
for(var k in haxe.xml.Proxy.prototype ) _TalentXml.DataGet.prototype[k] = haxe.xml.Proxy.prototype[k];
_TalentXml.DataGet.prototype.__class__ = _TalentXml.DataGet;
TalentXml = function() { }
TalentXml.__name__ = ["TalentXml"];
TalentXml.ALL = null;
TalentXml.init = function() {
	try {
		mt.deepnight.deprecated.TalentTree.STEP_REQ = Const.LAB_STEP_REQ;
		var raw = KtFiles.get("talents");
		var h = new Hash();
		var xml = Xml.parse(raw);
		var fast = new haxe.xml.Fast(xml.firstChild());
		var lid = 0;
		{ var $it0 = fast.nodes.resolve("l").iterator();
		while( $it0.hasNext() ) { var level = $it0.next();
		{
			{ var $it1 = level.nodes.resolve("t").iterator();
			while( $it1.hasNext() ) { var n = $it1.next();
			{
				var talent = { id : n.att.resolve("id"), name : n.att.resolve("name"), desc : n.getInnerHTML(), icon : n.has.resolve("icon")?n.att.resolve("icon"):null, lvl : lid, max : n.has.resolve("max")?Std.parseInt(n.att.resolve("max")):3, req : null};
				h.set(n.att.resolve("id"),talent);
			}
			}}
			lid++;
		}
		}}
		TalentXml.MAX_LEVEL = lid;
		TalentXml.ALL = h;
		return new _TalentXml.DataGet($closure(TalentXml.ALL,"get"));
	}
	catch( $e2 ) {
		{
			var e = $e2;
			{
				haxe.Log.trace(e,{ fileName : "TalentXml.hx", lineNumber : 41, className : "TalentXml", methodName : "init"});
				throw "FAILED";
			}
		}
	}
}
TalentXml.prototype.__class__ = TalentXml;
TextGen = function(seed) { if( seed === $_ ) return; {
	var raw = KtFiles.get("texts");
	if(raw == null || raw == "") TextGen.fatal("no data");
	{
		this.rseed = new mt.Rand(0);
		this.rseed.initSeed(seed);
	}
	if(TextGen.TEXTS == null) {
		TextGen.TEXTS = new Hash();
		var lines = raw.split("\n");
		var key = null;
		{
			var _g = 0;
			while(_g < lines.length) {
				var line = lines[_g];
				++_g;
				var trimmed = StringTools.trim(line);
				if(trimmed.length == 0) continue;
				if(line.charAt(0) == " ") TextGen.fatal("unexpected leading space around key " + key);
				if(line.charAt(0) != "\t") key = trimmed.toLowerCase();
				else {
					if(key == null) TextGen.fatal("unexpected : " + line);
					if(TextGen.TEXTS.get(key) == null) TextGen.TEXTS.set(key,new Array());
					TextGen.TEXTS.get(key).push(trimmed);
				}
			}
		}
	}
}}
TextGen.__name__ = ["TextGen"];
TextGen.TEXTS = null;
TextGen.fatal = function(err) {
	throw "TextGen : " + err;
}
TextGen.prototype.rseed = null;
TextGen.prototype.initSeed = function(s) {
	this.rseed = new mt.Rand(0);
	this.rseed.initSeed(s);
}
TextGen.prototype.get = function(key,rfunc,fl_firstRecurs) {
	if(fl_firstRecurs == null) fl_firstRecurs = true;
	if(rfunc == null) rfunc = $closure(this.rseed,"random");
	key = key.toLowerCase();
	var list = TextGen.TEXTS.get(key);
	if(key == null || list == null || list.length == 0) TextGen.fatal("unknown key " + key);
	var str = list[rfunc(list.length)];
	var list1 = str.split("%");
	if(list1.length > 1) {
		str = "";
		var i = 1;
		{
			var _g = 0;
			while(_g < list1.length) {
				var v = list1[_g];
				++_g;
				if(i % 2 == 0) str += this.get(v,null,false);
				else str += v;
				i++;
			}
		}
	}
	return str;
}
TextGen.prototype.format = function(key,data) {
	var str = this.get(key);
	var list = str.split("::");
	var n = 0;
	{
		var _g = 0, _g1 = Reflect.fields(data);
		while(_g < _g1.length) {
			var k = _g1[_g];
			++_g;
			str = StringTools.replace(str,"::" + k.substr(1) + "::",Reflect.field(data,k));
		}
	}
	return str;
}
TextGen.prototype.__class__ = TextGen;
if(!haxe.io) haxe.io = {}
haxe.io.Bytes = function(length,b) { if( length === $_ ) return; {
	this.length = length;
	this.b = b;
}}
haxe.io.Bytes.__name__ = ["haxe","io","Bytes"];
haxe.io.Bytes.alloc = function(length) {
	var a = new Array();
	{
		var _g = 0;
		while(_g < length) {
			var i = _g++;
			a.push(0);
		}
	}
	return new haxe.io.Bytes(length,a);
}
haxe.io.Bytes.ofString = function(s) {
	var a = new Array();
	{
		var _g1 = 0, _g = s.length;
		while(_g1 < _g) {
			var i = _g1++;
			var c = s.cca(i);
			if(c <= 127) a.push(c);
			else if(c <= 2047) {
				a.push(192 | c >> 6);
				a.push(128 | c & 63);
			}
			else if(c <= 65535) {
				a.push(224 | c >> 12);
				a.push(128 | c >> 6 & 63);
				a.push(128 | c & 63);
			}
			else {
				a.push(240 | c >> 18);
				a.push(128 | c >> 12 & 63);
				a.push(128 | c >> 6 & 63);
				a.push(128 | c & 63);
			}
		}
	}
	return new haxe.io.Bytes(a.length,a);
}
haxe.io.Bytes.ofData = function(b) {
	return new haxe.io.Bytes(b.length,b);
}
haxe.io.Bytes.prototype.length = null;
haxe.io.Bytes.prototype.b = null;
haxe.io.Bytes.prototype.get = function(pos) {
	return this.b[pos];
}
haxe.io.Bytes.prototype.set = function(pos,v) {
	this.b[pos] = v & 255;
}
haxe.io.Bytes.prototype.blit = function(pos,src,srcpos,len) {
	if(pos < 0 || srcpos < 0 || len < 0 || pos + len > this.length || srcpos + len > src.length) throw haxe.io.Error.OutsideBounds;
	var b1 = this.b;
	var b2 = src.b;
	if(b1 == b2 && pos > srcpos) {
		var i = len;
		while(i > 0) {
			i--;
			b1[i + pos] = b2[i + srcpos];
		}
		return;
	}
	{
		var _g = 0;
		while(_g < len) {
			var i = _g++;
			b1[i + pos] = b2[i + srcpos];
		}
	}
}
haxe.io.Bytes.prototype.sub = function(pos,len) {
	if(pos < 0 || len < 0 || pos + len > this.length) throw haxe.io.Error.OutsideBounds;
	return new haxe.io.Bytes(len,this.b.slice(pos,pos + len));
}
haxe.io.Bytes.prototype.compare = function(other) {
	var b1 = this.b;
	var b2 = other.b;
	var len = this.length < other.length?this.length:other.length;
	{
		var _g = 0;
		while(_g < len) {
			var i = _g++;
			if(b1[i] != b2[i]) return b1[i] - b2[i];
		}
	}
	return this.length - other.length;
}
haxe.io.Bytes.prototype.readString = function(pos,len) {
	if(pos < 0 || len < 0 || pos + len > this.length) throw haxe.io.Error.OutsideBounds;
	var s = "";
	var b = this.b;
	var fcc = $closure(String,"fromCharCode");
	var i = pos;
	var max = pos + len;
	while(i < max) {
		var c = b[i++];
		if(c < 128) {
			if(c == 0) break;
			s += fcc(c);
		}
		else if(c < 224) s += fcc((c & 63) << 6 | b[i++] & 127);
		else if(c < 240) {
			var c2 = b[i++];
			s += fcc((c & 31) << 12 | (c2 & 127) << 6 | b[i++] & 127);
		}
		else {
			var c2 = b[i++];
			var c3 = b[i++];
			s += fcc((c & 15) << 18 | (c2 & 127) << 12 | c3 << 6 & 127 | b[i++] & 127);
		}
	}
	return s;
}
haxe.io.Bytes.prototype.toString = function() {
	return this.readString(0,this.length);
}
haxe.io.Bytes.prototype.getData = function() {
	return this.b;
}
haxe.io.Bytes.prototype.__class__ = haxe.io.Bytes;
Gen = function(s) { if( s === $_ ) return; {
	this.raw = s;
	this.seed = 0;
	this.rseed = new mt.Rand(0);
	this.maHash = new Hash();
	this.initHash();
}}
Gen.__name__ = ["Gen"];
Gen.prototype.maHash = null;
Gen.prototype.raw = null;
Gen.prototype.seed = null;
Gen.prototype.rseed = null;
Gen.prototype.get = function(key,seed_) {
	this.seed = seed_;
	var str = "";
}
Gen.prototype.getName = function(s,seed) {
	this.seed = seed;
	var myString = "";
	var tabLine = this.raw.split("\n");
	var tabRecur = new Array();
	var recur = this.chercheString(s);
	tabRecur = recur.split("%");
	{
		var _g1 = 0, _g = tabRecur.length;
		while(_g1 < _g) {
			var i = _g1++;
			tabRecur[i] = this.getName(tabRecur[i],seed);
		}
	}
	return tabRecur.join("");
}
Gen.prototype.clearLine = function(array,shar) {
	if(shar == null) shar = 0;
	{
		var _g1 = 0, _g = array.length;
		while(_g1 < _g) {
			var i = _g1++;
			if(shar != 0) array[i] = StringTools.trim(array[i]);
			else array[i] = StringTools.rtrim(array[i]);
		}
	}
	{
		var _g1 = 0, _g = array.length;
		while(_g1 < _g) {
			var i = _g1++;
			if(array[i] == "") array.remove(array[i]);
		}
	}
	return array;
}
Gen.prototype.chercheString = function(s) {
	this.rseed.initSeed(this.seed);
	if(this.maHash.get(s) == null) throw "string: " + s + " introuvable";
	return this.maHash.get(s)[this.rseed.random(this.maHash.get(s).length)];
}
Gen.prototype.initHash = function() {
	var array = new Array();
	array = this.raw.split("\n");
	this.clearLine(array);
	var arrayS = new Array();
	var keyString = "";
	{
		var _g = 0;
		while(_g < array.length) {
			var i = array[_g];
			++_g;
			if(i.charAt(0) != "\t") {
				if(keyString != "" && arrayS != null) {
					arrayS = this.clearLine(arrayS,1);
					this.maHash.set(keyString,arrayS);
				}
				keyString = i;
				arrayS = new Array();
			}
			else {
				arrayS.push(i);
			}
		}
	}
}
Gen.prototype.format = function(key,data,seed) {
	var str = this.getName(key,seed);
	{
		var _g = 0, _g1 = Reflect.fields(data);
		while(_g < _g1.length) {
			var fieldName = _g1[_g];
			++_g;
			var value = Reflect.field(data,fieldName);
			str = StringTools.replace(str,"::" + fieldName + "::",value);
		}
	}
	return str;
}
Gen.prototype.__class__ = Gen;
_Client = function(id,timeArrive,hotel,tg) { if( id === $_ ) return; {
	this._activity = null;
	this._activityEnd = null;
	this._baseHappy = Const.H_BASE;
	this._bonusHappy = 0;
	this._movePenalty = 0;
	this._malusHappy = 0;
	this._id = id;
	this._happyLog = new List();
	this._timeArrive = timeArrive;
	this._like = new List();
	this._dislike = new List();
	this._effect = new List();
	this._vip = false;
	this._color = null;
	this.generate(hotel,tg);
	if(this._type == _MonsterFamily._MF_SM) this._baseHappy += Std["int"](hotel.getTalentRatio(TalentXml.get.resolve("specSM")) * 2);
	if(this._type == _MonsterFamily._MF_BLOB) this._baseHappy += Std["int"](hotel.getTalentRatio(TalentXml.get.resolve("specBlob")) * 2);
	this._happyness = this._baseHappy;
}}
_Client.__name__ = ["_Client"];
_Client.getAvailableFx = function(level) {
	var all = [_Likes._WATER,_Likes._FIRE,_Likes._ODOR];
	if(level > 0) all = all.concat([_Likes._FOOD,_Likes._NOISE]);
	return all;
}
_Client.printHappyLog = function(hl) {
	var value = "<span class='value'>" + (hl._n > 0?"+":"") + hl._n + "</span> ";
	var reason = (function($this) {
		var $r;
		var $e = hl._mod;
		switch( $e[1] ) {
		case 0:
		{
			$r = T.get.resolve("HappyBase");
		}break;
		case 1:
		{
			$r = T.get.resolve("HappyBonus");
		}break;
		case 6:
		{
			$r = T.get.resolve("HappyMalus");
		}break;
		case 3:
		{
			$r = T.get.resolve("HappyRoomState");
		}break;
		case 4:
		{
			$r = T.get.resolve("HappyHystery");
		}break;
		case 2:
		{
			$r = T.get.resolve("HappyMove");
		}break;
		case 5:
		var l = $e[2];
		{
			$r = (function($this) {
				var $r;
				var base = "<strong>" + _Client.getLikeName(l) + "</strong>";
				$r = !hl._present?T.get.resolve("LikeMissing") + " : " + base:T.get.resolve("LikePresent") + " : " + base;
				return $r;
			}($this));
		}break;
		}
		return $r;
	}(this));
	return "<span class='" + (hl._n < 0?"negative":"positive") + "'>" + value + reason + "</span>";
}
_Client.getLikeName = function(l) {
	var lstr = ("" + l).substr(1);
	return T.getByKey("Like" + lstr);
}
_Client.prototype._id = null;
_Client.prototype._name = null;
_Client.prototype._job = null;
_Client.prototype._happyness = null;
_Client.prototype._timeArrive = null;
_Client.prototype._like = null;
_Client.prototype._dislike = null;
_Client.prototype._effect = null;
_Client.prototype._type = null;
_Client.prototype._money = null;
_Client.prototype._dateLeaving = null;
_Client.prototype._item = null;
_Client.prototype._baseHappy = null;
_Client.prototype._bonusHappy = null;
_Client.prototype._malusHappy = null;
_Client.prototype._movePenalty = null;
_Client.prototype._activityEnd = null;
_Client.prototype._activity = null;
_Client.prototype._happyLog = null;
_Client.prototype._serviceEnd = null;
_Client.prototype._serviceType = null;
_Client.prototype._vip = null;
_Client.prototype._death = null;
_Client.prototype._color = null;
_Client.prototype.toString = function() {
	return this._name + "(" + this._id + ")[h=" + this._happyness + "]";
}
_Client.prototype.initSpreads = function() {
	this._effect = new List();
	if(this._type != _MonsterFamily._MF_GHOST) {
		var eS = { _effect : _Likes._NEIGHBOR, _spreading : _TypeSpread.CROSS};
		this._effect.add(eS);
	}
	if(this._type == _MonsterFamily._MF_ZOMBIE) this._effect.add({ _effect : _Likes._JOY, _spreading : _TypeSpread.CROSS});
}
_Client.prototype.generate = function(hotel,tg) {
	this.generateType(hotel._level);
	this.initSpreads();
	this.generateEffect(hotel._level);
	this.initLikes();
	this.generateLikes(hotel._level);
	this.generateItem(hotel);
	if(tg != null) this._name = tg.get(Std.string(this._type).substr(1));
	this._money = Const.CLIENT_MONEY;
	this._dateLeaving = this.makeDateLeaving(hotel,this._timeArrive);
}
_Client.prototype.brainWash = function(hotel) {
	this.initSpreads();
	this.generateEffect(hotel._level);
	this.initLikes();
	this.generateLikes(hotel._level);
}
_Client.prototype.generateEffect = function(level) {
	var n = this._type == _MonsterFamily._MF_VEGETAL?2:this._type == _MonsterFamily._MF_GHOST?0:1;
	var allFx = _Client.getAvailableFx(level);
	if(this._id == 0) {
		this._effect.add({ _effect : _Likes._ODOR, _spreading : _TypeSpread.CROSS});
		allFx.remove(_Likes._ODOR);
		n--;
	}
	if(this._id == 1) {
		this._effect.add({ _effect : _Likes._FIRE, _spreading : _TypeSpread.CROSS});
		allFx.remove(_Likes._NOISE);
		n--;
	}
	while(n > 0) {
		var eS = { _effect : allFx.splice(Std.random(allFx.length),1)[0], _spreading : _TypeSpread.CROSS};
		this._effect.add(eS);
		n--;
	}
}
_Client.prototype.initLikes = function() {
	this._like = new List();
	this._dislike = new List();
}
_Client.prototype.generateLikes = function(level) {
	if(this._id == 0) {
		this._like.add(_Likes._FIRE);
		this._like.add(_Likes._NEIGHBOR);
		return;
	}
	if(this._id == 1) {
		this._like.add(_Likes._ODOR);
		this._like.add(_Likes._NEIGHBOR);
		return;
	}
	var tabLikes = _Client.getAvailableFx(level);
	var nLike = Std.random(3);
	var nDislike = 2 - nLike;
	{
		var _g = 0;
		while(_g < nLike) {
			var i = _g++;
			this._like.add(tabLikes.splice(Std.random(tabLikes.length),1)[0]);
		}
	}
	{
		var _g = 0;
		while(_g < nDislike) {
			var i = _g++;
			this._dislike.add(tabLikes.splice(Std.random(tabLikes.length),1)[0]);
		}
	}
}
_Client.prototype.generateType = function(lvl) {
	var types = [_MonsterFamily._MF_FIRE,_MonsterFamily._MF_BASIC,_MonsterFamily._MF_BUSINESS];
	if(lvl >= 2) {
		types.push(_MonsterFamily._MF_FRANK);
		types.push(_MonsterFamily._MF_ZOMBIE);
	}
	if(lvl >= 3) {
		types.push(_MonsterFamily._MF_AQUA);
		types.push(_MonsterFamily._MF_BLOB);
		types.push(_MonsterFamily._MF_FLYING);
	}
	if(lvl >= 4) {
		types.push(_MonsterFamily._MF_SM);
		types.push(_MonsterFamily._MF_VEGETAL);
	}
	if(lvl >= 5) {
		types.push(_MonsterFamily._MF_GHOST);
	}
	if(lvl >= 6) {
		types.push(_MonsterFamily._MF_BOMB);
	}
	this._type = types[Std.random(types.length)];
}
_Client.prototype.doActivity = function(act,end) {
	this._activity = act;
	this._activityEnd = end;
}
_Client.prototype.generateItem = function(hotel) {
	var rlist = new mt.deepnight.RandList();
	{
		var _g = 0, _g1 = Type.getEnumConstructs(_Item);
		while(_g < _g1.length) {
			var key = _g1[_g];
			++_g;
			var it = Type.createEnum(_Item,key);
			rlist.add(it,hotel.getItemDropChance(it));
		}
	}
	this._item = rlist.draw();
}
_Client.prototype.initService = function(hotel,now,range) {
	if(!hotel.hasServices()) this._serviceEnd = DateTools.delta(now,DateTools.days(30));
	else {
		var h = Const.SERVICE_VISIBILITY + DateTools.hours(range.draw(null));
		this._serviceEnd = DateTools.delta(now,h);
		if(this._serviceEnd.getTime() >= this._dateLeaving.getTime()) this._serviceEnd = DateTools.delta(this._dateLeaving,DateTools.days(99));
		var serviceKeys = Type.getEnumConstructs(_ServiceType);
		var services = new Array();
		{
			var _g = 0;
			while(_g < serviceKeys.length) {
				var k = serviceKeys[_g];
				++_g;
				var s = Type.createEnum(_ServiceType,k);
				if(hotel.canBuildRoom(_Room.getServiceRoom(s))) services.push(s);
			}
		}
		this._serviceType = services[Std.random(services.length)];
	}
}
_Client.prototype.makeDateLeaving = function(hotel,arrival) {
	var stay = new mt.deepnight.RandList();
	stay.add(1,100);
	if(hotel._level >= 2) stay.add(2,hotel._level == 2?20:50);
	if(hotel._level > 2) stay.add(3,20);
	var date = DateTools.delta(arrival,DateTools.days(stay.draw()));
	return mt.deepnight.Lib.setTime(date,Const.LEAVE_TIME,null,null);
}
_Client.prototype.getBaseGain = function(hotel,room) {
	var h = this.getHappyness();
	var factor = (function($this) {
		var $r;
		switch(h) {
		case 0:{
			$r = 0;
		}break;
		case 1:{
			$r = 0.05;
		}break;
		case 2:{
			$r = 0.1;
		}break;
		case 3:{
			$r = 0.15;
		}break;
		case 4:{
			$r = 0.2;
		}break;
		case 5:{
			$r = 0.3;
		}break;
		case 6:{
			$r = 0.45;
		}break;
		case 7:{
			$r = 0.55;
		}break;
		case 8:{
			$r = 0.7;
		}break;
		case 9:{
			$r = 0.8;
		}break;
		case 10:{
			$r = 1.0;
		}break;
		}
		return $r;
	}(this));
	if(h <= 0) factor = 0;
	if(h >= _Client.MAX_HAPPYNESS) factor = 1;
	var gain = this._money * factor;
	if(this._type == _MonsterFamily._MF_BLOB) {
		if(h >= 10) gain = Math.round(gain * 1.7);
		else gain = Math.round(gain * 0.5);
	}
	gain *= 1 + (function($this) {
		var $r;
		var $e = $this._type;
		switch( $e[1] ) {
		case 1:
		{
			$r = hotel.getTalentRatio(TalentXml.get.resolve("specAqua"));
		}break;
		case 2:
		{
			$r = 0;
		}break;
		case 0:
		{
			$r = 0;
		}break;
		case 5:
		{
			$r = hotel.getTalentRatio(TalentXml.get.resolve("specBomb"));
		}break;
		case 3:
		{
			$r = 0;
		}break;
		case 7:
		{
			$r = 0;
		}break;
		case 4:
		{
			$r = 0;
		}break;
		case 6:
		{
			$r = hotel.getTalentRatio(TalentXml.get.resolve("specVegetal"));
		}break;
		case 8:
		{
			$r = 0;
		}break;
		case 9:
		{
			$r = 0;
		}break;
		case 10:
		{
			$r = 0;
		}break;
		case 11:
		{
			$r = 0;
		}break;
		case 12:
		{
			$r = 0;
		}break;
		}
		return $r;
	}(this));
	if(room._level == 1) gain *= 1.2;
	if(room._level == 2) gain *= 1.6;
	if(room.hasEquipment(_Item._WALLET)) gain *= 1.25;
	return Math.floor(gain);
}
_Client.prototype.makeVip = function() {
	if(this._vip) return;
	this._vip = true;
	this._baseHappy -= Const.H_LIKE_OK;
	this._like.add(_Likes._LUX_ROOM);
}
_Client.prototype.isUnstable = function() {
	return this._death != null;
}
_Client.prototype.getHappyness = function() {
	return Std["int"](Math.max(0,Math.min(_Client.MAX_HAPPYNESS,this._happyness)));
}
_Client.prototype.hasServiceWaiting = function(now) {
	if(this._serviceEnd == null) return false;
	var nowT = now.getTime();
	var endT = this._serviceEnd.getTime();
	return nowT <= endT && nowT >= DateTools.delta(this._serviceEnd,-Const.SERVICE_VISIBILITY).getTime() && nowT < endT;
}
_Client.prototype.__class__ = _Client;
IntIter = function(min,max) { if( min === $_ ) return; {
	this.min = min;
	this.max = max;
}}
IntIter.__name__ = ["IntIter"];
IntIter.prototype.min = null;
IntIter.prototype.max = null;
IntIter.prototype.hasNext = function() {
	return this.min < this.max;
}
IntIter.prototype.next = function() {
	return this.min++;
}
IntIter.prototype.__class__ = IntIter;
KtApi = function(p) { if( p === $_ ) return; {
	null;
}}
KtApi.__name__ = ["KtApi"];
KtApi.prototype.useGameMoney = function(sum,a,b) {
	null;
}
KtApi.prototype.incrementGoal = function(g) {
	KtServer.goal(g);
}
KtApi.prototype.getDataURL = function() {
	return KtServer.DATA_URL;
}
KtApi.prototype.__class__ = KtApi;
App = function() { }
App.__name__ = ["App"];
App.configureTemplo = function() {
	null;
}
App.prototype.__class__ = App;
haxe.io.Error = { __ename__ : ["haxe","io","Error"], __constructs__ : ["Blocked","Overflow","OutsideBounds","Custom"] }
haxe.io.Error.Blocked = ["Blocked",0];
haxe.io.Error.Blocked.toString = $estr;
haxe.io.Error.Blocked.__enum__ = haxe.io.Error;
haxe.io.Error.Overflow = ["Overflow",1];
haxe.io.Error.Overflow.toString = $estr;
haxe.io.Error.Overflow.__enum__ = haxe.io.Error;
haxe.io.Error.OutsideBounds = ["OutsideBounds",2];
haxe.io.Error.OutsideBounds.toString = $estr;
haxe.io.Error.OutsideBounds.__enum__ = haxe.io.Error;
haxe.io.Error.Custom = function(e) { var $x = ["Custom",3,e]; $x.__enum__ = haxe.io.Error; $x.toString = $estr; return $x; }
_DecoType = { __ename__ : ["_DecoType"], __constructs__ : ["DecoPlantSmall","DecoPlantLarge","DecoPaintSmall","DecoLight","DecoFurniture","DecoSofa","DecoDesk"] }
_DecoType.DecoPlantSmall = ["DecoPlantSmall",0];
_DecoType.DecoPlantSmall.toString = $estr;
_DecoType.DecoPlantSmall.__enum__ = _DecoType;
_DecoType.DecoPlantLarge = ["DecoPlantLarge",1];
_DecoType.DecoPlantLarge.toString = $estr;
_DecoType.DecoPlantLarge.__enum__ = _DecoType;
_DecoType.DecoPaintSmall = ["DecoPaintSmall",2];
_DecoType.DecoPaintSmall.toString = $estr;
_DecoType.DecoPaintSmall.__enum__ = _DecoType;
_DecoType.DecoLight = ["DecoLight",3];
_DecoType.DecoLight.toString = $estr;
_DecoType.DecoLight.__enum__ = _DecoType;
_DecoType.DecoFurniture = ["DecoFurniture",4];
_DecoType.DecoFurniture.toString = $estr;
_DecoType.DecoFurniture.__enum__ = _DecoType;
_DecoType.DecoSofa = ["DecoSofa",5];
_DecoType.DecoSofa.toString = $estr;
_DecoType.DecoSofa.__enum__ = _DecoType;
_DecoType.DecoDesk = ["DecoDesk",6];
_DecoType.DecoDesk.toString = $estr;
_DecoType.DecoDesk.__enum__ = _DecoType;
_ServiceType = { __ename__ : ["_ServiceType"], __constructs__ : ["ServiceWash","ServiceShoe","ServiceFridge","ServiceAlcool"] }
_ServiceType.ServiceWash = ["ServiceWash",0];
_ServiceType.ServiceWash.toString = $estr;
_ServiceType.ServiceWash.__enum__ = _ServiceType;
_ServiceType.ServiceShoe = ["ServiceShoe",1];
_ServiceType.ServiceShoe.toString = $estr;
_ServiceType.ServiceShoe.__enum__ = _ServiceType;
_ServiceType.ServiceFridge = ["ServiceFridge",2];
_ServiceType.ServiceFridge.toString = $estr;
_ServiceType.ServiceFridge.__enum__ = _ServiceType;
_ServiceType.ServiceAlcool = ["ServiceAlcool",3];
_ServiceType.ServiceAlcool.toString = $estr;
_ServiceType.ServiceAlcool.__enum__ = _ServiceType;
_Staff = function(id) { if( id === $_ ) return; {
	this._id = id;
	this._endDate = null;
	this._roomId = null;
	this._job = _TypeJob.J_NONE;
}}
_Staff.__name__ = ["_Staff"];
_Staff.prototype._endDate = null;
_Staff.prototype._roomId = null;
_Staff.prototype._job = null;
_Staff.prototype._id = null;
_Staff.prototype.work = function(hotel,date,job,room,client) {
	this.finish();
	var $e = job;
	switch( $e[1] ) {
	case 0:
	{
		this._job = job;
		this._roomId = room._id;
		this._endDate = DateTools.delta(date,Const.JOB_REPAIR_DURATION);
	}break;
	case 1:
	{
		this._job = job;
		this._roomId = room._id;
	}break;
	case 2:
	{
		this._job = job;
		this._roomId = room._id;
		var duration = Const.JOB_ATTENDING_DURATION;
		duration *= 1 - hotel.getTalentRatio(TalentXml.get.resolve("attendDuration")) * 0.5;
		if(client._type == _MonsterFamily._MF_AQUA) duration += DateTools.hours(3);
		this._endDate = DateTools.delta(date,duration);
	}break;
	case 3:
	{
		this._job = job;
		this._roomId = room._id;
	}break;
	case 4:
	{
		null;
	}break;
	}
}
_Staff.prototype.finish = function() {
	this._endDate = null;
	this._roomId = null;
	this._job = _TypeJob.J_NONE;
}
_Staff.prototype.__class__ = _Staff;
_TypeJob = { __ename__ : ["_TypeJob"], __constructs__ : ["J_HOUSEWORK","J_LOBBY","J_ATTEND_TO","J_ADVERT","J_NONE"] }
_TypeJob.J_HOUSEWORK = ["J_HOUSEWORK",0];
_TypeJob.J_HOUSEWORK.toString = $estr;
_TypeJob.J_HOUSEWORK.__enum__ = _TypeJob;
_TypeJob.J_LOBBY = ["J_LOBBY",1];
_TypeJob.J_LOBBY.toString = $estr;
_TypeJob.J_LOBBY.__enum__ = _TypeJob;
_TypeJob.J_ATTEND_TO = ["J_ATTEND_TO",2];
_TypeJob.J_ATTEND_TO.toString = $estr;
_TypeJob.J_ATTEND_TO.__enum__ = _TypeJob;
_TypeJob.J_ADVERT = ["J_ADVERT",3];
_TypeJob.J_ADVERT.toString = $estr;
_TypeJob.J_ADVERT.__enum__ = _TypeJob;
_TypeJob.J_NONE = ["J_NONE",4];
_TypeJob.J_NONE.toString = $estr;
_TypeJob.J_NONE.__enum__ = _TypeJob;
_AnimType = { __ename__ : ["_AnimType"], __constructs__ : ["Explode","HappyChange","HappyChangeQueue","MoneyChange","ResearchUp","ClientTimeChange","NewClient","FameChange"] }
_AnimType.Explode = ["Explode",0];
_AnimType.Explode.toString = $estr;
_AnimType.Explode.__enum__ = _AnimType;
_AnimType.HappyChange = function(n) { var $x = ["HappyChange",1,n]; $x.__enum__ = _AnimType; $x.toString = $estr; return $x; }
_AnimType.HappyChangeQueue = function(cid,n) { var $x = ["HappyChangeQueue",2,cid,n]; $x.__enum__ = _AnimType; $x.toString = $estr; return $x; }
_AnimType.MoneyChange = function(n) { var $x = ["MoneyChange",3,n]; $x.__enum__ = _AnimType; $x.toString = $estr; return $x; }
_AnimType.ResearchUp = function(n) { var $x = ["ResearchUp",4,n]; $x.__enum__ = _AnimType; $x.toString = $estr; return $x; }
_AnimType.ClientTimeChange = function(minuteDelta) { var $x = ["ClientTimeChange",5,minuteDelta]; $x.__enum__ = _AnimType; $x.toString = $estr; return $x; }
_AnimType.NewClient = function(cid) { var $x = ["NewClient",6,cid]; $x.__enum__ = _AnimType; $x.toString = $estr; return $x; }
_AnimType.FameChange = function(n) { var $x = ["FameChange",7,n]; $x.__enum__ = _AnimType; $x.toString = $estr; return $x; }
_PlayerAction = { __ename__ : ["_PlayerAction"], __constructs__ : ["P_MOVE_CLIENT","P_ADD_CLIENT_FROM_QUEUE","P_SWAP_ROOM","P_INIT","P_VIEW_HOTEL","P_TAKE_ITEM","P_USE_ITEM","P_SEND_STAFF","P_CANCEL_STAFF","P_PING","P_EXTEND_FLOOR_L","P_EXTEND_FLOOR_R","P_EXTEND_ROOF","P_LEVEL_UP","P_REMOVE_ITEM","P_SERVICE","P_CLIENT_INFOS","P_SET_DECO","P_CLIENT_CALL","P_SWAP_QUEUE","P_DEBUG","P_PAY_TAX"] }
_PlayerAction.P_MOVE_CLIENT = function(oldFloor,OldRoomNumber,newFloorNumber,newRoomNumber) { var $x = ["P_MOVE_CLIENT",0,oldFloor,OldRoomNumber,newFloorNumber,newRoomNumber]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_ADD_CLIENT_FROM_QUEUE = function(clientId,floor,roomNumber) { var $x = ["P_ADD_CLIENT_FROM_QUEUE",1,clientId,floor,roomNumber]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_SWAP_ROOM = function(floor,room,type) { var $x = ["P_SWAP_ROOM",2,floor,room,type]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_INIT = ["P_INIT",3];
_PlayerAction.P_INIT.toString = $estr;
_PlayerAction.P_INIT.__enum__ = _PlayerAction;
_PlayerAction.P_VIEW_HOTEL = function(uid) { var $x = ["P_VIEW_HOTEL",4,uid]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_TAKE_ITEM = function(floor,room) { var $x = ["P_TAKE_ITEM",5,floor,room]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_USE_ITEM = function(floor,x,item) { var $x = ["P_USE_ITEM",6,floor,x,item]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_SEND_STAFF = function(id,floor,room) { var $x = ["P_SEND_STAFF",7,id,floor,room]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_CANCEL_STAFF = function(floor,room) { var $x = ["P_CANCEL_STAFF",8,floor,room]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_PING = ["P_PING",9];
_PlayerAction.P_PING.toString = $estr;
_PlayerAction.P_PING.__enum__ = _PlayerAction;
_PlayerAction.P_EXTEND_FLOOR_L = function(floor) { var $x = ["P_EXTEND_FLOOR_L",10,floor]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_EXTEND_FLOOR_R = function(floor) { var $x = ["P_EXTEND_FLOOR_R",11,floor]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_EXTEND_ROOF = function(x) { var $x = ["P_EXTEND_ROOF",12,x]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_LEVEL_UP = function(floor,x) { var $x = ["P_LEVEL_UP",13,floor,x]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_REMOVE_ITEM = function(floor,x,item) { var $x = ["P_REMOVE_ITEM",14,floor,x,item]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_SERVICE = function(floor,x) { var $x = ["P_SERVICE",15,floor,x]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_CLIENT_INFOS = function(clientId) { var $x = ["P_CLIENT_INFOS",16,clientId]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_SET_DECO = function(decoItems) { var $x = ["P_SET_DECO",17,decoItems]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_CLIENT_CALL = ["P_CLIENT_CALL",18];
_PlayerAction.P_CLIENT_CALL.toString = $estr;
_PlayerAction.P_CLIENT_CALL.__enum__ = _PlayerAction;
_PlayerAction.P_SWAP_QUEUE = function(c1,c2) { var $x = ["P_SWAP_QUEUE",19,c1,c2]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_DEBUG = function(f,x) { var $x = ["P_DEBUG",20,f,x]; $x.__enum__ = _PlayerAction; $x.toString = $estr; return $x; }
_PlayerAction.P_PAY_TAX = ["P_PAY_TAX",21];
_PlayerAction.P_PAY_TAX.toString = $estr;
_PlayerAction.P_PAY_TAX.__enum__ = _PlayerAction;
_Log = { __ename__ : ["_Log"], __constructs__ : ["L_ADD_A_CLIENT_IN_ROOM","L_MOVE_A_CLIENT","L_NEW_FLOOR","L_SWAP_ROOM","L_ERROR","L_MSG","L_FATAL","L_CLIENT_LEFT","L_ROOM_CHANGE_LIFE","L_NEW_ITEM","L_TAKE_ITEM","L_ADD_STAFF_IN_ROOM","L_REFRESH","L_HTML","L_NEW_EXT_COST","L_QUEST","L_ANIM","L_ADD_A_CLIENT_IN_LAB","L_EVENT","L_NEW_SROOM_COST"] }
_Log.L_ADD_A_CLIENT_IN_ROOM = function(clientId,floor,room) { var $x = ["L_ADD_A_CLIENT_IN_ROOM",0,clientId,floor,room]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_MOVE_A_CLIENT = function(oldFloor,OldRoomNumber,newFloorNumber,newRoomNumber) { var $x = ["L_MOVE_A_CLIENT",1,oldFloor,OldRoomNumber,newFloorNumber,newRoomNumber]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_NEW_FLOOR = ["L_NEW_FLOOR",2];
_Log.L_NEW_FLOOR.toString = $estr;
_Log.L_NEW_FLOOR.__enum__ = _Log;
_Log.L_SWAP_ROOM = function(floor,room,type) { var $x = ["L_SWAP_ROOM",3,floor,room,type]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_ERROR = function(msg) { var $x = ["L_ERROR",4,msg]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_MSG = function(msg) { var $x = ["L_MSG",5,msg]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_FATAL = function(msg) { var $x = ["L_FATAL",6,msg]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_CLIENT_LEFT = function(floor,room) { var $x = ["L_CLIENT_LEFT",7,floor,room]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_ROOM_CHANGE_LIFE = function(floor,room) { var $x = ["L_ROOM_CHANGE_LIFE",8,floor,room]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_NEW_ITEM = function(floor,room,i) { var $x = ["L_NEW_ITEM",9,floor,room,i]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_TAKE_ITEM = function(i) { var $x = ["L_TAKE_ITEM",10,i]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_ADD_STAFF_IN_ROOM = function(f,r,id,job) { var $x = ["L_ADD_STAFF_IN_ROOM",11,f,r,id,job]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_REFRESH = ["L_REFRESH",12];
_Log.L_REFRESH.toString = $estr;
_Log.L_REFRESH.__enum__ = _Log;
_Log.L_HTML = function(html) { var $x = ["L_HTML",13,html]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_NEW_EXT_COST = function(cost) { var $x = ["L_NEW_EXT_COST",14,cost]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_QUEST = function(fl_newQuest,html) { var $x = ["L_QUEST",15,fl_newQuest,html]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_ANIM = function(f,x,a) { var $x = ["L_ANIM",16,f,x,a]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_ADD_A_CLIENT_IN_LAB = function(f,x) { var $x = ["L_ADD_A_CLIENT_IN_LAB",17,f,x]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_EVENT = function(msg) { var $x = ["L_EVENT",18,msg]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Log.L_NEW_SROOM_COST = function(cost) { var $x = ["L_NEW_SROOM_COST",19,cost]; $x.__enum__ = _Log; $x.toString = $estr; return $x; }
_Likes = { __ename__ : ["_Likes"], __constructs__ : ["_NOISE","_WATER","_FIRE","_ODOR","_FOOD","_NEIGHBOR","_JOY","_LUX_ROOM"] }
_Likes._NOISE = ["_NOISE",0];
_Likes._NOISE.toString = $estr;
_Likes._NOISE.__enum__ = _Likes;
_Likes._WATER = ["_WATER",1];
_Likes._WATER.toString = $estr;
_Likes._WATER.__enum__ = _Likes;
_Likes._FIRE = ["_FIRE",2];
_Likes._FIRE.toString = $estr;
_Likes._FIRE.__enum__ = _Likes;
_Likes._ODOR = ["_ODOR",3];
_Likes._ODOR.toString = $estr;
_Likes._ODOR.__enum__ = _Likes;
_Likes._FOOD = ["_FOOD",4];
_Likes._FOOD.toString = $estr;
_Likes._FOOD.__enum__ = _Likes;
_Likes._NEIGHBOR = ["_NEIGHBOR",5];
_Likes._NEIGHBOR.toString = $estr;
_Likes._NEIGHBOR.__enum__ = _Likes;
_Likes._JOY = ["_JOY",6];
_Likes._JOY.toString = $estr;
_Likes._JOY.__enum__ = _Likes;
_Likes._LUX_ROOM = ["_LUX_ROOM",7];
_Likes._LUX_ROOM.toString = $estr;
_Likes._LUX_ROOM.__enum__ = _Likes;
_TypeRoom = { __ename__ : ["_TypeRoom"], __constructs__ : ["_TR_VOID","_TR_BEDROOM","_TR_NONE","_TR_LOBBY","_TR_POOL","_TR_RESTAURANT","_TR_FURNACE","_TR_BIN","_TR_DISCO","_TR_SERV_WASH","_TR_SERV_SHOE","_TR_SERV_FRIDGE","_TR_SERV_ALCOOL","_TR_LAB"] }
_TypeRoom._TR_VOID = ["_TR_VOID",0];
_TypeRoom._TR_VOID.toString = $estr;
_TypeRoom._TR_VOID.__enum__ = _TypeRoom;
_TypeRoom._TR_BEDROOM = ["_TR_BEDROOM",1];
_TypeRoom._TR_BEDROOM.toString = $estr;
_TypeRoom._TR_BEDROOM.__enum__ = _TypeRoom;
_TypeRoom._TR_NONE = ["_TR_NONE",2];
_TypeRoom._TR_NONE.toString = $estr;
_TypeRoom._TR_NONE.__enum__ = _TypeRoom;
_TypeRoom._TR_LOBBY = ["_TR_LOBBY",3];
_TypeRoom._TR_LOBBY.toString = $estr;
_TypeRoom._TR_LOBBY.__enum__ = _TypeRoom;
_TypeRoom._TR_POOL = ["_TR_POOL",4];
_TypeRoom._TR_POOL.toString = $estr;
_TypeRoom._TR_POOL.__enum__ = _TypeRoom;
_TypeRoom._TR_RESTAURANT = ["_TR_RESTAURANT",5];
_TypeRoom._TR_RESTAURANT.toString = $estr;
_TypeRoom._TR_RESTAURANT.__enum__ = _TypeRoom;
_TypeRoom._TR_FURNACE = ["_TR_FURNACE",6];
_TypeRoom._TR_FURNACE.toString = $estr;
_TypeRoom._TR_FURNACE.__enum__ = _TypeRoom;
_TypeRoom._TR_BIN = ["_TR_BIN",7];
_TypeRoom._TR_BIN.toString = $estr;
_TypeRoom._TR_BIN.__enum__ = _TypeRoom;
_TypeRoom._TR_DISCO = ["_TR_DISCO",8];
_TypeRoom._TR_DISCO.toString = $estr;
_TypeRoom._TR_DISCO.__enum__ = _TypeRoom;
_TypeRoom._TR_SERV_WASH = ["_TR_SERV_WASH",9];
_TypeRoom._TR_SERV_WASH.toString = $estr;
_TypeRoom._TR_SERV_WASH.__enum__ = _TypeRoom;
_TypeRoom._TR_SERV_SHOE = ["_TR_SERV_SHOE",10];
_TypeRoom._TR_SERV_SHOE.toString = $estr;
_TypeRoom._TR_SERV_SHOE.__enum__ = _TypeRoom;
_TypeRoom._TR_SERV_FRIDGE = ["_TR_SERV_FRIDGE",11];
_TypeRoom._TR_SERV_FRIDGE.toString = $estr;
_TypeRoom._TR_SERV_FRIDGE.__enum__ = _TypeRoom;
_TypeRoom._TR_SERV_ALCOOL = ["_TR_SERV_ALCOOL",12];
_TypeRoom._TR_SERV_ALCOOL.toString = $estr;
_TypeRoom._TR_SERV_ALCOOL.__enum__ = _TypeRoom;
_TypeRoom._TR_LAB = ["_TR_LAB",13];
_TypeRoom._TR_LAB.toString = $estr;
_TypeRoom._TR_LAB.__enum__ = _TypeRoom;
_MonsterFamily = { __ename__ : ["_MonsterFamily"], __constructs__ : ["_MF_FIRE","_MF_AQUA","_MF_BLOB","_MF_GHOST","_MF_SM","_MF_BOMB","_MF_VEGETAL","_MF_BUSINESS","_MF_FRANK","_MF_GIFT","_MF_BASIC","_MF_ZOMBIE","_MF_FLYING"] }
_MonsterFamily._MF_FIRE = ["_MF_FIRE",0];
_MonsterFamily._MF_FIRE.toString = $estr;
_MonsterFamily._MF_FIRE.__enum__ = _MonsterFamily;
_MonsterFamily._MF_AQUA = ["_MF_AQUA",1];
_MonsterFamily._MF_AQUA.toString = $estr;
_MonsterFamily._MF_AQUA.__enum__ = _MonsterFamily;
_MonsterFamily._MF_BLOB = ["_MF_BLOB",2];
_MonsterFamily._MF_BLOB.toString = $estr;
_MonsterFamily._MF_BLOB.__enum__ = _MonsterFamily;
_MonsterFamily._MF_GHOST = ["_MF_GHOST",3];
_MonsterFamily._MF_GHOST.toString = $estr;
_MonsterFamily._MF_GHOST.__enum__ = _MonsterFamily;
_MonsterFamily._MF_SM = ["_MF_SM",4];
_MonsterFamily._MF_SM.toString = $estr;
_MonsterFamily._MF_SM.__enum__ = _MonsterFamily;
_MonsterFamily._MF_BOMB = ["_MF_BOMB",5];
_MonsterFamily._MF_BOMB.toString = $estr;
_MonsterFamily._MF_BOMB.__enum__ = _MonsterFamily;
_MonsterFamily._MF_VEGETAL = ["_MF_VEGETAL",6];
_MonsterFamily._MF_VEGETAL.toString = $estr;
_MonsterFamily._MF_VEGETAL.__enum__ = _MonsterFamily;
_MonsterFamily._MF_BUSINESS = ["_MF_BUSINESS",7];
_MonsterFamily._MF_BUSINESS.toString = $estr;
_MonsterFamily._MF_BUSINESS.__enum__ = _MonsterFamily;
_MonsterFamily._MF_FRANK = ["_MF_FRANK",8];
_MonsterFamily._MF_FRANK.toString = $estr;
_MonsterFamily._MF_FRANK.__enum__ = _MonsterFamily;
_MonsterFamily._MF_GIFT = ["_MF_GIFT",9];
_MonsterFamily._MF_GIFT.toString = $estr;
_MonsterFamily._MF_GIFT.__enum__ = _MonsterFamily;
_MonsterFamily._MF_BASIC = ["_MF_BASIC",10];
_MonsterFamily._MF_BASIC.toString = $estr;
_MonsterFamily._MF_BASIC.__enum__ = _MonsterFamily;
_MonsterFamily._MF_ZOMBIE = ["_MF_ZOMBIE",11];
_MonsterFamily._MF_ZOMBIE.toString = $estr;
_MonsterFamily._MF_ZOMBIE.__enum__ = _MonsterFamily;
_MonsterFamily._MF_FLYING = ["_MF_FLYING",12];
_MonsterFamily._MF_FLYING.toString = $estr;
_MonsterFamily._MF_FLYING.__enum__ = _MonsterFamily;
_RsltEnum = { __ename__ : ["_RsltEnum"], __constructs__ : ["R_INIT","R_SPECTATOR","R_ACTION"] }
_RsltEnum.R_INIT = function(idata) { var $x = ["R_INIT",0,idata]; $x.__enum__ = _RsltEnum; $x.toString = $estr; return $x; }
_RsltEnum.R_SPECTATOR = function(idata) { var $x = ["R_SPECTATOR",1,idata]; $x.__enum__ = _RsltEnum; $x.toString = $estr; return $x; }
_RsltEnum.R_ACTION = function(fl_shapeChanged) { var $x = ["R_ACTION",2,fl_shapeChanged]; $x.__enum__ = _RsltEnum; $x.toString = $estr; return $x; }
_TypeSpread = { __ename__ : ["_TypeSpread"], __constructs__ : ["HORIZONTAL","LEFT_RIGHT","CROSS","UP","DOWN","MYSELF"] }
_TypeSpread.HORIZONTAL = ["HORIZONTAL",0];
_TypeSpread.HORIZONTAL.toString = $estr;
_TypeSpread.HORIZONTAL.__enum__ = _TypeSpread;
_TypeSpread.LEFT_RIGHT = ["LEFT_RIGHT",1];
_TypeSpread.LEFT_RIGHT.toString = $estr;
_TypeSpread.LEFT_RIGHT.__enum__ = _TypeSpread;
_TypeSpread.CROSS = ["CROSS",2];
_TypeSpread.CROSS.toString = $estr;
_TypeSpread.CROSS.__enum__ = _TypeSpread;
_TypeSpread.UP = ["UP",3];
_TypeSpread.UP.toString = $estr;
_TypeSpread.UP.__enum__ = _TypeSpread;
_TypeSpread.DOWN = ["DOWN",4];
_TypeSpread.DOWN.toString = $estr;
_TypeSpread.DOWN.__enum__ = _TypeSpread;
_TypeSpread.MYSELF = ["MYSELF",5];
_TypeSpread.MYSELF.toString = $estr;
_TypeSpread.MYSELF.__enum__ = _TypeSpread;
CriticalError = { __ename__ : ["CriticalError"], __constructs__ : ["Fatal"] }
CriticalError.Fatal = function(msg) { var $x = ["Fatal",0,msg]; $x.__enum__ = CriticalError; $x.toString = $estr; return $x; }
_Modifier = { __ename__ : ["_Modifier"], __constructs__ : ["M_BASE","M_BONUS","M_MOVE","M_ROOM","M_HYSTERIA","M_LIKE","M_MALUS"] }
_Modifier.M_BASE = ["M_BASE",0];
_Modifier.M_BASE.toString = $estr;
_Modifier.M_BASE.__enum__ = _Modifier;
_Modifier.M_BONUS = ["M_BONUS",1];
_Modifier.M_BONUS.toString = $estr;
_Modifier.M_BONUS.__enum__ = _Modifier;
_Modifier.M_MOVE = ["M_MOVE",2];
_Modifier.M_MOVE.toString = $estr;
_Modifier.M_MOVE.__enum__ = _Modifier;
_Modifier.M_ROOM = ["M_ROOM",3];
_Modifier.M_ROOM.toString = $estr;
_Modifier.M_ROOM.__enum__ = _Modifier;
_Modifier.M_HYSTERIA = ["M_HYSTERIA",4];
_Modifier.M_HYSTERIA.toString = $estr;
_Modifier.M_HYSTERIA.__enum__ = _Modifier;
_Modifier.M_LIKE = function(l) { var $x = ["M_LIKE",5,l]; $x.__enum__ = _Modifier; $x.toString = $estr; return $x; }
_Modifier.M_MALUS = ["M_MALUS",6];
_Modifier.M_MALUS.toString = $estr;
_Modifier.M_MALUS.__enum__ = _Modifier;
Lambda = function() { }
Lambda.__name__ = ["Lambda"];
Lambda.array = function(it) {
	var a = new Array();
	{ var $it0 = it.iterator();
	while( $it0.hasNext() ) { var i = $it0.next();
	a.push(i);
	}}
	return a;
}
Lambda.list = function(it) {
	var l = new List();
	{ var $it0 = it.iterator();
	while( $it0.hasNext() ) { var i = $it0.next();
	l.add(i);
	}}
	return l;
}
Lambda.map = function(it,f) {
	var l = new List();
	{ var $it0 = it.iterator();
	while( $it0.hasNext() ) { var x = $it0.next();
	l.add(f(x));
	}}
	return l;
}
Lambda.mapi = function(it,f) {
	var l = new List();
	var i = 0;
	{ var $it0 = it.iterator();
	while( $it0.hasNext() ) { var x = $it0.next();
	l.add(f(i++,x));
	}}
	return l;
}
Lambda.has = function(it,elt,cmp) {
	if(cmp == null) {
		{ var $it0 = it.iterator();
		while( $it0.hasNext() ) { var x = $it0.next();
		if(x == elt) return true;
		}}
	}
	else {
		{ var $it1 = it.iterator();
		while( $it1.hasNext() ) { var x = $it1.next();
		if(cmp(x,elt)) return true;
		}}
	}
	return false;
}
Lambda.exists = function(it,f) {
	{ var $it0 = it.iterator();
	while( $it0.hasNext() ) { var x = $it0.next();
	if(f(x)) return true;
	}}
	return false;
}
Lambda.foreach = function(it,f) {
	{ var $it0 = it.iterator();
	while( $it0.hasNext() ) { var x = $it0.next();
	if(!f(x)) return false;
	}}
	return true;
}
Lambda.iter = function(it,f) {
	{ var $it0 = it.iterator();
	while( $it0.hasNext() ) { var x = $it0.next();
	f(x);
	}}
}
Lambda.filter = function(it,f) {
	var l = new List();
	{ var $it0 = it.iterator();
	while( $it0.hasNext() ) { var x = $it0.next();
	if(f(x)) l.add(x);
	}}
	return l;
}
Lambda.fold = function(it,f,first) {
	{ var $it0 = it.iterator();
	while( $it0.hasNext() ) { var x = $it0.next();
	first = f(x,first);
	}}
	return first;
}
Lambda.count = function(it,pred) {
	var n = 0;
	if(pred == null) { var $it0 = it.iterator();
	while( $it0.hasNext() ) { var _ = $it0.next();
	n++;
	}}
	else { var $it1 = it.iterator();
	while( $it1.hasNext() ) { var x = $it1.next();
	if(pred(x)) n++;
	}}
	return n;
}
Lambda.empty = function(it) {
	return !it.iterator().hasNext();
}
Lambda.indexOf = function(it,v) {
	var i = 0;
	{ var $it0 = it.iterator();
	while( $it0.hasNext() ) { var v2 = $it0.next();
	{
		if(v == v2) return i;
		i++;
	}
	}}
	return -1;
}
Lambda.concat = function(a,b) {
	var l = new List();
	{ var $it0 = a.iterator();
	while( $it0.hasNext() ) { var x = $it0.next();
	l.add(x);
	}}
	{ var $it1 = b.iterator();
	while( $it1.hasNext() ) { var x = $it1.next();
	l.add(x);
	}}
	return l;
}
Lambda.prototype.__class__ = Lambda;
Solver = function(hotel,d) { if( hotel === $_ ) return; {
	this.hotel = hotel;
	this.debug("---- new solver datav=" + hotel._v + " -----");
	if(hotel._debugDate != null) hotel._debugDate = DateTools.delta(hotel._debugDate,DateTools.seconds(1));
	if(d != null && hotel._debugDate == null) this.time = d;
	else this.time = hotel.getDate();
	hotel.updateHotelData(this.time);
	hotel.checkHotelData();
	hotel._actionLog = new List();
	this.clearBaseEffect();
	this.baseEffect = new Array();
	if(hotel.hasQuest()) this.qman = new QuestManager(this,hotel.getQuest());
	{
		var _g1 = 0, _g = hotel._floors;
		while(_g1 < _g) {
			var floor = _g1++;
			this.baseEffect[floor] = new Array();
		}
	}
	{
		var _g1 = 0, _g = hotel._floors;
		while(_g1 < _g) {
			var i = _g1++;
			var _g3 = 0, _g2 = hotel._width;
			while(_g3 < _g2) {
				var j = _g3++;
				this.baseEffect[i][j] = new List();
			}
		}
	}
	this.updateAffectMap();
}}
Solver.__name__ = ["Solver"];
Solver.newHotel = function(date,fl_custom) {
	var hotel = new _Hotel(date,fl_custom);
	var solver = new Solver(hotel,date);
	hotel.initWithSolver(solver,fl_custom);
	return hotel;
}
Solver.getInitData = function(h) {
	return { _itemCats : ShopXml.getShortCategories(), _itemUrl : App.fullApi.getDataURL() + "/" + ShopXml.ICON_PATH, _extCost : h.getExtensionCost(), _sroomCost : h.getSpecialRoomCost(), _serverTime : Date.now(), _lowq : App.user != null && App.user.lowQuality};
}
Solver.prototype.hotel = null;
Solver.prototype.time = null;
Solver.prototype.baseEffect = null;
Solver.prototype.turnHysterics = null;
Solver.prototype.qman = null;
Solver.prototype.addedThisTurn = null;
Solver.prototype.addDecoItem = function(item,frame) {
	var ditem = { _id : this.hotel._uniqId++, _type : item, _frame : frame != null?frame:1, _x : null, _y : null, _floor : null};
	if(frame == null) ditem._frame = (function($this) {
		var $r;
		var $e = ditem._type;
		switch( $e[1] ) {
		case 0:
		{
			$r = Std.random(14) + 1;
		}break;
		case 1:
		{
			$r = Std.random(7) + 1;
		}break;
		case 2:
		{
			$r = Std.random(10) + 1;
		}break;
		case 3:
		{
			$r = Std.random(2) + 1;
		}break;
		case 4:
		{
			$r = Std.random(3) + 1;
		}break;
		case 5:
		{
			$r = Std.random(5) + 1;
		}break;
		case 6:
		{
			$r = 1;
		}break;
		}
		return $r;
	}(this));
	this.hotel._deco.add(ditem);
	return ditem;
}
Solver.prototype.deltaDays = function(now,next) {
	var delta = mt.deepnight.Lib.countDeltaDays(now,next);
	return (function($this) {
		var $r;
		switch(delta) {
		case 0:{
			$r = DateTools.format(next,T.get.resolve("DateToday"));
		}break;
		case 1:{
			$r = DateTools.format(next,T.get.resolve("DateTomorrow"));
		}break;
		case 2:{
			$r = DateTools.format(next,T.get.resolve("DateDayAfter"));
		}break;
		default:{
			$r = (T.format.resolve("DateFar"))({ _days : delta});
		}break;
		}
		return $r;
	}(this));
}
Solver.prototype.getQuestHtml = function(q) {
	var objectives = this.qman.getObjectivesInfos();
	var done = 0;
	var total = 0;
	var doneList = new List();
	var todoList = new List();
	{
		var _g = 0;
		while(_g < objectives.length) {
			var o = objectives[_g];
			++_g;
			done += o.done;
			total += o.total;
			if(!o.complete) todoList.add(o);
			else doneList.add(o);
		}
	}
	return this.template("mini/quest.mtt",{ q : q, done : done, total : total, doneList : doneList, todoList : todoList, sk : App.session.key, showReset : !this.hotel.reachedQuest("night")});
}
Solver.prototype.validateGoal = function(g) {
	if(this.qman != null && this.qman.validateGoal(g)) this.logAction(null,_Log.L_QUEST(false,this.getQuestHtml(this.hotel.getQuest())));
}
Solver.prototype.differentRandom = function(old,range) {
	var newV = old;
	while(newV == old) newV = range.draw(null);
	return Std["int"](newV);
}
Solver.prototype.printDay = function(date) {
	if(Config.DEBUG) return Std.string(date);
	var format = (function($this) {
		var $r;
		switch(Config.LANG.toLowerCase()) {
		case "fr":{
			$r = "%d %b";
		}break;
		case "en":{
			$r = "%b %d";
		}break;
		default:{
			$r = "%b %d";
		}break;
		}
		return $r;
	}(this));
	return DateTools.format(date,format);
}
Solver.prototype.updateWidth = function() {
	var max = 0;
	{
		var _g = 0, _g1 = this.hotel._rooms;
		while(_g < _g1.length) {
			var row = _g1[_g];
			++_g;
			if(row.length > max) max = row.length;
		}
	}
	this.hotel._width = max;
}
Solver.prototype.logAction = function(now,l) {
	var fl_insertFirst = (function($this) {
		var $r;
		var $e = l;
		switch( $e[1] ) {
		case 12:
		case 14:
		{
			$r = true;
		}break;
		case 16:
		var a = $e[4], x = $e[3], f = $e[2];
		{
			$r = (function($this) {
				var $r;
				var $e = a;
				switch( $e[1] ) {
				case 6:
				{
					$r = true;
				}break;
				default:{
					$r = false;
				}break;
				}
				return $r;
			}($this));
		}break;
		case 18:
		var msg = $e[2];
		{
			$r = (function($this) {
				var $r;
				$this.logGameMsg(now == null?$this.time:now,msg);
				$r = false;
				return $r;
			}($this));
		}break;
		default:{
			$r = false;
		}break;
		}
		return $r;
	}(this));
	if(fl_insertFirst) this.hotel._actionLog.push(l);
	else this.hotel._actionLog.add(l);
}
Solver.prototype.logGameMsg = function(date,msg,className) {
	var str = msg;
	if(date != null) {
		var h = date.getHours();
		var timeClass = h == 0?"mid":h >= 20 || h <= 6?"nig":h <= 12?"mor":"aft";
		str = "<em class='" + timeClass + "'>" + DateTools.format(date,"%H:%M") + "</em> " + str;
	}
	if(className != null) str = "<span class='" + className + "'>" + str + "</span>";
	this.hotel._gameLog.add(str);
	if(Config.DEBUG) this.debug(str);
	var max = Config.DEBUG?400:Solver.MAX_GAME_LOG;
	while(this.hotel._gameLog.length > max) this.hotel._gameLog.pop();
}
Solver.prototype.debug = function(str,obj) {
	if(Config.DEBUG) {
		if(str != null || obj == null) this.hotel._debugLog.add(str);
		else {
			var data = new List();
			{
				var _g = 0, _g1 = Reflect.fields(obj);
				while(_g < _g1.length) {
					var k = _g1[_g];
					++_g;
					data.add(k + "=" + Reflect.field(obj,k));
				}
			}
			this.hotel._debugLog.add(data.join(", "));
		}
		while(this.hotel._debugLog.length > Solver.MAX_DEBUG_LOG) this.hotel._debugLog.pop();
	}
}
Solver.prototype.debugForced = function(str) {
	this.hotel._debugLog.add(str);
	while(this.hotel._debugLog.length > Solver.MAX_DEBUG_LOG) this.hotel._debugLog.pop();
}
Solver.prototype.getFullName = function(c) {
	var r = this.getClientRoom(c);
	return r == null?c._name:(function($this) {
		var $r;
		var pt = $this.getRoomCoord(r);
		$r = c._name + "(" + (T.format.resolve("RoomNumber"))({ _n : _Room.getNumber(pt.floor,pt.x)}) + ")";
		return $r;
	}(this));
}
Solver.prototype.checkMoney = function(sum) {
	if(this.hotel._money < sum) throw _Log.L_ERROR((T.format.resolve("NotEnoughMoney"))({ _money : sum, _currency : T.get.resolve("Currency")}));
}
Solver.prototype.applyLoss = function(sum,tag) {
	sum = Std["int"](Math.abs(sum));
	this.hotel._money -= sum;
	if(tag != null) App.api.useGameMoney(sum,tag,tag);
}
Solver.prototype.applyLossAt = function(f,x,sum,reason) {
	this.applyLoss(sum,reason);
	this.logAction(null,_Log.L_ANIM(f,x,_AnimType.MoneyChange(Std["int"](-Math.abs(sum)))));
}
Solver.prototype.applyGain = function(sum,tag) {
	sum = Std["int"](Math.abs(sum));
	this.hotel._money += sum;
	if(tag != null) App.api.useGameMoney(sum,tag,tag);
}
Solver.prototype.applyFameGainAt = function(f,x,n) {
	this.hotel._fame += n;
	this.logAction(null,_Log.L_ANIM(f,x,_AnimType.FameChange(n)));
}
Solver.prototype.applyFameGain = function(n) {
	this.hotel._fame += n;
}
Solver.prototype.gainResearchPoint = function(n) {
	if(this.hotel.treeMaxed()) this.hotel._fame += Const.FAME_RESEARCH;
	else {
		this.hotel._rpoints += n;
		if(this.hotel._rpoints == 1) this.logAction(null,_Log.L_HTML(this.template("mini/research.mtt",{ n : n})));
	}
}
Solver.prototype.applyGainAt = function(f,x,sum,reason) {
	this.applyGain(sum,reason);
	this.logAction(null,_Log.L_ANIM(f,x,_AnimType.MoneyChange(sum)));
}
Solver.prototype.applyShopItem = function(shop,shopItem) {
	var $e = shopItem.effect;
	switch( $e[1] ) {
	case 0:
	var item = $e[2];
	{
		this.addItem(item);
	}break;
	case 2:
	{
		this.hotel._staff.add(new _Staff(this.hotel._uniqId++));
		this.validateGoal(_QGoal.G_BuyStaff);
	}break;
	case 1:
	var n = $e[2];
	{
		this.applyGain(n);
	}break;
	case 3:
	var catId = $e[2];
	{
		{ var $it0 = shop.items.iterator();
		while( $it0.hasNext() ) { var sitem2 = $it0.next();
		if(sitem2.catId == catId && sitem2.effect[1] != ShopItemEffect.S_Pack(null)[1]) this.applyShopItem(shop,sitem2);
		}}
	}break;
	}
}
Solver.prototype.addClientInRoomFromQueue = function(clientToAdd,floor,x) {
	{ var $it0 = this.hotel._clientQueue.iterator();
	while( $it0.hasNext() ) { var c = $it0.next();
	if(c == clientToAdd._id) {
		this.registerClientInRoom(clientToAdd,floor,x,true);
		var r = this.getRoom(floor,x);
		if(r != null && r._type == _TypeRoom._TR_BEDROOM) {
			this.logAction(null,_Log.L_ADD_A_CLIENT_IN_ROOM(clientToAdd._id,floor,x));
			this.logGameMsg(this.time,(T.format.resolve("LRegisterClient"))({ _name : clientToAdd._name, _n : _Room.getNumber(floor,x)}));
			this.hotel._clientQueue.remove(clientToAdd._id);
			this.validateGoal(_QGoal.G_AddClient);
		}
	}
	}}
	this.addedThisTurn = clientToAdd;
	this.updateAffectMap();
}
Solver.prototype.moveClient = function(fromFloor,fromX,toFloor,toX) {
	var fromRoom = this.getRoom(fromFloor,fromX);
	var toRoom = this.getRoom(toFloor,toX);
	if(fromRoom == null || toRoom == null) throw CriticalError.Fatal("NoRoom");
	if(toRoom == fromRoom) throw _Log.L_ERROR(T.get.resolve("CantHostHere"));
	var c = this.getClient(this.getRoom(fromFloor,fromX)._clientId);
	if(c == null) throw CriticalError.Fatal("NoClient");
	if(fromRoom._type != _TypeRoom._TR_BEDROOM) throw _Log.L_ERROR(T.get.resolve("CantHostHere"));
	if(toRoom._type == _TypeRoom._TR_BEDROOM && mt.deepnight.Lib.setTime(c._dateLeaving,0,null,null).getTime() == mt.deepnight.Lib.setTime(this.time,0,null,null).getTime()) throw _Log.L_ERROR(T.get.resolve("CantMoveOnLastDay"));
	this.registerClientInRoom(c,toFloor,toX,false);
	fromRoom._clientId = null;
	this.logAction(null,_Log.L_MOVE_A_CLIENT(fromFloor,fromX,toFloor,toX));
	if(c._movePenalty == 0) {
		var penalty = Std["int"](Math.abs(Const.H_MOVE) - this.hotel.getTalent(TalentXml.get.resolve("easyMove")));
		c._movePenalty += penalty;
	}
	if(toRoom._type == _TypeRoom._TR_BEDROOM) this.logGameMsg(this.time,(T.format.resolve("LMoveClient"))({ _name : c._name, _from : _Room.getNumber(fromFloor,fromX), _to : _Room.getNumber(toFloor,toX)}));
	if(toRoom._type == _TypeRoom._TR_LAB) this.logGameMsg(this.time,(T.format.resolve("LSacrified"))({ _name : c._name}));
	var staff = this.getStaffAt(fromFloor,fromX);
	if(staff != null) {
		if(toRoom._type != _TypeRoom._TR_LAB) staff._roomId = toRoom._id;
		else staff.finish();
	}
	this.updateAffectMap();
}
Solver.prototype.registerClientInRoom = function(c,floor,x,fl_fromQueue) {
	if(c == null) throw CriticalError.Fatal("NoClient");
	var r = this.hotel._rooms[floor][x];
	if(r == null) throw CriticalError.Fatal("NoRoom");
	if(r._type == _TypeRoom._TR_NONE) throw _Log.L_ERROR(T.get.resolve("BuildBedroomFirst"));
	if(r._type != _TypeRoom._TR_BEDROOM && r._type != _TypeRoom._TR_LAB) throw _Log.L_ERROR(T.get.resolve("CantHostHere"));
	if(r._underConstruction != null) throw _Log.L_ERROR(T.get.resolve("RoomUnderConstruction"));
	if(r._clientId != null) throw _Log.L_ERROR(T.get.resolve("RoomNotVacant"));
	if(r._itemToTake != null) throw _Log.L_ERROR(T.get.resolve("ItemToPick"));
	if(this.getStaffAt(floor,x) != null) throw _Log.L_ERROR(T.get.resolve("RoomNotVacant"));
	if(r._type == _TypeRoom._TR_BEDROOM) {
		r._clientId = c._id;
		if(fl_fromQueue) {
			c.initService(this.hotel,this.time,mt.deepnight.Range.makeInclusive(1,12));
			c._activity = null;
			c.doActivity(null,DateTools.delta(this.time,DateTools.minutes(20 + Std.random(50))));
		}
	}
	if(r._type == _TypeRoom._TR_LAB) {
		if(r._serviceEnd != null && this.time.getTime() < r._serviceEnd.getTime()) throw _Log.L_ERROR(T.get.resolve("RoomUnderService"));
		var pts = c._type == _MonsterFamily._MF_FRANK?Const.LAB_CLIENT_SPEC:Const.LAB_CLIENT;
		r._life += pts;
		r._serviceEnd = DateTools.delta(this.time,Const.LAB_DURATION);
		App.api.incrementGoal(App.GOALS.lab);
		var chance = 100 - this.hotel.getTalentRatio(TalentXml.get.resolve("labFear")) * 66;
		{ var $it0 = this.hotel._clients.iterator();
		while( $it0.hasNext() ) { var hc = $it0.next();
		if(Std.random(100) < chance) {
			hc._malusHappy += Const.H_LAB_HORROR;
			if(!this.hotel.isStaying(hc) && hc._id != c._id) this.logAction(null,_Log.L_ANIM(0,0,_AnimType.HappyChangeQueue(hc._id,Const.H_LAB_HORROR)));
		}
		}}
		this.removeClient(c._id);
		this.logAction(null,_Log.L_ANIM(floor,x,_AnimType.ResearchUp(pts)));
		this.logAction(null,_Log.L_ADD_A_CLIENT_IN_LAB(floor,x));
	}
}
Solver.prototype.moveAllDeco = function(f,delta) {
	{ var $it0 = this.hotel._deco.iterator();
	while( $it0.hasNext() ) { var d = $it0.next();
	if(d._floor == f) d._x += delta * Const.ROOM_WID;
	}}
}
Solver.prototype.solve = function(action) {
	this.debug("#SOLVE " + action);
	try {
		var h = this.time.getHours();
		var m = this.time.getMinutes();
		if(h == 23 && m >= 59 || h == 0 && m <= 1) throw _Log.L_MSG(T.get.resolve("GameLocked"));
		this.onBeginTurn();
		var oldHappyness = new IntHash();
		{ var $it0 = this.hotel._clients.iterator();
		while( $it0.hasNext() ) { var c = $it0.next();
		oldHappyness.set(c._id,c.getHappyness());
		}}
		var $e = action;
		switch( $e[1] ) {
		case 20:
		var x = $e[3], f = $e[2];
		{
			var r = this.getRoom(f,x);
			var c = this.getClient(r._clientId);
			var s = this.getStaffIn(r);
			throw _Log.L_MSG("" + s._endDate + " " + s._job + " " + s._roomId);
		}break;
		case 3:
		{
			if(!this.hotel.reachedQuest("beginning") && this.hotel._clientQueue.length == Const.FIRST_CLIENTS) {
				this.logAction(null,_Log.L_MSG(T.get.resolve("Welcome1")));
				this.logAction(null,_Log.L_MSG(T.get.resolve("Welcome2")));
				this.logAction(null,_Log.L_QUEST(true,this.getQuestHtml(this.hotel.getQuest())));
			}
			else if(this.hotel.hasQuest()) this.logAction(null,_Log.L_QUEST(false,this.getQuestHtml(this.hotel.getQuest())));
		}break;
		case 18:
		{
			if(!db.User.useTokens(Const.CLIENT_CALL,T.get.resolve("MuxxuBuyClient"),"newcli")) throw _Log.L_ERROR((T.format.resolve("NotEnoughToken"))({ _money : Const.CLIENT_CALL}));
			var c = this.generateClient(this.time);
			this.logAction(null,_Log.L_ANIM(1,0,_AnimType.NewClient(c._id)));
		}break;
		case 19:
		var cid2 = $e[3], cid1 = $e[2];
		{
			var idx1 = -1;
			var idx2 = -1;
			var q = Lambda.array(this.hotel._clientQueue);
			{
				var _g1 = 0, _g = q.length;
				while(_g1 < _g) {
					var i = _g1++;
					if(q[i] == cid1) idx1 = i;
					if(q[i] == cid2) idx2 = i;
				}
			}
			if(idx1 < 0 || idx2 < 0) throw _Log.L_FATAL("error");
			while(idx1 != idx2) {
				if(idx1 > idx2) {
					var tmp = q[idx1 - 1];
					q[idx1 - 1] = q[idx1];
					q[idx1] = tmp;
					idx1--;
				}
				else {
					var tmp = q[idx1 + 1];
					q[idx1 + 1] = q[idx1];
					q[idx1] = tmp;
					idx1++;
				}
			}
			this.hotel._clientQueue = Lambda.list(q);
		}break;
		case 4:
		{
			null;
		}break;
		case 9:
		{
			this.majCdCLient(this.time);
		}break;
		case 1:
		var r = $e[4], f = $e[3], c = $e[2];
		{
			this.addClientInRoomFromQueue(this.getClient(c),f,r);
			this.hotel._active = true;
		}break;
		case 0:
		var nwR = $e[5], nwF = $e[4], oldR = $e[3], oldF = $e[2];
		{
			this.moveClient(oldF,oldR,nwF,nwR);
			this.hotel._active = true;
		}break;
		case 2:
		var t = $e[4], r = $e[3], f = $e[2];
		{
			this.swapRoom(f,r,t);
		}break;
		case 5:
		var r = $e[3], f = $e[2];
		{
			this.takeItem(f,r);
		}break;
		case 6:
		var i = $e[4], r = $e[3], f = $e[2];
		{
			this.useOneItem(f,r,i);
		}break;
		case 16:
		var cid = $e[2];
		{
			if(!this.hotel._clients.exists(cid)) throw CriticalError.Fatal(T.get.resolve("UnknownClient"));
			var client = this.hotel._clients.get(cid);
			var room = this.getClientRoom(client);
			var pt = this.getRoomCoord(room);
			var nextService = DateTools.delta(client._serviceEnd,-Const.SERVICE_VISIBILITY);
			var l = _Log.L_HTML(this.template("mini/clientInfos.mtt",{ client : client, happyness : client.getHappyness(), mrule : T.getClientRule(client._type), leaveText : this.deltaDays(this.time,client._dateLeaving), servMin : !client.hasServiceWaiting(this.time)?null:Math.round((client._serviceEnd.getTime() - this.time.getTime()) / DateTools.minutes(1)), nextServ : this.hotel.getTalent(TalentXml.get.resolve("serviceMedium")) > 0 && !client.hasServiceWaiting(this.time) && nextService.getTime() > this.time.getTime() && nextService.getTime() - this.time.getTime() < DateTools.days(1) && nextService.getTime() < client._dateLeaving.getTime()?DateTools.format(nextService,T.get.resolve("TimeFormat")):null, gain : client.getBaseGain(this.hotel,room), money : client._money}));
			this.logAction(null,l);
		}break;
		case 12:
		var x = $e[2];
		{
			var cost = this.hotel.getExtensionCost();
			this.checkMoney(cost);
			if(this.hotel._floors >= Const.MAX_HEIGHT) throw _Log.L_ERROR(T.get.resolve("HotelTooHigh"));
			if(this.hotel._rooms[this.hotel._floors - 1][x]._type == _TypeRoom._TR_VOID) throw CriticalError.Fatal("illegal spot");
			var roof = new Array();
			{
				var _g1 = 0, _g = this.hotel._width;
				while(_g1 < _g) {
					var x2 = _g1++;
					var type = x == x2?_TypeRoom._TR_NONE:_TypeRoom._TR_VOID;
					roof.push(new _Room(this.hotel._uniqId++,type,this.hotel._floors));
				}
			}
			this.hotel._rooms[this.hotel._floors] = roof;
			this.hotel._floors++;
			this.hotel._design.set(this.hotel._floors - 1,Reflect.copy(this.hotel._design.get(this.hotel._floors - 2)));
			this.validateGoal(_QGoal.G_ExtendAny);
			this.applyLossAt(this.hotel._floors - 1,x,cost,"extend");
			if(this.hotel.countRooms() > Const.MIN_BUILDING_SIZE_FAME) this.applyFameGainAt(this.hotel._floors - 1,x,Const.FAME_BUILDING_SIZE);
			this.logAction(null,_Log.L_NEW_EXT_COST(this.hotel.getExtensionCost()));
		}break;
		case 10:
		var f = $e[2];
		{
			var cost = this.hotel.getExtensionCost();
			this.checkMoney(cost);
			var row = this.hotel._rooms[f];
			if(row == null) throw CriticalError.Fatal("illegal floor");
			var replaceX = -1;
			while(row[replaceX + 1]._type == _TypeRoom._TR_VOID) replaceX++;
			if(replaceX < 0 && this.hotel._width >= Const.MAX_WIDTH) throw _Log.L_ERROR(T.get.resolve("HotelTooLarge"));
			var newType = _TypeRoom._TR_NONE;
			if(replaceX < 0) {
				row.insert(0,new _Room(this.hotel._uniqId++,newType,f));
				this.updateWidth();
				if(this.hotel._width > Const.MAX_WIDTH) throw CriticalError.Fatal("hotel too large");
				{
					var _g1 = 0, _g = this.hotel._floors;
					while(_g1 < _g) {
						var f2 = _g1++;
						if(f2 != f) {
							var type = _TypeRoom._TR_VOID;
							this.hotel._rooms[f2].insert(0,new _Room(this.hotel._uniqId++,type,f2));
						}
					}
				}
			}
			else row[replaceX].setType(newType);
			this.moveAllDeco(f,1);
			this.applyLossAt(f,0,cost,"extend");
			this.validateGoal(_QGoal.G_ExtendAny);
			if(this.hotel.countRooms() > Const.MIN_BUILDING_SIZE_FAME) this.applyFameGainAt(f,replaceX,Const.FAME_BUILDING_SIZE);
			this.logAction(null,_Log.L_NEW_EXT_COST(this.hotel.getExtensionCost()));
		}break;
		case 11:
		var f = $e[2];
		{
			var cost = this.hotel.getExtensionCost();
			this.checkMoney(cost);
			var row = this.hotel._rooms[f];
			if(row == null) throw CriticalError.Fatal("illegal floor");
			var replaceX = row.length;
			while(row[replaceX - 1]._type == _TypeRoom._TR_VOID) replaceX--;
			if(replaceX >= Const.MAX_WIDTH) throw _Log.L_ERROR(T.get.resolve("HotelTooLarge"));
			var newType = _TypeRoom._TR_NONE;
			if(replaceX >= row.length) {
				row.push(new _Room(this.hotel._uniqId++,newType,f));
				this.updateWidth();
				{
					var _g1 = 0, _g = this.hotel._floors;
					while(_g1 < _g) {
						var f1 = _g1++;
						var _g3 = 0, _g2 = this.hotel._width;
						while(_g3 < _g2) {
							var x = _g3++;
							if(this.hotel._rooms[f1][x] == null) {
								this.hotel._rooms[f1][x] = new _Room(this.hotel._uniqId++,_TypeRoom._TR_VOID,f1);
							}
						}
					}
				}
			}
			else row[replaceX].setType(newType);
			if(f == 0) {
				this.moveAllDeco(f,1);
				var start = 0;
				while(this.hotel._rooms[f][start]._type == _TypeRoom._TR_VOID) start++;
				var end = this.hotel._width - 1;
				while(this.hotel._rooms[f][end]._type == _TypeRoom._TR_VOID) end--;
				var r = this.hotel._rooms[f].splice(end,1)[0];
				this.hotel._rooms[f].insert(start,r);
			}
			this.validateGoal(_QGoal.G_ExtendAny);
			this.applyLossAt(f,replaceX,cost,"extend");
			if(this.hotel.countRooms() > Const.MIN_BUILDING_SIZE_FAME) this.applyFameGainAt(f,replaceX,Const.FAME_BUILDING_SIZE);
			this.logAction(null,_Log.L_NEW_EXT_COST(this.hotel.getExtensionCost()));
		}break;
		case 7:
		var x = $e[4], f = $e[3], id = $e[2];
		{
			var staff = this.getStaff(id);
			var job = this.determineJob(f,x);
			var r = this.getRoom(f,x);
			var c = this.getClient(r._clientId);
			this.verifyDisponibility(f,x,staff);
			staff.work(this.hotel,this.time,job,r,c);
			if(job == _TypeJob.J_LOBBY) {
				this.validateGoal(_QGoal.G_StaffLobby);
				var prevTime = this.hotel._nextClient;
				this.majCdCLient(this.time);
				var mins = (this.hotel._nextClient.getTime() - prevTime.getTime()) / DateTools.minutes(1);
				this.logAction(null,_Log.L_ANIM(f,x,_AnimType.ClientTimeChange(Std["int"](mins))));
			}
			if(job == _TypeJob.J_ATTEND_TO && staff._endDate.getTime() >= c._dateLeaving.getTime()) {
				staff.finish();
				throw _Log.L_ERROR(T.get.resolve("TooLateToAttend"));
			}
			this.logAction(null,_Log.L_ADD_STAFF_IN_ROOM(f,x,staff._id,job));
			this.solveStaff(this.time);
		}break;
		case 8:
		var x = $e[3], floor = $e[2];
		{
			var staff = this.getStaffAt(floor,x);
			var r = this.hotel._rooms[floor][x];
			if(staff == null) throw CriticalError.Fatal("NoStaff");
			if(r == null) throw CriticalError.Fatal("NoRoom");
			var prevTime = this.hotel._nextClient;
			var job = staff._job;
			staff.finish();
			this.solveStaff(this.time);
			this.majCdCLient(this.time);
			if(job == _TypeJob.J_LOBBY) {
				var mins = (this.hotel._nextClient.getTime() - prevTime.getTime()) / DateTools.minutes(1);
				this.logAction(null,_Log.L_ANIM(floor,x,_AnimType.ClientTimeChange(Std["int"](mins))));
			}
		}break;
		case 13:
		var x = $e[3], f = $e[2];
		{
			var r = this.getRoom(f,x);
			if(r == null || r._underConstruction != null) throw CriticalError.Fatal("illegal room");
			if(r._type == _TypeRoom._TR_BEDROOM && r._level >= Const.MAX_ROOM_LEVEL) throw CriticalError.Fatal("illegal room");
			if(r._type == _TypeRoom._TR_LOBBY && r._level >= Const.MAX_LOBBY_LEVEL) throw CriticalError.Fatal("illegal room");
			if(r.isDamaged()) throw _Log.L_ERROR(T.get.resolve("RoomDirty"));
			if(r._type == _TypeRoom._TR_BEDROOM) {
				var cost = Const.LEVELUP_COST[r._level + 1];
				this.checkMoney(cost);
				r._level++;
				this.applyFameGainAt(f,x,Const.FAME_LUX_BEDROOM * r._level);
				r._underConstruction = DateTools.delta(this.time,Const.LEVELUP_DURATION);
				this.validateGoal(_QGoal.G_RoomLevel(r._level + 1));
				this.applyLossAt(f,x,cost,"rlvlup");
			}
			else if(r._type == _TypeRoom._TR_LOBBY) {
				var cost = Const.LEVELUP_LOBBY_COST[r._level + 1];
				this.checkMoney(cost);
				r._level++;
				this.applyLossAt(f,x,cost,"rlvlup");
			}
		}break;
		case 14:
		var it = $e[4], x = $e[3], f = $e[2];
		{
			var r = this.getRoom(f,x);
			if(r == null || !r.hasEquipment(it)) throw CriticalError.Fatal("illegal room");
			{
				if(!r.hasEquipment(it)) throw "not found";
				r._equipments.remove(it);
			}
		}break;
		case 15:
		var x = $e[3], f = $e[2];
		{
			var r = this.getRoom(f,x);
			if(r == null || r._type != _TypeRoom._TR_BEDROOM || r._clientId == null) throw CriticalError.Fatal("illegal room");
			var c = this.getClient(r._clientId);
			if(c == null) throw CriticalError.Fatal("unknown client " + r._clientId);
			var sroomType = _Room.getServiceRoom(c._serviceType);
			var sroom = null;
			{
				var _g = 0, _g1 = this.hotel._rooms;
				while(_g < _g1.length) {
					var floor = _g1[_g];
					++_g;
					var _g2 = 0;
					while(_g2 < floor.length) {
						var r1 = floor[_g2];
						++_g2;
						if(r1._underConstruction == null && r1._type == sroomType && r1._serviceEnd == null) sroom = r1;
					}
				}
			}
			if(sroom == null) throw _Log.L_ERROR((T.format.resolve("NeedServiceRoom"))({ _room : _Room.getRoomText(sroomType)._name}));
			sroom._serviceEnd = DateTools.delta(this.time,DateTools.minutes(30));
			c._bonusHappy += Const.H_SERVICE_OK;
			c.initService(this.hotel,this.time,mt.deepnight.Range.makeInclusive(12,24));
			App.api.incrementGoal(App.GOALS.serv);
			this.validateGoal(_QGoal.G_Service);
		}break;
		case 17:
		var dlist = $e[2];
		{
			var checkList = haxe.Unserializer.run(haxe.Serializer.run(this.hotel._deco));
			{ var $it1 = dlist.iterator();
			while( $it1.hasNext() ) { var d = $it1.next();
			{
				var fl_found = false;
				{ var $it2 = checkList.iterator();
				while( $it2.hasNext() ) { var d2 = $it2.next();
				if(d._type == d2._type && d._frame == d2._frame) {
					checkList.remove(d);
					fl_found = true;
					break;
				}
				}}
				if(!fl_found) throw _Log.L_ERROR("unknown item " + d._type + "(" + d._type + ")");
			}
			}}
			this.validateGoal(_QGoal.G_PlaceDeco);
			this.hotel._deco = dlist;
		}break;
		case 21:
		{
			throw _Log.L_ERROR("disabled");
		}break;
		}
		this.updateAffectMap();
		this.updateHappyness(this.time);
		if(action != _PlayerAction.P_INIT) { var $it3 = this.hotel._clients.iterator();
		while( $it3.hasNext() ) { var c = $it3.next();
		if(oldHappyness.exists(c._id) && c.getHappyness() != oldHappyness.get(c._id)) {
			var pt = this.getRoomCoord(this.getClientRoom(c));
			this.logAction(null,_Log.L_ANIM(pt.floor,pt.x,_AnimType.HappyChange(c._happyness - oldHappyness.get(c._id))));
		}
		}}
		this.onEndTurn();
		this.hotel._lastDate = DateTools.delta(this.time,1000);
		this.checkQuests();
	}
	catch( $e4 ) {
		if( js.Boot.__instanceof($e4,_Log) ) {
			var l = $e4;
			{
				this.logAction(null,l);
			}
		} else if( js.Boot.__instanceof($e4,CriticalError) ) {
			var e = $e4;
			{
				var $e = e;
				switch( $e[1] ) {
				case 0:
				var msg = $e[2];
				{
					this.logAction(null,_Log.L_REFRESH);
					this.logAction(null,_Log.L_FATAL(msg));
				}break;
				}
			}
		} else throw($e4);
	}
	return this.hotel;
}
Solver.prototype.template = function(file,data) {
	return KtTpl.render(file,data,this.hotel,this);
}
Solver.prototype.swapRoom = function(f,x,t) {
	var r = this.hotel._rooms[f][x];
	if(r._type == _TypeRoom._TR_LOBBY) throw CriticalError.Fatal("CantSwapLobby");
	if(!this.hotel.canBuildRoom(t)) throw CriticalError.Fatal("illegal action");
	var all = _Room.getBuildList(f,r._type);
	if(!all.remove(t)) throw CriticalError.Fatal("illegal action");
	if(r._itemToTake != null) throw _Log.L_ERROR(T.get.resolve("ItemToPick"));
	if(r._serviceEnd != null) throw _Log.L_ERROR(T.get.resolve("RoomUnderService"));
	if(r._underConstruction != null) throw _Log.L_ERROR(T.get.resolve("RoomUnderConstruction"));
	if(r.isDamaged()) throw _Log.L_ERROR(T.get.resolve("RoomDirty"));
	if(r._clientId != null) throw _Log.L_ERROR(T.get.resolve("RoomNotVacant"));
	{ var $it0 = this.hotel._staff.iterator();
	while( $it0.hasNext() ) { var g = $it0.next();
	if(g._roomId == r._id) throw _Log.L_ERROR(T.get.resolve("RoomNotVacant"));
	}}
	if(t == _TypeRoom._TR_LAB && this.hotel.countRooms(t) >= 2) throw _Log.L_ERROR((T.format.resolve("RoomCountLimit"))({ _n : 2}));
	if(_Room.isSpecialRoom(t) && this.hotel.countRooms(t) >= 3) throw _Log.L_ERROR((T.format.resolve("RoomCountLimit"))({ _n : 3}));
	var cost = _Room.isSpecialRoom(t)?this.hotel.getSpecialRoomCost():_Room.getRoomCost(t);
	this.checkMoney(cost);
	r._effectSpread = new List();
	r._equipments = new List();
	r._itemToTake = null;
	r._level = 0;
	r.setType(t);
	if(this.hotel._level > 0) App.api.incrementGoal(App.GOALS.room);
	this.logAction(this.time,_Log.L_NEW_SROOM_COST(this.hotel.getSpecialRoomCost()));
	if(t == _TypeRoom._TR_LAB) r._life = 0;
	if(t == _TypeRoom._TR_LOBBY) this.addDecoItem(_DecoType.DecoDesk);
	if(t == _TypeRoom._TR_BEDROOM) r._underConstruction = DateTools.delta(this.time,Const.BUILD_BEDROOM_DURATION);
	else r._underConstruction = DateTools.delta(this.time,Const.BUILD_SPECIAL_DURATION);
	if(t != _TypeRoom._TR_LOBBY) this.validateGoal(_QGoal.G_BuildRoom);
	this.applyLossAt(f,x,cost,"rbuild");
}
Solver.prototype.getStaffAt = function(f,x) {
	var list = this.getStaffListAt(f,x);
	if(list.length == 0) return null;
	else return list.first();
}
Solver.prototype.getStaffIn = function(r) {
	{ var $it0 = this.hotel._staff.iterator();
	while( $it0.hasNext() ) { var s = $it0.next();
	if(s._roomId == r._id) return s;
	}}
	return null;
}
Solver.prototype.getStaffListAt = function(f,x) {
	var list = new List();
	{ var $it0 = this.hotel._staff.iterator();
	while( $it0.hasNext() ) { var s = $it0.next();
	if(s._roomId == this.getRoom(f,x)._id) list.add(s);
	}}
	return list;
}
Solver.prototype.determineJob = function(f,x) {
	var r = this.hotel._rooms[f][x];
	if(r._type == _TypeRoom._TR_LOBBY) {
		if(this.getStaffListAt(f,x).length >= Const.MAX_LOBBY_CAPACITY[r._level]) throw _Log.L_ERROR(T.get.resolve("LobbyFull"));
		else return _TypeJob.J_LOBBY;
	}
	if(r._type == _TypeRoom._TR_BEDROOM) {
		if(r._clientId == null) {
			if(!r.isDamaged()) throw _Log.L_ERROR(T.get.resolve("UselessCleaning"));
			return _TypeJob.J_HOUSEWORK;
		}
		if(r._clientId != null) return _TypeJob.J_ATTEND_TO;
	}
	if(r._type != _TypeRoom._TR_BEDROOM && r._type != _TypeRoom._TR_NONE && r._clientId != null) throw _Log.L_ERROR(T.get.resolve("NoJobInSpecial"));
	throw _Log.L_MSG(T.get.resolve("NoJob"));
}
Solver.prototype.solveDeaths = function(now) {
	var n = 0;
	{ var $it0 = this.hotel._clients.iterator();
	while( $it0.hasNext() ) { var c = $it0.next();
	if(c.isUnstable() && now.getTime() >= c._death.getTime()) {
		var r = this.getClientRoom(c);
		var pt = this.getRoomCoord(r);
		if(c._happyness <= 0) this.logGameMsg(now,(T.format.resolve("LExplodedAngry"))({ _name : c._name}));
		else this.logGameMsg(now,(T.format.resolve("LExplodedHappy"))({ _name : c._name}));
		this.mess(pt.floor,pt.x,-100);
		r._equipments = new List();
		var staff = this.getStaffAt(pt.floor,pt.x);
		if(staff != null) staff.finish();
		this.removeClient(this.hotel._rooms[pt.floor][pt.x]._clientId);
		this.logAction(null,_Log.L_ANIM(pt.floor,pt.x,_AnimType.Explode));
		n++;
	}
	}}
	return n;
}
Solver.prototype.solveStaff = function(now) {
	{ var $it0 = this.hotel._staff.iterator();
	while( $it0.hasNext() ) { var s = $it0.next();
	{
		var $e = s._job;
		switch( $e[1] ) {
		case 0:
		{
			if(now.getTime() >= s._endDate.getTime()) {
				var r = this.idToRoom(s._roomId);
				var cost = Const.REPAIR_COST;
				if(r._level == 1) cost = Math.ceil(cost * 1.5);
				if(r._level == 2) cost = Math.ceil(cost * 2);
				cost = Math.ceil(cost * (1 - this.hotel.getTalentRatio(TalentXml.get.resolve("repairCost")) * 0.50));
				var pt = this.getRoomCoord(r);
				this.applyLossAt(pt.floor,pt.x,cost,"repair");
				r.tidy(1);
				this.logAction(null,_Log.L_ROOM_CHANGE_LIFE(pt.floor,pt.x));
				if(r.isDamaged()) {
					this.logGameMsg(now,(T.format.resolve("LRepair"))({ _n : _Room.getNumber(pt.floor,pt.x), _money : cost}));
					s.work(this.hotel,now,_TypeJob.J_HOUSEWORK,r,null);
				}
				else {
					this.logGameMsg(now,(T.format.resolve("LEndRepair"))({ _n : _Room.getNumber(pt.floor,pt.x), _money : cost}));
					s.finish();
				}
			}
		}break;
		case 1:
		{
			null;
		}break;
		case 2:
		{
			if(now.getTime() >= s._endDate.getTime()) {
				var room = this.idToRoom(s._roomId);
				var pt = this.getRoomCoord(room);
				var idc = room._clientId;
				var c = this.getClient(idc);
				if(c == null) {
					s.finish();
					continue;
				}
				var cost = Math.ceil(Const.ATTENDING_COST * (1 - this.hotel.getTalentRatio(TalentXml.get.resolve("attendCost")) * 0.60));
				var chance = Const.BASE_ATTENDING_CHANCE + this.hotel.getTalentRatio(TalentXml.get.resolve("attendChance")) * 30;
				if(Std.random(100) < chance) {
					c._bonusHappy += Const.H_STAFF_ATTENDANT;
					this.logGameMsg(now,(T.format.resolve("LAttendingSuccess"))({ _name : this.getFullName(c), _gain : Const.H_STAFF_ATTENDANT, _money : -cost}));
					this.logAction(null,_Log.L_ANIM(pt.floor,pt.x,_AnimType.HappyChange(Const.H_STAFF_ATTENDANT)));
				}
				else this.logGameMsg(now,(T.format.resolve("LAttendingFail"))({ _name : this.getFullName(c), _money : -cost}));
				this.applyLossAt(pt.floor,pt.x,cost,"attend");
				s.finish();
			}
		}break;
		case 3:
		{
			null;
		}break;
		case 4:
		{
			null;
		}break;
		}
	}
	}}
}
Solver.prototype.verifyDisponibility = function(f,r,groom) {
	var room = this.getRoom(f,r);
	if(room._underConstruction != null) throw _Log.L_ERROR(T.get.resolve("RoomUnderConstruction"));
	if(room._type == _TypeRoom._TR_LOBBY) return true;
	{ var $it0 = this.hotel._staff.iterator();
	while( $it0.hasNext() ) { var g = $it0.next();
	{
		if(g == groom) continue;
		if(g._roomId == room._id) throw _Log.L_ERROR(T.get.resolve("OnlyOneStaff"));
	}
	}}
	return true;
}
Solver.prototype.updateHappyness = function(now) {
	var allClients = new List();
	{
		var _g1 = 0, _g = this.hotel._floors;
		while(_g1 < _g) {
			var i = _g1++;
			{
				var _g3 = 0, _g2 = this.hotel._width;
				while(_g3 < _g2) {
					var j = _g3++;
					var r = this.hotel._rooms[i][j];
					var c = this.getClient(r._clientId);
					if(c != null && r._type == _TypeRoom._TR_BEDROOM) {
						allClients.add(c);
						var h = c._happyness;
						c._happyLog = new List();
						c._happyLog.add({ _mod : _Modifier.M_BASE, _n : c._baseHappy, _present : true});
						c._happyLog.add({ _mod : _Modifier.M_MALUS, _n : c._malusHappy, _present : true});
						c._happyLog.add({ _mod : _Modifier.M_BONUS, _n : c._bonusHappy, _present : true});
						c._happyLog.add({ _mod : _Modifier.M_MOVE, _n : -c._movePenalty, _present : true});
						c._happyLog.add({ _mod : _Modifier.M_ROOM, _n : r.getRoomStats(c), _present : true});
						c._happyness = this.calcLikes(c,i,j) + c._baseHappy + c._malusHappy + c._bonusHappy - c._movePenalty + r.getRoomStats(c);
					}
				}
			}
		}
	}
	this.verifyHysteria(allClients);
	this.verifyBombs(now);
}
Solver.prototype.verifyHysteria = function(all) {
	var alreadyActive = new List();
	{ var $it0 = all.iterator();
	while( $it0.hasNext() ) { var c = $it0.next();
	if(c._type == _MonsterFamily._MF_SM && c._happyness <= Const.HYSTERIA_LIMIT) alreadyActive.add(c);
	}}
	{ var $it1 = alreadyActive.iterator();
	while( $it1.hasNext() ) { var c = $it1.next();
	this.hysteria(all,c._id);
	}}
}
Solver.prototype.hysteria = function(all,hystId) {
	var triggered = new List();
	var loss = Std["int"](Math.abs(Const.H_HYSTERIC));
	{ var $it0 = all.iterator();
	while( $it0.hasNext() ) { var c = $it0.next();
	if(c._id != hystId) {
		if(c._type == _MonsterFamily._MF_SM) {
			var newh = c._happyness - loss;
			if(c._happyness > Const.HYSTERIA_LIMIT && newh <= Const.HYSTERIA_LIMIT) triggered.add(c);
		}
		c._happyness -= loss;
		c._happyLog.add({ _mod : _Modifier.M_HYSTERIA, _n : -loss, _present : true});
	}
	}}
	{ var $it1 = triggered.iterator();
	while( $it1.hasNext() ) { var c = $it1.next();
	{
		this.hysteria(all,c._id);
	}
	}}
}
Solver.prototype.calcHysteria = function(idClient) {
	var cpt1 = 0;
	var cpt2 = 0;
	{
		var _g1 = 0, _g = this.hotel._floors;
		while(_g1 < _g) {
			var f = _g1++;
			{
				var _g3 = 0, _g2 = this.hotel._width;
				while(_g3 < _g2) {
					var x = _g3++;
					var r = this.hotel._rooms[f][x];
					if(r._type != _TypeRoom._TR_BEDROOM) continue;
					var c = this.getClient(r._clientId);
					if(c != null && c._type == _MonsterFamily._MF_SM) {
						if(c._id == idClient) continue;
						if(c._happyness > 0 && c._happyness < 5) cpt1++;
						else if(c._happyness <= 0) cpt2++;
					}
				}
			}
		}
	}
	return [cpt1,cpt2];
}
Solver.prototype.calcLikes = function(client,floor,room) {
	var total = 0;
	{ var $it0 = this.baseEffect[floor][room].iterator();
	while( $it0.hasNext() ) { var e = $it0.next();
	var $e = e._effect;
	switch( $e[1] ) {
	case 6:
	{
		total += Const.H_JOY;
		client._happyLog.add({ _n : Const.H_JOY, _mod : _Modifier.M_LIKE(e._effect), _present : true});
	}break;
	default:{
		null;
	}break;
	}
	}}
	{ var $it1 = client._like.iterator();
	while( $it1.hasNext() ) { var like = $it1.next();
	{
		var listStackEffect = new List();
		listStackEffect = this.isOn(like,this.baseEffect[floor][room]);
		if(!listStackEffect.isEmpty()) {
			{ var $it2 = listStackEffect.iterator();
			while( $it2.hasNext() ) { var e = $it2.next();
			{
				total += Const.H_LIKE_OK;
				client._happyLog.add({ _n : Const.H_LIKE_OK, _mod : _Modifier.M_LIKE(like), _present : true});
			}
			}}
		}
		else {
			total += Const.H_LIKE_NOK;
			client._happyLog.add({ _n : Const.H_LIKE_NOK, _mod : _Modifier.M_LIKE(like), _present : false});
		}
	}
	}}
	{ var $it3 = client._dislike.iterator();
	while( $it3.hasNext() ) { var dislike = $it3.next();
	{
		var listStackEffect = new List();
		listStackEffect = this.isOn(dislike,this.baseEffect[floor][room]);
		if(!listStackEffect.isEmpty()) {
			{ var $it4 = listStackEffect.iterator();
			while( $it4.hasNext() ) { var e = $it4.next();
			{
				total += Const.H_DISLIKE_NOK;
				client._happyLog.add({ _n : Const.H_DISLIKE_NOK, _mod : _Modifier.M_LIKE(dislike), _present : true});
			}
			}}
		}
		else {
			total += Const.H_DISLIKE_OK;
			client._happyLog.add({ _n : Const.H_DISLIKE_OK, _mod : _Modifier.M_LIKE(dislike), _present : false});
		}
	}
	}}
	return total;
}
Solver.prototype.verifyBombs = function(now) {
	var _g1 = 0, _g = this.hotel._floors;
	while(_g1 < _g) {
		var f = _g1++;
		var _g3 = 0, _g2 = this.hotel._width;
		while(_g3 < _g2) {
			var x = _g3++;
			var r = this.hotel._rooms[f][x];
			if(r._type != _TypeRoom._TR_BEDROOM) continue;
			var c = this.getClient(r._clientId);
			if(c == null || c._type != _MonsterFamily._MF_BOMB) continue;
			if(c._happyness >= _Client.MAX_HAPPYNESS || c._happyness <= 0) {
				if(!c.isUnstable()) {
					this.logGameMsg(now,(T.format.resolve("LBecameUnstable"))({ _name : c._name}));
					c._death = DateTools.delta(now,DateTools.hours(3));
				}
			}
			else if(c.isUnstable()) {
				this.logGameMsg(now,(T.format.resolve("LBecameStable"))({ _name : c._name}));
				c._death = null;
			}
		}
	}
}
Solver.prototype.countHours = function(min) {
	var h = 0;
	var ld = this.hotel._lastDate;
	var p = DateTools.parse(this.time.getTime() - ld.getTime());
	var hours = p.days * 24 + p.hours;
	if(min == "min") return p.minutes;
	return hours;
}
Solver.prototype.fmt = function(date) {
	return DateTools.format(date,"(%d) %H:%M:%S");
}
Solver.prototype.getActiveHysterics = function() {
	var list = new List();
	{
		var _g = 0, _g1 = this.hotel._rooms;
		while(_g < _g1.length) {
			var floor = _g1[_g];
			++_g;
			var _g2 = 0;
			while(_g2 < floor.length) {
				var r = floor[_g2];
				++_g2;
				var c = this.getClient(r._clientId);
				if(c != null && r._type == _TypeRoom._TR_BEDROOM && c._type == _MonsterFamily._MF_SM && c._happyness <= 5) list.add(c._id);
			}
		}
	}
	return list;
}
Solver.prototype.getNextImportantDate = function(now) {
	var stamps = new List();
	stamps.add(this.hotel._nextClient.getTime());
	{ var $it0 = this.hotel._clients.iterator();
	while( $it0.hasNext() ) { var c = $it0.next();
	{
		if(c._activityEnd != null) stamps.add(c._activityEnd.getTime());
		stamps.add(c._dateLeaving.getTime());
		if(c._serviceEnd != null) stamps.add(c._serviceEnd.getTime());
		if(c._death != null) stamps.add(c._death.getTime());
	}
	}}
	{
		var _g1 = 0, _g = this.hotel._rooms.length;
		while(_g1 < _g) {
			var f = _g1++;
			var _g3 = 0, _g2 = this.hotel._rooms[f].length;
			while(_g3 < _g2) {
				var x = _g3++;
				var r = this.hotel._rooms[f][x];
				if(r._underConstruction != null) stamps.add(r._underConstruction.getTime());
				if(r._serviceEnd != null) stamps.add(r._serviceEnd.getTime());
			}
		}
	}
	{ var $it1 = this.hotel._staff.iterator();
	while( $it1.hasNext() ) { var s = $it1.next();
	if(s._endDate != null) stamps.add(s._endDate.getTime());
	}}
	stamps.add(DateTools.delta(mt.deepnight.Lib.setTime(now,0,null,null),DateTools.days(1)).getTime());
	var wakeUp = mt.deepnight.Lib.setTime(now,_Hotel.WAKEUP_HOUR,null,null).getTime();
	if(now.getTime() < wakeUp) stamps.add(wakeUp);
	var leaveDate = mt.deepnight.Lib.setTime(now,Const.LEAVE_TIME,null,null).getTime();
	if(now.getTime() < leaveDate) stamps.add(leaveDate);
	var closest = DateTools.delta(now,DateTools.days(1)).getTime();
	var now1 = now.getTime();
	{ var $it2 = stamps.iterator();
	while( $it2.hasNext() ) { var d = $it2.next();
	if(d > now1 && d < closest) closest = d;
	}}
	var now2 = Date.fromTime(now1);
	var list = new List();
	{ var $it3 = stamps.iterator();
	while( $it3.hasNext() ) { var s = $it3.next();
	list.add(Date.fromTime(s).toString());
	}}
	return Date.fromTime(closest);
}
Solver.prototype.onBeginTurn = function() {
	this.debug("--- onBeginTurn last=" + this.sdate(this.hotel._lastDate) + " now=" + this.sdate(this.time) + " ----------");
	this.addedThisTurn = null;
	if(this.hotel.hasQuest()) this.qman = new QuestManager(this,this.hotel.getQuest());
	else this.qman = null;
	var recentFriendClients = new IntHash();
	if(this.hotel._friends.length > 0) {
		if(this.hotel._friends.length == 1) this.logAction(null,_Log.L_MSG(T.get.resolve("GotFriendClient")));
		else this.logAction(null,_Log.L_MSG(T.get.resolve("GotFriendClients")));
		while(this.hotel._friends.length > 0) {
			var c = this.hotel._friends.pop();
			c._dateLeaving = DateTools.delta(mt.deepnight.Lib.setTime(this.time,Const.LEAVE_TIME,null,null),DateTools.days(1));
			recentFriendClients.set(c._id,true);
			this.addInQueue(this.time,c);
		}
	}
	this.turnHysterics = this.getActiveHysterics();
	var ld = Date.fromString(this.hotel._lastDate.toString());
	var emptyDays = 0;
	var loops = 0;
	var fl_absence = this.time.getTime() - this.hotel._lastDate.getTime() >= Const.ABSENCE_DURATION;
	while(ld.getTime() <= this.time.getTime()) {
		this.debug("ld=" + DateTools.format(ld,"%m-%d %H:%M"));
		this.playTurn(ld);
		var wakeUp = mt.deepnight.Lib.setTime(ld,_Hotel.WAKEUP_HOUR,null,null);
		if(ld.getTime() == wakeUp.getTime()) this.onWakeUp(ld);
		var midnight = mt.deepnight.Lib.setTime(ld,0,null,null);
		if(ld.getTime() == midnight.getTime()) {
			{
				this.hotel._debugLog.add("midnight (" + this.printDay(DateTools.delta(midnight,-DateTools.days(1))) + "-" + this.printDay(midnight) + ")" + "last=" + this.hotel._lastDate + " ld=" + ld + "(" + ld.getTime() + ") time=" + this.time + " mid=" + midnight + "(" + midnight.getTime() + ")");
				while(this.hotel._debugLog.length > Solver.MAX_DEBUG_LOG) this.hotel._debugLog.pop();
			}
			this.validateGoal(_QGoal.G_Midnight);
			this.logGameMsg(null,(T.format.resolve("LMidnight"))({ _date1 : this.printDay(DateTools.delta(midnight,-DateTools.days(1))), _date2 : this.printDay(midnight)}),"fat");
			this.payment(midnight);
			this.clearQueue(recentFriendClients);
			this.hotel._lastClient = wakeUp;
			this.hotel._nextClient = wakeUp;
			if(this.hotel.isEmpty()) {
				emptyDays++;
				if(emptyDays >= 2 && !Config.DEBUG) this.hotel._gameLog = new List();
			}
			if(this.hotel._active && Type.createEnumIndex(mt.deepnight.Day,DateTools.delta(ld,-DateTools.days(1)).getDay()) == Const.TAX_NIGHT) this.payTax(midnight);
		}
		var prev = ld;
		ld = this.getNextImportantDate(ld);
		if(loops++ >= 8000) {
			ld = this.time;
			fl_absence = true;
			this.hotel._lastDate = this.time;
			this.hotel._lastClient = this.time;
			this.hotel._nextClient = this.time;
			this.hotel._debugLog = new List();
			this.hotel._gameLog = new List();
			this.clearQueue(recentFriendClients);
			break;
		}
	}
	if(fl_absence) this.welcomeBack();
}
Solver.prototype.playTurn = function(now) {
	this.majRoom(now);
	this.solveStaff(now);
	if(this.solveDeaths(now) > 0) {
		this.updateAffectMap();
		this.updateHappyness(now);
	}
	this.popClients(now,false);
	if(this.clientDepartures(now) > 0) {
		this.updateAffectMap();
		this.updateHappyness(now);
	}
	this.playIAClient(now);
	if(now.getTime() >= this.hotel._nextEvent.getTime()) this.playRandomEvent(now);
	this.updateServices(now);
}
Solver.prototype.countInFloor = function(f,t) {
	var n = 0;
	{
		var _g = 0, _g1 = this.hotel._rooms[f];
		while(_g < _g1.length) {
			var r = _g1[_g];
			++_g;
			if(r._type == t) n++;
		}
	}
	return n;
}
Solver.prototype.playRandomEvent = function(now) {
	var rl = new mt.deepnight.RandList();
	rl.add("room_bad",100);
	rl.add("room_happy",80);
	rl.add("floor_happy",5);
	rl.add("vip",5);
	if(this.hotel._level == 0) rl.add("",60);
	else {
		rl.add("room_accident",100);
		rl.add("theft",5);
	}
	if(this.hotel._level >= 3) {
		rl.add("floor_accident",2);
		rl.add("sblurb",5);
	}
	var e = rl.draw().toLowerCase();
	if(this.hotel.isEmpty()) e = "";
	var tg = new TextGen(Std.random(999999));
	switch(e) {
	case "":{
		null;
	}break;
	case "sblurb":{
		var me = this;
		var rooms = Lambda.array(Lambda.filter(this.getRooms(_TypeRoom._TR_BEDROOM),function(r) {
			return r._clientId != null;
		}));
		if(rooms.length > 0) {
			var r = rooms[Std.random(rooms.length)];
			var pt = this.getRoomCoord(r);
			var c = this.getClient(r._clientId);
			c.brainWash(this.hotel);
			this.logAction(now,_Log.L_EVENT((T.format.resolve("EventSblurb"))({ _name : c._name, _room : _Room.getNumber(pt.floor,pt.x)})));
		}
	}break;
	case "vip":{
		var me = this;
		var rooms = Lambda.array(Lambda.filter(this.getRooms(_TypeRoom._TR_BEDROOM),function(r) {
			return r._clientId != null && !me.getClient(r._clientId)._vip;
		}));
		if(rooms.length > 0) {
			var r = rooms[Std.random(rooms.length)];
			var pt = this.getRoomCoord(r);
			var c = this.getClient(r._clientId);
			c.makeVip();
			this.logAction(now,_Log.L_EVENT((T.format.resolve("EventVip"))({ _name : c._name, _room : _Room.getNumber(pt.floor,pt.x)})));
		}
	}break;
	case "room_accident":{
		var list = this.getRooms(_TypeRoom._TR_BEDROOM);
		if(list.length > 0) {
			var r = Lambda.array(list)[Std.random(list.length)];
			var pt = this.getRoomCoord(r);
			this.mess(pt.floor,pt.x,-3);
			var tg1 = new TextGen(Std["int"](now.getTime()));
			this.logAction(now,_Log.L_EVENT((T.format.resolve("EventRoomFailure"))({ _n : _Room.getNumber(pt.floor,pt.x), _event : tg1.get("roomAccident")})));
			this.logAction(null,_Log.L_ANIM(pt.floor,pt.x,_AnimType.Explode));
		}
	}break;
	case "floor_accident":{
		var floors = new Array();
		{
			var _g1 = 1, _g = this.hotel._floors;
			while(_g1 < _g) {
				var i = _g1++;
				if(this.countInFloor(i,_TypeRoom._TR_BEDROOM) >= 1) floors.push(i);
			}
		}
		if(floors.length > 0) {
			var f = floors[Std.random(floors.length)];
			this.hotel._design.get(f)._wallColor = -2;
			this.hotel._design.get(f)._wall = 0;
			this.logAction(now,_Log.L_EVENT((T.format.resolve("EventFloorFailure"))({ _f : f, _event : tg.get("floorAccident")})));
			{
				var _g = 0, _g1 = this.hotel._rooms[f];
				while(_g < _g1.length) {
					var r = _g1[_g];
					++_g;
					var pt = this.getRoomCoord(r);
					this.mess(pt.floor,pt.x,-3);
					if(r._clientId != null) this.removeClient(r._clientId);
					this.logAction(null,_Log.L_ANIM(pt.floor,pt.x,_AnimType.Explode));
				}
			}
		}
	}break;
	case "theft":{
		var rooms = Lambda.array(Lambda.filter(this.getRooms(_TypeRoom._TR_BEDROOM),function(r) {
			return r._clientId != null;
		}));
		if(rooms.length > 0) {
			var r = rooms[Std.random(rooms.length)];
			var pt = this.getRoomCoord(r);
			var c = this.getClient(r._clientId);
			var loss = 15 + Std.random(50);
			r._equipments = new List();
			var staff = this.getStaffIn(r);
			if(staff != null) staff.finish();
			this.logAction(now,_Log.L_EVENT((T.format.resolve("EventTheft"))({ _name : c._name, _loss : loss, _room : _Room.getNumber(pt.floor,pt.x), _currency : T.get.resolve("Currency")})));
			this.removeClient(r._clientId);
			this.applyLossAt(pt.floor,pt.x,loss,"theft");
		}
	}break;
	case "floor_happy":{
		var rooms = Lambda.array(Lambda.filter(this.getRooms(_TypeRoom._TR_BEDROOM),function(r) {
			return r._clientId != null;
		}));
		if(rooms.length > 0) {
			var r = rooms[Std.random(rooms.length)];
			var pt = this.getRoomCoord(r);
			var gain = 2;
			this.logAction(now,_Log.L_EVENT((T.format.resolve("EventLove"))({ _gain : gain, _room : _Room.getNumber(pt.floor,pt.x), _gift : tg.get("gift")})));
			{
				var _g = 0, _g1 = this.hotel._rooms[pt.floor];
				while(_g < _g1.length) {
					var r2 = _g1[_g];
					++_g;
					if(r2._clientId != null && r2._type == _TypeRoom._TR_BEDROOM) {
						var c = this.getClient(r2._clientId);
						c._bonusHappy += gain;
						var pt1 = this.getRoomCoord(r2);
						this.logAction(null,_Log.L_ANIM(pt1.floor,pt1.x,_AnimType.HappyChange(gain)));
					}
				}
			}
		}
	}break;
	case "room_bad":{
		var rooms = Lambda.array(Lambda.filter(this.getRooms(_TypeRoom._TR_BEDROOM),function(r) {
			return r._clientId != null;
		}));
		if(rooms.length > 0) {
			var r = rooms[Std.random(rooms.length)];
			var pt = this.getRoomCoord(r);
			var loss = 1;
			var c = this.getClient(r._clientId);
			c._malusHappy -= loss;
			this.logAction(now,_Log.L_EVENT((T.format.resolve("EventSad"))({ _loss : loss, _room : _Room.getNumber(pt.floor,pt.x), _accident : tg.get("smallAccident")})));
			this.logAction(null,_Log.L_ANIM(pt.floor,pt.x,_AnimType.HappyChange(-loss)));
		}
	}break;
	case "room_happy":{
		var rooms = Lambda.array(Lambda.filter(this.getRooms(_TypeRoom._TR_BEDROOM),function(r) {
			return r._clientId != null;
		}));
		if(rooms.length > 0) {
			var r = rooms[Std.random(rooms.length)];
			var pt = this.getRoomCoord(r);
			var gain = 1;
			var c = this.getClient(r._clientId);
			c._bonusHappy += gain;
			this.logAction(now,_Log.L_EVENT((T.format.resolve("EventHappy"))({ _gain : gain, _room : _Room.getNumber(pt.floor,pt.x), _event : tg.get("smallHappyEvent")})));
			this.logAction(null,_Log.L_ANIM(pt.floor,pt.x,_AnimType.HappyChange(gain)));
		}
	}break;
	default:{
		this.logAction(null,_Log.L_ERROR("Unknown event " + e));
	}break;
	}
	this.updateAffectMap();
	this.updateHappyness(now);
	this.hotel.resetEvent(now);
}
Solver.prototype.onEndTurn = function() {
	this.debug("onEndTurn");
	if(this.addedThisTurn != null && this.addedThisTurn._type == _MonsterFamily._MF_FLYING && this.addedThisTurn.getHappyness() >= Const.HYPNO_MIN_HAPPYNESS) {
		var c = this.generateClient(this.time,null,_MonsterFamily._MF_FLYING);
		this.logAction(null,_Log.L_ANIM(1,0,_AnimType.NewClient(c._id)));
	}
	var endHyst = this.getActiveHysterics();
	var calmed = new List();
	{ var $it0 = this.turnHysterics.iterator();
	while( $it0.hasNext() ) { var cid = $it0.next();
	if(!endHyst.remove(cid)) calmed.add(cid);
	}}
	{ var $it1 = endHyst.iterator();
	while( $it1.hasNext() ) { var cid = $it1.next();
	{
		var c = this.getClient(cid);
		if(c != null) this.logGameMsg(this.time,(T.format.resolve("LStartHysteria"))({ _name : c._name}));
	}
	}}
	{ var $it2 = calmed.iterator();
	while( $it2.hasNext() ) { var cid = $it2.next();
	{
		var c = this.getClient(cid);
		if(c != null) this.logGameMsg(this.time,(T.format.resolve("LEndHysteria"))({ _name : c._name}));
	}
	}}
	this.popClients(this.time,true);
}
Solver.prototype.onWakeUp = function(now) {
	{ var $it0 = this.hotel._campaigns.iterator();
	while( $it0.hasNext() ) { var c = $it0.next();
	{
		var $e = c.e;
		switch( $e[1] ) {
		case 1:
		var n = $e[2];
		{
			{
				var _g = 0;
				while(_g < n) {
					var i = _g++;
					this.generateClient(now);
				}
			}
		}break;
		case 0:
		var n = $e[2];
		{
			{
				var _g = 0;
				while(_g < n) {
					var i = _g++;
					this.generateClient(now,true);
				}
			}
		}break;
		}
	}
	}}
	this.hotel._campaigns = new List();
}
Solver.prototype.payTax = function(date) {
	this.debug("------- END OF WEEK ---------------");
	var tax = this.hotel.getTax();
	var data = { level : this.hotel.getLevelForDisplay(), tax : tax, before : this.hotel._money, after : -1, success : false, help : 0, discount : 0, active : this.hotel._active, date1 : this.printDay(DateTools.delta(date,-DateTools.days(7))), date2 : this.printDay(DateTools.delta(date,-DateTools.days(1)))};
	var fame = this.hotel.getTaxFame();
	if(this.hotel._active) {
		if(this.hotel._money >= tax) {
			this.applyLoss(tax,"tax");
			this.hotel._level++;
			data.success = true;
		}
		else if(this.hotel._money < 100 && this.hotel._level <= 2) {
			var help = 300 - this.hotel._money;
			this.applyGain(help,"taxhlp");
			data.help = help;
		}
	}
	data.after = this.hotel._money;
	this.logAction(null,_Log.L_HTML(this.template("mini/week.mtt",data)));
	this.hotel._active = false;
	if(data.success) {
		var unlockedRooms = new List();
		{
			var _g = 0, _g1 = Type.getEnumConstructs(_TypeRoom);
			while(_g < _g1.length) {
				var key = _g1[_g];
				++_g;
				var tr = Type.createEnum(_TypeRoom,key);
				if(!_Hotel._canBuildRoom(tr,this.hotel._level - 1) && this.hotel.canBuildRoom(tr)) unlockedRooms.add(_Room.getRoomText(tr));
			}
		}
		this.logAction(null,_Log.L_HTML(this.template("mini/levelUp.mtt",{ level : this.hotel.getLevelForDisplay(), realLevel : this.hotel._level, unlockedRooms : unlockedRooms, fame : fame})));
		this.hotel._fame += fame;
		this.validateGoal(_QGoal.G_Level);
	}
}
Solver.prototype.welcomeBack = function() {
	this.hotel._actionLog = new List();
	{
		var _g = 0, _g1 = this.hotel._rooms;
		while(_g < _g1.length) {
			var floor = _g1[_g];
			++_g;
			var _g2 = 0;
			while(_g2 < floor.length) {
				var r = floor[_g2];
				++_g2;
				r.tidy(_Room.MAX_LIFE);
			}
		}
	}
	var sum = Const.ABSENCE_BONUS;
	if(this.hotel._money < 0) this.hotel._money = 0;
	this.applyGain(sum);
	this.logAction(null,_Log.L_HTML(this.template("mini/welcomeBack.mtt",{ money : sum})));
	while(this.hotel._clientQueue.length < 5) this.generateClient(this.time);
}
Solver.prototype.updateServices = function(now) {
	var _g1 = 0, _g = this.hotel._floors;
	while(_g1 < _g) {
		var floor = _g1++;
		var _g3 = 0, _g2 = this.hotel._width;
		while(_g3 < _g2) {
			var room = _g3++;
			var r = this.hotel._rooms[floor][room];
			if(r._clientId == null || r._type != _TypeRoom._TR_BEDROOM) continue;
			var number = _Room.getNumber(floor,room);
			var client = this.getClient(r._clientId);
			if(now.getTime() >= client._serviceEnd.getTime()) {
				client._bonusHappy -= Std["int"](Math.abs(Const.H_SERVICE_NOK));
				this.logGameMsg(client._serviceEnd,(T.format.resolve("LServiceFail"))({ _name : this.getFullName(client)}));
				client.initService(this.hotel,now,mt.deepnight.Range.makeInclusive(7,15));
			}
		}
	}
}
Solver.prototype.gainQuestRewards = function(q) {
	{ var $it0 = q._rewards.iterator();
	while( $it0.hasNext() ) { var r = $it0.next();
	var $e = r;
	switch( $e[1] ) {
	case 0:
	var n = $e[2];
	{
		this.applyGain(n,"quest");
	}break;
	case 1:
	var i = $e[2];
	{
		this.addItem(i);
	}break;
	case 2:
	{
		var c = this.generateClient(this.time);
		this.logAction(null,_Log.L_ANIM(1,0,_AnimType.NewClient(c._id)));
	}break;
	case 3:
	{
		this.gainResearchPoint(1);
	}break;
	case 4:
	{
		this.applyFameGainAt(this.hotel._width - 1,0,Const.FAME_QUEST);
	}break;
	}
	}}
}
Solver.prototype.countItem = function(i) {
	var k = i[1];
	return this.hotel._items.exists(k)?this.hotel._items.get(k):0;
}
Solver.prototype.countItems = function() {
	var total = 0;
	{ var $it0 = this.hotel._items.iterator();
	while( $it0.hasNext() ) { var n = $it0.next();
	total += n;
	}}
	return total;
}
Solver.prototype.addItem = function(i,n) {
	if(n == null) n = 1;
	var k = i[1];
	if(!this.hotel._items.exists(k)) this.hotel._items.set(k,n);
	else this.hotel._items.set(k,this.hotel._items.get(k) + n);
}
Solver.prototype.checkQuests = function() {
	var q = this.hotel.getQuest();
	if(q != null && this.qman != null && this.qman.isDone()) {
		if(q._rewards.length > 0) this.logAction(null,_Log.L_MSG(T.get.resolve("QuestComplete") + "\n" + this.qman.getRewardText(this.hotel)));
		this.gainQuestRewards(q);
		if(!q._repeatable && QuestXml.ALL.exists(this.hotel._questId + 1)) {
			this.hotel.setQuest(this.hotel._questId + 1);
		}
		else {
			var oldQuestId = this.hotel._questId;
			var qlist = Lambda.array(QuestXml.getRepeatables());
			var qid = oldQuestId;
			while(qid == oldQuestId) qid = qlist[Std.random(qlist.length)]._id;
			this.hotel.setQuest(qid);
		}
		var q1 = this.hotel.getQuest();
		this.qman = new QuestManager(this,q1);
		this.logAction(null,_Log.L_QUEST(true,this.getQuestHtml(q1)));
	}
}
Solver.prototype.majRoom = function(now) {
	var _g1 = 0, _g = this.hotel._floors;
	while(_g1 < _g) {
		var floor = _g1++;
		var _g3 = 0, _g2 = this.hotel._width;
		while(_g3 < _g2) {
			var x = _g3++;
			var r = this.hotel._rooms[floor][x];
			if(r._serviceEnd != null && now.getTime() >= r._serviceEnd.getTime()) {
				r._serviceEnd = null;
				if(r._type == _TypeRoom._TR_LAB) {
					if(r._life >= Const.LAB_NEEDED_POINTS) {
						if(this.hotel.treeMaxed()) {
							this.dropItem(floor,x,_Item._RESEARCH_GOLD);
							this.logAction(null,_Log.L_MSG(T.get.resolve("GotResearchMaxed")));
						}
						else {
							this.dropItem(floor,x,_Item._RESEARCH);
							this.logAction(null,_Log.L_MSG(T.get.resolve("GotResearchPoint")));
						}
						r._life = 0;
					}
					else if(Std.random(100) < this.hotel.getTalentRatio(TalentXml.get.resolve("decoLab")) * 10) {
						this.dropItem(floor,x,_Item._RANDDECO);
						this.logAction(null,_Log.L_MSG(T.get.resolve("GotDeco")));
					}
				}
			}
			if(r._underConstruction != null && now.getTime() >= r._underConstruction.getTime()) {
				this.logGameMsg(now,(T.format.resolve("LEndConstruction"))({ _room : _Room.getRoomText(r._type)._name}));
				r._underConstruction = null;
				this.validateGoal(_QGoal.G_EndConstruction);
			}
		}
	}
}
Solver.prototype.clientDepartures = function(now) {
	var leftCount = 0;
	{
		var _g1 = 0, _g = this.hotel._floors;
		while(_g1 < _g) {
			var floor = _g1++;
			{
				var _g3 = 0, _g2 = this.hotel._width;
				while(_g3 < _g2) {
					var x = _g3++;
					var r = this.hotel._rooms[floor][x];
					if(r._clientId == null || r._type != _TypeRoom._TR_BEDROOM) continue;
					var client = this.getClient(r._clientId);
					if(now.getTime() < client._dateLeaving.getTime()) continue;
					leftCount++;
					if(client._happyness > 0) {
						var chanceBreakItem = Const.BASE_BREAK_CHANCE - this.hotel.getTalentRatio(TalentXml.get.resolve("strongItems")) * 20;
						var chanceDrop = Const.BASE_DROP_CHANCE + this.hotel.getTalentRatio(TalentXml.get.resolve("itemDrop")) * 20;
						var chanceDirt = Const.BASE_DIRT_CHANCE - this.hotel.getTalentRatio(TalentXml.get.resolve("strongRooms")) * 20;
						if(client._type == _MonsterFamily._MF_BUSINESS) chanceDrop += 30;
						if(r.hasEquipment(_Item._LABY_CUPBOARD)) chanceDrop += 30;
						if(client._type == _MonsterFamily._MF_FIRE) {
							chanceBreakItem += 100;
							chanceDirt += 100 - this.hotel.getTalentRatio(TalentXml.get.resolve("specFire")) * 75;
						}
						if(this.hotel._level <= 0) chanceDirt = Math.round(chanceDirt * 0.5);
						if(this.hotel._level <= 0 && this.countItems() <= 4) chanceDrop = 999;
						var gain = this.clientPay(client,r);
						this.applyGainAt(floor,x,gain,"leave");
						if(Std.random(100) <= chanceDirt) this.mess(floor,x,client._type == _MonsterFamily._MF_FIRE?-100:-1);
						var fame = client._vip?client._happyness >= _Client.MAX_HAPPYNESS?Const.FAME_VIP:client._happyness >= _Client.MAX_HAPPYNESS * 0.7?Std["int"](Const.FAME_VIP * 0.25):1:client._happyness >= _Client.MAX_HAPPYNESS?Const.FAME_CLIENT_HAPPY:0;
						if(fame > 0) this.applyFameGainAt(floor,x,fame);
						App.api.incrementGoal(App.GOALS.hosted);
						if(client._happyness >= _Client.MAX_HAPPYNESS * 0.6) {
							if(client._vip) App.api.incrementGoal(App.GOALS.okvip);
							else App.api.incrementGoal(App.GOALS.okbase);
						}
						if(client._type == _MonsterFamily._MF_GIFT && client._happyness >= _Client.MAX_HAPPYNESS * 0.6) App.api.incrementGoal(App.GOALS.okfrnd);
						var msg = client._happyness <= _Client.MAX_HAPPYNESS * 0.5?(T.format.resolve("LClientLeaveHappyLow"))({ _name : this.getFullName(client)}):client._happyness >= _Client.MAX_HAPPYNESS?(T.format.resolve("LClientLeaveHappyMaxed"))({ _name : this.getFullName(client)}):(T.format.resolve("LClientLeaveHappyNormal"))({ _name : this.getFullName(client)});
						var gainsTxt = new List();
						gainsTxt.add((T.format.resolve("LClientMoney"))({ _gain : gain}));
						if(fame > 0) gainsTxt.add((T.format.resolve("LClientFame"))({ _fame : fame}));
						this.logGameMsg(now,msg + " " + T.get.resolve("LClientGains") + gainsTxt.join(", ") + ".");
						if(r.hasEquipment()) if(Std.random(100) < chanceBreakItem) this.breakAllEquipment(r,floor,x,now);
						if(r.hasEquipment(_Item._WALLET)) r.removeEquipment(_Item._WALLET);
						if(r.hasEquipment(_Item._ISOLATION)) r.removeEquipment(_Item._ISOLATION);
						if(Std.random(100) < chanceDrop) {
							this.dropItem(floor,x,client._item);
							this.logGameMsg(now,(T.format.resolve("LClientLeaveItem"))({ _name : client._name, _item : T.getItemText(client._item)._name}));
						}
					}
					else {
						this.logGameMsg(now,(T.format.resolve("LClientLeaveAngry"))({ _name : this.getFullName(client)}));
						this.mess(floor,x,-100);
						if(r.hasEquipment()) this.breakAllEquipment(r,floor,x,now);
					}
					this.validateGoal(_QGoal.G_Satisfy(client.getHappyness()));
					if(client.getHappyness() >= _Client.MAX_HAPPYNESS) this.validateGoal(_QGoal.G_SatisfyMax);
					this.logAction(null,_Log.L_CLIENT_LEFT(floor,x));
					this.removeClient(r._clientId);
					var s = this.getStaffAt(floor,x);
					if(s != null) s.finish();
				}
			}
		}
	}
	{ var $it0 = this.hotel._clients.iterator();
	while( $it0.hasNext() ) { var c = $it0.next();
	if(this.getClientRoom(c) == null && !this.hotel.isInQueue(c)) this.removeClient(c._id);
	}}
	return leftCount;
}
Solver.prototype.clientPay = function(client,room) {
	var pt = this.getRoomCoord(room);
	return client.getBaseGain(this.hotel,room);
}
Solver.prototype.payment = function(now) {
	var results = new List();
	var moneyBefore = this.hotel._money;
	var gainTotal = 0;
	var nclients = 0;
	{
		var _g1 = 0, _g = this.hotel._floors;
		while(_g1 < _g) {
			var floor = _g1++;
			{
				var _g3 = 0, _g2 = this.hotel._width;
				while(_g3 < _g2) {
					var x = _g3++;
					var room = this.hotel._rooms[floor][x];
					var client = this.getClient(room._clientId);
					if(client != null && room._type == _TypeRoom._TR_BEDROOM) {
						nclients++;
						this.playNightItem(floor,x);
						this.updateHappyness(now);
						var gain = this.clientPay(client,room);
						if(gain > 0) this.logGameMsg(now,(T.format.resolve("LClientNightGain"))({ _name : client._name, _gain : gain, _happy : client.getHappyness()}));
						else if(gain == 0) this.logGameMsg(now,(T.format.resolve("LClientNightNull"))({ _name : client._name, _gain : gain, _happy : client.getHappyness()}));
						else this.logGameMsg(now,(T.format.resolve("LClientNightLoss"))({ _name : client._name, _gain : gain, _happy : client.getHappyness()}));
						gainTotal += gain;
						if(gain != 0) this.applyGainAt(floor,x,gain);
						results.add({ name : client._name, happyness : client.getHappyness(), gain : gain});
					}
				}
			}
		}
	}
	if(results.length > 0) this.logAction(null,_Log.L_HTML(this.template("mini/midnight.mtt",{ date1 : this.printDay(DateTools.delta(now,-DateTools.days(1))), date2 : this.printDay(now), results : results, gain : gainTotal})));
	App.api.useGameMoney(gainTotal,"night","night");
	if(gainTotal != 0) this.logGameMsg(now,(T.format.resolve("LNightPayment"))({ _gain : gainTotal, _clients : nclients}));
}
Solver.prototype.removeClient = function(cid) {
	if(cid == null) return;
	{ var $it0 = this.hotel._clientQueue.iterator();
	while( $it0.hasNext() ) { var id = $it0.next();
	if(id == cid) this.hotel._clientQueue.remove(id);
	}}
	this.hotel._clients.remove(cid);
	{
		var _g = 0, _g1 = this.hotel._rooms;
		while(_g < _g1.length) {
			var floor = _g1[_g];
			++_g;
			var _g2 = 0;
			while(_g2 < floor.length) {
				var room = floor[_g2];
				++_g2;
				if(room._clientId == cid) room._clientId = null;
			}
		}
	}
}
Solver.prototype.playNightItem = function(f,x) {
	var r = this.getRoom(f,x);
	if(!r.hasEquipment()) return;
	{ var $it0 = r._equipments.iterator();
	while( $it0.hasNext() ) { var i = $it0.next();
	{
		var $e = i;
		switch( $e[1] ) {
		case 7:
		{
			null;
		}break;
		case 24:
		{
			null;
		}break;
		case 9:
		{
			this.getClient(this.hotel._rooms[f][x]._clientId)._bonusHappy += Const.H_MATTRESS;
		}break;
		case 10:
		{
			this.getClient(this.hotel._rooms[f][x]._clientId)._bonusHappy += Const.H_FIREWORK;
			this.mess(f,x,-3);
			r._equipments = new List();
		}break;
		case 0:
		{
			null;
		}break;
		case 1:
		{
			null;
		}break;
		case 2:
		{
			null;
		}break;
		case 3:
		{
			null;
		}break;
		case 4:
		{
			null;
		}break;
		case 5:
		{
			null;
		}break;
		case 6:
		{
			null;
		}break;
		case 8:
		{
			null;
		}break;
		case 11:
		{
			null;
		}break;
		case 12:
		{
			null;
		}break;
		case 13:
		{
			null;
		}break;
		case 14:
		{
			null;
		}break;
		case 15:
		{
			null;
		}break;
		case 16:
		{
			null;
		}break;
		case 20:
		{
			null;
		}break;
		case 21:
		{
			null;
		}break;
		case 17:
		{
			null;
		}break;
		case 18:
		{
			null;
		}break;
		case 19:
		{
			null;
		}break;
		case 22:
		{
			null;
		}break;
		case 23:
		{
			null;
		}break;
		}
	}
	}}
}
Solver.prototype.mess = function(floor,room,life) {
	if(life == null) life = -1;
	this.getRoom(floor,room).mess(life);
	this.logAction(null,_Log.L_ROOM_CHANGE_LIFE(floor,room));
}
Solver.prototype.dropItem = function(f,x,i) {
	this.hotel._rooms[f][x]._itemToTake = i;
	this.logAction(null,_Log.L_NEW_ITEM(f,x,i));
}
Solver.prototype.breakAllEquipment = function(r,f,x,date) {
	var r1 = this.hotel._rooms[f][x];
	var number = _Room.getNumber(f,x);
	{ var $it0 = r1._equipments.iterator();
	while( $it0.hasNext() ) { var it = $it0.next();
	{
		this.removeAffect(f,x,it);
		this.logGameMsg(date,(T.format.resolve("LClientBreakItem"))({ _number : number, _item : T.getItemText(it)._name}));
	}
	}}
	r1._equipments = new List();
}
Solver.prototype.removeAffect = function(f,r,i) {
	var t = this.getItemEffect(i);
	{
		var _g1 = 0, _g = t.length;
		while(_g1 < _g) {
			var x = _g1++;
			var eS = { _effect : t[x], _sourceFloor : f, _sourceRoomNb : r};
			this.baseEffect[f][r].remove(eS);
		}
	}
}
Solver.prototype.takeItem = function(f,x) {
	var r = this.hotel._rooms[f][x];
	if(r._itemToTake == null) throw CriticalError.Fatal("NoItemToTake");
	var i = r._itemToTake;
	if(i == _Item._MONEY) {
		this.logAction(null,_Log.L_MSG((T.format.resolve("MoneyFound"))({ _money : Const.MONEY_PICKUP, _currency : T.get.resolve("Currency")})));
		this.applyGainAt(f,x,Const.MONEY_PICKUP);
		this.validateGoal(_QGoal.G_PickItem);
		App.api.incrementGoal(App.GOALS.pick);
	}
	else if(i == _Item._RESEARCH) {
		this.gainResearchPoint(1);
		this.validateGoal(_QGoal.G_DropResearch);
	}
	else if(i == _Item._RESEARCH_GOLD) {
		this.logAction(null,_Log.L_MSG((T.format.resolve("ResearchFameFound"))({ _fame : Const.FAME_RESEARCH})));
		this.applyFameGainAt(f,x,Const.FAME_RESEARCH);
		this.validateGoal(_QGoal.G_DropResearch);
	}
	else {
		this.logAction(null,_Log.L_MSG((T.format.resolve("ItemFound"))({ _item : T.getItemText(i)._name})));
		this.addItem(i);
		this.validateGoal(_QGoal.G_PickItem);
		App.api.incrementGoal(App.GOALS.pick);
	}
	this.logAction(null,_Log.L_TAKE_ITEM(i));
	r._itemToTake = null;
}
Solver.prototype.initQueue = function(now,nb) {
	this.hotel._clientQueue = new List();
	{
		var _g = 0;
		while(_g < nb) {
			var i = _g++;
			this.generateClient(now);
		}
	}
}
Solver.prototype.generateClient = function(now,vip,excludedType) {
	var tg = new TextGen(this.hotel._id + Std.random(999999));
	var id = this.hotel._uniqClientId++;
	var c;
	do {
		c = new _Client(id,now,this.hotel,tg);
	} while(excludedType != null && excludedType[1] == c._type[1]);
	if(vip || Std.random(100) < 1) c.makeVip();
	this.addInQueue(now,c);
	return c;
}
Solver.prototype.addInQueue = function(now,c) {
	if(c._vip) this.logGameMsg(now,(T.format.resolve("LPopClientVip"))({ _name : c._name}));
	else this.logGameMsg(now,(T.format.resolve("LPopClient"))({ _name : c._name}));
	this.hotel._clients.set(c._id,c);
	this.hotel._clientQueue.add(c._id);
}
Solver.prototype.majCdCLient = function(now) {
	if(_Hotel.isClosedTime(now)) {
		this.hotel._lastClient = mt.deepnight.Lib.setTime(now,_Hotel.WAKEUP_HOUR,null,null);
		this.hotel._nextClient = mt.deepnight.Lib.setTime(now,_Hotel.WAKEUP_HOUR,null,null);
	}
	else {
		var nstaff = this.hotel.countStaffDoing(_TypeJob.J_LOBBY);
		this.hotel._nextClient = DateTools.delta(this.hotel._lastClient,this.hotel.getClientDelay(nstaff));
		if(_Hotel.isClosedTime(this.hotel._nextClient)) this.hotel._nextClient = mt.deepnight.Lib.setTime(this.hotel._nextClient,_Hotel.WAKEUP_HOUR,null,null);
	}
	this.debug("majCDclient " + this.hotel._nextClient);
}
Solver.prototype.clearQueue = function(recentFriendClients) {
	{ var $it0 = this.hotel._clientQueue.iterator();
	while( $it0.hasNext() ) { var qid = $it0.next();
	{ var $it1 = this.hotel._clients.iterator();
	while( $it1.hasNext() ) { var c = $it1.next();
	if(c._id == qid && !recentFriendClients.exists(c._id)) this.hotel._clients.remove(qid);
	}}
	}}
	this.hotel._clientQueue = new List();
}
Solver.prototype.getRoomCoord = function(r) {
	{
		var _g1 = 0, _g = this.hotel._floors;
		while(_g1 < _g) {
			var f = _g1++;
			var _g3 = 0, _g2 = this.hotel._width;
			while(_g3 < _g2) {
				var x = _g3++;
				if(r == this.hotel._rooms[f][x]) return { floor : f, x : x};
			}
		}
	}
	return null;
}
Solver.prototype.getRoom = function(floor,roomNumber) {
	return this.hotel._rooms[floor][roomNumber];
}
Solver.prototype.getRooms = function(t) {
	var list = new List();
	{
		var _g = 0, _g1 = this.hotel._rooms;
		while(_g < _g1.length) {
			var floor = _g1[_g];
			++_g;
			var _g2 = 0;
			while(_g2 < floor.length) {
				var r = floor[_g2];
				++_g2;
				if(r._type[1] == t[1]) list.add(r);
			}
		}
	}
	return list;
}
Solver.prototype.getClient = function(id) {
	if(id != null && this.hotel._clients.exists(id)) return this.hotel._clients.get(id);
	else return null;
}
Solver.prototype.getClientRoom = function(c) {
	{
		var _g = 0, _g1 = this.hotel._rooms;
		while(_g < _g1.length) {
			var f = _g1[_g];
			++_g;
			var _g2 = 0;
			while(_g2 < f.length) {
				var r = f[_g2];
				++_g2;
				if(r._clientId == c._id) return r;
			}
		}
	}
	return null;
}
Solver.prototype.getStaff = function(id) {
	{ var $it0 = this.hotel._staff.iterator();
	while( $it0.hasNext() ) { var staff = $it0.next();
	if(staff._id == id) return staff;
	}}
	return null;
}
Solver.prototype.idToRoom = function(id) {
	{
		var _g1 = 0, _g = this.hotel._floors;
		while(_g1 < _g) {
			var f = _g1++;
			{
				var _g3 = 0, _g2 = this.hotel._width;
				while(_g3 < _g2) {
					var r = _g3++;
					if(id == this.hotel._rooms[f][r]._id) {
						return this.hotel._rooms[f][r];
					}
				}
			}
		}
	}
	return null;
}
Solver.prototype.getHotel = function() {
	return this.hotel;
}
Solver.prototype.updateAffectMap = function() {
	this.clearBaseEffect();
	var hlevel = this.hotel.getLevelForDisplay();
	{
		var _g1 = 0, _g = this.hotel._floors;
		while(_g1 < _g) {
			var f = _g1++;
			{
				var _g3 = 0, _g2 = this.hotel._width;
				while(_g3 < _g2) {
					var x = _g3++;
					var r = this.hotel._rooms[f][x];
					if(r != null && r._type == _TypeRoom._TR_BEDROOM) {
						{ var $it0 = r._effectSpread.iterator();
						while( $it0.hasNext() ) { var eS = $it0.next();
						this.applyAffect(f,x,eS);
						}}
						if(r._clientId != null) {
							if(!r.hasEquipment(_Item._ISOLATION)) { var $it1 = this.getClient(r._clientId)._effect.iterator();
							while( $it1.hasNext() ) { var eS = $it1.next();
							this.applyAffect(f,x,eS);
							}}
							{ var $it2 = r._equipments.iterator();
							while( $it2.hasNext() ) { var item = $it2.next();
							this.applyItemAffect(f,x,item);
							}}
							if(hlevel <= 3 && r._level > 0 || hlevel > 2 && r._level > 1) {
								var sE = { _effect : _Likes._LUX_ROOM, _sourceFloor : f, _sourceRoomNb : x};
								this.baseEffect[f][x].add(sE);
							}
						}
					}
				}
			}
		}
	}
}
Solver.prototype.clearBaseEffect = function() {
	this.baseEffect = new Array();
	{
		var _g1 = 0, _g = this.hotel._floors;
		while(_g1 < _g) {
			var i = _g1++;
			this.baseEffect[i] = new Array();
			{
				var _g3 = 0, _g2 = this.hotel._width;
				while(_g3 < _g2) {
					var j = _g3++;
					this.baseEffect[i][j] = new List();
				}
			}
		}
	}
}
Solver.prototype.isOn = function(effect,list) {
	return Lambda.filter(list,function(e) {
		return Type.enumEq(effect,e._effect);
	});
}
Solver.prototype.applyAffect = function(nbFloor,nbRoom,eS) {
	var sE = { _effect : eS._effect, _sourceFloor : nbFloor, _sourceRoomNb : nbRoom};
	var $e = eS._spreading;
	switch( $e[1] ) {
	case 3:
	{
		this.setTabEffect(nbFloor + 1,nbRoom,sE);
	}break;
	case 4:
	{
		this.setTabEffect(nbFloor - 1,nbRoom,sE);
	}break;
	case 0:
	{
		{
			var _g1 = 0, _g = this.hotel._width;
			while(_g1 < _g) {
				var i = _g1++;
				if(i == nbRoom) continue;
				this.baseEffect[nbFloor][i].add(sE);
			}
		}
	}break;
	case 1:
	{
		this.setTabEffect(nbFloor,nbRoom + 1,sE);
		this.setTabEffect(nbFloor,nbRoom - 1,sE);
	}break;
	case 2:
	{
		this.setTabEffect(nbFloor,nbRoom + 1,sE);
		this.setTabEffect(nbFloor,nbRoom - 1,sE);
		this.setTabEffect(nbFloor + 1,nbRoom,sE);
		this.setTabEffect(nbFloor - 1,nbRoom,sE);
	}break;
	case 5:
	{
		this.setTabEffect(nbFloor,nbRoom,sE);
	}break;
	}
}
Solver.prototype.setTabEffect = function(f,x,v) {
	if(f < 0 || f >= this.hotel._floors || x < 0 || x >= this.hotel._width) return;
	var room = this.hotel._rooms[f][x];
	if(room != null && !room.hasEquipment(_Item._ISOLATION)) this.baseEffect[f][x].add(v);
}
Solver.prototype.sdate = function(date) {
	return DateTools.format(date,"[%d] %H:%M:%S");
}
Solver.prototype.popClients = function(now,fl_anim) {
	if(_Hotel.isClosedTime(now)) return;
	if(now.getTime() < this.hotel._nextClient.getTime()) return;
	var popDate = this.hotel._nextClient;
	this.hotel._lastClient = popDate;
	var c = this.generateClient(popDate);
	this.validateGoal(_QGoal.G_ClientPop);
	if(fl_anim) this.logAction(null,_Log.L_ANIM(0,0,_AnimType.NewClient(c._id)));
	this.majCdCLient(now);
}
Solver.prototype.itemCanEquipOccupiedRoom = function(i) {
	return (function($this) {
		var $r;
		var $e = i;
		switch( $e[1] ) {
		case 14:
		{
			$r = false;
		}break;
		default:{
			$r = true;
		}break;
		}
		return $r;
	}(this));
}
Solver.prototype.useOneItem = function(f,x,i) {
	var r = this.hotel._rooms[f][x];
	if(i != _Item._RANDDECO) {
		if(Const.isEquipment(i)) {
			if(r._clientId != null && !this.itemCanEquipOccupiedRoom(i)) throw _Log.L_ERROR(T.get.resolve("CantEquipOccupiedRoom"));
			if(r._type == _TypeRoom._TR_NONE) throw _Log.L_ERROR(T.get.resolve("BuildBedroomFirst"));
			if(r._type != _TypeRoom._TR_BEDROOM) throw _Log.L_ERROR(T.get.resolve("InvalidRoom"));
			if(r._underConstruction != null) throw _Log.L_ERROR(T.get.resolve("RoomUnderConstruction"));
			if(!(r._equipments.length < 2)) throw _Log.L_ERROR(T.get.resolve("TooManyEquipments"));
			if(r.hasEquipment(i)) throw _Log.L_ERROR(T.get.resolve("EquipmentAlreadyInstalled"));
		}
		if(r._type == _TypeRoom._TR_VOID) throw _Log.L_ERROR(T.get.resolve("InvalidRoom"));
	}
	if(this.countItem(i) > 0) this.useItemFromInventory(f,x,i);
}
Solver.prototype.useItemFromInventory = function(f,x,i) {
	var r = this.hotel._rooms[f][x];
	if(i == _Item._REPAIR) {
		if(!r.isDamaged()) throw _Log.L_ERROR(T.get.resolve("RoomNotDirty"));
		r.tidy(100);
	}
	else if(i == _Item._RANDPAINT) {
		var d = this.hotel._design.get(f);
		var colors = Const.allWallColors();
		d._wallColor = this.differentRandom(d._wallColor,mt.deepnight.Range.makeNonInclusive(0,colors.length));
		this.validateGoal(_QGoal.G_ChangeDeco);
	}
	else if(i == _Item._RANDPAINTWARM) {
		var d = this.hotel._design.get(f);
		var colors = Const.WALL_COLORS_WARM;
		d._wallColor = this.differentRandom(d._wallColor,mt.deepnight.Range.makeNonInclusive(0,colors.length));
		this.validateGoal(_QGoal.G_ChangeDeco);
	}
	else if(i == _Item._RANDPAINTCOOL) {
		var d = this.hotel._design.get(f);
		var colors = Const.WALL_COLORS_COOL;
		var baseIdx = Const.WALL_COLORS_WARM.length;
		d._wallColor = this.differentRandom(d._wallColor,mt.deepnight.Range.makeNonInclusive(baseIdx,baseIdx + colors.length));
		this.validateGoal(_QGoal.G_ChangeDeco);
	}
	else if(i == _Item._RANDTEXTURE) {
		var d = this.hotel._design.get(f);
		d._wall = this.differentRandom(d._wall,mt.deepnight.Range.makeNonInclusive(1,Const.WALL_PAPERS));
		this.validateGoal(_QGoal.G_ChangeDeco);
	}
	else if(i == _Item._RANDBOTTOM) {
		var d = this.hotel._design.get(f);
		d._bottom = this.differentRandom(d._bottom,mt.deepnight.Range.makeNonInclusive(0,Const.WALL_BOTTOMS));
		d._mid = this.differentRandom(d._mid,mt.deepnight.Range.makeNonInclusive(0,Const.WALL_MIDS));
		this.validateGoal(_QGoal.G_ChangeDeco);
	}
	else if(i == _Item._RANDDECO) {
		var rl = new mt.deepnight.RandList();
		rl.add(_DecoType.DecoPlantSmall,9);
		rl.add(_DecoType.DecoPlantLarge,7);
		rl.add(_DecoType.DecoPaintSmall,9);
		rl.add(_DecoType.DecoLight,6);
		rl.add(_DecoType.DecoFurniture,5);
		rl.add(_DecoType.DecoSofa,4);
		rl.add(_DecoType.DecoDesk,0);
		var ditem = this.addDecoItem(rl.draw());
		var name = T.getByKey(Std.string(ditem._type));
		this.logAction(null,_Log.L_MSG((T.format.resolve("NewDeco"))({ _name : name})));
	}
	else if(i == _Item._PRESENT) {
		var c = this.getClient(r._clientId);
		if(c == null) throw _Log.L_ERROR(T.get.resolve("InvalidRoom"));
		if(c._bonusHappy > 0) throw _Log.L_ERROR(T.get.resolve("PresentForbidden"));
		c._bonusHappy += Const.H_PRESENT;
	}
	else if(i == _Item._PRESENT_XL) {
		var c = this.getClient(r._clientId);
		if(c == null) throw _Log.L_ERROR(T.get.resolve("InvalidRoom"));
		if(c._bonusHappy > 0) throw _Log.L_ERROR(T.get.resolve("PresentForbidden"));
		c._bonusHappy += Const.H_PRESENT_XL;
	}
	else {
		this.applyItemAffect(f,x,i);
		this.updateHappyness(this.time);
		{
			if(r.hasEquipment(i)) throw "already installed";
			r._equipments.add(i);
		}
		this.validateGoal(_QGoal.G_InstallItem);
	}
	this.hotel._items.set(i[1],this.hotel._items.get(i[1]) - 1);
}
Solver.prototype.applyItemAffect = function(f,x,i) {
	var r = this.hotel._rooms[f][x];
	var t = this.getItemEffect(i);
	{
		var _g1 = 0, _g = t.length;
		while(_g1 < _g) {
			var x2 = _g1++;
			var sE = { _effect : t[x2], _sourceFloor : f, _sourceRoomNb : x};
			this.baseEffect[f][x].add(sE);
		}
	}
}
Solver.prototype.getItemEffect = function(i) {
	return (function($this) {
		var $r;
		var $e = i;
		switch( $e[1] ) {
		case 0:
		{
			$r = [_Likes._FOOD];
		}break;
		case 1:
		{
			$r = [_Likes._FIRE];
		}break;
		case 2:
		{
			$r = [_Likes._ODOR];
		}break;
		case 3:
		{
			$r = [_Likes._WATER];
		}break;
		case 4:
		{
			$r = [_Likes._NOISE];
		}break;
		case 5:
		{
			$r = [_Likes._FOOD,_Likes._ODOR];
		}break;
		case 6:
		{
			$r = [_Likes._NOISE,_Likes._FIRE];
		}break;
		case 7:
		{
			$r = [];
		}break;
		case 24:
		{
			$r = [];
		}break;
		case 8:
		{
			$r = [];
		}break;
		case 9:
		{
			$r = [];
		}break;
		case 10:
		{
			$r = [];
		}break;
		case 11:
		{
			$r = [];
		}break;
		case 12:
		{
			$r = [_Likes._NEIGHBOR];
		}break;
		case 13:
		{
			$r = [];
		}break;
		case 14:
		{
			$r = [];
		}break;
		case 15:
		{
			$r = [];
		}break;
		case 16:
		{
			$r = [];
		}break;
		case 20:
		{
			$r = [];
		}break;
		case 21:
		{
			$r = [];
		}break;
		case 17:
		{
			$r = [];
		}break;
		case 18:
		{
			$r = [];
		}break;
		case 19:
		{
			$r = [];
		}break;
		case 22:
		{
			$r = [];
		}break;
		case 23:
		{
			$r = [];
		}break;
		}
		return $r;
	}(this));
}
Solver.prototype.makeEffect = function(f,r,l) {
	var se = { effect : l, sourceFloor : f, sourceRoomNb : r};
	return se;
}
Solver.prototype.apply = function(c,f,r) {
	{ var $it0 = c._effect.iterator();
	while( $it0.hasNext() ) { var eS = $it0.next();
	this.applyAffect(f,r,eS);
	}}
}
Solver.prototype.initRoomAffet = function() {
	var _g1 = 0, _g = this.hotel._floors;
	while(_g1 < _g) {
		var f = _g1++;
		{
			var _g3 = 0, _g2 = this.hotel._width;
			while(_g3 < _g2) {
				var r = _g3++;
				var e = this.getRoomAffect(f,r);
				if(e != null) {
					var se = { _effect : e, _sourceFloor : f, _sourceRoomNb : r};
					this.baseEffect[f][r].add(se);
				}
			}
		}
	}
}
Solver.prototype.getRoomAffect = function(f,r) {
	return null;
}
Solver.prototype.stopActivity = function(c) {
	{
		var _g1 = 0, _g = this.hotel._floors;
		while(_g1 < _g) {
			var f = _g1++;
			var _g3 = 0, _g2 = this.hotel._width;
			while(_g3 < _g2) {
				var x = _g3++;
				var r = this.hotel._rooms[f][x];
				if(r._clientId == c._id && r._type != _TypeRoom._TR_BEDROOM) {
					r._clientId = null;
					return r;
				}
			}
		}
	}
	return null;
}
Solver.prototype.playIAClient = function(now) {
	var _g1 = 0, _g = this.hotel._floors;
	while(_g1 < _g) {
		var f = _g1++;
		var _g3 = 0, _g2 = this.hotel._width;
		while(_g3 < _g2) {
			var x = _g3++;
			var r = this.hotel._rooms[f][x];
			var c = this.getClient(r._clientId);
			if(c == null || r._type != _TypeRoom._TR_BEDROOM) continue;
			if(c._activityEnd != null && now.getTime() >= c._activityEnd.getTime()) {
				c._activityEnd = null;
				if(c._activity != null) {
					var sum = Const.SPECIAL_ROOM_GAIN;
					if(Const.H_SPECIAL_ROOM > 0) this.logGameMsg(now,(T.format.resolve("LEndActivityHappy"))({ _name : c._name, _room : _Room.getRoomText(c._activity)._name, _gain : sum, happy : Const.H_SPECIAL_ROOM}));
					else this.logGameMsg(now,(T.format.resolve("LEndActivity"))({ _name : c._name, _room : _Room.getRoomText(c._activity)._name, _gain : sum}));
					var actRoom = this.stopActivity(c);
					var pt = this.getRoomCoord(actRoom);
					c.doActivity(null,DateTools.delta(now,Const.ACTIVITY_DURATION * 2.5));
					c._bonusHappy += Const.H_SPECIAL_ROOM;
					if(Const.H_SPECIAL_ROOM > 0) this.logAction(null,_Log.L_ANIM(pt.floor,pt.x,_AnimType.HappyChange(Const.H_SPECIAL_ROOM)));
					if(sum != 0) this.applyGainAt(pt.floor,pt.x,sum,"activi");
					continue;
				}
				else {
					{ var $it0 = c._like.iterator();
					while( $it0.hasNext() ) { var l = $it0.next();
					{
						var fav = this.getFavoriteRoom(l);
						var target = this.getEmptyRoomByType(fav);
						if(target != null) {
							target._clientId = c._id;
							c._activityEnd = DateTools.delta(now,Const.ACTIVITY_DURATION + DateTools.minutes(Std.random(60)));
							c._activity = fav;
							break;
						}
					}
					}}
				}
			}
			if(c._activity == null && c._activityEnd == null) {
				c._activityEnd = DateTools.delta(now,DateTools.minutes(10 + Std.random(30)));
			}
		}
	}
}
Solver.prototype.mix = function(t) {
	var t2 = new Array();
	while(t.length > 0) t2.push(t.splice(Std.random(t.length),1)[0]);
	return t2;
}
Solver.prototype.getEmptyRoomByType = function(type) {
	if(type == null) return null;
	{
		var _g1 = 0, _g = this.hotel._floors;
		while(_g1 < _g) {
			var f = _g1++;
			var _g3 = 0, _g2 = this.hotel._width;
			while(_g3 < _g2) {
				var x = _g3++;
				var r = this.hotel._rooms[f][x];
				if(r._type == type && r._clientId == null && r._underConstruction == null) return r;
			}
		}
	}
	return null;
}
Solver.prototype.getFavoriteRoom = function(like) {
	return (function($this) {
		var $r;
		var $e = like;
		switch( $e[1] ) {
		case 0:
		{
			$r = _TypeRoom._TR_DISCO;
		}break;
		case 1:
		{
			$r = _TypeRoom._TR_POOL;
		}break;
		case 2:
		{
			$r = _TypeRoom._TR_FURNACE;
		}break;
		case 3:
		{
			$r = _TypeRoom._TR_BIN;
		}break;
		case 4:
		{
			$r = _TypeRoom._TR_RESTAURANT;
		}break;
		case 7:
		{
			$r = null;
		}break;
		case 5:
		{
			$r = null;
		}break;
		case 6:
		{
			$r = null;
		}break;
		}
		return $r;
	}(this));
}
Solver.prototype.__class__ = Solver;
haxe.Serializer = function(p) { if( p === $_ ) return; {
	this.buf = new StringBuf();
	this.cache = new Array();
	this.useCache = haxe.Serializer.USE_CACHE;
	this.useEnumIndex = haxe.Serializer.USE_ENUM_INDEX;
	this.shash = new Hash();
	this.scount = 0;
}}
haxe.Serializer.__name__ = ["haxe","Serializer"];
haxe.Serializer.run = function(v) {
	var s = new haxe.Serializer();
	s.serialize(v);
	return s.toString();
}
haxe.Serializer.prototype.buf = null;
haxe.Serializer.prototype.cache = null;
haxe.Serializer.prototype.shash = null;
haxe.Serializer.prototype.scount = null;
haxe.Serializer.prototype.useCache = null;
haxe.Serializer.prototype.useEnumIndex = null;
haxe.Serializer.prototype.toString = function() {
	return this.buf.b.join("");
}
haxe.Serializer.prototype.serializeString = function(s) {
	var x = this.shash.get(s);
	if(x != null) {
		this.buf.add("R");
		this.buf.add(x);
		return;
	}
	this.shash.set(s,this.scount++);
	this.buf.add("y");
	s = StringTools.urlEncode(s);
	this.buf.add(s.length);
	this.buf.add(":");
	this.buf.add(s);
}
haxe.Serializer.prototype.serializeRef = function(v) {
	var vt = typeof(v);
	{
		var _g1 = 0, _g = this.cache.length;
		while(_g1 < _g) {
			var i = _g1++;
			var ci = this.cache[i];
			if(typeof(ci) == vt && ci == v) {
				this.buf.add("r");
				this.buf.add(i);
				return true;
			}
		}
	}
	this.cache.push(v);
	return false;
}
haxe.Serializer.prototype.serializeFields = function(v) {
	{
		var _g = 0, _g1 = Reflect.fields(v);
		while(_g < _g1.length) {
			var f = _g1[_g];
			++_g;
			this.serializeString(f);
			this.serialize(Reflect.field(v,f));
		}
	}
	this.buf.add("g");
}
haxe.Serializer.prototype.serialize = function(v) {
	var $e = Type["typeof"](v);
	switch( $e[1] ) {
	case 0:
	{
		this.buf.add("n");
	}break;
	case 1:
	{
		if(v == 0) {
			this.buf.add("z");
			return;
		}
		this.buf.add("i");
		this.buf.add(v);
	}break;
	case 2:
	{
		if(Math.isNaN(v)) this.buf.add("k");
		else if(!Math.isFinite(v)) this.buf.add(v < 0?"m":"p");
		else {
			this.buf.add("d");
			this.buf.add(v);
		}
	}break;
	case 3:
	{
		this.buf.add(v?"t":"f");
	}break;
	case 6:
	var c = $e[2];
	{
		if(c == String) {
			this.serializeString(v);
			return;
		}
		if(this.useCache && this.serializeRef(v)) return;
		switch(c) {
		case Array:{
			var ucount = 0;
			this.buf.add("a");
			var l = v["length"];
			{
				var _g = 0;
				while(_g < l) {
					var i = _g++;
					if(v[i] == null) ucount++;
					else {
						if(ucount > 0) {
							if(ucount == 1) this.buf.add("n");
							else {
								this.buf.add("u");
								this.buf.add(ucount);
							}
							ucount = 0;
						}
						this.serialize(v[i]);
					}
				}
			}
			if(ucount > 0) {
				if(ucount == 1) this.buf.add("n");
				else {
					this.buf.add("u");
					this.buf.add(ucount);
				}
			}
			this.buf.add("h");
		}break;
		case List:{
			this.buf.add("l");
			var v1 = v;
			{ var $it0 = v1.iterator();
			while( $it0.hasNext() ) { var i = $it0.next();
			this.serialize(i);
			}}
			this.buf.add("h");
		}break;
		case Date:{
			var d = v;
			this.buf.add("v");
			this.buf.add(d.toString());
		}break;
		case Hash:{
			this.buf.add("b");
			var v1 = v;
			{ var $it1 = v1.keys();
			while( $it1.hasNext() ) { var k = $it1.next();
			{
				this.serializeString(k);
				this.serialize(v1.get(k));
			}
			}}
			this.buf.add("h");
		}break;
		case IntHash:{
			this.buf.add("q");
			var v1 = v;
			{ var $it2 = v1.keys();
			while( $it2.hasNext() ) { var k = $it2.next();
			{
				this.buf.add(":");
				this.buf.add(k);
				this.serialize(v1.get(k));
			}
			}}
			this.buf.add("h");
		}break;
		case haxe.io.Bytes:{
			var v1 = v;
			var i = 0;
			var max = v1.length - 2;
			var chars = "";
			var b64 = haxe.Serializer.BASE64;
			while(i < max) {
				var b1 = v1.b[i++];
				var b2 = v1.b[i++];
				var b3 = v1.b[i++];
				chars += b64.charAt(b1 >> 2) + b64.charAt((b1 << 4 | b2 >> 4) & 63) + b64.charAt((b2 << 2 | b3 >> 6) & 63) + b64.charAt(b3 & 63);
			}
			if(i == max) {
				var b1 = v1.b[i++];
				var b2 = v1.b[i++];
				chars += b64.charAt(b1 >> 2) + b64.charAt((b1 << 4 | b2 >> 4) & 63) + b64.charAt(b2 << 2 & 63);
			}
			else if(i == max + 1) {
				var b1 = v1.b[i++];
				chars += b64.charAt(b1 >> 2) + b64.charAt(b1 << 4 & 63);
			}
			this.buf.add("s");
			this.buf.add(chars.length);
			this.buf.add(":");
			this.buf.add(chars);
		}break;
		default:{
			this.cache.pop();
			if(v.hxSerialize != null) {
				this.buf.add("C");
				this.serializeString(Type.getClassName(c));
				this.cache.push(v);
				v.hxSerialize(this);
				this.buf.add("g");
			}
			else {
				this.buf.add("c");
				this.serializeString(Type.getClassName(c));
				this.cache.push(v);
				this.serializeFields(v);
			}
		}break;
		}
	}break;
	case 4:
	{
		if(this.useCache && this.serializeRef(v)) return;
		this.buf.add("o");
		this.serializeFields(v);
	}break;
	case 7:
	var e = $e[2];
	{
		if(this.useCache && this.serializeRef(v)) return;
		this.cache.pop();
		this.buf.add(this.useEnumIndex?"j":"w");
		this.serializeString(Type.getEnumName(e));
		if(this.useEnumIndex) {
			this.buf.add(":");
			this.buf.add(v[1]);
		}
		else this.serializeString(v[0]);
		this.buf.add(":");
		var l = v["length"];
		this.buf.add(l - 2);
		{
			var _g = 2;
			while(_g < l) {
				var i = _g++;
				this.serialize(v[i]);
			}
		}
		this.cache.push(v);
	}break;
	case 5:
	{
		throw "Cannot serialize function";
	}break;
	default:{
		throw "Cannot serialize " + Std.string(v);
	}break;
	}
}
haxe.Serializer.prototype.serializeException = function(e) {
	this.buf.add("x");
	this.serialize(e);
}
haxe.Serializer.prototype.__class__ = haxe.Serializer;
js.Lib = function() { }
js.Lib.__name__ = ["js","Lib"];
js.Lib.isIE = null;
js.Lib.isOpera = null;
js.Lib.document = null;
js.Lib.window = null;
js.Lib.alert = function(v) {
	alert(js.Boot.__string_rec(v,""));
}
js.Lib.eval = function(code) {
	return eval(code);
}
js.Lib.setErrorHandler = function(f) {
	js.Lib.onerror = f;
}
js.Lib.prototype.__class__ = js.Lib;
KtServer = function() { }
KtServer.__name__ = ["KtServer"];
KtServer.hotel = null;
KtServer.goal = function(g) {
	null;
}
KtServer.useTokens = function(n) {
	if(KtServer.hotel == null || KtServer.hotel._money < n * KtServer.TOKEN) return false;
	KtServer.hotel._money -= n * KtServer.TOKEN;
	return true;
}
KtServer.now = function(off) {
	return Date.fromTime(Date.now().getTime() + (off == null?0:off));
}
KtServer.load = function(save,d) {
	if(save == null || save == "") return Solver.newHotel(d,false);
	return haxe.Unserializer.run(save);
}
KtServer.action = function(save,act,off) {
	var t = KtServer.now(off);
	KtServer.hotel = KtServer.load(save,t);
	var data = haxe.Unserializer.run(act);
	var a = data._a;
	var fl = KtServer.hotel._floors, w = KtServer.hotel._width;
	var solver = new Solver(KtServer.hotel,t);
	KtServer.hotel = solver.solve(a);
	var r = (function($this) {
		var $r;
		var $e = a;
		switch( $e[1] ) {
		case 3:
		{
			$r = _RsltEnum.R_INIT(Solver.getInitData(KtServer.hotel));
		}break;
		default:{
			$r = _RsltEnum.R_ACTION(fl != KtServer.hotel._floors || w != KtServer.hotel._width);
		}break;
		}
		return $r;
	}(this));
	var res = { _h : KtServer.hotel, _rslt : r, _d : t};
	var out = haxe.Serializer.run(res);
	KtServer.hotel._actionLog = new List();
	return { save : haxe.Serializer.run(KtServer.hotel), reponse : out};
}
KtServer.shopPrice = function(s) {
	return s.money + s.tokens * KtServer.TOKEN;
}
KtServer.questHtml = function(h,solver) {
	if(!h.hasQuest()) return null;
	return solver.getQuestHtml(h.getQuest());
}
KtServer.state = function(save,off) {
	var t = KtServer.now(off);
	KtServer.hotel = KtServer.load(save,t);
	var h = KtServer.hotel;
	var solver = new Solver(h,t);
	var shop = new ShopXml(h);
	var items = [];
	{
		var _g = 0, _g1 = shop.getSorted();
		while(_g < _g1.length) {
			var s = _g1[_g];
			++_g;
			var $e = s.effect;
			switch( $e[1] ) {
			case 1:
			{
				null;
			}break;
			default:{
				items.push({ id : s.id, name : s.name, desc : s.desc, cat : s.cat, icon : s.icon, price : KtServer.shopPrice(s), staff : s.effect[1] == 2});
			}break;
			}
		}
	}
	var tree = h.getTree();
	var talents = [];
	{ var $it0 = TalentXml.ALL.iterator();
	while( $it0.hasNext() ) { var t1 = $it0.next();
	talents.push({ id : t1.id, name : t1.name, desc : t1.desc, icon : t1.icon, lvl : t1.lvl, max : t1.max, value : tree.getValue(t1), available : tree.isAvailable(t1)});
	}}
	talents.sort(function(a,b) {
		return a.lvl != b.lvl?a.lvl - b.lvl:Reflect.compare(a.id,b.id);
	});
	var camps = [];
	var i = 0;
	{
		var _g = 0, _g1 = h.getCampaigns(t);
		while(_g < _g1.length) {
			var c = _g1[_g];
			++_g;
			var bought = false;
			{ var $it1 = h._campaigns.iterator();
			while( $it1.hasNext() ) { var b = $it1.next();
			if(b.id == i) bought = true;
			}}
			camps.push({ i : i, name : c.name, desc : c.desc, cost : c.cost, bought : bought});
			i++;
		}
	}
	var inv = [];
	{ var $it2 = h._items.keys();
	while( $it2.hasNext() ) { var k = $it2.next();
	if(h._items.get(k) > 0) {
		var it = Type.createEnumIndex(_Item,k);
		inv.push({ name : T.getItemText(it)._name, n : h._items.get(k), icon : "item_" + Std.string(it).substr(1).toLowerCase()});
	}
	}}
	return { name : h._name, money : h._money, fame : h._fame, level : h._level <= 0?1:h._level + 1, stars : h._stars, tax : h.getTax(), taxDays : _Hotel.countDaysUntilTax(t), active : h._active, rpoints : h._rpoints, treeUsed : tree.used, treeMax : Const.LAB_MAX_TREE_POINTS + h._stars * 5, stepReq : mt.deepnight.deprecated.TalentTree.STEP_REQ, staff : h._staff.length, rooms : h.countRealRooms(), clients : Lambda.count(h._clients), quest : KtServer.questHtml(h,solver), questId : h._questId, shop : items, talents : talents, campaigns : camps, inventory : inv, canRetreat : h.canRetreat(), retreatLevel : h.getRetreatLevelReq(), retreatRooms : h.getRetreatRoomReq(), callPrice : KtServer.CALL_PRICE, date : t, gameLog : Lambda.array(h._gameLog)};
}
KtServer.site = function(save,off,cmd,arg) {
	var t = KtServer.now(off);
	KtServer.hotel = KtServer.load(save,t);
	var h = KtServer.hotel;
	var solver = new Solver(h,t);
	var msg = null;
	try {
		switch(cmd) {
		case "buy":{
			var shop = new ShopXml(h);
			var s = shop.items.get(Std["int"](arg));
			if(s == null) throw _Log.L_ERROR(T.get.resolve("Forbidden"));
			var $e = s.effect;
			switch( $e[1] ) {
			case 1:
			{
				throw _Log.L_ERROR(T.get.resolve("Forbidden"));
			}break;
			default:{
				null;
			}break;
			}
			var p = KtServer.shopPrice(s);
			if(h._money < p) throw _Log.L_ERROR((T.format.resolve("NotEnoughMoney"))({ _money : p, _currency : T.get.resolve("Currency")}));
			h._money -= p;
			solver.applyShopItem(shop,s);
			msg = T.get.resolve("BuySuccessful");
		}break;
		case "rename":{
			var n = StringTools.trim(Std.string(arg));
			if(n.length == 0) throw _Log.L_ERROR(T.get.resolve("Forbidden"));
			if(n.length > Const.HOTEL_NAME_LIMIT) n = n.substr(0,Const.HOTEL_NAME_LIMIT);
			h._name = n;
			solver.validateGoal(_QGoal.G_Rename);
		}break;
		case "talent":{
			var tal = TalentXml.ALL.get(Std.string(arg));
			if(tal == null) throw _Log.L_ERROR(T.get.resolve("Forbidden"));
			if(h._rpoints <= 0) throw _Log.L_ERROR(T.get.resolve("NeedXp"));
			var tree = h.getTree();
			if(tree.used >= Const.LAB_MAX_TREE_POINTS + h._stars * 5) throw _Log.L_ERROR((T.format.resolve("TreeMaxed"))({ _n : Const.LAB_MAX_TREE_POINTS + h._stars * 5}));
			if(!tree.isAvailable(tal) || !tree.changeTalent(tal,tree.getValue(tal) + 1)) throw _Log.L_ERROR(T.get.resolve("AddPointFailed"));
			h._build = tree.points;
			h._rpoints--;
			solver.validateGoal(_QGoal.G_UseResearch);
		}break;
		case "campaign":{
			var i = Std["int"](arg);
			var c = h.getCampaigns(t)[i];
			if(c == null) throw _Log.L_ERROR(T.get.resolve("UnknownCampaign"));
			{ var $it0 = h._campaigns.iterator();
			while( $it0.hasNext() ) { var b = $it0.next();
			if(b.id == i) throw _Log.L_ERROR(T.get.resolve("UnknownCampaign"));
			}}
			if(h._money < c.cost) throw _Log.L_ERROR((T.format.resolve("NotEnoughMoney"))({ _money : c.cost, _currency : T.get.resolve("Currency")}));
			h._money -= c.cost;
			h._campaigns.add({ id : i, e : c.effect});
			msg = (T.format.resolve("BuyCampaignSuccessful"))({ _sponsor : c.name});
		}break;
		case "retreat":{
			if(!h.canRetreat()) throw _Log.L_ERROR(T.get.resolve("CantRetreat"));
			var nh = Solver.newHotel(t,true);
			nh._stars = h._stars + 1;
			nh._fame = h._fame + Const.FAME_RETREAT;
			nh._name = h._name;
			h = KtServer.hotel = nh;
			msg = T.get.resolve("Retreat");
		}break;
		default:{
			throw _Log.L_ERROR(T.get.resolve("Forbidden"));
		}break;
		}
		solver.checkQuests();
	}
	catch( $e1 ) {
		if( js.Boot.__instanceof($e1,_Log) ) {
			var l = $e1;
			{
				var $e = l;
				switch( $e[1] ) {
				case 4:
				case 5:
				case 6:
				var m = $e[2];
				{
					return { save : save, ok : false, msg : m};
				}break;
				default:{
					return { save : save, ok : false, msg : Std.string(l)};
				}break;
				}
			}
		} else if( js.Boot.__instanceof($e1,CriticalError) ) {
			var e = $e1;
			{
				return { save : save, ok : false, msg : Std.string(e)};
			}
		} else throw($e1);
	}
	h._actionLog = new List();
	return { save : haxe.Serializer.run(h), ok : true, msg : msg};
}
KtServer.main = function() {
	var g = (typeof window!='undefined'?window:global);
	g.KtHotel = { action : $closure(KtServer,"action"), state : $closure(KtServer,"state"), site : $closure(KtServer,"site"), TOKEN : KtServer.TOKEN};
}
KtServer.prototype.__class__ = KtServer;
ValueType = { __ename__ : ["ValueType"], __constructs__ : ["TNull","TInt","TFloat","TBool","TObject","TFunction","TClass","TEnum","TUnknown"] }
ValueType.TNull = ["TNull",0];
ValueType.TNull.toString = $estr;
ValueType.TNull.__enum__ = ValueType;
ValueType.TInt = ["TInt",1];
ValueType.TInt.toString = $estr;
ValueType.TInt.__enum__ = ValueType;
ValueType.TFloat = ["TFloat",2];
ValueType.TFloat.toString = $estr;
ValueType.TFloat.__enum__ = ValueType;
ValueType.TBool = ["TBool",3];
ValueType.TBool.toString = $estr;
ValueType.TBool.__enum__ = ValueType;
ValueType.TObject = ["TObject",4];
ValueType.TObject.toString = $estr;
ValueType.TObject.__enum__ = ValueType;
ValueType.TFunction = ["TFunction",5];
ValueType.TFunction.toString = $estr;
ValueType.TFunction.__enum__ = ValueType;
ValueType.TClass = function(c) { var $x = ["TClass",6,c]; $x.__enum__ = ValueType; $x.toString = $estr; return $x; }
ValueType.TEnum = function(e) { var $x = ["TEnum",7,e]; $x.__enum__ = ValueType; $x.toString = $estr; return $x; }
ValueType.TUnknown = ["TUnknown",8];
ValueType.TUnknown.toString = $estr;
ValueType.TUnknown.__enum__ = ValueType;
_QGoal = { __ename__ : ["_QGoal"], __constructs__ : ["G_AddClient","G_BuyStaff","G_StaffLobby","G_InstallItem","G_BuildRoom","G_ClientPop","G_Midnight","G_Rename","G_ExtendAny","G_EndConstruction","G_ChangeDeco","G_Level","G_Satisfy","G_PickItem","G_DropResearch","G_UseResearch","G_RoomLevel","G_PlaceDeco","G_Service","G_SatisfyMax"] }
_QGoal.G_AddClient = ["G_AddClient",0];
_QGoal.G_AddClient.toString = $estr;
_QGoal.G_AddClient.__enum__ = _QGoal;
_QGoal.G_BuyStaff = ["G_BuyStaff",1];
_QGoal.G_BuyStaff.toString = $estr;
_QGoal.G_BuyStaff.__enum__ = _QGoal;
_QGoal.G_StaffLobby = ["G_StaffLobby",2];
_QGoal.G_StaffLobby.toString = $estr;
_QGoal.G_StaffLobby.__enum__ = _QGoal;
_QGoal.G_InstallItem = ["G_InstallItem",3];
_QGoal.G_InstallItem.toString = $estr;
_QGoal.G_InstallItem.__enum__ = _QGoal;
_QGoal.G_BuildRoom = ["G_BuildRoom",4];
_QGoal.G_BuildRoom.toString = $estr;
_QGoal.G_BuildRoom.__enum__ = _QGoal;
_QGoal.G_ClientPop = ["G_ClientPop",5];
_QGoal.G_ClientPop.toString = $estr;
_QGoal.G_ClientPop.__enum__ = _QGoal;
_QGoal.G_Midnight = ["G_Midnight",6];
_QGoal.G_Midnight.toString = $estr;
_QGoal.G_Midnight.__enum__ = _QGoal;
_QGoal.G_Rename = ["G_Rename",7];
_QGoal.G_Rename.toString = $estr;
_QGoal.G_Rename.__enum__ = _QGoal;
_QGoal.G_ExtendAny = ["G_ExtendAny",8];
_QGoal.G_ExtendAny.toString = $estr;
_QGoal.G_ExtendAny.__enum__ = _QGoal;
_QGoal.G_EndConstruction = ["G_EndConstruction",9];
_QGoal.G_EndConstruction.toString = $estr;
_QGoal.G_EndConstruction.__enum__ = _QGoal;
_QGoal.G_ChangeDeco = ["G_ChangeDeco",10];
_QGoal.G_ChangeDeco.toString = $estr;
_QGoal.G_ChangeDeco.__enum__ = _QGoal;
_QGoal.G_Level = ["G_Level",11];
_QGoal.G_Level.toString = $estr;
_QGoal.G_Level.__enum__ = _QGoal;
_QGoal.G_Satisfy = function(min) { var $x = ["G_Satisfy",12,min]; $x.__enum__ = _QGoal; $x.toString = $estr; return $x; }
_QGoal.G_PickItem = ["G_PickItem",13];
_QGoal.G_PickItem.toString = $estr;
_QGoal.G_PickItem.__enum__ = _QGoal;
_QGoal.G_DropResearch = ["G_DropResearch",14];
_QGoal.G_DropResearch.toString = $estr;
_QGoal.G_DropResearch.__enum__ = _QGoal;
_QGoal.G_UseResearch = ["G_UseResearch",15];
_QGoal.G_UseResearch.toString = $estr;
_QGoal.G_UseResearch.__enum__ = _QGoal;
_QGoal.G_RoomLevel = function(min) { var $x = ["G_RoomLevel",16,min]; $x.__enum__ = _QGoal; $x.toString = $estr; return $x; }
_QGoal.G_PlaceDeco = ["G_PlaceDeco",17];
_QGoal.G_PlaceDeco.toString = $estr;
_QGoal.G_PlaceDeco.__enum__ = _QGoal;
_QGoal.G_Service = ["G_Service",18];
_QGoal.G_Service.toString = $estr;
_QGoal.G_Service.__enum__ = _QGoal;
_QGoal.G_SatisfyMax = ["G_SatisfyMax",19];
_QGoal.G_SatisfyMax.toString = $estr;
_QGoal.G_SatisfyMax.__enum__ = _QGoal;
_QReward = { __ename__ : ["_QReward"], __constructs__ : ["R_Money","R_Item","R_Client","R_Research","R_Fame"] }
_QReward.R_Money = function(sum) { var $x = ["R_Money",0,sum]; $x.__enum__ = _QReward; $x.toString = $estr; return $x; }
_QReward.R_Item = function(item) { var $x = ["R_Item",1,item]; $x.__enum__ = _QReward; $x.toString = $estr; return $x; }
_QReward.R_Client = ["R_Client",2];
_QReward.R_Client.toString = $estr;
_QReward.R_Client.__enum__ = _QReward;
_QReward.R_Research = ["R_Research",3];
_QReward.R_Research.toString = $estr;
_QReward.R_Research.__enum__ = _QReward;
_QReward.R_Fame = ["R_Fame",4];
_QReward.R_Fame.toString = $estr;
_QReward.R_Fame.__enum__ = _QReward;
_Quest = function(p) { if( p === $_ ) return; {
	this._repeatable = false;
	this._desc = "";
	this._goals = new List();
	this._rewards = new List();
}}
_Quest.__name__ = ["_Quest"];
_Quest.prototype._id = null;
_Quest.prototype._repeatable = null;
_Quest.prototype._desc = null;
_Quest.prototype._goals = null;
_Quest.prototype._rewards = null;
_Quest.prototype.copy = function() {
	return haxe.Unserializer.run(haxe.Serializer.run(this));
}
_Quest.prototype.__class__ = _Quest;
_Quest.__interfaces__ = [haxe.Public];
QuestManager = function(s,q) { if( s === $_ ) return; {
	this.solver = s;
	this.quest = q;
	this.fl_done = this.quest._goals.length > 0;
}}
QuestManager.__name__ = ["QuestManager"];
QuestManager.prototype.quest = null;
QuestManager.prototype.fl_done = null;
QuestManager.prototype.solver = null;
QuestManager.prototype.getObjectivesInfos = function() {
	var hash = new Hash();
	var hashDone = new Hash();
	{ var $it0 = this.quest._goals.iterator();
	while( $it0.hasNext() ) { var g = $it0.next();
	{
		var key = Std.string(g._g);
		if(hash.exists(key)) hash.set(key,hash.get(key) + 1);
		else hash.set(key,1);
		if(g._ok) {
			if(hashDone.exists(key)) hashDone.set(key,hashDone.get(key) + 1);
			else hashDone.set(key,1);
		}
	}
	}}
	var olist = new Array();
	{ var $it1 = hash.keys();
	while( $it1.hasNext() ) { var key = $it1.next();
	{
		var done = hashDone.exists(key)?hashDone.get(key):0;
		var total = hash.get(key);
		var data = { _n : key.indexOf("(") >= 0?StringTools.replace(key.substr(key.indexOf("(") + 1),")",""):null};
		var nameKey = key.indexOf("(") >= 0?key = key.substr(0,key.indexOf("(")):key;
		olist.push({ name : T.formatByKey(nameKey,data), complete : done >= total, done : Std["int"](done), total : Std["int"](total)});
	}
	}}
	olist.sort(function(a,b) {
		return Reflect.compare(a.done,b.done);
	});
	return olist;
}
QuestManager.prototype.getRewardText = function(hotel) {
	if(this.quest._rewards.length <= 0) return "";
	else {
		var list = new List();
		{ var $it0 = this.quest._rewards.iterator();
		while( $it0.hasNext() ) { var r = $it0.next();
		list.add((function($this) {
			var $r;
			var $e = r;
			switch( $e[1] ) {
			case 0:
			var n = $e[2];
			{
				$r = (T.format.resolve("R_Money"))({ _money : n, _currency : T.get.resolve("Currency")});
			}break;
			case 1:
			var i = $e[2];
			{
				$r = (T.format.resolve("R_Item"))({ _item : T.getItemText(i)._name});
			}break;
			case 2:
			{
				$r = T.get.resolve("R_Client");
			}break;
			case 3:
			{
				$r = hotel.treeMaxed()?(T.format.resolve("R_Fame"))({ _fame : Const.FAME_RESEARCH}):T.get.resolve("R_Research");
			}break;
			case 4:
			{
				$r = (T.format.resolve("R_Fame"))({ _fame : Const.FAME_QUEST});
			}break;
			}
			return $r;
		}(this)));
		}}
		return " . " + list.join("\n . ");
	}
}
QuestManager.prototype.validateGoal = function(done) {
	{ var $it0 = this.quest._goals.iterator();
	while( $it0.hasNext() ) { var g = $it0.next();
	if(g._g[1] == done[1] && !g._ok) {
		var fl_done = (function($this) {
			var $r;
			var $e = g._g;
			switch( $e[1] ) {
			case 12:
			var target = $e[2];
			{
				$r = (function($this) {
					var $r;
					var $e = done;
					switch( $e[1] ) {
					case 12:
					var n = $e[2];
					{
						$r = n >= target;
					}break;
					default:{
						$r = false;
					}break;
					}
					return $r;
				}($this));
			}break;
			case 16:
			var target = $e[2];
			{
				$r = (function($this) {
					var $r;
					var $e = done;
					switch( $e[1] ) {
					case 16:
					var n = $e[2];
					{
						$r = n >= target;
					}break;
					default:{
						$r = false;
					}break;
					}
					return $r;
				}($this));
			}break;
			default:{
				$r = true;
			}break;
			}
			return $r;
		}(this));
		if(fl_done) {
			g._ok = true;
			return true;
		}
	}
	}}
	return false;
}
QuestManager.prototype.isDone = function() {
	{ var $it0 = this.quest._goals.iterator();
	while( $it0.hasNext() ) { var g = $it0.next();
	if(!g._ok) return false;
	}}
	return true;
}
QuestManager.prototype.__class__ = QuestManager;
QuestXml = function() { }
QuestXml.__name__ = ["QuestXml"];
QuestXml.init = function() {
	var raw = KtFiles.get("quests");
	if(raw == null || raw == "") throw "no quest data";
	var h = new IntHash();
	var xml = Xml.parse(raw);
	var fast = new haxe.xml.Fast(xml.firstChild());
	var id = 0;
	{ var $it0 = fast.nodes.resolve("q").iterator();
	while( $it0.hasNext() ) { var qnode = $it0.next();
	{
		var quest = new _Quest();
		if(qnode.nodes.resolve("d").length != 1) throw "invalid description in quest " + id;
		quest._id = id;
		quest._desc = qnode.nodes.resolve("d").first().getInnerHTML();
		quest._repeatable = qnode.has.resolve("repeatable") && qnode.att.resolve("repeatable") == "1";
		if(qnode.has.resolve("step")) QuestXml.steps.set(qnode.att.resolve("step"),id);
		{ var $it1 = qnode.nodes.resolve("g").iterator();
		while( $it1.hasNext() ) { var gnode = $it1.next();
		{
			var raw1 = StringTools.replace(gnode.att.resolve("id"),")","");
			var key = raw1.split("(")[0];
			var data = raw1.indexOf("(") >= 0?raw1.split("(")[1].split(","):[];
			var idata = Lambda.array(Lambda.map(data,function(d) {
				return Std.parseInt(d);
			}));
			var goal = Type.createEnum(_QGoal,"G_" + key,idata);
			quest._goals.add({ _ok : false, _g : goal});
		}
		}}
		{ var $it2 = qnode.nodes.resolve("r").iterator();
		while( $it2.hasNext() ) { var rnode = $it2.next();
		{
			var raw1 = StringTools.replace(rnode.att.resolve("id"),")","");
			var key = raw1.split("(")[0].toLowerCase();
			var data = raw1.indexOf("(") >= 0?raw1.split("(")[1].split(","):[];
			var reward = (function($this) {
				var $r;
				switch(key) {
				case "money":{
					$r = _QReward.R_Money(Std.parseInt(data[0]));
				}break;
				case "item":{
					$r = _QReward.R_Item(Type.createEnum(_Item,"_" + data[0].toUpperCase()));
				}break;
				case "client":{
					$r = _QReward.R_Client;
				}break;
				case "research":{
					$r = _QReward.R_Research;
				}break;
				case "fame":{
					$r = _QReward.R_Fame;
				}break;
				default:{
					$r = (function($this) {
						var $r;
						throw "invalid reward : " + raw1;
						return $r;
					}($this));
				}break;
				}
				return $r;
			}(this));
			quest._rewards.add(reward);
		}
		}}
		h.set(id,quest);
		id++;
	}
	}}
	return h;
}
QuestXml.get = function(id) {
	if(QuestXml.ALL.exists(id)) return QuestXml.ALL.get(id).copy();
	else return null;
}
QuestXml.getRepeatables = function() {
	return Lambda.filter(QuestXml.ALL,function(q) {
		return q._repeatable;
	});
}
QuestXml.prototype.__class__ = QuestXml;
if(!haxe.rtti) haxe.rtti = {}
haxe.rtti.Meta = function() { }
haxe.rtti.Meta.__name__ = ["haxe","rtti","Meta"];
haxe.rtti.Meta.getType = function(t) {
	var meta = t.__meta__;
	return meta == null?meta:meta.obj;
}
haxe.rtti.Meta.getStatics = function(t) {
	var meta = t.__meta__;
	return meta == null?meta:meta.statics;
}
haxe.rtti.Meta.getFields = function(t) {
	var meta = t.__meta__;
	return meta == null?meta:meta.fields;
}
haxe.rtti.Meta.prototype.__class__ = haxe.rtti.Meta;
_Room = function(id,type,floor) { if( id === $_ ) return; {
	this._equipments = new List();
	this._effectSpread = new List();
	this._floor = floor;
	this._id = id;
	this._clientId = null;
	this._level = 0;
	this._life = _Room.MAX_LIFE;
	this._underConstruction = null;
	this.setType(type);
}}
_Room.__name__ = ["_Room"];
_Room.getBuildList = function(floor,rtype) {
	var list = new List();
	list.add(_TypeRoom._TR_BEDROOM);
	list.add(_TypeRoom._TR_RESTAURANT);
	list.add(_TypeRoom._TR_BIN);
	list.add(_TypeRoom._TR_DISCO);
	list.add(_TypeRoom._TR_FURNACE);
	list.add(_TypeRoom._TR_POOL);
	list.add(_TypeRoom._TR_SERV_WASH);
	list.add(_TypeRoom._TR_SERV_SHOE);
	list.add(_TypeRoom._TR_SERV_ALCOOL);
	list.add(_TypeRoom._TR_SERV_FRIDGE);
	list.add(_TypeRoom._TR_LAB);
	if(floor == 0) list.remove(_TypeRoom._TR_BEDROOM);
	var $e = rtype;
	switch( $e[1] ) {
	case 3:
	{
		list = new List();
	}break;
	case 0:
	{
		list = new List();
	}break;
	default:{
		null;
	}break;
	}
	list.remove(rtype);
	return list;
}
_Room.getNumber = function(f,x) {
	return f * 100 + (x + 1);
}
_Room.isServiceRoom = function(tr) {
	return Std.string(tr).toLowerCase().indexOf("serv_") >= 0;
}
_Room.isSpecialRoom = function(tr) {
	return (function($this) {
		var $r;
		var $e = tr;
		switch( $e[1] ) {
		case 2:
		case 0:
		case 1:
		case 3:
		case 12:
		case 11:
		case 10:
		case 9:
		case 13:
		{
			$r = false;
		}break;
		case 7:
		case 8:
		case 6:
		case 5:
		case 4:
		{
			$r = true;
		}break;
		}
		return $r;
	}(this));
}
_Room.getRoomCost = function(tr) {
	return tr == _TypeRoom._TR_BEDROOM?Const.BUILD_ROOM_COST:tr == _TypeRoom._TR_LAB?Const.BUILD_LAB_COST:_Room.isServiceRoom(tr)?Const.BUILD_SERVICE_COST:666;
}
_Room.getServiceRoom = function(s) {
	return (function($this) {
		var $r;
		var $e = s;
		switch( $e[1] ) {
		case 0:
		{
			$r = _TypeRoom._TR_SERV_WASH;
		}break;
		case 1:
		{
			$r = _TypeRoom._TR_SERV_SHOE;
		}break;
		case 2:
		{
			$r = _TypeRoom._TR_SERV_FRIDGE;
		}break;
		case 3:
		{
			$r = _TypeRoom._TR_SERV_ALCOOL;
		}break;
		}
		return $r;
	}(this));
}
_Room.getRoomText = function(type) {
	var raw = T.getByKey(Std.string(type).substr(1));
	if(raw.indexOf("|") < 0) raw += "||";
	raw = StringTools.replace(raw,"| ","|");
	var slist = raw.split("|");
	return { _name : StringTools.trim(slist[0]), _ambiant : StringTools.trim(slist[1]), _rule : StringTools.trim(slist[2])};
}
_Room.prototype._id = null;
_Room.prototype._level = null;
_Room.prototype._type = null;
_Room.prototype._life = null;
_Room.prototype._clientId = null;
_Room.prototype._underConstruction = null;
_Room.prototype._effectSpread = null;
_Room.prototype._floor = null;
_Room.prototype._equipments = null;
_Room.prototype._itemToTake = null;
_Room.prototype._serviceEnd = null;
_Room.prototype.tidy = function(gain) {
	this._life += gain;
	if(this._life > _Room.MAX_LIFE) this._life = _Room.MAX_LIFE;
}
_Room.prototype.mess = function(loss) {
	this._life -= Std["int"](Math.abs(loss));
	if(this._life < 0) this._life = 0;
}
_Room.prototype.toString = function() {
	return this._type + " (" + (this._clientId == null?"--":"" + this._clientId) + ")";
}
_Room.prototype.getRoomStats = function(c) {
	return (c._vip?2:1) * (function($this) {
		var $r;
		switch($this._life) {
		case 0:{
			$r = -5;
		}break;
		case 1:{
			$r = -4;
		}break;
		case 2:{
			$r = -3;
		}break;
		case 3:{
			$r = -2;
		}break;
		case 4:{
			$r = -1;
		}break;
		case 5:{
			$r = 0;
		}break;
		default:{
			$r = (function($this) {
				var $r;
				throw "error, anormal room life";
				return $r;
			}($this));
		}break;
		}
		return $r;
	}(this));
}
_Room.prototype.setType = function(tr) {
	this._type = tr;
}
_Room.prototype.hasEquipment = function(it) {
	if(it == null) return this._equipments.length > 0;
	else {
		{ var $it0 = this._equipments.iterator();
		while( $it0.hasNext() ) { var i = $it0.next();
		if(i == it) return true;
		}}
		return false;
	}
}
_Room.prototype.installEquipment = function(it) {
	if(this.hasEquipment(it)) throw "already installed";
	this._equipments.add(it);
}
_Room.prototype.removeEquipment = function(it) {
	if(!this.hasEquipment(it)) throw "not found";
	this._equipments.remove(it);
}
_Room.prototype.removeEquipments = function() {
	this._equipments = new List();
}
_Room.prototype.hasRoomForEquipment = function() {
	return this._equipments.length < 2;
}
_Room.prototype.isDamaged = function() {
	return this._type == _TypeRoom._TR_BEDROOM && this._life < _Room.MAX_LIFE;
}
_Room.prototype.__class__ = _Room;
mt.deepnight.Range = function(a,b,inclusive) { if( a === $_ ) return; {
	if(a >= b) {
		this.setMax(a);
		this.setMin(b);
	}
	else {
		this.setMax(b);
		this.setMin(a);
	}
	this.inclusive = inclusive;
}}
mt.deepnight.Range.__name__ = ["mt","deepnight","Range"];
mt.deepnight.Range.makeInclusive = function(a,b) {
	return new mt.deepnight.Range(a,b,true);
}
mt.deepnight.Range.makeNonInclusive = function(a,b) {
	return new mt.deepnight.Range(a,b,false);
}
mt.deepnight.Range.single = function(a) {
	return new mt.deepnight.Range(a,a,true);
}
mt.deepnight.Range.prototype.min = null;
mt.deepnight.Range.prototype.max = null;
mt.deepnight.Range.prototype.inclusive = null;
mt.deepnight.Range.prototype.iter = function() {
	return this.inclusive?new IntIter(this.min,this.max + 1):new IntIter(this.min,this.max);
}
mt.deepnight.Range.prototype.setMin = function(v) {
	this.min = v;
	if(this.min > this.max) throw "invalid range " + this;
	return this.min;
}
mt.deepnight.Range.prototype.setMax = function(v) {
	this.max = v;
	if(this.max < this.min) throw "invalid range " + this;
	return this.max;
}
mt.deepnight.Range.prototype.getLength = function() {
	return this.max - this.min + (this.inclusive?1:0);
}
mt.deepnight.Range.prototype.draw = function(randMethod) {
	if(randMethod == null) randMethod = $closure(Std,"random");
	if(this.min == this.max) return this.min;
	else if(this.inclusive) return this.min + randMethod(this.max - this.min + 1);
	else return this.min + randMethod(this.max - this.min);
}
mt.deepnight.Range.prototype.toString = function() {
	return "[" + this.min + "=>" + this.max + (this.inclusive?"]":"[");
}
mt.deepnight.Range.prototype.clone = function() {
	return new mt.deepnight.Range(this.min,this.max,this.inclusive);
}
mt.deepnight.Range.prototype.isIn = function(n) {
	return n >= this.min && (this.inclusive && n <= this.max || !this.inclusive && n < this.max);
}
mt.deepnight.Range.prototype.isOut = function(n) {
	return !(n >= this.min && (this.inclusive && n <= this.max || !this.inclusive && n < this.max));
}
mt.deepnight.Range.prototype.__class__ = mt.deepnight.Range;
mt.deepnight.Lib = function() { }
mt.deepnight.Lib.__name__ = ["mt","deepnight","Lib"];
mt.deepnight.Lib.countDaysUntil = function(now,day) {
	var delta = day[1] - now.getDay();
	return delta < 0?7 + delta:delta;
}
mt.deepnight.Lib.getDay = function(date) {
	return Type.createEnumIndex(mt.deepnight.Day,date.getDay());
}
mt.deepnight.Lib.setTime = function(date,h,m,s) {
	if(s == null) s = 0;
	if(m == null) m = 0;
	var str = "%Y-%m-%d " + StringTools.lpad("" + h,"0",2) + ":" + StringTools.lpad("" + m,"0",2) + ":" + StringTools.lpad("" + s,"0",2);
	return Date.fromString(DateTools.format(date,str));
}
mt.deepnight.Lib.countDeltaDays = function(now_,next_) {
	var now = mt.deepnight.Lib.setTime(now_,5,null,null);
	var next = mt.deepnight.Lib.setTime(next_,5,null,null);
	return Math.floor((next.getTime() - now.getTime()) / DateTools.days(1));
}
mt.deepnight.Lib.leadingZeros = function(s,zeros) {
	var str = Std.string(s);
	while(str.length < zeros) str = "0" + str;
	return str;
}
mt.deepnight.Lib.shuffle = function(l,rand) {
	if(rand == null) rand = $closure(Std,"random");
	var arr = new Array();
	{ var $it0 = l.iterator();
	while( $it0.hasNext() ) { var e = $it0.next();
	arr.insert(rand(arr.length),e);
	}}
	return arr;
}
mt.deepnight.Lib.randomSpread = function(total,pools,maxPoolValue,randFunc) {
	if(randFunc == null) randFunc = $closure(Std,"random");
	if(total <= 0 || pools <= 0) return new Array();
	if(total / pools > maxPoolValue) {
		var a = [];
		{
			var _g = 0;
			while(_g < pools) {
				var i = _g++;
				a.push(maxPoolValue);
			}
		}
		return a;
	}
	var plist = new Array();
	{
		var _g = 0;
		while(_g < pools) {
			var i = _g++;
			plist[i] = 0;
		}
	}
	var remain = total;
	while(remain > 0) {
		var move = Math.ceil(total * (randFunc(8) + 1) / 100);
		if(move > remain) move = remain;
		var p = randFunc(pools);
		if(maxPoolValue != null && plist[p] + move > maxPoolValue) move = maxPoolValue - plist[p];
		plist[p] += move;
		remain -= move;
	}
	return plist;
}
mt.deepnight.Lib.constraint = function(n,min,max) {
	return n < min?min:n > max?max:n;
}
mt.deepnight.Lib.replaceTag = function(str,$char,open,close) {
	var char1 = "\\" + $char.split("").join("\\");
	var re = char1 + "([^" + char1 + "]+)" + char1;
	return (function($this) {
		var $r;
		try {
			$r = new EReg(re,"g").replace(str,open + "$1" + close);
		}
		catch( $e0 ) {
			if( js.Boot.__instanceof($e0,String) ) {
				var e = $e0;
				$r = str;
			} else throw($e0);
		}
		return $r;
	}(this));
}
mt.deepnight.Lib.sign = function() {
	return Std.random(2) * 2 - 1;
}
mt.deepnight.Lib.distanceSqr = function(ax,ay,bx,by) {
	return (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
}
mt.deepnight.Lib.distance = function(ax,ay,bx,by) {
	return Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
}
mt.deepnight.Lib.getNextPower2 = function(n) {
	n--;
	n |= n >> 1;
	n |= n >> 2;
	n |= n >> 4;
	n |= n >> 8;
	n |= n >> 16;
	return n++;
}
mt.deepnight.Lib.getNextPower2_8bits = function(n) {
	n--;
	n |= n >> 1;
	n |= n >> 2;
	n |= n >> 4;
	return n++;
}
mt.deepnight.Lib.fastSelect = function(x,y,ifXSmaller,ifYSmaller) {
	var diff = x - y;
	var bit31 = diff >> 31;
	return bit31 & (ifXSmaller ^ ifYSmaller) ^ ifYSmaller;
}
mt.deepnight.Lib.fastMinimum = function(x,y) {
	return mt.deepnight.Lib.fastSelect(x,y,x,y);
}
mt.deepnight.Lib.fastMaximum = function(x,y) {
	return mt.deepnight.Lib.fastSelect(x,y,y,x);
}
mt.deepnight.Lib.abs = function(a) {
	return a < 0?-a:a;
}
mt.deepnight.Lib.rnd = function(min,max,sign) {
	if(sign == null) sign = false;
	if(sign) return (min + Math.random() * (max - min)) * (Std.random(2) * 2 - 1);
	else return min + Math.random() * (max - min);
}
mt.deepnight.Lib.irnd = function(min,max,sign) {
	if(sign) return (min + Std.random(max - min + 1)) * (Std.random(2) * 2 - 1);
	else return min + Std.random(max - min + 1);
}
mt.deepnight.Lib.rad = function(a) {
	return a * 3.1416 / 180;
}
mt.deepnight.Lib.deg = function(a) {
	return a * 180 / 3.1416;
}
mt.deepnight.Lib.splitUrl = function(url) {
	if(url == null || url.length == 0) return null;
	var noProt = url.indexOf("://") < 0?url:url.substr(url.indexOf("://") + 3);
	return { prot : url.indexOf("://") < 0?null:url.substr(0,url.indexOf("://")), dom : noProt.indexOf("/") < 0?noProt:noProt.indexOf("/") == 0?null:noProt.substr(0,noProt.indexOf("/")), path : noProt.indexOf("/") < 0?"/":noProt.substr(noProt.indexOf("/"))};
}
mt.deepnight.Lib.splitMail = function(mail) {
	if(mail == null || mail.length == 0) return null;
	if(mail.indexOf("@") < 0) return null;
	else {
		var a = mail.split("@");
		if(a[1].indexOf(".") < 0) return null;
		else return { usr : a[0], dom : a[1].substr(0,a[1].indexOf(".")), ext : a[1].substr(a[1].indexOf(".") + 1)};
	}
}
mt.deepnight.Lib.bresenham = function(x0,y0,x1,y1,cb) {
	var pts = [];
	var steep = Math.abs(y1 - y0) > Math.abs(x1 - x0);
	var tmp;
	if(steep) {
		tmp = x0;
		x0 = y0;
		y0 = tmp;
		tmp = x1;
		x1 = y1;
		y1 = tmp;
	}
	if(x0 > x1) {
		tmp = x0;
		x0 = x1;
		x1 = tmp;
		tmp = y0;
		y0 = y1;
		y1 = tmp;
	}
	var deltax = x1 - x0;
	var deltay = Math.floor(Math.abs(y1 - y0));
	var error = Math.floor(deltax / 2);
	var y = y0;
	var ystep = y0 < y1?1:-1;
	{
		var _g1 = x0, _g = x1 + 1;
		while(_g1 < _g) {
			var x = _g1++;
			if(steep) {
				if(cb != null) cb(y,x);
				pts.push({ x : y, y : x});
			}
			else {
				if(cb != null) cb(x,y);
				pts.push({ x : x, y : y});
			}
			error -= deltay;
			if(error < 0) {
				y = y + ystep;
				error = error + deltax;
			}
		}
	}
	return pts;
}
mt.deepnight.Lib.bresenhamCheck = function(x0,y0,x1,y1,cb) {
	var steep = Math.abs(y1 - y0) > Math.abs(x1 - x0);
	var tmp;
	if(steep) {
		tmp = x0;
		x0 = y0;
		y0 = tmp;
		tmp = x1;
		x1 = y1;
		y1 = tmp;
	}
	if(x0 > x1) {
		tmp = x0;
		x0 = x1;
		x1 = tmp;
		tmp = y0;
		y0 = y1;
		y1 = tmp;
	}
	var deltax = x1 - x0;
	var deltay = Math.floor(Math.abs(y1 - y0));
	var error = Math.floor(deltax / 2);
	var y = y0;
	var ystep = y0 < y1?1:-1;
	{
		var _g1 = x0, _g = x1 + 1;
		while(_g1 < _g) {
			var x = _g1++;
			if(steep) {
				if(!cb(y,x)) return false;
			}
			else {
				if(!cb(x,y)) return false;
			}
			error -= deltay;
			if(error < 0) {
				y = y + ystep;
				error = error + deltax;
			}
		}
	}
	return true;
}
mt.deepnight.Lib.prototype.__class__ = mt.deepnight.Lib;
if(!mt.db) mt.db = {}
mt.db.Id = function() { }
mt.db.Id.__name__ = ["mt","db","Id"];
mt.db.Id.encode = function(id) {
	var l = id.length;
	if(l > 6) throw "Invalid identifier '" + id + "'";
	var k = 0;
	var p = l;
	while(p > 0) {
		var c = id.charCodeAt(--p) - 96;
		if(c < 1 || c > 26) {
			c = c + 96 - 48;
			if(c >= 1 && c <= 5) c += 26;
			else throw "Invalid character " + id.charCodeAt(p) + " in " + id;
		}
		k <<= 5;
		k += c;
	}
	return k;
}
mt.db.Id.decode = function(id) {
	var s = new StringBuf();
	if(id < 1) {
		if(id == 0) return "";
		throw "Invalid ID " + id;
	}
	while(id > 0) {
		var k = id & 31;
		if(k < 27) s.b[s.b.length] = String.fromCharCode(k + 96);
		else s.b[s.b.length] = String.fromCharCode(k + 22);
		id >>= 5;
	}
	return s.b.join("");
}
mt.db.Id.prototype.__class__ = mt.db.Id;
mt.BitCodec = function(s,b) { if( s === $_ ) return; {
	throw "BitCodec absent";
}}
mt.BitCodec.__name__ = ["mt","BitCodec"];
mt.BitCodec.prototype.read = function(n) {
	return 0;
}
mt.BitCodec.prototype.write = function(n,v) {
	null;
}
mt.BitCodec.prototype.crcStr = function() {
	return "";
}
mt.BitCodec.prototype.toString = function() {
	return "";
}
mt.BitCodec.prototype.__class__ = mt.BitCodec;
if(typeof db=='undefined') db = {}
db.User = function() { }
db.User.__name__ = ["db","User"];
db.User.useTokens = function(n,label,tag) {
	return KtServer.useTokens(n);
}
db.User.prototype.__class__ = db.User;
$_ = {}
js.Boot.__res = {}
js.Boot.__init();
{
	Xml.Element = "element";
	Xml.PCData = "pcdata";
	Xml.CData = "cdata";
	Xml.Comment = "comment";
	Xml.DocType = "doctype";
	Xml.Prolog = "prolog";
	Xml.Document = "document";
}
{
	haxe.Resource.content = [{ name : "quests", data : "s8783:PHF1ZXN0cz4KCTwhLS0gQVRURU5USU9OIDogZW4gY2FzIGRlIGTDqWNhbGFnZSwgcGVuc2VyIMOgIHbDqXJpZmllciBsZXMgYXBwZWxzIMOgIHJlYWNoZWRRdWVzdCgpIHBhcnRvdXQgZGFucyBsZSBjb2RlICEgLS0%CgkKCTwhLS0gMCAtLT4KCTxxPgoJCTxkPkluc3RhbGxleiB1biBjbGllbnQgKGNvbmZvcnRhYmxlbWVudCkgZGFucyB1bmUgY2hhbWJyZS4gUG91ciBjZWxhLCBjbGlxdWV6IHN1ciB1biBjbGllbnQgZHUgcmV6LWRlLWNoYXVzc8OpZSwgcHVpcyBjbGlxdWV6IHN1ciB1bmUgY2hhbWJyZSBsaWJyZS48L2Q%CgkJPGcgaWQ9IkFkZENsaWVudCIvPgoJCTxyIGlkPSJNb25leSg1MCkiLz4KCQk8ciBpZD0iQ2xpZW50Ii8%Cgk8L3E%CgkKCTxxIHN0ZXA9ImJlZ2lubmluZyI%CgkJPGQ%TWFpbnRlbmFudCwgaW5zdGFsbGV6IGxlIHNlY29uZCBjbGllbnQganVkaWNpZXVzZW1lbnQsIGVuIHRlbmFudCBjb21wdGUgZGUgY2UgcXUnaWwgYWltZS4gUGFzc2V6IHZvdHJlIHNvdXJpcyBzdXIgdW4gY2xpZW50IHBvdXIgYWZmaWNoZXIgc29uIHByb2ZpbCBkYW5zIGxlIHBhbm5lYXUgZGUgZHJvaXRlLjwvZD4KCQk8ZyBpZD0iQWRkQ2xpZW50Ii8%CgkJPHIgaWQ9Ikl0ZW0oc3RpbmtfYm9tYikiLz4KCQk8ciBpZD0iSXRlbShyYWRpYXRvcikiLz4KCTwvcT4KCgk8cT4KCQk8ZD5QbGFjZXogZGVzIMOpcXVpcGVtZW50cyBkYW5zIHVuZSBjaGFtYnJlIDogY2hvaXNpc3NleiBlbiBmb25jdGlvbiBkZSBjZSBxdWUgdm9zIGNsaWVudHMgYXBwcsOpY2llbnQgISBMJ2ludmVudGFpcmUgZXN0IGRpc3BvbmlibGUganVzdGUgYXUtZGVzc3VzIGRlIHZvdHJlIGjDtHRlbC48L2Q%CgkJPGcgaWQ9Ikluc3RhbGxJdGVtIi8%CgkJPGcgaWQ9Ikluc3RhbGxJdGVtIi8%CgkJPHIgaWQ9Ikl0ZW0ocmFuZHBhaW50d2FybSkiLz4KCQk8ciBpZD0iSXRlbShyYW5kdGV4dHVyZSkiLz4KCTwvcT4KCgk8cT4KCQk8ZD5DaGFuZ2V6IGxhIGTDqWNvIGQndW4gw6l0YWdlIGVuIHV0aWxpc2FudCB1biBvYmpldCBkZSB2b3RyZSBpbnZlbnRhaXJlIChkaXNwb25pYmxlIGF1IGRlc3N1cyBkZSB2b3RyZSBow7R0ZWwpLjwvZD4KCQk8ZyBpZD0iQ2hhbmdlRGVjbyIvPgoJCTxnIGlkPSJDaGFuZ2VEZWNvIi8%CgkJPHIgaWQ9Ik1vbmV5KDEwMCkiLz4KCTwvcT4KCgk8cT4KCQk8ZD5SZWNydXRleiB1biBlbXBsb3nDqSBkZXB1aXMgbGEgc2VjdGlvbiBTdXBlcm1hcmNow6kgZHUgc2l0ZS48L2Q%CgkJPGcgaWQ9IkJ1eVN0YWZmIi8%Cgk8L3E%CgkKCTwhLS0gNSAtLT4KCgk8cT4KCQk8ZD5QbGFjZXogdW4gZW1wbG95w6kgw6AgbCdhY2N1ZWlsIHBvdXIgcsOpZHVpcmUgbGUgZMOpbGFpIGQnYXR0ZW50ZSBhdmFudCBsJ2Fycml2w6llIGR1IHByb2NoYWluIGNsaWVudC4gUG91ciBjZWxhLCBjbGlxdWV6IHN1ciBsJ2VtcGxvecOpIMOgIGdhdWNoZSBkZSB2b3RyZSBow7R0ZWwgcHVpcyBwbGFjZXotbGUgZGFucyBsJ2FjY3VlaWwuPC9kPgoJCTxnIGlkPSJTdGFmZkxvYmJ5Ii8%Cgk8L3E%CgkKCgk8cSBzdGVwPSJyZW5hbWUiPgoJCTxkPkFwcG9ydGV6IHVuZSBwZXRpdGUgdG91Y2hlIHBlcnNvbm5lbGxlIDogY2hhbmdleiBsZSBub20gZGUgdm90cmUgaMO0dGVsIGRlcHVpcyBsYSBzZWN0aW9uIEJ1cmVhdS48L2Q%CgkJPGcgaWQ9IlJlbmFtZSIvPgoJCTxyIGlkPSJNb25leSgzMDApIi8%Cgk8L3E%CgoJPHEgc3RlcD0iZXhwYW5kIj4KCQk8ZD5BZ3JhbmRpc3NleiB2b3RyZSBow7R0ZWwgOiBjbGlxdWV6IHN1ciBsJ2ljw7RuZSAiQWdyYW5kaXIiIHNpdHXDqWUgZW4gaGF1dCDDoCBnYXVjaGUgZGUgdm90cmUgaMO0dGVsLjwvZD4KCQk8ZyBpZD0iRXh0ZW5kQW55Ii8%Cgk8L3E%CgoJPHE%CgkJPGQ%QW3DqW5hZ2V6IHVuZSBub3V2ZWxsZSBDSEFNQlJFLiBQb3VyIGNlbGEsIGNsaXF1ZXogc3VyIGxlIG11ciBkdSBub3V2ZWwgZW1wbGFjZW1lbnQgY3LDqcOpIGV0IGNob2lzaXNzZXogIkNoYW1icmUiLjwvZD4KCQk8ZyBpZD0iQnVpbGRSb29tIi8%CgkJPHIgaWQ9IkNsaWVudCIvPgoJCTxyIGlkPSJDbGllbnQiLz4KCQk8ciBpZD0iSXRlbShQcmVzZW50KSIvPgoJPC9xPgoKCTxxPgoJCTxkPkF0dGVuZGV6IGxhIGZpbiBkZXMgdHJhdmF1eC4gUG91ciBjb25uYcOudHJlIGwnaGV1cmUgZGUgZmluIGRlcyB0cmF2YXV4LCBwbGFjZXogdm90cmUgc291cmlzIHN1ciB1bmUgcGnDqGNlIGVuIGNoYW50aWVyLiBJbHMgbmUgZHVyZW50IGfDqW7DqXJhbGVtZW50IHF1ZSBxdWVscXVlcyBtaW51dGVzLjwvZD4KCQk8ZyBpZD0iRW5kQ29uc3RydWN0aW9uIi8%CgkJPHIgaWQ9Ikl0ZW0oUmFuZERlY28pIi8%Cgk8L3E%CgkKCTwhLS0gMTAgLS0%CgoJPHE%CgkJPGQ%T3V2cmV6IGxlcyBjYXJ0b25zIGRlIGTDqWNvcmF0aW9uIGRlcHVpcyB2b3RyZSBpbnZlbnRhaXJlLCBwdWlzIGluc3RhbGxleiBsZXMgb2JqZXRzIGRlIGTDqWNvcmF0aW9uIGRhbnMgdm90cmUgaMO0dGVsLiBVdGlsaXNleiBsZSBib3V0b24gIkNoYW5nZXIgbGUgbW9iaWxpZXIiIGRpc3BvbmlibGUgZW4gaGF1dCDDoCBnYXVjaGUuPC9kPgoJCTxnIGlkPSJQbGFjZURlY28iLz4KCQk8ciBpZD0iQ2xpZW50Ii8%CgkJPHIgaWQ9IlJlc2VhcmNoIi8%Cgk8L3E%CgkKCTxxPgoJCTxkPlV0aWxpc2V6IHZvdHJlICJQb2ludCBkZSByZWNoZXJjaGUiIGRhbnMgbGEgc2VjdGlvbiBMYWJvIGR1IHNpdGUuPC9kPgoJCTxnIGlkPSJVc2VSZXNlYXJjaCIvPgoJCTxyIGlkPSJJdGVtKFJhbmREZWNvKSIvPgoJCTxyIGlkPSJJdGVtKFJhbmREZWNvKSIvPgoJCTxyIGlkPSJJdGVtKFJhbmRQYWludCkiLz4KCQk8ciBpZD0iTW9uZXkoMjUpIi8%Cgk8L3E%CgoJPHEgc3RlcD0ibmlnaHQiPgoJCTxkPlBhc3NleiB1bmUgbnVpdCA6IHZvcyBjbGllbnRzIHBheWVudCBjaGFxdWUgc29pciDDoCBtaW51aXQgKGhldXJlIGZyYW7Dp2Fpc2UpIGVuIGZvbmN0aW9uIGRlIGxldXIgc2F0aXNmYWN0aW9uLiBJbHMgcXVpdHRlbnQgbCdow7R0ZWwgw6AgMTA6MDAgbGUgam91ciBkZSBsZXVyIGTDqXBhcnQuPC9kPgoJCTxnIGlkPSJNaWRuaWdodCIvPgoJCTxyIGlkPSJJdGVtKFJlcGFpcikiLz4KCQk8ciBpZD0iSXRlbShSYW5kUGFpbnQpIi8%CgkJPHIgaWQ9Ikl0ZW0oUmFuZFBhaW50KSIvPgoJCTxyIGlkPSJNb25leSgzMDApIi8%CgkJPHIgaWQ9IlJlc2VhcmNoIi8%Cgk8L3E%CgoJPHE%CgkJPGQ%VXRpbGlzZXogdm90cmUgc2Vjb25kIFBvaW50IGRlIFJlY2hlcmNoZSBkYW5zIGxhIHNlY3Rpb24gTGFibyBkdSBzaXRlLjwvZD4KCQk8ZyBpZD0iVXNlUmVzZWFyY2giLz4KCTwvcT4KCgkJCgk8cT4KCQk8ZD5GYWl0ZXMgcGxhaXNpciDDoCA1IGNsaWVudHMgKG1pbmltdW0gOCBwb2ludHMgZGUgc2F0aXNmYWN0aW9uIGF1IG1vbWVudCBkZSBsZXVyIGTDqXBhcnQpLjwvZD4KCQk8ZyBpZD0iU2F0aXNmeSg4KSIvPgoJCTxnIGlkPSJTYXRpc2Z5KDgpIi8%CgkJPGcgaWQ9IlNhdGlzZnkoOCkiLz4KCQk8ZyBpZD0iU2F0aXNmeSg4KSIvPgoJCTxnIGlkPSJTYXRpc2Z5KDgpIi8%CgkJPGcgaWQ9IlJvb21MZXZlbCgyKSIvPgoJCTxyIGlkPSJJdGVtKFJhbmREZWNvKSIvPgoJCTxyIGlkPSJJdGVtKFJhbmREZWNvKSIvPgoJCTxyIGlkPSJSZXNlYXJjaCIvPgoJPC9xPgoJCgk8IS0tIDE1IC0tPgoJCgk8cT4KCQk8ZD5Sw6ljdXDDqXJleiAocXVpIGEgZGl0ICJ2b2xleiIgPykgZGVzIG9iamV0cyBhdSBkw6lwYXJ0IGRlcyBjbGllbnRzLjwvZD4KCQk8ZyBpZD0iUGlja0l0ZW0iLz4KCQk8ZyBpZD0iUGlja0l0ZW0iLz4KCQk8ZyBpZD0iUGlja0l0ZW0iLz4KCQk8ZyBpZD0iUGlja0l0ZW0iLz4KCQk8ZyBpZD0iUGlja0l0ZW0iLz4KCQk8ciBpZD0iSXRlbShSYW5kRGVjbykiLz4KCQk8ciBpZD0iSXRlbShSYW5kRGVjbykiLz4KCQk8ciBpZD0iSXRlbShSYW5kUGFpbnQpIi8%CgkJPHIgaWQ9Ikl0ZW0oUmFuZFBhaW50KSIvPgoJCTxyIGlkPSJSZXNlYXJjaCIvPgoJPC9xPgoJCgk8cT4KCQk8ZD5PYnRlbmV6IDMgcG9pbnRzIGRlIHJlY2hlcmNoZSAodm91cyBwb3V2ZXogY29uc3RydWlyZSB1biBJbnN0aXR1dCBkdSBCb25oZXVyIHBvdXIgY2VsYSkuPC9kPgoJCTxnIGlkPSJEcm9wUmVzZWFyY2giLz4KCQk8ZyBpZD0iRHJvcFJlc2VhcmNoIi8%CgkJPGcgaWQ9IkRyb3BSZXNlYXJjaCIvPgoJCTxyIGlkPSJJdGVtKFJhbmREZWNvKSIvPgoJCTxyIGlkPSJJdGVtKFJhbmREZWNvKSIvPgoJCTxyIGlkPSJNb25leSgxMDApIi8%Cgk8L3E%CgkKCTxxPgoJCTxkPkNvbWJsZXogdG90YWxlbWVudCA1IGNsaWVudHMgKG1pbmltdW0gMTAgcG9pbnRzIGRlIHNhdGlzZmFjdGlvbiBhdSBtb21lbnQgZGUgbGV1ciBkw6lwYXJ0KS48L2Q%CgkJPGcgaWQ9IlNhdGlzZnlNYXgiLz4KCQk8ZyBpZD0iU2F0aXNmeU1heCIvPgoJCTxnIGlkPSJTYXRpc2Z5TWF4Ii8%CgkJPGcgaWQ9IlNhdGlzZnlNYXgiLz4KCQk8ZyBpZD0iU2F0aXNmeU1heCIvPgoJCTxyIGlkPSJJdGVtKFJhbmREZWNvKSIvPgoJCTxyIGlkPSJJdGVtKFJhbmREZWNvKSIvPgoJCTxyIGlkPSJJdGVtKFJhbmREZWNvKSIvPgoJCTxyIGlkPSJNb25leSgxMDApIi8%CgkJPHIgaWQ9IlJlc2VhcmNoIi8%Cgk8L3E%CgkKCTxxPgoJCTxkPkFtw6lsaW9yZXogbGUgbml2ZWF1IGRlIHZvcyBjaGFtYnJlcy48L2Q%CgkJPGcgaWQ9IlJvb21MZXZlbCgyKSIvPgoJCTxnIGlkPSJSb29tTGV2ZWwoMikiLz4KCQk8ZyBpZD0iUm9vbUxldmVsKDIpIi8%CgkJPGcgaWQ9IlJvb21MZXZlbCgyKSIvPgoJCTxyIGlkPSJJdGVtKE1hdHRyZXNzKSIvPgoJCTxyIGlkPSJJdGVtKE1hdHRyZXNzKSIvPgoJCTxyIGlkPSJJdGVtKFJhbmREZWNvKSIvPgoJCTxyIGlkPSJJdGVtKFJhbmREZWNvKSIvPgoJPC9xPgoKCQoJPCEtLSBRdcOqdGVzIHLDqXDDqXRhYmxlcyAtLT4KCQoJPHEgcmVwZWF0YWJsZT0iMSI%CgkJPGQ%RmFpdGVzIHByb2dyZXNzZXIgbGEgc2NpZW5jZTwvZD4KCQk8ZyBpZD0iUGlja0l0ZW0iLz4KCQk8ZyBpZD0iUGlja0l0ZW0iLz4KCQk8ZyBpZD0iU2F0aXNmeSg4KSIvPgoJCTxnIGlkPSJTYXRpc2Z5KDgpIi8%CgkJPGcgaWQ9IlNhdGlzZnkoOCkiLz4KCQk8ZyBpZD0iTWlkbmlnaHQiLz4KCQk8ZyBpZD0iTWlkbmlnaHQiLz4KCQk8ZyBpZD0iRHJvcFJlc2VhcmNoIi8%CgkJPGcgaWQ9IkRyb3BSZXNlYXJjaCIvPgoJCTxyIGlkPSJGYW1lIi8%Cgk8L3E%CgkKCTxxIHJlcGVhdGFibGU9IjEiPgoJCTxkPkZhaXRlcyBsZSBib25oZXVyIGRlIHZvcyBjbGllbnRzPC9kPgoJCTxnIGlkPSJTYXRpc2Z5TWF4Ii8%CgkJPGcgaWQ9IlNhdGlzZnlNYXgiLz4KCQk8ZyBpZD0iU2F0aXNmeU1heCIvPgoJCTxnIGlkPSJTYXRpc2Z5TWF4Ii8%CgkJPGcgaWQ9IlNhdGlzZnlNYXgiLz4KCQk8ZyBpZD0iSW5zdGFsbEl0ZW0iLz4KCQk8ZyBpZD0iSW5zdGFsbEl0ZW0iLz4KCQk8ZyBpZD0iSW5zdGFsbEl0ZW0iLz4KCQk8ZyBpZD0iU2VydmljZSIvPgoJCTxnIGlkPSJTZXJ2aWNlIi8%CgkJPGcgaWQ9IlNlcnZpY2UiLz4KCQk8ZyBpZD0iU2VydmljZSIvPgoJCTxnIGlkPSJQaWNrSXRlbSIvPgoJCTxyIGlkPSJGYW1lIi8%Cgk8L3E%CgkKCTxxIHJlcGVhdGFibGU9IjEiPgoJCTxkPlLDqWN1cMOpcmV6IGRlcyBvYmpldHMgYXUgZMOpcGFydCBkZSB2b3MgY2xpZW50cy48L2Q%CgkJPGcgaWQ9Ik1pZG5pZ2h0Ii8%CgkJPGcgaWQ9Ik1pZG5pZ2h0Ii8%CgkJPGcgaWQ9Ik1pZG5pZ2h0Ii8%CgkJPGcgaWQ9IlNhdGlzZnkoOCkiLz4KCQk8ZyBpZD0iU2F0aXNmeSg4KSIvPgoJCTxnIGlkPSJTYXRpc2Z5KDgpIi8%CgkJPGcgaWQ9IlBpY2tJdGVtIi8%CgkJPGcgaWQ9IlBpY2tJdGVtIi8%CgkJPGcgaWQ9IlBpY2tJdGVtIi8%CgkJPGcgaWQ9IlBpY2tJdGVtIi8%CgkJPGcgaWQ9IlBpY2tJdGVtIi8%CgkJPGcgaWQ9IlBpY2tJdGVtIi8%CgkJPHIgaWQ9IkZhbWUiLz4KCTwvcT4KCQoJPHEgcmVwZWF0YWJsZT0iMSI%CgkJPGQ%UmVuZGV6IHNlcnZpY2Ugw6Agdm9zIGNsaWVudHMuPC9kPgoJCTxnIGlkPSJTZXJ2aWNlIi8%CgkJPGcgaWQ9IlNlcnZpY2UiLz4KCQk8ZyBpZD0iU2VydmljZSIvPgoJCTxnIGlkPSJTZXJ2aWNlIi8%CgkJPGcgaWQ9IlNlcnZpY2UiLz4KCQk8ZyBpZD0iU2VydmljZSIvPgoJCTxnIGlkPSJTZXJ2aWNlIi8%CgkJPGcgaWQ9IlNlcnZpY2UiLz4KCQk8ZyBpZD0iU2VydmljZSIvPgoJCTxnIGlkPSJTZXJ2aWNlIi8%CgkJPGcgaWQ9IlNhdGlzZnlNYXgiLz4KCQk8ZyBpZD0iU2F0aXNmeU1heCIvPgoJCTxyIGlkPSJGYW1lIi8%Cgk8L3E%CgkKCTxxIHJlcGVhdGFibGU9IjEiPgoJCTxkPkTDqXZlbG9wcGV6IHZvdHJlIGjDtHRlbDwvZD4KCQk8ZyBpZD0iUGlja0l0ZW0iLz4KCQk8ZyBpZD0iUGlja0l0ZW0iLz4KCQk8ZyBpZD0iU2F0aXNmeU1heCIvPgoJCTxnIGlkPSJTYXRpc2Z5TWF4Ii8%CgkJPGcgaWQ9Ikluc3RhbGxJdGVtIi8%CgkJPGcgaWQ9Ikluc3RhbGxJdGVtIi8%CgkJPGcgaWQ9IkJ1aWxkUm9vbSIvPgoJCTxnIGlkPSJCdWlsZFJvb20iLz4KCQk8ZyBpZD0iTWlkbmlnaHQiLz4KCQk8ZyBpZD0iTWlkbmlnaHQiLz4KCQk8ZyBpZD0iTWlkbmlnaHQiLz4KCQk8ZyBpZD0iRHJvcFJlc2VhcmNoIi8%CgkJPHIgaWQ9IkZhbWUiLz4KCTwvcT4KCjwvcXVlc3RzPgo"},{ name : "talents", data : "s5091:PGJ1aWxkPgoJPGw%CgkJPHQgaWQ9InJlcGFpckNvc3QiIG5hbWU9IkJyaWNvbC1ib3lzIiBpY29uPSJpdGVtX3JlcGFpciI%UsOpZHVpdCBsZSBjb8O7dCBkZXMgcsOpcGFyYXRpb25zIGRlcyBjaGFtYnJlcy48L3Q%CgkJPHQgaWQ9ImF0dGVuZENvc3QiIG5hbWU9IkFtb3VyIGJvbiBtYXJjaMOpIiBpY29uPSJzdGFmZiI%UsOpZHVpdCBsZSBjb8O7dCBkZXMgcGV0aXRlcyBhdHRlbnRpb25zIGFwcG9ydMOpZXMgcGFyIHZvcyBlbXBsb3nDqXMgYXV4IGNsaWVudHMuPC90PgoJCTx0IGlkPSJhdHRlbmREdXJhdGlvbiIgbmFtZT0iVml0ZSBmYWl0LCBiaWVuIGZhaXQiIGljb249InRpbWUiPlLDqWR1aXQgbGEgZHVyw6llIGRlcyBwZXRpdGVzIGF0dGVudGlvbnMgYXBwb3J0w6llcyBwYXIgdm9zIGVtcGxvecOpcyBhdXggY2xpZW50cy48L3Q%CgkJPCEtLTx0IGlkPSJzaG9wRGVjbyIgbmFtZT0iQm9uIGdvw7t0IiBpY29uPSJpdGVtX3JhbmRwYWludHdhcm0iIG1heD0iMSI%UGVybWV0IGwnYWNoYXQgZCdvYmpldHMgZGUgZMOpY29yYXRpb24gZGFucyBsZSBTdXBlcm1hcmNow6kgITwvdD4tLT4KCQk8dCBpZD0iZWFzeU1vdmUiIG5hbWU9IkZhY3VsdMOpIGQnYWRhcHRhdGlvbiIgaWNvbj0iaXRlbV9kaiIgbWF4PSIxIj5Sw6lkdWl0IGxlIG3DqWNvbnRlbnRlbWVudCBwcm92b3F1w6kgcGFyIGxlcyBkw6ltw6luYWdlbWVudHMuPC90PgoJCTwhLS08dCBpZD0ic2hvcFNwZWNpYWwiIG5hbWU9Ik1hdMOpcmllbCBkZXJuaWVyIGNyaSIgaWNvbj0iaXRlbV9wcmVzZW50IiBtYXg9IjEiPlBlcm1ldCBsJ2FjaGF0IGQnw6lxdWlwZW1lbnRzIHNww6ljaWF1eCBkYW5zIGxlIFN1cGVybWFyY2jDqSAhPC90Pi0tPgoJPC9sPgoJPGw%CgkJPCEtLTx0IGlkPSJzaG9wQ29tYm8iIG5hbWU9Ik9iamV0cyBjb21iaW7DqXMiIGljb249Iml0ZW1fb2xkX2J1ZmZldCIgbWF4PSIxIj5QZXJtZXQgbCdhY2hhdCBkJ2Ftw6luYWdlbWVudHMgY29tYmluw6lzIGRhbnMgbGUgU3VwZXJtYXJjaMOpICE8L3Q%LS0%CgkJPHQgaWQ9ImV4dGVuZENvc3QiIG5hbWU9IkFyY2hpdGVjdGUgZm91IiBpY29uPSJibHVlcCI%UsOpZHVpdCBsZSBjb8O7dCBkZSBjb25zdHJ1Y3Rpb24gZGVzIGV4dGVuc2lvbnMgZGUgbCdow7R0ZWwuPC90PgoJCTx0IGlkPSJzdHJvbmdSb29tcyIgbmFtZT0iQ2hhbWJyZSBibGluZMOpZSIgaWNvbj0iaXRlbV9pc29sYXRpb24iPlLDqWR1aXQgbGVzIGNoYW5jZXMgcXVlIGxhIGNoYW1icmUgc29pdCBhYsOubcOpZSBhdSBkw6lwYXJ0IGQndW4gY2xpZW50LjwvdD4KCQk8dCBpZD0iYXR0ZW5kQ2hhbmNlIiBuYW1lPSJFeHBlcnRpc2UgZW4gY8OibGlucyIgaWNvbj0ic3RhZmYiPkF1Z21lbnRlIGxlcyBjaGFuY2VzIGRlIHN1Y2PDqHMgZGVzIHBldGl0ZXMgYXR0ZW50aW9ucyBhcHBvcnTDqWVzIHBhciB2b3MgZW1wbG95w6lzIGF1eCBjbGllbnRzLjwvdD4KCQk8dCBpZD0ibGFiRmVhciIgbmFtZT0iQ2VsbHVsZSBjYXBpdG9ubsOpZSIgaWNvbj0iaXRlbV9tYXR0cmVzcyI%TG9yc3F1ZSB2b3VzIHNhY3JpZmlleiB1biBtb25zdHJlIMOgIGwnSW5zdGl0dXQgZHUgQm9uaGV1ciwgdm91cyBhdmV6IHVuZSBjaGFuY2UgcXVlIHZvcyBhdXRyZXMgY2xpZW50cyBuZSBwZXJkZW50IHBhcyBlbiBzYXRpc2ZhY3Rpb24uPC90PgoJCTx0IGlkPSJzZXJ2aWNlTWVkaXVtIiBuYW1lPSJCb3VsZSBkZSBjcmlzdGFsIiBtYXg9IjEiIGljb249ImNyeXN0YWwiPlBlcm1ldCBkZSBjb25uYcOudHJlIGwnaGV1cmUgZGUgbGEgcHJvY2hhaW5lIGRlbWFuZGUgZGUgc2VydmljZSBkJ3VuIGNsaWVudCAoY2xpcXVleiBkZXNzdXMgcHVpcyB1dGlsaXNleiBsJ29wdGlvbiAiZXhhbWluZXIiKS48L3Q%Cgk8L2w%Cgk8bD4KCQk8dCBpZD0ic3BlY0Jsb2IiIG5hbWU9Ik1hw650cmlzZSA6IEJsb2JzIiBtYXg9IjIiIGljb249InNwZWNfaGFwcHkiPkF1Z21lbnRlIGxhIHNhdGlzZmFjdGlvbiBkZSBkw6lwYXJ0IGRlIHRvdXMgbGVzIHByb2NoYWlucyBCbG9icy48L3Q%CgkJPHQgaWQ9InNwZWNGaXJlIiBuYW1lPSJNYcOudHJpc2UgOiBQeXJvbWFuZXMiIG1heD0iMiIgaWNvbj0iaXNoaWVsZCI%UsOpZHVpdCBsZXMgY2hhbmNlcyBxdWUgbGVzIFB5cm9tYW5lcyBkw6l0cnVpc2VudCBsZXVyIGNoYW1icmUgKGxlcyBjaGFuY2VzIGRlIGRlc3RydWN0aW9uIGRlcyDDqXF1aXBlbWVudHMgbmUgc29udCBwYXMgYWZmZWN0w6llcykuPC90PgoJCTx0IGlkPSJzcGVjQm9tYiIgbmFtZT0iTWHDrnRyaXNlIDogQm9tYmVzIiBtYXg9IjIiIGljb249InNwZWNfbW9uZXkiPkF1Z21lbnRlIGxlcyBnYWlucyBhdmVjIGxlcyBCb21iZXMuPC90PgoJCTwhLS08dCBpZD0ic3BlY0dob3N0IiBuYW1lPSJNYcOudHJpc2UgOiBGYW50w7RtZXMiIG1heD0iMiI%VE9ETyBBdWdtZW50ZSBsZXMgZ2FpbnMgYXZlYyBsZXMgRmFudMO0bWVzIHBvdXIgY2hhcXVlIHZvaXNpbiBwcsOpc2VudCDDoCBkcm9pdGUgb3Ugw6AgZ2F1Y2hlLjwvdD4tLT4KCQk8dCBpZD0ic3BlY0FxdWEiIG5hbWU9Ik1hw650cmlzZSA6IFBvaXNzb25zIiBtYXg9IjIiIGljb249InNwZWNfbW9uZXkiPkF1Z21lbnRlIGxlcyBnYWlucyBhdmVjIGxlcyBQb2lzc29ucy1zb3VyZHMuPC90PgoJCTx0IGlkPSJzcGVjU00iIG5hbWU9Ik1hw650cmlzZSA6IEh5c3TDqXJpcXVlcyIgbWF4PSIyIiBpY29uPSJzcGVjX2hhcHB5Ij5BdWdtZW50ZSBsYSBzYXRpc2ZhY3Rpb24gZGUgZMOpcGFydCBkZSB0b3V0ZXMgbGVzIHByb2NoYWluZXMgSHlzdMOpcmlxdWVzLjwvdD4KCQk8dCBpZD0ic3BlY1ZlZ2V0YWwiIG5hbWU9Ik1hw650cmlzZSA6IFBsYW50ZXMiIG1heD0iMiIgaWNvbj0ic3BlY19tb25leSI%QXVnbWVudGUgbGVzIGdhaW5zIGF2ZWMgbGVzIE1vbnN0cm8tUGxhbnRlcy48L3Q%Cgk8L2w%Cgk8bD4KCQk8dCBpZD0iaXRlbURyb3AiIG5hbWU9IlJhY2tldCIgaWNvbj0iaXRlbV93YWxsZXQiPkF1Z21lbnRlIGxlcyBjaGFuY2VzIGQnb2J0ZW5pciB1biBvYmpldCBhdSBkw6lwYXJ0IGR1IGNsaWVudC48L3Q%CgkJPCEtLTx0IGlkPSJzcGVjaWFsR2FpbiIgbmFtZT0iTWFyY2hhbmQgZGUgdGFwaXMiIGljb249Iml0ZW1fbW9uZXkiPkF1Z21lbnRlIGxlcyBnYWlucyBnw6luw6lyw6lzIHBhciB2b3MgYXR0cmFjdGlvbnMgKHJlc3RhdXJhbnQsIHZpZGUtb3JkdXJlLCAuLi4pLjwvdD4tLT4KCQk8dCBpZD0idGF4RGlzY291bnQiIG5hbWU9IkRhbnMgdG9uIGZpc2MiIGljb249Iml0ZW1fbW9uZXkiPlLDqWR1aXQgc2lnbmlmaWNhdGl2ZW1lbnQgdm90cmUgdGF4ZSBoZWJkb21hZGFpcmUuPC90PgoJCTx0IGlkPSJzdHJvbmdJdGVtcyIgbmFtZT0iRXF1aXBlbWVudCByZW5mb3Jjw6kiIG1heD0iMiIgaWNvbj0iaXNoaWVsZCI%UsOpZHVpdCBsZXMgY2hhbmNlcyBxdSd1biDDqXF1aXBlbWVudCBkZSBjaGFtYnJlIHNvaXQgZMOpdHJ1aXQgYXUgZMOpcGFydCBkJ3VuIGNsaWVudC48L3Q%CgkJPCEtLTx0IGlkPSJjbGllbnRJdGVtIiBuYW1lPSJGb3VpbGxlIGF1IGNvcnBzIiBpY29uPSJjcnlzdGFsIiBtYXg9IjEiPlZvdXMgcG91dmV6IGNvbm5hw650cmUgw6AgbCdhdmFuY2UgbCdvYmpldCBwb3RlbnRpZWwgcXVlIGzDomNoZXJhIHVuIGNsaWVudCDDoCBzb24gZMOpcGFydC48L3Q%LS0%CgkJPHQgaWQ9ImRlY29MYWIiIG5hbWU9IkJvbiBnb8O7dCIgaWNvbj0iaXRlbV9yYW5kZGVjbyI%UG91ciBjaGFxdWUgY2xpZW50IHNhY3JpZmnDqSDDoCBsJ2luc3RpdHV0IGR1IGJvbmhldXIsIHZvdXMgYXZleiB1bmUgcGV0aXRlIGNoYW5jZSBkJ29idGVuaXIgdW4gb2JqZXQgZGUgZMOpY29yYXRpb24uPC90PgoJPC9sPgo8L2J1aWxkPgo"},{ name : "lang", data : "s39914:PGxhbmc%Cgk8IS0tIFdlYnNpdGUgLS0%Cgk8dCBpZD0iQnV5U3VjY2Vzc2Z1bCI%KlZvdHJlIGFjaGF0IGEgYmllbiDDqXTDqSBlbnJlZ2lzdHLDqSosIGxhIENvbXBhZ25pZSBkZXMgQ3JvcXVlTW90ZWxzIHZvdXMgcmVtZXJjaWUgZGUgdm90cmUgY29uZmlhbmNlICE8L3Q%Cgk8dCBpZD0iQnV5Q2FtcGFpZ25TdWNjZXNzZnVsIj5MZXMgKjo6c3BvbnNvcjo6KiB2b3VzIHJlbWVyY2llbnQgZGUgdm90cmUgY29uZmlhbmNlICE8L3Q%Cgk8dCBpZD0iVW5rbm93bkhvdGVsIj5MJ2jDtHRlbCBxdWUgdm91cyBzb3VoYWl0ZXogdmlzdWFsaXNlciBuJ2V4aXN0ZSBwYXMuPC90PgoJPHQgaWQ9IlVua25vd25DYW1wYWlnbiI%RMOpc29sw6ksIG1haXMgY2V0dGUgY2FtcGFnbmUgcHVibGljaXRhaXJlIG4nZXN0IHBsdXMgZGlzcG9uaWJsZS48L3Q%Cgk8dCBpZD0iVGltZUZvcm1hdCI%JUhoJU08L3Q%Cgk8dCBpZD0iRGF0ZUZvcm1hdCI%JWQgJUIgJVk8L3Q%Cgk8dCBpZD0iQWRkUG9pbnRGYWlsZWQiPlZvdXMgbmUgcG91dmV6IHBhcyBham91dGVyIHVuIHBvaW50IMOgIGNldHRlIHNww6ljaWFsaXTDqS48L3Q%Cgk8dCBpZD0iVHJlZU1heGVkIj5Wb3VzIG5lIHBvdXZleiBwYXMgcsOpcGFydGlyICpwbHVzIGRlIDo6bjo6IHBvaW50cyogZGFucyB2b3Mgc3DDqWNpYWxpdMOpcy48L3Q%Cgk8dCBpZD0iQ2FudFJldHJlYXQiPlZvdXMgbidhdmV6IHBhcyByZW1wbGkgdG91cyBsZXMgKnByw6lyZXF1aXMqIHBvdXIgbMOpZ3VlciB2b3RyZSBow7R0ZWwuPC90PgoJPHQgaWQ9IkZvcmJpZGRlbiI%Q2V0dGUgb3DDqXJhdGlvbiBuJ2VzdCBwYXMgYXV0b3Jpc8OpZS48L3Q%Cgk8dCBpZD0iSW50cm9Nb25zdGVyTmFtZSI%PHN0cm9uZz46Om5hbWU6Ojwvc3Ryb25nPiwgOjphZ2U6OiBhbnMsIDo6am9iOjogY2hleiA8ZW0%Ojpjb21wYW55Ojo8L2VtPjwvdD4KCTx0IGlkPSJGYW1lIj5QcmVzdGlnZTwvdD4KCTx0IGlkPSJNdXh4dVByb2ZpbGVGYW1lIj48c3BhbiBzdHlsZT0iZm9udC13ZWlnaHQ6Ym9sZDsgY29sb3I6I2NlNDMwMDsiPjo6bjo6IDxpbWcgc3R5bGU9InZlcnRpY2FsLWFsaWduOi0xNSUiIHNyYz0iaHR0cDovLzo6aG9zdDo6L2ltZy9pY29ucy9mYW1lLnBuZyIgYWx0PSIiLz48L3NwYW4%PC90PgoJCgk8IS0tIEZsYXNoIC0tPgoJPHQgaWQ9IkN1cnJlbmN5Ij5D4oKsPC90PgoJPHQgaWQ9IkRlZmF1bHRIb3RlbE5hbWUiPkNyb3F1ZU1vdGVsPC90PgoJPHQgaWQ9IkZsYXNoVXBkYXRlUmVxdWlyZWQiPlZvdXMgZGV2ZXogbWV0dHJlIMOgIGpvdXIgdm90cmUgbGVjdGV1ciBmbGFzaCBwb3VyIHF1ZSBjZSBqZXUgZm9uY3Rpb25uZSBub3JtYWxlbWVudC48YnIvPjxici8%RGVybmnDqHJlIHZlcnNpb24gKGdyYXR1aXRlKSA6ICpodHRwOi8vd3d3LmFkb2JlLmNvbS9nby9nZXRmbGFzaCo8L3Q%CgkKCTx0IGlkPSJDYW5jZWxTdGFmZiI%UmFwcGVsZXIgbCdlbXBsb3nDqTwvdD4KCTx0IGlkPSJNb3ZlQ2xpZW50Ij5Ew6lwbGFjZXIgY2UgY2xpZW50PC90PgoJPHQgaWQ9IkNsaWVudEluZm9zIj5FeGFtaW5lcjwvdD4KCTx0IGlkPSJCdWlsZCI%QW3DqW5hZ2VyIDogOjpuYW1lOjo8L3Q%Cgk8dCBpZD0iVGFrZUl0ZW0iPlLDqWN1cMOpcmVyIDogOjppdGVtOjo8L3Q%Cgk8dCBpZD0iRG9TZXJ2aWNlIj5SZW5kcmUgc2VydmljZSAhPC90PgoJPHQgaWQ9IlJlbW92ZUl0ZW0iPkTDqXRydWlyZSA6Oml0ZW06OiAhPC90PgoJPHQgaWQ9Ik5leHRDbGllbnQiPkxlIHByb2NoYWluIGNsaWVudCBhcnJpdmVyYSB2ZXJzICo6OnRpbWU6OiouIFBsYWNleiB2b3MgZW1wbG95w6lzIMOgIGwnYWNjdWVpbCBwb3VyIHLDqWR1aXJlIGNlIGTDqWxhaS48L3Q%Cgk8dCBpZD0iVW5kZXJDb25zdHJ1Y3Rpb24iPkNlIGNoYW50aWVyIHNlcmEgdGVybWluw6kgYXV4IGVudmlyb25zIGRlIDo6dGltZTo6LjwvdD4KCTx0IGlkPSJVbmRlclNlcnZpY2UiPkNldCDDqXF1aXBlbWVudCBzZXJhIGRlIG5vdXZlYXUgZGlzcG9uaWJsZSB2ZXJzIDo6dGltZTo6LjwvdD4KCTx0IGlkPSJXb3JraW5nU3RhZmYiPlZvdHJlIGVtcGxvecOpIGF1cmEgdGVybWluw6kgc2EgdMOiY2hlIHZlcnMgOjp0aW1lOjo8L3Q%Cgk8dCBpZD0iV2FpdGluZ1NlcnZpY2UiPkNlIGNsaWVudCBhIGZhaXQgdW5lIGRlbWFuZGUgZGUgKnNlcnZpY2UgZW4gY2hhbWJyZSogOiByw6lwb25kZXoteSByYXBpZGVtZW50IHBvdXIgbmUgcGFzIHBlcmRyZSBlbiBzYXRpc2ZhY3Rpb24uPC90PgoJPHQgaWQ9IkNsaWVudFF1ZXVlRGF0ZSI%Q2UgY2xpZW50IHF1aXR0ZXJhIGxhIGZpbGUgZCdhdHRlbnRlIHZlcnMgOjp0aW1lOjo8L3Q%Cgk8dCBpZD0iTmV4dENsb2NrIj5DZXR0ZSBob3Jsb2dlIGluZGlxdWUgKmwnaGV1cmUgZCdhcnJpdsOpZSBkdSBwcm9jaGFpbiBjbGllbnQqLiBQbGFjZXogKnVuIGVtcGxvecOpIMOgIGwnYWNjdWVpbCogcG91ciByw6lkdWlyZSBsJ2F0dGVudGUuIE5vdGUgOiBpbCBuJ3kgYSBqYW1haXMgZGUgY2xpZW50IGVudHJlIG1pbnVpdCBldCA6Ondha2VVcDo6LjwvdD4KCTx0IGlkPSJTdGFmZkhlbHAiPjxwPlVuIGVtcGxvecOpIHBldXQgw6p0cmUgcGxhY8OpIGRhbnMgdW5lIHBpw6hjZSBkZSBsJ2jDtHRlbCA6PC9wPjxwPi0gZGFucyB1bmUgKmNoYW1icmUgdmlkZSBhYsOubcOpZSosIGlsIGxhIHLDqXBhcmVyYSw8L3A%PHA%LSBkYW5zIHVuZSAqY2hhbWJyZSBvY2N1cMOpZSosIGlsIHByZW5kcmEgc29pbiBkdSBjbGllbnQgcXVpIHkgbG9nZSw8L3A%PHA%LSBhdSAqYnVyZWF1IGRlIGwnYWNjdWVpbCosIGlsIGFjY8OpbMOocmVyYSBsJ2Fycml2w6llIGRlIG5vdXZlYXV4IGNsaWVudHMuPC9wPjwvdD4KCTx0IGlkPSJFcXVpcG1lbnQiPkVxdWlwZW1lbnQgOiA8L3Q%Cgk8dCBpZD0iRGVjb0J1dHRvblRpdGxlIj5DaGFuZ2VyIGxlIG1vYmlsaWVyPC90PgoJPHQgaWQ9IkRlY29CdXR0b24iPkNsaXF1ZXogc3VyIGNlIGJvdXRvbiBwb3VyIG1vZGlmaWVyIGxpYnJlbWVudCBsZSBwbGFjZW1lbnQgZGUgbGEgZMOpY29yYXRpb24gZGUgdm90cmUgaMO0dGVsLjwvdD4KCTx0IGlkPSJEZWNvQnV0dG9uTm90aWNlIj5Wb3VzIMOqdGVzIGVuICB0cmFpbiBkZSBtb2RpZmllciBsZSBtb2JpbGllci4gKkNsaXF1ZXogw6Agbm91dmVhdSBzdXIgY2UgYm91dG9uIHBvdXIgcmV2ZW5pciBlbiBqZXUuKjwvdD4KCTx0IGlkPSJEZWNvVGlwIj5DbGlxdWV6IHN1ciBjZXQgb2JqZXQgcG91ciBsZSBkw6lwbGFjZXIuIE1haW50ZW5leiBNQUogbG9yc3F1ZSB2b3VzIGNsaXF1ZXogc3VyIGwnb2JqZXQgcG91ciBsZSByYW5nZXIgZGFucyB2b3RyZSByw6lzZXJ2ZS48L3Q%Cgk8dCBpZD0iRW5sYXJnZUJ1dHRvblRpdGxlIj5BZ3JhbmRpciBsJ2jDtHRlbDwvdD4KCTx0IGlkPSJFbmxhcmdlQnV0dG9uIj5DbGlxdWV6IHN1ciBjZSBib3V0b24gcG91ciBtb2RpZmllciBsYSBmb3JtZSBkZSB2b3RyZSBow7R0ZWwgZW4geSBham91dGFudCBkZXMgZXh0ZW5zaW9ucyAhPC90PgoJPHQgaWQ9IkVubGFyZ2VCdXR0b25Ob3RpY2UiPlZvdXMgw6p0ZXMgZW4gdHJhaW4gZCdhZ3JhbmRpciB2b3RyZSBow7R0ZWwuICpDbGlxdWV6IMOgIG5vdXZlYXUgc3VyIGNlIGJvdXRvbiBwb3VyIHJldmVuaXIgZW4gamV1Lio8L3Q%Cgk8dCBpZD0iRW5sYXJnZUNvc3QiPkNvw7t0IDogKjo6bW9uZXk6OiA6OmN1cnJlbmN5OjoqPC90PgoJPHQgaWQ9IkVubGFyZ2VIb3RlbE5leHRDb3N0Ij5MYSBwcm9jaGFpbmUgZXh0ZW5zaW9uIGNvw7t0ZXJhICo6Om1vbmV5OjogOjpjdXJyZW5jeTo6Ki48L3Q%Cgk8dCBpZD0iUXVldWVMZWF2ZURhdGUiPkNlIGNsaWVudCBhIHByw6l2dSB1biBzw6lqb3VyIGRlIDo6ZGF5OjogbnVpdChzKS4gSWwgcXVpdHRlcmEgbGEgZmlsZSBkJ2F0dGVudGUgw6AgbWludWl0IHMnaWwgbidlc3QgcGFzIHBsYWPDqS48L3Q%Cgk8dCBpZD0iTGV2ZWxVcExvYmJ5VGl0bGUiPkFtw6lsaW9yZXIgbCdhY2N1ZWlsPC90PgoJPHQgaWQ9IkxldmVsVXBMb2JieSI%QSBjaGFxdWUgYW3DqWxpb3JhdGlvbiBkZSB2b3RyZSBhY2N1ZWlsLCB2b3VzIHBvdXJyZXogeSBmYWlyZSB0cmF2YWlsbGVyICp1biBlbXBsb3nDqSBkZSBwbHVzKi48L3Q%Cgk8dCBpZD0iTGV2ZWxVcFRpdGxlIj5BbcOpbGlvcmVyIGxhIGNoYW1icmU8L3Q%Cgk8dCBpZD0iTGV2ZWxVcCI%VW4gY2xpZW50IGluc3RhbGzDqSBkYW5zIHVuZSBjaGFtYnJlIGFtw6lsaW9yw6llIHJhcHBvcnRlcmEgKnBsdXMgZCdhcmdlbnQqLCBtYWlzICpsZXMgcsOpcGFyYXRpb25zIGRlIGxhIGNoYW1icmUgY2:Du3Rlcm9udCBhdXNzaSBwbHVzIGNoZXIqLjwvdD4KCTx0IGlkPSJMZXZlbCI%Tml2ZWF1IDo6bjo6PC90PgoJPHQgaWQ9IkNvbmZpcm0iPkNPTkZJUk1FUjwvdD4KCTx0IGlkPSJDYW5jZWwiPkFubnVsZXI8L3Q%Cgk8dCBpZD0iQ29uZmlybUFjdGlvbiI%Q29uZmlybWV6LXZvdXMgY2V0dGUgYWN0aW9uID88L3Q%Cgk8dCBpZD0iQ29uZmlybVJlcGxhY2VtZW50Ij4qQVRURU5USU9OICEqIExhIHNhbGxlICo6Om9sZDo6KiBzZXJhIGTDqXRydWl0ZSBldCByZW1wbGFjw6llIHBhciBsYSBzYWxsZSBxdWUgdm91cyBhdmV6IGRlbWFuZMOpICEgQ29uZmlybWV6LXZvdXMgY2V0dGUgYWN0aW9uID88L3Q%Cgk8dCBpZD0iQ29uZmlybUVxdWlwTG9zcyI%SU1QT1JUQU5UIDogKmwnw6lxdWlwZW1lbnQqIGFjdHVlbCBkZSBjZXR0ZSBjaGFtYnJlIHNlcmEgw6lnYWxlbWVudCAqcGVyZHUqICE8L3Q%Cgk8dCBpZD0iQ29uZmlybUxldmVsTG9zcyI%SU1QT1JUQU5UOiBsZSAqbml2ZWF1KiBkZSBsYSBjaGFtYnJlIHNlcmEgw6lnYWxlbWVudCAqcGVyZHUqICE8L3Q%Cgk8dCBpZD0iU2Nyb2xsVGlwIj5Wb3VzIHBvdXZleiBhdXNzaSB1dGlsaXNlciAqbGEgbW9sZXR0ZSBkZSB2b3RyZSBzb3VyaXMqIG91ICpsZXMgZmzDqGNoZXMgZHUgY2xhdmllciogcG91ciBmYWlyZSBkw6lmaWxlciB2b3RyZSBow7R0ZWwuPC90PgoJPHQgaWQ9IkxvYWRpbmciPkNoYXJnZW1lbnQuLi48L3Q%Cgk8dCBpZD0iTGFiUHJvZ3Jlc3MiPlJlY2hlcmNoZXMgOiAqOjpwY3Q6OiUqPC90PgoJPHQgaWQ9IkxhYkluZm9zIj5TYWNyaWZpZXogZGVzIGNsaWVudHMgZGFucyBjZXR0ZSBzYWxsZSBwb3VyIGF1Z21lbnRlciBjZSBwb3VyY2VudGFnZSBldCBhaW5zaSBvYnRlbmlyIGRlcyAqUG9pbnRzIGRlIHJlY2hlcmNoZSouPC90PgoJPHQgaWQ9Ik5vQ2xpZW50SGVyZSI%QXVjdW4gY2xpZW50IGljaS4uLjwvdD4KCTx0IGlkPSJCYW5kTGFiZWwiPkRlcm5pw6hyZSBtaXNlIMOgIGpvdXIgOjwvdD4KCTx0IGlkPSJHYW1lTG9ja2VkIj5BdWN1bmUgYWN0aW9uIG4nZXN0IHBvc3NpYmxlIGF1dG91ciBkZSBtaW51aXQgKGhldXJlIHNlcnZldXIpLiBNZXJjaSBkZSBwYXRpZW50ZXIgcXVlbHF1ZXMgbWludXRlcy4uLjwvdD4KCQoJPHQgaWQ9IkRhdGVUb2RheSI%YXVqb3VyZCdodWksIMOgICVIOiVNPC90PgoJPHQgaWQ9IkRhdGVUb21vcnJvdyI%ZGVtYWluICh2ZXJzICVIOiVNKTwvdD4KCTx0IGlkPSJEYXRlRGF5QWZ0ZXIiPmFwcsOocy1kZW1haW48L3Q%Cgk8dCBpZD0iRGF0ZUZhciI%ZGFucyA6OmRheXM6OiBqb3VyczwvdD4KCTx0IGlkPSJEYXRlWWVzdGVyZGF5Ij5oaWVyLCDDoCAlSDolTTwvdD4KCTx0IGlkPSJEYXRlTG9uZ0FnbyI%bGUgJWQvJW0sIMOgICVIOiVNPC90PgoJCgk8dCBpZD0iTGlrZU1pc3NpbmciPkFic2VuY2UgZGU8L3Q%Cgk8dCBpZD0iTGlrZVByZXNlbnQiPlByw6lzZW5jZSBkZTwvdD4KCQoJPHQgaWQ9IkhhcHB5QmFzZSI%U2F0aXNmYWN0aW9uIGRlIGJhc2U8L3Q%Cgk8dCBpZD0iSGFwcHlCb251cyI%UGV0aXRlcyBhdHRlbnRpb25zPC90PgoJPHQgaWQ9IkhhcHB5TWFsdXMiPlBldGl0cyB0cmFjYXM8L3Q%Cgk8dCBpZD0iSGFwcHlNb3ZlIj5Ew6ltw6luYWdlbWVudDwvdD4KCTx0IGlkPSJIYXBweVJvb21TdGF0ZSI%w4l0YXQgZGUgbGEgY2hhbWJyZTwvdD4KCTx0IGlkPSJIYXBweUh5c3RlcnkiPkF1dHJlIGNsaWVudCBxdWkgSFVSTEUgITwvdD4KCQoJPHQgaWQ9Ikxpa2VORUlHSEJPUiI%Vm9pc2luYWdlPC90PgoJPHQgaWQ9Ikxpa2VXQVRFUiI%SHVtaWRpdMOpPC90PgoJPHQgaWQ9Ikxpa2VGSVJFIj5DaGFsZXVyPC90PgoJPHQgaWQ9Ikxpa2VOT0lTRSI%QnJ1aXQ8L3Q%Cgk8dCBpZD0iTGlrZU9ET1IiPk9kZXVyczwvdD4KCTx0IGlkPSJMaWtlRk9PRCI%Tm91cnJpdHVyZTwvdD4KCTx0IGlkPSJMaWtlSk9ZIj5ab21iaWU8L3Q%Cgk8dCBpZD0iTGlrZUxVWF9ST09NIj5DaGFtYnJlIGRlIGx1eGU8L3Q%CgkKCTwhLS0gUsOoZ2xlcyBkZXMgZmFtaWxsZXMgZGUgbW9uc3RyZXMgLS0%Cgk8dCBpZD0iUnVsZV9BUVVBIj5DZSBtb25zdHJlIGVzdCB1biAqUG9pc3NvbiBzb3VyZCogOiBsZXMgcGV0aXRlcyBhdHRlbnRpb25zIGRlIHZvcyBlbXBsb3nDqXMgZHVyZW50IDNoIGRlIHBsdXMuPC90PgoJPHQgaWQ9IlJ1bGVfRklSRSI%Q2UgbW9uc3RyZSBlc3QgKlB5cm9tYW5lKiA6IGlsIGTDqXRydWlyYSBsYSBjaGFtYnJlIChldCBzb24gw6lxdWlwZW1lbnQpIMOgIHNvbiBkw6lwYXJ0LjwvdD4KCTx0IGlkPSJSdWxlX0JMT0IiPkNlIG1vbnN0cmUgZXN0IHVuICpCbG9iIGZhdWNow6kqIDogaWwgcGF5ZSBwZXUgc2F1ZiBzaSBzYSBzYXRpc2ZhY3Rpb24gZXN0IGF1IG1heGltdW0uIFNhIHByaW1lIGVzdCBhbG9ycyBwbHVzIMOpbGV2w6llIHF1ZSBsYSBtb3llbm5lLjwvdD4KCTx0IGlkPSJSdWxlX0dIT1NUIj5DZSBtb25zdHJlIGVzdCB1biAqRmFudMO0bWUqIDogaWwgbifDqW1ldCBhdWN1biBlZmZldCBhdXRvdXIgZGUgbHVpIGV0IG5lIGNvbXB0ZSBwYXMgY29tbWUgdW4gdm9pc2luIHBvdXIgY2V1eCBxdWkgYXBwcsOpY2llbnQgb3UgZMOpdGVzdGVudCBsZSB2b2lzaW5hZ2UuPC90PgoJPHQgaWQ9IlJ1bGVfU00iPkNlIG1vbnN0cmUgZXN0ICpIeXN0w6lyaXF1ZSogOiBzaSBzYSBzYXRpc2ZhY3Rpb24gZXN0IGRlIDQgb3UgbW9pbnMsIGVsbGUgaHVybGUgZXQgZW1iw6p0ZSB0b3VzIGxlcyBjbGllbnRzIGRlIGwnaMO0dGVsLjwvdD4KCTx0IGlkPSJSdWxlX0JPTUIiPkNlIG1vbnN0cmUgZXN0IHVuZSAqQm9tYmUgw6ltb3RpdmUqIDogc2kgZWxsZSBhdHRlaW50IHVuZSBzYXRpc2ZhY3Rpb24gZGUgKjAgb3UgZGUgMTAqLCBlbGxlIGV4cGxvc2UgITwvdD4KCTx0IGlkPSJSdWxlX1ZFR0VUQUwiPkNlIG1vbnN0cmUgZXN0IHVuICpNb25zdHJvLVBsYW50ZXMqIDogaWwgw6ltZXQgMiBlZmZldHMgZGlmZsOpcmVudHMgYXV0b3VyIGRlIGx1aSBhdSBsaWV1IGQndW4gc2V1bCAocGFyIGV4ZW1wbGUgOiBodW1pZGl0w6kgKyBjaGFsZXVyKS48L3Q%Cgk8dCBpZD0iUnVsZV9CVVNJTkVTUyI%Q2UgbW9uc3RyZSBlc3QgdW4gKkNhcGl0YWxpc3RlKiA6IMOgIHNvbiBkw6lwYXJ0LCBpbCBvdWJsaWUgcGx1cyBzb3V2ZW50IHVuIG9iamV0IGRlcnJpw6hyZSBsdWkgcXVlIGxlcyBhdXRyZXMgY2xpZW50cy48L3Q%Cgk8dCBpZD0iUnVsZV9GUkFOSyI%Q2UgbW9uc3RyZSBlc3QgdW5lICpBYm9taW5hdGlvbiogOiBlbGxlIGZhaXQgcHJvZ3Jlc3NlciB2b3MgcmVjaGVyY2hlcyBwbHVzIHJhcGlkZW1lbnQgbG9yc3F1J2VsbGUgZXN0IHNhY3JpZmnDqWUgZGFucyB1biAqSW5zdGl0dXQgZHUgQm9uaGV1ciouPC90PgoJPHQgaWQ9IlJ1bGVfR0lGVCI%Q2UgbW9uc3RyZSBlc3QgdW4gKkNvbGlzIHN1c3BlY3QqIDogaWwgdm91cyBhIMOpdMOpIGVudm95w6kgcGFyIHVuIGFtaSAhIElsIG5lIHZvdXMgcmFwcG9ydGVyYSBwYXMgZCdhcmdlbnQgbWFpcyBwZXJtZXR0cmEgZGUgZMOpYmxvcXVlciBkZXMgcsOpY29tcGVuc2VzIHMnaWwgZXN0IGJpZW4gdHJhaXTDqS48L3Q%Cgk8dCBpZD0iUnVsZV9CQVNJQyI%Q2UgbW9uc3RyZSBlc3QgdW5lICpTb3JjacOocmUgYmFuYWxlKiA6IGVsbGUgbidhIGF1Y3VuZSBwYXJ0aWN1bGFyaXTDqSBub3RhYmxlLjwvdD4KCTx0IGlkPSJSdWxlX1pPTUJJRSI%Q2UgbW9uc3RyZSBlc3QgdW4gKlpvbWJpZSBqb3ZpYWwqIDogaWwgcsOpcGFuZCBsYSBqb2llIGRlIHZpdnJlIGV0IGRvbm5lICp1biBib251cyBkZSBzYXRpc2ZhY3Rpb24gw6AgdG91dCBzb24gZW50b3VyYWdlKi48L3Q%Cgk8dCBpZD0iUnVsZV9GTFlJTkciPkNlIG1vbnN0cmUgZXN0IHVuICpIeXBuby1jaGF0KiA6IGxvcnNxdWUgdm91cyBsZSBwbGFjZXogcG91ciBsYSBwcmVtacOocmUgZm9pcyBkYW5zIHVuZSBjaGFtYnJlLCBzJ2lsIGEgOCBvdSBwbHVzIGVuIHNhdGlzZmFjdGlvbiwgdW4gYXV0cmUgY2xpZW50IHJlbnRyZSBkYW5zIHZvdHJlIGjDtHRlbC48L3Q%CgkKCTwhLS0gTWVzc2FnZXMgc3DDqWNpZmlxdWVzIGR1IHNlcnZldXIgLS0%Cgk8dCBpZD0iSW52YWxpZFJvb20iPlZvdXMgbmUgcG91dmV6IHBhcyByw6lhbGlzZXIgY2V0dGUgYWN0aW9uIHN1ciBjZXR0ZSBwacOoY2UuPC90PgoJPHQgaWQ9IlVua25vd25DbGllbnQiPkNlIGNsaWVudCBuJ2EgcHUgw6p0cmUgdHJvdXbDqSA6IHBldXQtw6p0cmUgYS10LWlsIGTDqWrDoCBxdWl0dMOpIGwnaMO0dGVsID88L3Q%Cgk8dCBpZD0iSW52YWxpZENsaWVudCI%TGUgY2xpZW50IHF1ZSB2b3VzIGVzc2F5ZXogZCdlbnZveWVyIG4nZXN0IHBhcyB2YWxpZGUuPC90PgoJPHQgaWQ9IkdvdEZyaWVuZENsaWVudCI%VW4gKmFtaSogdm91cyBhIGVudm95w6kgdW4gY2xpZW50ICE8L3Q%Cgk8dCBpZD0iR290RnJpZW5kQ2xpZW50cyI%KlBsdXNpZXVycyBhbWlzKiB2b3VzIG9udCBlbnZvecOpIGRlcyBjbGllbnRzICE8L3Q%Cgk8dCBpZD0iQ2FudEhvc3RIZXJlIj4qQ2V0IGVuZHJvaXQgbmUgcGV1dCBwYXMgYWNjdWVpbGxpciB1biBjbGllbnQgISogQ2xpcXVleiDDoCBub3V2ZWF1IHN1ciB2b3RyZSBjbGllbnQgcHVpcyBjaG9pc2lzc2V6IHVuZSBjaGFtYnJlIGxpYnJlLjwvdD4KCTx0IGlkPSJCdWlsZEJlZHJvb21GaXJzdCI%QXZhbnQgZGUgZmFpcmUgY2VsYSwgKmNvbnN0cnVpc2V6IGQnYWJvcmQgdW5lIGNoYW1icmUgaWNpKi4gUG91ciBjZWxhLCBjbGlxdWV6IHN1ciBsZSBtdXIgdmlkZSBldCBjaG9pc2lzc2V6ICpDb25zdHJ1aXJlIHVuZSBjaGFtYnJlKi48L3Q%Cgk8dCBpZD0iUm9vbURpcnR5Ij5Wb3VzIG5lIHBvdXZleiAqcGFzKiBlZmZlY3R1ZXIgY2V0dGUgYWN0aW9uIHN1ciB1bmUgcGnDqGNlICpzYWxlIG91IGVuZG9tbWFnw6llKi48L3Q%Cgk8dCBpZD0iUm9vbU5vdERpcnR5Ij5Wb3VzIG5lIHBvdXZleiBlZmZlY3R1ZXIgY2V0dGUgYWN0aW9uICpxdWUgc3VyIHVuZSBwacOoY2Ugc2FsZSBvdSBlbmRvbW1hZ8OpZSouPC90PgoJPHQgaWQ9IlVzZWxlc3NDbGVhbmluZyI%Q2V0dGUgY2hhbWJyZSBuJ2EgcGFzIGJlc29pbiBkJ8OqdHJlICpuZXR0b3nDqWUqLjwvdD4KCTx0IGlkPSJSb29tVW5kZXJDb25zdHJ1Y3Rpb24iPlZvdXMgbmUgcG91dmV6IHBhcyBlZmZlY3R1ZXIgY2V0dGUgYWN0aW9uICpzdXIgdW5lIHBpw6hjZSBlbiBjb25zdHJ1Y3Rpb24qLCBhdHRlbmRleiBxdWUgbGVzIHRyYXZhdXggc29pZW50IHRlcm1pbsOpcy48L3Q%Cgk8dCBpZD0iUm9vbVVuZGVyU2VydmljZSI%TGVzIMOpcXVpcGVtZW50cyBkZSBjZXR0ZSBwacOoY2Ugc29udCAqZW4gY291cnMgZCd1dGlsaXNhdGlvbiouPC90PgoJPHQgaWQ9IlJvb21Ob3RWYWNhbnQiPipDZXR0ZSBwacOoY2Ugbidlc3QgcGFzIGxpYnJlKiA6IHVuIGNsaWVudCBvdSB1biBlbXBsb3nDqSBzJ3kgdHJvdXZlLjwvdD4KCTx0IGlkPSJDYW50RXF1aXBPY2N1cGllZFJvb20iPlZvdXMgbmUgcG91dmV6IHBhcyBwbGFjZXIgKmNldCDDqXF1aXBlbWVudCogZGFucyB1bmUgY2hhbWJyZSAqb2NjdXDDqWUgcGFyIHVuIGNsaWVudCouPC90PgoJPHQgaWQ9IlRvb01hbnlFcXVpcG1lbnRzIj5Wb3VzIG5lIHBvdXZleiBwYXMgaW5zdGFsbGVyIGQnYXZhbnRhZ2UgZCfDqXF1aXBtZW50cyBkYW5zIGNldHRlIHBpw6hjZSA6IHN1cHByaW1leiBlbiBkJ2Fib3JkLjwvdD4KCTx0IGlkPSJSb29tQ291bnRMaW1pdCI%Vm91cyBuZSBwb3V2ZXogcGFzIGNvbnN0cnVpcmUgKnBsdXMgZGUgOjpuOjogZXhlbXBsYWlyZShzKSBkZSBjZXR0ZSBwacOoY2UqLjwvdD4KCTx0IGlkPSJFcXVpcG1lbnRBbHJlYWR5SW5zdGFsbGVkIj5Wb3VzIG5lIHBvdXZleiBpbnN0YWxsZXIgbGUgbcOqbWUgw6lxdWlwZW1lbnQgMiBmb2lzIGRhbnMgbGEgbcOqbWUgcGnDqGNlLjwvdD4KCTx0IGlkPSJPbmx5T25lU3RhZmYiPlVuIGVtcGxvecOpIHRyYXZhaWxsZSBkw6lqw6AgaWNpLjwvdD4KCTx0IGlkPSJJdGVtVG9QaWNrIj5SYW1hc3NleiBkJ2Fib3JkICpsJ29iamV0KiBxdWUgbGUgY2xpZW50IHByw6ljw6lkZW50IHZvdXMgYSBsYWlzc8OpIDopPC90PgoJPHQgaWQ9IlRvb01hbnlMb2JieSI%Vm91cyBuJ2F2ZXogcGFzIGxhIHBsYWNlIGRlIGNvbnN0cnVpcmUgdW4gQWNjdWVpbCBzdXBwbMOpbWVudGFpcmUgOiDDqWxhcmdpc3NleiBsJ2ltbWV1YmxlIHBvdXIgY2UgZmFpcmUuPC90PgoJPHQgaWQ9Ik5vdEVub3VnaFN0YWZmRm9yTG9iYnkiPipWb3VzIG4nYXZleiBwYXMgYmVzb2luIGQndW4gYnVyZWF1IGQnYWNjdWVpbCBzdXBwbMOpbWVudGFpcmUgcG91ciBsJ2luc3RhbnQuKjxici8%RW4gZWZmZXQsIGNoYXF1ZSBidXJlYXUgZCdhY2N1ZWlsIHBvdXZhbnQgY29udGVuaXIgOjpuOjogZW1wbG95w6lzLCB2b3VzIG5lIGRpc3Bvc2V6IHBhcyBkZSBzdWZmaXNhbW1lbnQgZCdlbXBsb3nDqXMgcG91ciBsJ2luc3RhbnQgcG91ciBhdm9pciBsJ3V0aWxpdMOpIGQndW4gYXV0cmUgYnVyZWF1LjwvdD4KCTx0IGlkPSJOb0pvYiI%KlZvdHJlIGVtcGxvecOpIG4nYSByaWVuIGRlIHBhcnRpY3VsaWVyIMOgIGZhaXJlIMOgIGNldCBlbmRyb2l0Ki4gRW52b3llei1sZSBhdSBidXJlYXUgZGUgbCdhY2N1ZWlsIHNpIHZvdXMgbmUgc2F2ZXogcGFzIHF1b2kgbHVpIGRlbWFuZGVyIDopPC90PgoJPHQgaWQ9Ik5vSm9iSW5TcGVjaWFsIj5Wb3VzIG5lIHBvdXZleiBwYXMgZW52b3llciB2b3RyZSBlbXBsb3nDqSBpY2kuIFNpIHZvdXMgc291aGFpdGlleiBmYWlyZSBwbGFpc2lyIGF1IGNsaWVudCBxdWkgc2UgdHJvdXZlIGljaSwgKmVudm95ZXogdm90cmUgZW1wbG95w6kgZGFucyBzYSBjaGFtYnJlIHBsdXTDtHQqLjwvdD4KCTx0IGlkPSJDYW50U3dhcExvYmJ5Ij5MJ2FjY3VlaWwgbmUgcGV1dCBwYXMgw6p0cmUgdHJhbnNmb3Jtw6kgZW4gdW5lIGF1dHJlIHBpw6hjZS48L3Q%Cgk8dCBpZD0iTG9iYnlGdWxsIj4qQ2UgYnVyZWF1IGQnYWNjdWVpbCBuZSBwZXV0IHBhcyBhY2N1ZWlsbGlyIHBsdXMgZCdlbXBsb3nDqXMgISogQW3DqWxpb3Jlei1sZSBwb3VyIHLDqWdsZXIgY2UgcHJvYmzDqG1lICh2b3VzIGRldnJleiBkJ2Fib3JkIHJldGlyZXIgdG91cyBsZXMgZW1wbG95w6lzIHF1aSB5IHRyYXZhaWxsZW50IHBvdXIgcG91dm9pciBsJ2Ftw6lsaW9yZXIpLjwvdD4KCTx0IGlkPSJOb3RFbm91Z2hNb25leSI%Q2V0dGUgb3DDqXJhdGlvbiBjb8O7dGUgKjo6bW9uZXk6OiA6OmN1cnJlbmN5OjoqLCB2b3VzIG4nYXZleiBwYXMgY2V0dGUgc29tbWUgYWN0dWVsbGVtZW50Li4uPC90PgoJPHQgaWQ9Ik5vdEVub3VnaFRva2VuIj5DZXR0ZSBvcMOpcmF0aW9uIGNvw7t0ZSAqOjptb25leTo6IGpldG9ucyBNdXh4dSogOiB2b3VzIHBvdXZleiBlbiBhY3F1w6lyaXIgZGVwdWlzIGxhIHNlY3Rpb24gKiJQbHVzIGRlIGpldG9ucyIsIGVuIGhhdXQgZHUgc2l0ZSogITwvdD4KCTx0IGlkPSJDYW50TW92ZU9uTGFzdERheSI%Vm91cyBuZSBwb3V2ZXogcGFzIGRlbWFuZGVyIMOgIHVuIGNsaWVudCBkZSBkw6ltw6luYWdlciAqbGUgam91ciBkZSBzb24gZMOpcGFydCouPC90PgoJPHQgaWQ9IlRvb0xhdGVUb0F0dGVuZCI%Q2UgY2xpZW50IGVzdCBzdXIgbGUgcG9pbnQgZGUgcGFydGlyIDogaWwgZXN0IHRyb3AgdGFyZCBwb3VyIGx1aSBlbnZveWVyIHVuIGVtcGxvecOpLjwvdD4KCTx0IGlkPSJIb3RlbFRvb0xhcmdlIj5Wb3VzIG5lIHBvdXZleiBwYXMgKsOpbGFyZ2lyKiBkJ2F2YW50YWdlIHZvdHJlIGjDtHRlbCA6IHJlbXBsaXNzZXogbGVzIHRyb3VzIG91IMOpdGVuZGV6LXZvdXMgdmVycyBsZSBoYXV0ICE8L3Q%Cgk8dCBpZD0iSG90ZWxUb29IaWdoIj5Wb3VzIGF2ZXogYXR0ZWludCBsYSBoYXV0ZXVyIG1heGltYWxlIGzDqWdhbGUgcG91ciB2b3RyZSDDqXRhYmxpc3NlbWVudCAhPC90PgoJPHQgaWQ9Ik5lZWRTZXJ2aWNlUm9vbSI%SWwgdm91cyBmYXV0IHVuIMOpcXVpcGVtZW50ICo6OnJvb206OiogZGlzcG9uaWJsZSBkYW5zIGwnaMO0dGVsIHBvdXIgcmVtcGxpciBjZXR0ZSB0YWNoZSAhIENvbnN0cnVpc2V6IGVuIHVuIG91IGF0dGVuZGV6IHF1J3VuIMOpcXVpcGVtZW50IGV4aXN0YW50IHNlIGxpYsOocmUuPC90PgoJPHQgaWQ9Ik5lZWRYcCI%Vm91cyBuJ2F2ZXogcGFzIHN1ZmZpc2FtbWVudCBkZSAqUG9pbnRzIGRlIFJlY2hlcmNoZSouPC90PgoJPHQgaWQ9IkJ1aWxkUmVzZXQiPlZvcyBzcMOpY2lhbGl0w6lzIG9udCDDqXTDqSByw6lpbml0aWFsaXPDqWVzLjwvdD4KCTx0IGlkPSJCdWlsZFJlc2V0Q2hhbmdlZCI%Vm9zIHNww6ljaWFsaXTDqXMgb250IMOpdMOpIHLDqWluaXRpYWxpc8OpZXMgY2FyIGRlcyBtb2RpZmljYXRpb25zIG9udCDDqXTDqSBhcHBvcnTDqWVzIGF1eCBzcMOpY2lhbGl0w6lzIGR1IGxhYm8uPC90PgoJPHQgaWQ9IlVzZWxlc3MiPlZvdXMgbidhdmV6IHBhcyBiZXNvaW4gZGUgZmFpcmUgY2VsYS48L3Q%Cgk8dCBpZD0iTmV3RGVjbyI%Vm91cyBhdmV6IG9idGVudSB1biBub3V2ZWwgb2JqZXQgZGUgZMOpY29yYXRpb24gOiAqOjpuYW1lOjoqICEgQ2xpcXVleiBzdXIgbGUgYm91dG9uICJDaGFuZ2VyIGxlIG1vYmlsaWVyIiBwb3VyIGxlIHBsYWNlciBkYW5zIHZvdHJlIGjDtHRlbC48L3Q%Cgk8dCBpZD0iR290UmVzZWFyY2hQb2ludCI%Vm9zIHJlY2hlcmNoZXMgb250IHBvcnTDqSBsZXVycyBmcnVpdHMgOiByYW1hc3NleiAqbGUgUG9pbnQgZGUgUmVjaGVyY2hlKiBvYnRlbnUgZGV2YW50IGwnSW5zdGl0dXQgZHUgYm9uaGV1ci48L3Q%Cgk8dCBpZD0iR290UmVzZWFyY2hNYXhlZCI%Vm9zIHJlY2hlcmNoZXMgb250IHBvcnTDqSBsZXVycyBmcnVpdHMgOiB2b3VzIGF2ZXogb2J0ZW51ICp1bmUgZmlvbGUgZCdvciogKHZvdXMgbmUgcmVjZXZleiBwbHVzIGRlIHBvaW50cyBkZSByZWNoZXJjaGUgY2FyIHZvdHJlIHLDqXNlcnZlIGRlIHBvaW50cyBlc3Qgw6Agc29uIG1heGltdW0pLjwvdD4KCTx0IGlkPSJHb3REZWNvIj5Wb3VzIGF2ZXogdXRpbGlzw6kgbGVzIHJlc3RlcyBkZSB2b3MgcmVjaGVyY2hlcyBwb3VyIGZhYnJpcXVlciB1biBub3V2ZWwgZGUgZMOpY29yYXRpb24uPC90PgoJPHQgaWQ9IlRvb01hbnlGcmllbmRDbGllbnRzIj5DZSBqb3VldXIgYSBkw6lqw6AgcmXDp3UgOjpuOjogY2xpZW50cyBkZSBsYSBwYXJ0IGRlIHNlcyBhbWlzIDogaWwgbmUgcGV1dCBwYXMgZW4gcmVjZXZvaXIgZCdhdmFudGFnZSB0YW50IHF1J2lsIG5lIGxlcyBhdXJhIHBhcyBwbGFjw6kuPC90PgoJPHQgaWQ9IkNsaWVudFNlbnQiPlZvdXMgYXZleiBlbnZvecOpIHVuIGNsaWVudCDDoCB2b3RyZSBhbWkoZSkgITwvdD4KCTx0IGlkPSJQcmVzZW50Rm9yYmlkZGVuIj5Wb3VzIG5lIHBvdXZleiBwYXMgb2ZmcmlyIGRlICpjYWRlYXUqIMOgIHVuIGNsaWVudCBheWFudCBkw6lqw6AgcmXDp3UgZGUgKnBldGl0ZXMgYXR0ZW50aW9ucyouPC90PgoJPHQgaWQ9IlJldHJlYXQiPipGw6lsaWNpdGF0aW9ucyAhIFZvdXMgYXZleiBsw6lndcOpIHZvdHJlIGjDtHRlbCAhKiBBIGNlIHRpdHJlLCB2b3VzIGF2ZXogb2J0ZW51IHVuZSAqbm91dmVsbGUgw6l0b2lsZSogZXQgKjo6ZmFtZTo6IHBvaW50cyBkZSBwcmVzdGlndWUqICE8L3Q%Cgk8dCBpZD0iUm9vbU51bWJlciI%Y2guIDo6bjo6PC90PgoJCgk8dCBpZD0iRXZlbnRSb29tRmFpbHVyZSI%VW4gcHJvYmzDqG1lIGVzdCBzdXJ2ZW51IGRhbnMgbGEgY2hhbWJyZSA6Om46OiA6ICo6OmV2ZW50OjoqICE8L3Q%Cgk8dCBpZD0iRXZlbnRGbG9vckZhaWx1cmUiPkFyZ2ggITxici8%VW4gdGVycmlibGUgYWNjaWRlbnQgZXN0IHN1cnZlbnUgOiAqOjpldmVudDo6KiAhITxici8%VG91cyBsZXMgY2xpZW50cyDDoCAqbCfDqXRhZ2UgOjpmOjoqIHkgc29udCBwYXNzw6lzLjwvdD4KCTx0IGlkPSJFdmVudFRoZWZ0Ij5BdSB2b2wgITxici8%TGUgY2xpZW50IGRlIGxhIGNoYW1icmUgOjpyb29tOjosICo6Om5hbWU6OiosIHMnZXN0IGVuZnVpIGF2ZWMgdW5lIHBhcnRpZSBkZSBsYSBjYWlzc2UgISBWb3VzIGF2ZXogcGVyZHUgKjo6bG9zczo6IDo6Y3VycmVuY3k6OiogITwvdD4KCTx0IGlkPSJFdmVudExvdmUiPkxlIGNsaWVudCBkZSBsYSAqOjpyb29tOjoqIGEgw6l0w6kgcHJpcyBkJ3VuIGdyYW5kIMOpbGFuIGQnYW1vdXIgZXQgYSBvZmZlcnQgKnVuIGNhZGVhdSogw6AgdG91cyBsZXMgY2xpZW50cyBkZSBsJ8OpdGFnZSA6ICo6OmdpZnQ6OiogISBJbHMgb250IHRvdXMgZ2FnbsOpICorOjpnYWluOjogZW4gc2F0aXNmYWN0aW9uKi48L3Q%Cgk8dCBpZD0iRXZlbnRTYWQiPkxlIGNsaWVudCBkZSBsYSAqOjpyb29tOjoqIGEgZXUgdW4gcGV0aXQgYWNjaWRlbnQgOiAqOjphY2NpZGVudDo6Ki4gSWwgYSBwZXJkdSAqOjpsb3NzOjogZW4gc2F0aXNmYWN0aW9uKiAhPC90PgoJPHQgaWQ9IkV2ZW50SGFwcHkiPkxlIGNsaWVudCBkZSBsYSAqOjpyb29tOjoqIGEgZXUgdW5lIGJvbm5lIHN1cnByaXNlIDogKjo6ZXZlbnQ6OiouIENlbGEgbHVpIGEgZmFpdCB0csOocyBwbGFpc2lyIGV0IGlsIGEgZ2FnbsOpICorOjpnYWluOjogZW4gc2F0aXNmYWN0aW9uKiAhPC90PgoJPHQgaWQ9IkV2ZW50VmlwIj5JbmNyb3lhYmxlICEgVW4gZW1wbG95w6kgYSBkw6ljb3V2ZXJ0IHF1ZSBsZSBjbGllbnQgZGUgbGEgKjo6cm9vbTo6KiDDqXRhaXQgZW4gcsOpYWxpdMOpIHVuZSAqcGVyc29ubmFsaXTDqSB0csOocyBjb25udWUqICEgQ2UgY2xpZW50IGVzdCBkb3LDqW5hdmFudCB1biAqY2xpZW50IHByZXN0aWdpZXV4Ki48L3Q%Cgk8dCBpZD0iRXZlbnRTYmx1cmIiPlVuICpzYmx1cmIqIGF1cmFpdCBhdHRhcXXDqSBsZSBjbGllbnQgZGUgbGEgKjo6cm9vbTo6KiAhIExhIHZpY3RpbWUsIGNvbXBsw6h0ZW1lbnQgZMOpYm91c3NvbMOpZSwgYXVyYWl0IHN1YmkgdW4gbGF2YWdlIHRvdGFsIGRlIGNlcnZlYXUuICpTZXMgZW52aWVzIChpZS4gY2UgcXUnaWwgYWltZSBvdSBkw6l0ZXN0ZSkgb250IHRvdGFsZW1lbnQgY2hhbmfDqSAhKjwvdD4KCQoJPHQgaWQ9IkNFX1ZpcCI%Q2UgZmFidWxldXggc3BvbnNvciB2b3VzIGVudmVycmEgKjo6bjo6IGNsaWVudChzKSBwcmVzdGlnaWV1eCogKMOgIHBhcnRpciBkZSA6OnRpbWU6OiBkdSBtYXRpbikgITwvdD4KCTx0IGlkPSJDRV9DbGllbnQiPkNlIHNwb25zb3Igdm91cyBlbnZlcnJhICo6Om46OiBjbGllbnQocykqIHN1cHBsw6ltZW50YWlyZXMgKMOgIHBhcnRpciBkZSA6OnRpbWU6OiBkdSBtYXRpbikuPC90PgoJPHQgaWQ9IkNFX1RvbW9ycm93Ij7DoCBsJ291dmVydHVyZSBkZW1haW4gbWF0aW4uPC90PgoJPHQgaWQ9IkNFX1Nvb24iPsOgIGwnb3V2ZXJ0dXJlLjwvdD4KCQoJPHQgaWQ9Ik1vbmRheSI%THVuZGk8L3Q%Cgk8dCBpZD0iVHVlc2RheSI%TWFyZGk8L3Q%Cgk8dCBpZD0iV2VkbmVzZGF5Ij5NZXJjcmVkaTwvdD4KCTx0IGlkPSJUaHVyc2RheSI%SmV1ZGk8L3Q%Cgk8dCBpZD0iRnJpZGF5Ij5WZW5kcmVkaTwvdD4KCTx0IGlkPSJTYXR1cmRheSI%U2FtZWRpPC90PgoJPHQgaWQ9IlN1bmRheSI%RGltYW5jaGU8L3Q%CgkKCTwhLS0gTG9nIE11eHh1IC0tPgoJPHQgaWQ9Ik11eHh1QnV5TWlzYyI%QWNoYXQgYXUgc3VwZXJtYXJjaMOpICg6Oml0ZW06Oik8L3Q%Cgk8dCBpZD0iTXV4eHVCdWlsZFJlc2V0Ij5Sw6lpbml0aWFsaXNhdGlvbiBkZXMgcmVjaGVyY2hlczwvdD4KCTx0IGlkPSJNdXh4dUJ1eUNsaWVudCI%UmVjaGVyY2hlIGRlIGNsaWVudDwvdD4KCQoJPCEtLSBNZXNzYWdlcyBkaXZlcnMgZHUgc2VydmV1ciBhdSBmbGFzaCAtLT4KCTx0IGlkPSJNb25leUZvdW5kIj5Wb3VzIGF2ZXogcsOpY3Vww6lyw6kgKjo6bW9uZXk6OiA6OmN1cnJlbmN5OjoqICJvdWJsacOpcyIgcGFyIHVuIGNsaWVudCAhPC90PgoJPHQgaWQ9IlJlc2VhcmNoRmFtZUZvdW5kIj5Wb3VzIGF2ZXogcsOpY3Vww6lyw6kgKjo6ZmFtZTo6IHBvaW50cyBkZSBwcmVzdGlnZSogZ3JhY2Ugw6Agdm9zIHJlY2hlcmNoZXMgw6AgbCdJbnN0aXR1dCBkdSBib25oZXVyLjwvdD4KCTx0IGlkPSJJdGVtRm91bmQiPlZvdXMgYXZleiByw6ljdXDDqXLDqSAqOjppdGVtOjoqLiBRdWVscXUndW4gbCdhdXJhIHPDu3JlbWVudCBvdWJsacOpLi4uIE1haXMgYydlc3Qgw6Agdm91cyBtYWludGVuYW50ICE8L3Q%CgkKCTwhLS0gTG9nIGRlIGpldSAtLT4KCTx0IGlkPSJMRW5kQWN0aXZpdHkiPjo6cm9vbTo6IDogOjpuYW1lOjogKCs6OmdhaW46Onttb25leX0pLjwvdD4KCTx0IGlkPSJMRW5kQWN0aXZpdHlIYXBweSI%Ojpyb29tOjogOiA6Om5hbWU6OiAoKzo6aGFwcHk6OiBzYXRpc2ZhY3Rpb24sICs6OmdhaW46Onttb25leX0pLjwvdD4KCTx0IGlkPSJMUmVwYWlyIj4qUsOpcGFyYXRpb25zIGVuIGNvdXJzIGRhbnMgbGEgY2hhbWJyZSA6Om46OiAoLTo6bW9uZXk6Onttb25leX0pLio8L3Q%Cgk8dCBpZD0iTEVuZFJlcGFpciI%KlLDqXBhcmF0aW9ucyB0ZXJtaW7DqWVzIGRhbnMgbGEgY2hhbWJyZSA6Om46OiAoLTo6bW9uZXk6Onttb25leX0pLio8L3Q%Cgk8dCBpZD0iTEVuZENvbnN0cnVjdGlvbiI%KytDb25zdHJ1Y3Rpb24gdGVybWluw6llIDogOjpyb29tOjorKzwvdD4KCTx0IGlkPSJMUmVnaXN0ZXJDbGllbnQiPio6Om5hbWU6OiBhIMOpdMOpIHBsYWPDqShlKSBkYW5zIGxhIGNoYW1icmUgOjpuOjouKjwvdD4KCTx0IGlkPSJMTW92ZUNsaWVudCI%LS06Om5hbWU6OiBhIMOpdMOpICpkw6lwbGFjw6koZSkqIGRlIGxhIDo6ZnJvbTo6IMOgIGxhIDo6dG86Oi4tLTwvdD4KCTx0IGlkPSJMU2FjcmlmaWVkIj4tLTo6bmFtZTo6IGEgw6l0w6kgZW52b3nDqShlKSDDoCBsJ2luc3RpdHV0IGR1IGJvbmhldXIuIFBvdXIgbGUgYmllbiBkZSB0b3VzLi4uLS08L3Q%Cgk8dCBpZD0iTFBvcENsaWVudCI%Kk5vdXZlYXUgY2xpZW50IDogOjpuYW1lOjouKjwvdD4KCTx0IGlkPSJMUG9wQ2xpZW50VmlwIj4qQ8OpbMOpYnJpdMOpIDoge3ZpcH0gOjpuYW1lOjouKjwvdD4KCTx0IGlkPSJMTWlkbmlnaHQiPk51aXQgZHUgOjpkYXRlMTo6IGF1IDo6ZGF0ZTI6OjwvdD4KCTx0IGlkPSJMTmlnaHRQYXltZW50Ij4rK0JpbGFuIG5vY3R1cm5lIDogOjpnYWluOjp7bW9uZXl9IHBvdXIgOjpjbGllbnRzOjogY2xpZW50KHMpLisrPC90PgoJPHQgaWQ9IkxDbGllbnROaWdodEdhaW4iPisrOjpuYW1lOjogKCo6OmhhcHB5OjogZW4gc2F0aXNmYWN0aW9uKikgYSByYXBwb3J0w6kgOjpnYWluOjp7bW9uZXl9LisrPC90PgoJPHQgaWQ9IkxDbGllbnROaWdodExvc3MiPi0tOjpuYW1lOjogKCo6OmhhcHB5OjogZW4gc2F0aXNmYWN0aW9uKikgYSBjb8O7dMOpIDo6Z2Fpbjo6e21vbmV5fS4tLTwvdD4KCTx0IGlkPSJMQ2xpZW50TmlnaHROdWxsIj4tLTo6bmFtZTo6ICgqOjpoYXBweTo6IGVuIHNhdGlzZmFjdGlvbiopIG5lIHZvdXMgYSAqcmllbiogcmFwcG9ydMOpLi0tPC90PgoJPHQgaWQ9IkxDbGllbnRMZWF2ZUFuZ3J5Ij4tLUTDqXBhcnQgOiA6Om5hbWU6OiwgdmlzaWJsZW1lbnQgdHLDqHMgZW4gY29sw6hyZSwgcGFydGkoZSkgKnNhbnMgcGF5ZXIqIGV0IGVuIGTDqXRydWlzYW50IHRvdXQgbGUgbW9iaWxpZXIgIS0tPC90PgoJPHQgaWQ9IkxDbGllbnRMZWF2ZUhhcHB5TG93Ij4tLUTDqXBhcnQgOiA6Om5hbWU6OiwgdHLDqHMgbW95ZW5uZW1lbnQgc2F0aXNmYWl0KGUpIGRlIHZvcyBzZXJ2aWNlcy4uLi0tPC90PgoJPHQgaWQ9IkxDbGllbnRMZWF2ZUhhcHB5Tm9ybWFsIj4rK0TDqXBhcnQgOiA6Om5hbWU6OiwgcGx1dMO0dCBzYXRpc2ZhaXQoZSkgZGUgdm9zIHNlcnZpY2VzLisrPC90PgoJPHQgaWQ9IkxDbGllbnRMZWF2ZUhhcHB5TWF4ZWQiPisrRMOpcGFydCA6IDo6bmFtZTo6LCBhYnNvbHVtZW50IGVuY2hhbnTDqShlKSBkZSBzb24gc8Opam91ciBkYW5zIHZvdHJlIGjDtHRlbCAhKys8L3Q%Cgk8dCBpZD0iTENsaWVudEdhaW5zIj5HYWluKHMpIDogPC90PgoJPHQgaWQ9IkxDbGllbnRNb25leSI%OjpnYWluOjp7bW9uZXl9PC90PgoJPHQgaWQ9IkxDbGllbnRGYW1lIj46OmZhbWU6OntmYW1lfTwvdD4KCTx0IGlkPSJMQ2xpZW50TGVhdmVJdGVtIj4rK09iamV0IG91Ymxpw6kgOiA6Oml0ZW06OiAocGFyIDo6bmFtZTo6KS4rKzwvdD4KCTx0IGlkPSJMQ2xpZW50QnJlYWtJdGVtIj4tLUVxdWlwZW1lbnQgZMOpdHJ1aXQgOiA6Oml0ZW06OiAoY2hhbWJyZSA6Om51bWJlcjo6KS0tPC90PgoJPHQgaWQ9IkxDbGllbnRJdGVtTm90QnJva2VuIj4rK0wnb2JqZXQgOjppdGVtOjogKGNoYW1icmUgOjpudW1iZXI6OikgbidhIHBhcyDDqXTDqSBkw6l0cnVpdC4rKzwvdD4KCTx0IGlkPSJMQmVjYW1lVW5zdGFibGUiPi0tQVRURU5USU9OIDogOjpuYW1lOjogZXN0IGRldmVudShlKSBpbnN0YWJsZSAhIENlIGNsaWVudCBleHBsb3NlcmEgc2kgcmllbiBuJ2VzdCBmYWl0Li0tPC90PgoJPHQgaWQ9IkxCZWNhbWVTdGFibGUiPisrOjpuYW1lOjogcydlc3QgZmluYWxlbWVudCBjYWxtw6koZSkgZXQgZXN0IHJlZGV2ZW51KGUpIHN0YWJsZS4rKzwvdD4KCTx0IGlkPSJMRXhwbG9kZWRBbmdyeSI%LS06Om5hbWU6OiDDqXRhaXQgdGVsbGVtZW50IMOpbmVydsOpIHF1J2lsIGEgZXhwbG9zw6kgIS0tPC90PgoJPHQgaWQ9IkxFeHBsb2RlZEhhcHB5Ij4tLTo6bmFtZTo6IG4nYSBwYXMgc3VwcG9ydMOpIGQnw6p0cmUgYXVzc2kgaGV1cmV1eCwgaWwgYSBleHBsb3PDqSAhLS08L3Q%Cgk8dCBpZD0iTFN0YXJ0SHlzdGVyaWEiPi0tOjpuYW1lOjogbidlbiBwZXV0IHBsdXMgZGUgdm90cmUgaMO0dGVsIGV0IHMnZXN0IG1pc2Ugw6AgaHVybGVyIGNvbW1lIHVuZSBtYWxhZGUgISBDJ2VzdCBsZXMgYXV0cmVzIGNsaWVudHMgcXVpIHZvbnQgw6p0cmUgY29udGVudHMuLi4tLTwvdD4KCTx0IGlkPSJMRW5kSHlzdGVyaWEiPisrOjpuYW1lOjogcydlc3QgZW5maW4gY2FsbcOpZSBldCBhIGFycsOqdMOpIGRlIGh1cmxlci4uLisrPC90PgoJPHQgaWQ9IkxBdHRlbmRpbmdTdWNjZXNzIj4rK1BldGl0ZXMgYXR0ZW50aW9ucyByw6l1c3NpZXMgOiA6Om5hbWU6OiwgKzo6Z2Fpbjo6IGVuIHNhdGlzZmFjdGlvbiwgOjptb25leTo6e21vbmV5fS4rKzwvdD4KCTx0IGlkPSJMQXR0ZW5kaW5nRmFpbCI%LS1QZXRpdGVzIGF0dGVudGlvbnMgbWFucXXDqWVzIDogOjpuYW1lOjosIDo6bW9uZXk6Onttb25leX0uLS08L3Q%Cgk8dCBpZD0iTFNlcnZpY2VGYWlsIj4tLURlbWFuZGUgZGUgc2VydmljZSBhbm51bMOpZSA6IDo6bmFtZTo6Li0tPC90PgoJCgkKCTwhLS0gUXXDqnRlcyAtLT4KCTx0IGlkPSJXZWxjb21lMSI%KkJpZW52ZW51ZSBkYW5zIHZvdHJlIGjDtHRlbCAhKiBFbiB0YW50IHF1ZSBkaXJlY3RldXIsIHZvdHJlIHLDtGxlIGVzdCBkZSBmYWlyZSBwbGFpc2lyIMOgIHZvcyBjbGllbnRzIHBvdXIgbWlldXggbGV1ciBzb3V0aXJlciBkZSBsJ2FyZ2VudC48L3Q%Cgk8dCBpZD0iV2VsY29tZTIiPlBvdXIgYmllbiBkw6lidXRlciwgKnN1aXZleiBsZXMgaW5zdHJ1Y3Rpb25zIHF1aSB2b250IGFwcGFyYcOudHJlIGF1LWRlc3N1cyBkZSB2b3RyZSBow7R0ZWwqLjwvdD4KCTx0IGlkPSJRdWVzdENvbXBsZXRlIj4qVm91cyBhdmV6IHJlbXBsaSB2b3RyZSBjb250cmF0ICEqIFZvdXMgYXZleiByZcOndSA6PC90PgoJPHQgaWQ9Ik5ld1F1ZXN0Ij5Ob3V2ZWxsZSAqbWlzc2lvbiouLi48L3Q%Cgk8dCBpZD0iUl9Nb25leSI%Kjo6bW9uZXk6OiogOjpjdXJyZW5jeTo6PC90PgoJPHQgaWQ9IlJfSXRlbSI%bCdvYmpldCAiKjo6aXRlbTo6KiI8L3Q%Cgk8dCBpZD0iUl9DbGllbnQiPnVuIG5vdXZlYXUgKmNsaWVudCogw6AgbCdhY2N1ZWlsPC90PgoJPHQgaWQ9IlJfUmVzZWFyY2giPjEgcG9pbnQgZGUgcmVjaGVyY2hlPC90PgoJPHQgaWQ9IlJfRmFtZSI%OjpmYW1lOjogcG9pbnRzIGRlIHByZXN0aWdlPC90PgoJPHQgaWQ9IkdfQWRkQ2xpZW50Ij5DbGllbnQgcGxhY8OpPC90PgoJPHQgaWQ9IkdfQnV5U3RhZmYiPkVtcGxvecOpIGFjaGV0w6k8L3Q%Cgk8dCBpZD0iR19JbnN0YWxsSXRlbSI%w4lxdWlwZW1lbnQgaW5zdGFsbMOpPC90PgoJPHQgaWQ9IkdfQ2hhbmdlRGVjbyI%RMOpY29yYXRpb24gbW9kaWZpw6llPC90PgoJPHQgaWQ9IkdfU3RhZmZMb2JieSI%RW1wbG95w6kgcGxhY8OpIMOgIGwnYWNjdWVpbDwvdD4KCTx0IGlkPSJHX0J1aWxkUm9vbSI%Tm91dmVsbGUgc2FsbGUgY29uc3RydWl0ZTwvdD4KCTx0IGlkPSJHX1JlbmFtZSI%Tm9tIGRlIGwnaMO0dGVsIGNoYW5nw6k8L3Q%Cgk8dCBpZD0iR19DbGllbnRQb3AiPkF0dGVuZHJlIGwnYXJyaXbDqWUgZHUgcHJvY2hhaW4gY2xpZW50ICh2b3VzIHBvdXZleiB2w6lyaWZpZXIgbCdoZXVyZSBkJ2Fycml2w6llIGRlcyBjbGllbnRzIGF1IGRlc3N1cyBkZSBsJ2VudHLDqWUgZGUgbCdow7R0ZWwpLjwvdD4KCTx0IGlkPSJHX01pZG5pZ2h0Ij5OdWl0IHBhc3PDqWU8L3Q%Cgk8dCBpZD0iR19FeHRlbmRBbnkiPkV4dGVuc2lvbiBkJ2jDtHRlbCBjb25zdHJ1aXRlPC90PgoJPHQgaWQ9IkdfRW5kQ29uc3RydWN0aW9uIj5UcmF2YXV4IHRlcm1pbsOpczwvdD4KCTx0IGlkPSJHX0xldmVsIj5UYXhlIHBhecOpZTwvdD4KCTx0IGlkPSJHX1NhdGlzZnkiPkNsaWVudCBwYXJ0aSBzYXRpc2ZhaXQgKDo6bjo6IHB0cyBvdSArKTwvdD4KCTx0IGlkPSJHX1NhdGlzZnlNYXgiPkNsaWVudCBjb21ibMOpICgxMCBwdHMpPC90PgoJPHQgaWQ9IkdfUGlja0l0ZW0iPk9iamV0IG91Ymxpw6kgcGFyIHVuIGNsaWVudDwvdD4KCTx0IGlkPSJHX0Ryb3BSZXNlYXJjaCI%UG9pbnQgZGUgcmVjaGVyY2hlIG9idGVudTwvdD4KCTx0IGlkPSJHX1VzZVJlc2VhcmNoIj5Qb2ludCBkZSByZWNoZXJjaGUgdXRpbGlzw6k8L3Q%Cgk8dCBpZD0iR19Sb29tTGV2ZWwiPkNoYW1icmUgZGUgbml2ZWF1IDo6bjo6PC90PgoJPHQgaWQ9IkdfUGxhY2VEZWNvIj5PYmpldCBkZSBkw6ljbyBpbnN0YWxsw6k8L3Q%Cgk8dCBpZD0iR19TZXJ2aWNlIj5SZW5kcmUgdW4gc2VydmljZTwvdD4KCQoJPCEtLSBPQkpFVFMgLS0%Cgk8dCBpZD0iQlVGRkVUIj5CdWZmZXQgw6Agdm9sb250w6kgfCBQb3VyIGxlcyAqZ291cm1hbmRzKiwgY2UgYnVmZmV0IGdhcmdhbnR1ZXNxdWUgc2VyYSBzeW5vbnltZSBkZSBncmFuZHMgbW9tZW50cyBkZSBib25oZXVyLiBQb3VyIGxlcyBhdXRyZXMsIMOnYSBzZXJhIGxhIGdhc3Ryby4gfCBHw6luw6hyZSBkZSBsYSAqbm91cnJpdHVyZSogZGFucyBsYSBjaGFtYnJlLjwvdD4KCTx0IGlkPSJSQURJQVRPUiI%UmFkaWF0ZXVyIHN1cnB1aXNzYW50IHwgSWwgZXN0IHRlbGxlbWVudCBwdWlzc2FudCBxdSdpbCBwb3VycmFpdCBzZXJ2aXIgw6AgY3VpcmUgdW5lIGRpbmRlLiB8IEfDqW7DqHJlIGRlIGxhICpjaGFsZXVyKiBkYW5zIGxhIGNoYW1icmUuPC90PgoJPHQgaWQ9IkZSSUVORCI%Tm91bm91cnMgZW4gcCdsdWNoZXwgSWxzIHN1Y2NvbWJlbnQgdG91cyDDoCBzb24gcmVnYXJkIHRyb3AgY2hvdXggZXQgc2EgcGV0aXRlIGZyaW1vdXNzZSB0b3V0ZSBtZXVnbm9ubmUuIEV0IGlsIGVzdCBwYXJmdW3DqSDDoCBsYSBndWltYXV2ZS58IExlcyBjbGllbnRzIHF1aSBhaW1lbnQgYXZvaXIgZHUgdm9pc2luYWdlIGFwcHLDqWNpZXJvbnQgZGUgbGUgdHJvdXZlciBkYW5zIGxldXIgY2hhbWJyZS48L3Q%Cgk8dCBpZD0iU1RJTktfQk9NQiI%TW9taWUgZGFucyBsZSBwbGFjYXJkIHwgRWxsZSBzZW50IGhvcnJpYmxlbWVudCBtYXV2YWlzIGV0IGNoYXF1ZSBqb3VyIGNlbGEgc2VtYmxlIGVtcGlyZXIuLi4gfCBHw6luw6hyZSBkZSAqbWF1dmFpc2VzIG9kZXVycyogZGFucyBsYSBjaGFtYnJlLjwvdD4KCTx0IGlkPSJIVU1JRElGSUVSIj5DbGltYXRpc2V1ciBkw6lyw6lnbMOpIHwgQ2UgY2xpbWF0aXNldXIgcmVuZCBuJ2ltcG9ydGUgcXVlbGxlIGNoYW1icmUgcGx1cyBodW1pZGUgcXUndW5lIHBpc2NpbmUuIHwgR8OpbsOocmUgZGUgKmwnaHVtaWRpdMOpKiBkYW5zIGxhIGNoYW1icmUuPC90PgoJPHQgaWQ9IkhJRklfU1lTVEVNIj5DaGHDrm5lIEhJRkkgfCBCT1VNIEJPVU0gQk9VTSAhIEJPVU0gVENISUsgQk9VTSBUQ0hJSyBCT1VNIEJPVU0gQk9VTSAhIHwgR8OpbsOocmUgZHUgKmJydWl0KiBkYW5zIGxhIGNoYW1icmUuPC90PgoJPHQgaWQ9Ik9MRF9CVUZGRVQiPkJ1ZmZldCBkJ2lsIHkgYSB1biBhbnwgQ2Ugc29udCBsZXMgcmVzdGVzIGQndW4gYnVmZmV0IGRlIG1hcmlhZ2UuIExlIHByb2Jsw6htZSBlc3QgcXVlIGNlIG1hcmlhZ2UgYSBldSBsaWV1IGwnYW5uw6llIGRlcm5pw6hyZS4gfCBHw6luw6hyZSBkZSAqbWF1dmFpc2VzIG9kZXVycyogRVQgZGUgbGEgKm5vdXJyaXR1cmUqIGRhbnMgbGEgY2hhbWJyZS48L3Q%Cgk8dCBpZD0iREoiPlJvY2tldXIgc3VyIGxlIHJldG91ciB8IENlIHJvY2tldXIgZXN0IHVuIGxvc2VyIG1haXMgaWwgYSBsZSByeXRobWUgZGFucyBsYSBwZWF1LnwgR8OpbsOocmUgZHUgKmJydWl0KiBFVCBkZSBsYSAqY2hhbGV1ciogZGFucyBsYSBjaGFtYnJlLjwvdD4KCTx0IGlkPSJQUkVTRU5UIj5DYWRlYXUgZGUgYmllbnZlbnVlIHwgVW4gZ3JvcyBjYWRlYXUgZW4gcGxhc3RpcXVlIHBvdXIgZmFpcmUgcGxhaXNpciDDoCB2b3MgdmFjaGVzIMOgIGxhaXQuIHwgTGUgY2xpZW50IHJlw6dvaXQgdW4gKmJvbnVzIGRlIHNhdGlzZmFjdGlvbiAoKzEpKiBldCBsJ29iamV0IGVzdCBhdXNzaXTDtHQgZMOpdHJ1aXQuIFZvdXMgbmUgcG91dmV6IHBhcyB1dGlsaXNlciBjZXQgb2JqZXQgc3VyIHVuIGNsaWVudCBheWFudCBkw6lqw6AgcmXDp3UgZGUgcGV0aXRlcyBhdHRlbnRpb25zLjwvdD4KCTx0IGlkPSJQUkVTRU5UX1hMIj5TdXBlciBwYWNrIGRlIGJpZW52ZW51ZXwgUXVhbmQgbGVzIHBldGl0ZXMgY2FkZWF1eCBkZSBiaWVudmVudWUgbmUgc3VmZmlzZW50IHBsdXMsIGlsIGZhdXQgc2F2b2lyIHNvcnRpciBsJ2FybWUgbG91cmRlIDogc2VydmlldHRlIGJyb2TDqWUsIHNhdm9ubmV0dGVzLCBwYXJmdW1zIGV0IHNhYyBlbiBjdWlyIGNvdXN1IG1haW4ufCBMZSBjbGllbnQgcmXDp29pdCB1biAqYm9udXMgZGUgc2F0aXNmYWN0aW9uICgrMikqIGV0IGwnb2JqZXQgZXN0IGF1c3NpdMO0dCBkw6l0cnVpdC4gVm91cyBuZSBwb3V2ZXogcGFzIHV0aWxpc2VyIGNldCBvYmpldCBzdXIgdW4gY2xpZW50IGF5YW50IGTDqWrDoCByZcOndSBkZSBwZXRpdGVzIGF0dGVudGlvbnMuPC90PgoJPHQgaWQ9IkxBQllfQ1VQQk9BUkQiPkFybW9pcmUgbGFieXJpbnRoaXF1ZSB8IENlIG1ldWJsZSBhIMOpdMOpIGNvbsOndSBwb3VyIMOqdHJlIGVmZnJveWFibGVtZW50IGNvbXBsZXhlIMOgIHV0aWxpc2VyIDogaWwgcmVnb3JnZSBkZSByZWNvaW5zIG9ic2N1cnMgZXQgZGUgdGlyb2lycyAocGx1cyBkZSAyMDApLiBPbiBmaW5pIHRvdWpvdXJzIHBhciB5IHBlcmRyZSBxdWVscXVlIGNob3NlLiB8IEF1Z21lbnRlICpmb3J0ZW1lbnQgbGVzIGNoYW5jZXMgZCdvYnRlbmlyIHVuIG9iamV0KiBhdSBkw6lwYXJ0IGR1IGNsaWVudC48L3Q%Cgk8dCBpZD0iTUFUVFJFU1MiPk1hdGVsYWxhbGEgfCBJbCBjaGFudG9ubmUgZGUgZG91Y2VzIGJlcmNldXNlcywgcHJvcG9zZSB1biBtb2RlICJtYXNzYWdlIGRlIGxhIG51cXVlIiBldCBwZXV0IG3Dqm1lIHZvdXMgc3Vzc3VyZXIgZGVzIG1vdHMgZG91eCBzaSB2b3VzIGxhbmNleiBsZSBwcm9ncmFtbWUgYWTDqXF1YXQufCBEb25uZSB1biAqYm9udXMgZGUgc2F0aXNmYWN0aW9uIGNoYXF1ZSBudWl0Ki48L3Q%Cgk8dCBpZD0iRklSRVdPUktTIj5GZXV4IGQnYXJ0aWZpY2UgfCBVbiBzcGVjdGFjbGUgaW5jcm95YWJsZSBqdXN0ZSBhdmFudCBkZSBzJ2VuZG9ybWlyICEgUGFyIGNvbnRyZSwgdm91cyBuJ2F1cmV6IHBsdXMgcXUnw6AgdG91dCByZXBlaW5kcmUgZW5zdWl0ZS4gfCBPZmZyZSB1biAqYm9udXMgZGUgc2F0aXNmYWN0aW9uIMOpbm9ybWUgbGEgcHJlbWnDqHJlIG51aXQqLCBwdWlzIGwnb2JqZXQgZXN0IGTDqXRydWl0LCAqYWluc2kgcXVlIGxhIGNoYW1icmUqLjwvdD4KCTx0IGlkPSJXQUxMRVQiPkxpdCBkZSBkaWFtYW50cyB8IFBvdXIgZmFpcmUgcGF5ZXIgcGxlaW4gcG90IHVuIGNsaWVudCwgaW1wcmVzc2lvbm5lei1sZSBhdmVjIHVuIGxpdCBkZSBkaWFtYW50cy4gfCAqR2FpbnMgYXVnbWVudMOpcyBkZSArMjUlKiBwYXIgbnVpdCBwYXNzw6llIGRhbnMgY2V0dGUgY2hhbWJyZSwgbCdvYmpldCBlc3QgZm9yY8OpbWVudCBkw6l0cnVpdCBhdSBkw6lwYXJ0IGR1IGNsaWVudC48L3Q%Cgk8dCBpZD0iUkVQQUlSIj5WaXRhY2xvdSB8IFF1ZWxxdWVzIGNsb3VzLCB1biBib24gY291cCBkZSBwZWludHVyZSBldCBkZXMgcGV0aXRzIHJhY2NvcmRzIGF1IGZldXRyZSBldCB2b3RyZSBjaGFtYnJlIHNlcmEgY29tbWUgbmV1dmUgISB8IFLDqXBhcmUgaW5zdGFudGFuw6ltZW50ICp0b3VzIGxlcyBkw6lnw6J0cyogZCd1bmUgY2hhbWJyZS48L3Q%Cgk8dCBpZD0iTU9ORVkiPlVuIHBvcnRlLW1vbm5haWV8ID8:PyB8ID8:PzwvdD4KCTx0IGlkPSJJU09MQVRJT04iPkNhaXNzb24gZCdpc29sYXRpb24gfCBQb3VyIGxlcyBjYXMgbGVzIHBsdXMgcsOpY2FsY2l0cmFudHMsIHVuZSBib25uZSBjbG9pc29uIGVuIGZvbnRlIGRvdWJsw6llIGQndW5lIG1vdXNzZSBhbnRpLVRvdXQgZGV2cmFpdCBzdWZmaXIgw6AgbGVzIG1ldHRyZSBhdSBjYWxtZS4gfCBJc29sZSB0b3RhbGVtZW50IHVuZSBjaGFtYnJlIGRlIHRvdXMgbGVzIGVmZmV0cyBlbnRyYW50cyBFVCBzb3J0YW50cyAob2RldXIsIGNoYWxldXIsIC4uLikuIEwnb2JqZXQgc2VyYSBmb3Jjw6ltZW50IGTDqXRydWl0IGF1IGTDqXBhcnQgZHUgY2xpZW50LjwvdD4KCTx0IGlkPSJSQU5EUEFJTlQiPlBvdCBkZSBwZWludHVyZXxEZSBsYSBwZWludHVyZSwgbWFpcyB2b3VzIG5lIGNob2lzaXNzZXogcGFzIGxhIGNvdWxldXIgIXxDZSBraXQgcGVybWV0IGQnYXBwbGlxdWVyIHVuZSAqcGVpbnR1cmUgZGUgY291bGV1ciBhbMOpYXRvaXJlICh2aXZlIG91IGRvdWNlKSogc3VyIGxlcyBtdXJzIGQndW4gw6l0YWdlIGF1IGNob2l4LjwvdD4KCTx0IGlkPSJSQU5EUEFJTlRXQVJNIj5Qb3QgZGUgcGVpbnR1cmUgdml2ZXxVbiBwb3QgZGUgcGVpbnR1cmUgZGUgY291bGV1ciB2aXZlLCBtYWlzIGxhcXVlbGxlID98Q2Uga2l0IHBlcm1ldCBkJ2FwcGxpcXVlciB1bmUgKnBlaW50dXJlIGRlIGNvdWxldXIgdml2ZSBhbMOpYXRvaXJlKiBzdXIgbGVzIG11cnMgZCd1biDDqXRhZ2UgYXUgY2hvaXguPC90PgoJPHQgaWQ9IlJBTkRQQUlOVENPT0wiPlBvdCBkZSBwZWludHVyZSBkb3VjZXxVbiBwb3QgZGUgcGVpbnR1cmUgZGUgY291bGV1ciBkb3VjZSwgbWFpcyBsYXF1ZWxsZSA:fENlIGtpdCBwZXJtZXQgZCdhcHBsaXF1ZXIgdW5lICpwZWludHVyZSBkZSBjb3VsZXVyIGRvdWNlIGFsw6lhdG9pcmUqIHN1ciBsZXMgbXVycyBkJ3VuIMOpdGFnZSBhdSBjaG9peC48L3Q%Cgk8dCBpZD0iUkFOREJPVFRPTSI%QmFzIGRlIG11ciBzdXJwcmlzZSB8RGVzIHBsYW5jaGVzLCBkZXMgY2xvdXMgZXQgdG91dCBsZSBuw6ljZXNzYWlyZSBwb3VyIGNoYW5nZXIgbGUgZGVzaWduIGR1IGJhcyBkZSB2b3MgbXVycyAhfENlIGtpdCBwZXJtZXQgZGUgbW9kaWZpZXIgYWzDqWF0b2lyZW1lbnQgKmxlIHN0eWxlIGR1IGJhcyBkZSBtdXIqIGQndW4gw6l0YWdlIGF1IGNob2l4LjwvdD4KCTx0IGlkPSJSQU5EVEVYVFVSRSI%UGFwaWVyIHN1cnByaXNlfERlIGdyb3Mgcm91bGVhdXggZGUgcGFwaWVyIHBvdXIgY29sbGVyIHN1ciB2b3MgbXVycy58Q2Uga2l0IHBlcm1ldCBkZSBtb2RpZmllciBhbMOpYXRvaXJlbWVudCAqbGUgbW90aWYgZHUgbXVyKiBkJ3VuIMOpdGFnZSBhdSBjaG9peC48L3Q%Cgk8dCBpZD0iUkFORERFQ08iPkTDqWNvcmF0aW9uIHN1cnByaXNlfENob3VldHRlLCB1bmUgc3VycHJpc2UgIXxMZSBjYXJ0b24gY29udGllbnQgdW4gb2JqZXQgZGUgZMOpY29yYXRpb24gYWzDqWF0b2lyZSwgw6AgaW5zdGFsbGVyIG:DuSBib24gdm91cyBzZW1ibGVyYSBkYW5zIGxlcyDDqXRhZ2VzIGRlIHZvdHJlIGjDtHRlbCAhPC90PgoJPHQgaWQ9IlJFU0VBUkNIIj5Qb2ludCBkZSByZWNoZXJjaGV8TGUgc2FjcmlmaWNlIGRlIGNsaWVudHMgZMOpc2lnbsOpcyBjb25zZW50YW50cyBhIHBlcm1pIGRlIGZhaXJlIHByb2dyZXNzZXIgbGEgc2NpZW5jZS4gVW4gcGV1LnxVdGlsaXNleiBsZXMgKlBvaW50cyBkZSByZWNoZXJjaGUqIGRhbnMgbGEgc2VjdGlvbiAqTGFib3JhdG9pcmUqIGR1IHNpdGUgITwvdD4KCTx0IGlkPSJSRVNFQVJDSF9HT0xEIj5GaW9sZSBkJ29yfExlIHNhY3JpZmljZSBkZSBjbGllbnRzIGTDqXNpZ27DqXMgY29uc2VudGFudHMgYSBwZXJtaSBkJ2FjY3Jvw650cmUgdm90cmUgZm9ydHVuZS58Pz8:PC90PgoJPHQgaWQ9IlNob3BQYWNrIj5DZSBraXQgY29udGllbnQgKnVuIG9iamV0IGRlIGNoYXF1ZSBkZSBsYSBjYXTDqWdvcmllIMKrICUgwrsqLiBTb24gcHJpeCBlc3QgcGx1cyBhdmFudGFnZXV4IHF1ZSBsJ2FjaGF0IHPDqXBhcsOpIGRlIGNoYXF1ZSBvYmpldC48L3Q%CgkKCTx0IGlkPSJEZWNvUGxhbnRTbWFsbCI%cGV0aXRlIHBsYW50ZSBlbiBwb3QgYml6YXJyZTwvdD4KCTx0IGlkPSJEZWNvUGxhbnRMYXJnZSI%Z3JhbmRlIHBsYW50ZSBlbmNvbWJyYW50ZTwvdD4KCTx0IGlkPSJEZWNvUGFpbnRTbWFsbCI%cGV0aXQgdGFibGVhdSBkZSBtYcOudHJlPC90PgoJPHQgaWQ9IkRlY29MaWdodCI%bHVtaW5haXJlIGNsYXNzaWV1eDwvdD4KCTx0IGlkPSJEZWNvRnVybml0dXJlIj5tZXVibGUgcnVzdGlxdWUgZCdhdmFudC1ndWVycmU8L3Q%Cgk8dCBpZD0iRGVjb1NvZmEiPmNhbmFww6kgbW9lbGxldXggZXQgY29uZm9ydGFibGU8L3Q%CgkKCTx0IGlkPSJUUl9OT05FIj5FbXBsYWNlbWVudCBsaWJyZSBwb3VyIHVuZSBwacOoY2V8VW4gYmVsIGVzcGFjZSB2aWRlIHF1ZSB2b3VzIG5lIHRhcmRlcmV6IHNhbnMgZG91dGUgcGFzIMOgIGNvbWJsZXIuLi58VXRpbGlzZXogY2V0IGVtcGxhY2VtZW50IGxpYnJlIHBvdXIgY29uc3RydWlyZSB1bmUgKm5vdXZlbGxlIHBpw6hjZSouPC90PgoJPHQgaWQ9IlRSX0JFRFJPT00iPkNoYW1icmV8TGVzIGNsaWVudHMgc29udCB2cmFpbWVudCB0YXRpbGxvbnMgOiBpbHMgcmVmdXNlbnQgZGUgZG9ybWlyIMOgIG3Dqm1lIGxlIHNvbCBkYW5zIGxlIGNvdWxvaXIuLi58VW5lIGNoYW1icmUgcGV1dCAqaMOpYmVyZ2VyIHVuIG5vdXZlYXUgY2xpZW50Ki48L3Q%Cgk8dCBpZD0iVFJfTE9CQlkiPkFjY3VlaWx8VW4gYmVhdSBidXJlYXUgZXQgdW4gcGFubmVhdSBkZSBjbMOpcyAoZmFjdGljZXMsIGJpZW4gZW50ZW5kdSkgcG91ciBmYWlyZSBwcm8ufFBsYWNleiBkZXMgZW1wbG95w6lzIGF1IGJ1cmVhdSBkJ2FjY3VlaWwgcG91ciBhY2PDqWzDqXJlciBsJ2Fycml2w6llIGRlcyBwcm9jaGFpbnMgY2xpZW50cy48L3Q%Cgk8dCBpZD0iVFJfTE9CQllfU0xPVCI%RW1wbGFjZW1lbnQgbGlicmUgcG91ciB1biBub3V2ZWF1IGJ1cmVhdSBkJ2FjY3VlaWx8UG91ciBsJ2luc3RhbnQsIGMnZXN0IGzDoCBxdWUgdm9zIGNsaWVudHMgcG9pcmVhdXRlbnQufFZvdXMgcG91dmV6IGLDonRpciB1biAqYnVyZWF1IGQnYWNjdWVpbCogc3VwcGzDqW1lbnRhaXJlIGRhbnMgY2V0IGVtcGxhY2VtZW50LjwvdD4KCTx0IGlkPSJUUl9SRVNUQVVSQU5UIj5SZXN0YXVyYW50IGFzdHJvbm9taXF1ZXxJbCBuJ2EgZCdhc3Ryb25vbWlxdWUgcXVlIHNvbiBwcml4LnxMZXMgY2xpZW50cyBxdWkgYXBwcsOpY2llbnQgKmxhIG5vdXJyaXR1cmUqIHBvdXJyb250IGFsbGVyIHkgZMOpcGVuc2VyIGxldXIgYXJnZW50LjwvdD4KCTx0IGlkPSJUUl9CSU4iPlZpZGUtT3JkdXJlfFRvdXQgbGUgc2VjcmV0IHLDqXNpZGUgZGFucyBsZSBmYWl0IHF1J29uIHkgamV0dGUgdG91dCwgbWFpcyBxdSdvbiBuZSBsZSB2aWRlIGphbWFpcy58TGVzIGNsaWVudHMgcXVpIGFwcHLDqWNpZW50ICpsZXMgbWF1dmFpc2VzIG9kZXVycyogcG91cnJvbnQgYWxsZXIgeSBkw6lwZW5zZXIgbGV1ciBhcmdlbnQuPC90PgoJPHQgaWQ9IlRSX0RJU0NPIj5NYWN1bWJhecOpecOpfFBlcnNvbm5lIG5lIHMnZW50ZW5kIHBhcmxlciBldCBjZWxhIGNvbnZpZW50IMOgIHRvdXQgbGUgbW9uZGUufExlcyBjbGllbnRzIHF1aSBhcHByw6ljaWVudCAqbGUgYnJ1aXQqIHBvdXJyb250IGFsbGVyIHkgZMOpcGVuc2VyIGxldXIgYXJnZW50LjwvdD4KCTx0IGlkPSJUUl9GVVJOQUNFIj5DcsOpbWF0b2ZvdXJ8Qydlc3QgY29tbWUgdW4gZm91ciBweXJvbGlzZSwgbWFpcyBhdmVjIGRlcyBjaGFpc2VzIGRlZGFucy58TGVzIGNsaWVudHMgcXVpIGFwcHLDqWNpZW50ICpsYSBjaGFsZXVyKiBwb3Vycm9udCBhbGxlciB5IGTDqXBlbnNlciBsZXVyIGFyZ2VudC48L3Q%Cgk8dCBpZD0iVFJfUE9PTCI%Uml2acOocmUgc2F1dmFnZXxMJ2VhdSBkZSBjZXR0ZSBhdHRyYWN0aW9uIMOgIHN1Y2PDqHMgYSDDqXTDqSByZW5kdWUgZGV1eCBmb2lzIHBsdXMgaHVtaWRlIGdyYWNlIMOgIGwnYWpvdXQgZGUgbWljcm8tZ291dHRlcyBhdXRvdXIgZGUgY2hhcXVlIGdvdXR0ZSBkJ2VhdS58TGVzIGNsaWVudHMgcXVpIGFwcHLDqWNpZW50ICpsJ2h1bWlkaXTDqSogcG91cnJvbnQgYWxsZXIgeSBkw6lwZW5zZXIgbGV1ciBhcmdlbnQuPC90PgoJCgk8dCBpZD0iVFJfU0VSVl9XQVNIIj5TYXZvdW5ldCd8VW4gbW9kw6hsZSBwZXJmb3JtYW50IGRlIGxhdmUtbGluZ2UgcXVpLCBlbiBwbHVzIGRlIGxhdmVyIGxlIGxpbmdlLCBlc3QgY2FwYWJsZSBkZSB0cmllciBsZXMgY291bGV1cnMsIHPDqWNoZXIsIHJlcGFzc2VyIGV0IHBsaWVyLnxQZXJtZXQgZGUgbmV0dG95ZXIgbGUgbGluZ2UgZGVzIGNsaWVudHMgcXVpIGxlIGRlbWFuZGVudC48L3Q%Cgk8dCBpZD0iVFJfU0VSVl9TSE9FIj5MdXN0cm8tcG9tcGVzfFVuZSBjaXJldXNlIGNhcGFibGUgZGUgbmV0dG95ZXIgZXQgZMOpc2luZmVjdGVyIGVuIHByb2ZvbmRldXIgbidpbXBvcnRlIHF1ZWxsZSBwYWlyZSBkZSBjaGF1c3N1cmVzLnxQZXJtZXQgZGUgbmV0dG95ZXIgbGVzIGNoYXVzc3VyZXMgZGVzIGNsaWVudHMgcXVpIGxlIGRlbWFuZGVudC48L3Q%Cgk8dCBpZD0iVFJfU0VSVl9BTENPT0wiPlBvaXZyb21hdGlxdWV8VW4gZGlzdHJpYnV0ZXVyIGRlIHNwaXJpdHVldXggY29ubmVjdMOpIMOgIGRlIGdyYW5kZXMgY3V2ZXMgw6AgZXNzZW5jZSBwYXIgdW4gcsOpc2VhdSBkZSB0dXlhdXRlcmllIGNvbXBsZXhlLiBCaWVuIHPDu3IsIG9mZmljaWVsbGVtZW50LCBjJ2VzdCBkdSBjaGFtcGFnbmUufFBlcm1ldCBkZSBmb3VybmlyIGRlcyBib2lzc29ucyBhdXggY2xpZW50cyBxdWkgbGUgZGVtYW5kZW50LjwvdD4KCTx0IGlkPSJUUl9TRVJWX0ZSSURHRSI%Q2FzY2FkYWJvdWZ8TGEgc29sdXRpb24gbW9kZXJuZSDDoCB1bmUgcHJvYmzDqG1hdGlxdWUgdmllaWxsZSBjb21tZSBsZSBtb25kZSA6IGxlIGZyaWdvIHZpZGUuIFNww6ljaWFsZW1lbnQgY2FsaWJyw6kgcG91ciBzYXRpc2ZhaXJlIGxlcyBiZXNvaW5zIGRlcyBtb25zdHJlcywgaWwgZm91cm5pLCBlbiBxdWVscXVlcyBtaW51dGVzLCBkZSBxdW9pIGZhaXJlIGRlcyBhcMOpcm9zIHBlbmRhbnQgcGx1c2lldXJzIGFubsOpZXMufFBlcm1ldCBkZSByZW1wbGlyIGxlIGZyaWdvIGRlcyBjbGllbnRzIHF1aSBsZSBkZW1hbmRlbnQuPC90PgoJCgk8dCBpZD0iVFJfTEFCIj5JbnN0aXR1dCBkdSBib25oZXVyfFBvdXIgbWlldXggY29ubmHDrnRyZSB2b3MgZnV0dXJzIGNsaWVudHMsIGxlIG1pZXV4IHJlc3RlIGVuY29yZSBkJ8OpdHVkaWVyIGxlcyBhY3R1ZWxzIGVuIGxlcyBkw6ljb3VwYW50IGVuIHBldGl0cyBtb3JjZWF1eC58UGVybWV0IGRlIGdhZ25lciBkZXMgKlBvaW50cyBkZSBSZWNoZXJjaGUqIGVuIHNhY3JpZmlhbnQgZGVzIGNsaWVudHMuPC90PgoJCjwvbGFuZz4KCg"},{ name : "texts", data : "s25894:bW9uc3Rlck5hbWUKCSVNRl9GSVJFJQoJJU1GX0ZSQU5LJQoJJU1GX0FRVUElCgklTUZfQkxPQiUKCSVNRl9HSE9TVCUKCSVNRl9TTSUKCSVNRl9CT01CJQoJJU1GX1ZFR0VUQUwlCgklTUZfQlVTSU5FU1MlCgklTUZfWk9NQklFJQoJCk1GX0ZJUkUKCVB5cm8lc3VmJQoJRmxhbWUlc3VmJQoJQ2hhdSVzdWYlCglBcmRlbnRvJXN1ZiUKCU5hcGFsJXN1ZiUKCUZsYW1ib2klc3VmJQoJT3JpZmxhJXN1ZiUKCUluZmxhJXN1ZiUKCVZvbGNhJXN1ZiUKCUNvbWJ1JXN1ZiUKCUNoYXJibyVzdWYlCglDaGF1JXN1ZiUKCU3DqXRoYSVzdWYlCglUb3VyYm8lc3VmJQoJCk1GX0ZSQU5LCglGcmFua2VuJXN1ZiUKCUFib21pbmElc3VmJQoJTGFpZGUlc3VmJQoJSGlkZG8lc3VmJQoJQml6YXJvJXN1ZiUKCU9zdHJvJXN1ZiUKCU1vbnN0cnUlc3VmJQoJRMOpZ3VldSVzdWYlCglIb3JyaSVzdWYlCgkKCQpNRl9BUVVBCglQbG91Zmklc3VmJQoJU2F1bW8lc3VmJQoJUG9pc3NvJXN1ZiUKCUFtcGhpJXN1ZiUKCUFxdWElc3VmJQoJUGFuw6klc3VmJQoJTWFyw6klc3VmJQoJQ29saW5hJXN1ZiUKCVRydWl0byVzdWYlCglUb3VydG8lc3VmJQoJRmxvdGklc3VmJQoJTmF1dGklc3VmJQoJQWxndWUlc3VmJQoJCk1GX0JMT0IKCUJsb2JvJXN1ZiUKCVZpc3F1byVzdWYlCglGbGVnbWElc3VmJQoJR2x1byVzdWYlCglHbHV0aSVzdWYlCglDb3JybyVzdWYlCglDb2wlc3VmJQoJQW1pZG8lc3VmJQoJUGF0YSVzdWYlCglHw6lsaSVzdWYlCglHw6lsYXRpJXN1ZiUKCQpNRl9HSE9TVAoJRWN0byVzdWYlCglGYW50byVzdWYlCglTcGVjdHJhJXN1ZiUKCVBoYW50YXMlc3VmJQoJR2hvc3RvJXN1ZiUKCVNwaXJpJXN1ZiUKCVBvbHRlciVzdWYlCglJbW1hJXN1ZiUKCVBhcmElc3VmJQoJUGFuZMOpbW8lc3VmJQoJQmV0aGzDqSVzdWYlCglBbWl0eSVzdWYlCglTaHViJXN1ZiUKCVlvZ2glc3VmJQoJQ3RodSVzdWYlCgkKTUZfU00KCVNhZGlzJXN1ZiUKCU1hem8lc3VmJQoJRnVyaSVzdWYlCglUeXJhJXN1ZiUKCVBlcnZpJXN1ZiUKCVZpY2lhJXN1ZiUKCUNydcOpJXN1ZiUKCVNhZG8lc3VmJQoJQ29sw6lyaSVzdWYlCglDb3Vyb3Ulc3VmJQoJSGFpbmElc3VmJQoJSXJpdGElc3VmJQoJU291cG8lc3VmJQoJRm91ZHJvJXN1ZiUKCUFkcsOpbmElc3VmJQoJCk1GX0JPTUIKCUJvdW0lc3VmJQoJQm9tYmElc3VmJQoJRXhwbG8lc3VmJQoJTml0cm8lc3VmJQoJR2x5Y8OpJXN1ZiUKCUR5bmElc3VmJQoJUG91ZHJhJXN1ZiUKCUTDqXRvbmElc3VmJQoJRnVsbWklc3VmJQoJQmxhc3RlJXN1ZiUKCURlc3RydSVzdWYlCglDYXRhJXN1ZiUKCUTDqXZhc3RvJXN1ZiUKCQpNRl9WRUdFVEFMCglGbG9ydSVzdWYlCglCYW1ib3Ulc3VmJQoJSGVyYmElc3VmJQoJTMOpZ3Ulc3VmJQoJQXJibyVzdWYlCglWw6lnw6klc3VmJQoJQ2FjdHUlc3VmJQoJRXVjYWx5JXN1ZiUKCUxpYW5pJXN1ZiUKCVBsYW50YSVzdWYlCglQb3RvJXN1ZiUKCUJyb3Vzc2Elc3VmJQoJCk1GX0JVU0lORVNTCglGcmlrb3Ulc3VmJQoJRXVybyVzdWYlCglHcmlzYmklc3VmJQoJQml6JXN1ZiUKCUJvdXJzaSVzdWYlCglDYXBpdGElc3VmJQoJRmluYW4lc3VmJQoJRm9ydHUlc3VmJQoJTHV4dSVzdWYlCglQYWN0byVzdWYlCglUcsOpc28lc3VmJQoJUmljaGklc3VmJQoJTW9uw6klc3VmJQoJRXVybyVzdWYlCgkKTUZfR0lGVAoJLS0KCQpNRl9CQVNJQwoJU29yY2Ulc3VmJQoJU29ydGklc3VmJQoJTWFsw6lmaSVzdWYlCglNYWzDqSVzdWYlCglNw6lmaXMlc3VmJQoJTWF1ZGklc3VmJQoJTWFnaSVzdWYlCglEaXZpbmElc3VmJQoJQ2lyY8OpJXN1ZiUKCVN0cnklc3VmJQoJUGVudGElc3VmJQoJUGFnYSVzdWYlCglTYWJiYSVzdWYlCglNYW5kcmElc3VmJQoJCk1GX1pPTUJJRQoJTW9yJXN1ZiUKCUNhZGElc3VmJQoJWm9tYmklc3VmJQoJTW9taSVzdWYlCglOw6ljcm8lc3VmJQoJTW9yYmklc3VmJQoJUHV0csOpJXN1ZiUKCVB1dHJpJXN1ZiUKCVBvdXJyaSVzdWYlCglWw6lybyVzdWYlCglGcmVsYSVzdWYlCglGw6l0aSVzdWYlCglQZXN0aSVzdWYlCglQdXJ1JXN1ZiUKCQpNRl9GTFlJTkcKCVZvbCVzdWYlCglWb2xkZSVzdWYlCglDaWVsZSVzdWYlCglBw6lybyVzdWYlCglMw6l2aSVzdWYlCglEw6ltbyVzdWYlCglEaWFibyVzdWYlCglIeXBubyVzdWYlCglOZWtvJXN1ZiUKCU5ldXJvJXN1ZiUKCURyYWdvJXN1ZiUKCVNhdGElc3VmJQoJQW5nZSVzdWYlCglNw6lwaGklc3VmJQoJTWlub3Ulc3VmJQoJRsOpbGklc3VmJQoJTWlnbm8lc3VmJQoJRmF1dmklc3VmJQoJCnN1ZgoJZ3JvCglsZXVyCglmaXF1ZQoJdG9uCglwb24KCWtpbgoJbG8KCWxldHRlCgluZXNzCgluZXR0ZQoJbW91Cglkb3UKCWJvdWgKCXJpbmUKCWZpbgoJbm9sCgl6b24KCXplCglib24KCXF1aQoJZmxvdXAKCW1vdXNzCglwb3VmCglyb2xlCglwb2lsCglub3plCgliaWQKCWJsdXJwCgl2aWUKCW5vdXgKCWd1cwoJeW90YQoJClRISVNfQ0xJRU5UCglDZSBjbGllbnQKCUNlIGNsaWVudAoJQ2UgbW9uc3RyZQoJQ2UgbW9uc3RyZQoJQ2UgbW9uc3RyZQoJClNQUkVBRF9GSVJFCglzZW1ibGUgZMOpZ2FnZXIgw6lub3JtZW1lbnQgZGUgY2hhbGV1ci4KCWVzdCBjaGF1ZCBjb21tZSBsYSBicmFpc2UuCglkw6lnYWdlIHVuZSBjaGFsZXVyIGludGVuc2UuCgljaGF1ZmZlIHRvdXRlcyBsZXMgcGnDqGNlcyBhdXRvdXIgZGUgbHVpLgoJZXN0IHZlbmRldXIgZGUgcmFkaWF0ZXVycyBzdXJjaGF1ZmZhbnRzLgoJZMOpZ2FnZSB1bmUgY2hhbGV1ciBpbnNvdXRlbmFibGUuCglpcnJhZGllIHVuZSBjaGFsZXVyIHRlcnJpYmxlLgoJClNQUkVBRF9XQVRFUgoJdmVuZCAlV0VUX0lURU1TJS4KCXNhdXJhaXQgZmFpcmUgdG9tYmVyIGxhIHBsdWllICEKCWTDqWdvdWxpbmUgZW4gcGVybWFuZW5jZS4KCWVzdCB0b3Vqb3VycyBlbnRvdXLDqSBkJ3VuZSBicnVtZSBodW1pZGUuCgltb3VpbGxlIHRvdXQgY2UgcXUnaWwgYXBwcm9jaGUuCglkw6lnYWdlIGJlYXVjb3VwIGQnaHVtaWRpdMOpLgoJZW52b2llIGRlIGwnZWF1IHBhcnRvdXQuCldFVF9JVEVNUwoJZGVzIGJydW1pc2F0ZXVycyB0csOocyBwdWlzc2FudHMKCWRlcyBkb3VjaGVzIGRlIGphcmRpbgoJZGVzIGpldHMgZCdlYXUKCWRlcyBib21iZXMgw6AgZWF1CglkZXMgYXJyb3NldXJzIGF1dG9tYXRpcXVlcwoJClNQUkVBRF9PRE9SCgllc3QgdW4gc3DDqWNpYWxpc3RlIGRlcyB2aWV1eCBmcm9tYWdlcyBww6lyaW3DqXMuCglwb3J0ZSAlRGlydHlDbG90aCUuCgluZSBzZSBzZXJhaXQgamFtYWlzIGxhdsOpLgoJZMOpZ2FnZSB1bmUgb2RldXIgaW5mw6JtZS4KCXNlbnQgJVN0aW5reVRoaW5nJS4KCWTDqWdhZ2UgdW4gZnVtZXQuLi4gw6l0cmFuZ2UuCglzZW50IGxlIGNhZGF2cmUuCglwdWUgaG9ycmlibGVtZW50LgpEaXJ0eUNsb3RoCglkZXMgc2xpcHMgbW9pc2lzCglkZXMgY291Y2hlcyB1c2Fnw6llcwoJdW4gY29sbGllciBkJ29ldWZzIHBvdXJyaXMKCWR1IGTDqW8gw6AgbCdhaWwKU3Rpbmt5VGhpbmcKCWxlIHJhdCBtb3J0CglsYSBjaGFyb2duZQoJbGVzIMOpZ2:Du3RzCglsZSBjYWRhdnJlCglsYSB2aWFuZGUgZmFpc2FuZMOpZQoJbGUganVzIGRlIHBvdWJlbGxlCgkKU1BSRUFEX0ZPT0QKCWRpc3RyaWJ1ZSBwbGVpbiBkZSAlRm9vZCUgw6AgdG91dCBsZSBtb25kZS4KCXNlIHByb23DqG5lIGF2ZWMgc2EgcsOpc2VydmUgZGUgJUZvb2QlLgoJYWltZSBmb3JjZXIgdG91dCBsZSBtb25kZSDDoCBtYW5nZXIgcGxlaW4gZGUgJUZvb2QlLgoJcGFydGFnZSB2b2xvbnRpZXIgc29uIHN0b2NrIGRlICVGb29kJSBhdmVjIGxlcyBhdXRyZXMuCkZvb2QKCWphbWJvbgoJYm9uYm9ucwoJc3VjcmVyaWVzCgljaGFyY3V0ZXJpZQoJYmlzY3VpdHMKCWNob2NvbGF0cwoJbMOpZ3VtZXMKCWZydWl0cyBiaXphcnJlcwoJY2hhbWFsbG93cwoJdHJhbmNoZXMgZGUgcsO0dGkKCXDDonTDqXMgZW4gY3JvdXRlCglwYXJ0cyBkZSBwaXp6YXMKCQpTUFJFQURfTk9JU0UKCWNoYW50ZSB0b3V0ZXMgbGVzIGhldXJlcyDDoCB0dWUtdMOqdGUuCglhdXJhaXQgbWFucXXDqSB1bmUgdm9jYXRpb24gZGUgY2hhbnRldXIgZCdvcMOpcmEuCglkYW5zZSAlRGFuY2UlICVEYW5jZUV4dHJhJS4KCWpvdWUgJUlOU1RSVU1FTlQlIHRyw6hzIHRyw6hzIHNvdXZlbnQuCgllc3QgYmF0dGV1ciBkYW5zIHVuIGdyb3VwZSBkZSAlTXVzaWMlLgoJam91ZSAlSU5TVFJVTUVOVCUgw6AgdG91dGVzIGhldXJlcy4KCXMnZW50cmHDrm5lIHF1b3RpZGllbm5lbWVudCBwb3VyIGRldmVuaXIgREouCk11c2ljCgloYXJkLXJvY2sKCWhhcmQtY29yZQoJJUhhcmRraW5kJSBtZXRhbAoJJUhhcmRraW5kJSBtZXRhbApIYXJka2luZAoJaGVhdnkKCWhhcmQKCXRocmFzaAoJYmxhY2sKCWRhcmsKCWVtbwoJZGVhdGgKRGFuY2UKCWRlcyBjbGFxdWV0dGVzCglsYSBwb2xrYQoJbGUgdGFuZ28KCWxlIHJvY2sgYWNyb2JhdGlxdWUKCWxhIHRlY2t0b25pawpEYW5jZUV4dHJhCglhdmVjIGRlcyBib3R0ZXMgZW4gZm9udGUKCWF2ZWMgZGVzIHNlbWVsbGVzIMOgIGNyYW1wb25zCgllbiBodXJsYW50IMOgIGNoYXF1ZSBwYXMKCWVuIGNoYW50YW50IMOgIHR1ZS10w6p0ZQoJZW4gam91YW50ICVJTlNUUlVNRU5UJQpJTlNUUlVNRU5UCglkZSBsYSB0cm9tcGV0dGUKCWR1IHRyb21ib25lCglkZSBsYSBndWl0YXJlIMOpbGVjdHJpcXVlCglkZSBsYSBiYXR0ZXJpZQoJZHUgZGlkamVyaWRvbwoJZHUgdGFtdGFtCglkZSBsYSBndWl0YXJlIMOpbGVjdHJpcXVlCglkZSBsJ29yZ3VlIGQnw6lnbGlzZQoJZGUgbGEgY29ybmVtdXNlCglkZSBsJ2FjY29yZMOpb24KCgkKQ0xJRU5UX0xJS0VTCglpbCBhaW1lCglpbCBhaW1lIGJpZW4KCWlsIGFkb3JlCgpBTkQKCWV0CgkKTElLRV9GSVJFCglxdWFuZCBpbCBmYWl0IHZyYWltZW50IGNoYXVkCglsZXMgZ3Jvc3NlcyBjaGFsZXVycwoJbGEgY2FuaWN1bGUKCkxJS0VfV0FURVIKCWwnaHVtaWRpdMOpCglsJ2VhdQoKTElLRV9GT09ECglsYSBib25uZSBib3VmZmUKCWxhIG5vdXJyaXR1cmUKCkxJS0VfT0RPUgoJcXVhbmQgw6dhIHNlbnQgJVN0aW5reVRoaW5nJQoJbG9yc3F1ZSDDp2Egc2VudCAlU3Rpbmt5VGhpbmclCglsZXMgb2RldXJzIG5hdXPDqWFib25kZXMKCWxlcyBvZGV1cnMgZGUgcmF0IG1vcnQKCkxJS0VfTk9JU0UKCWxlIGJydWl0CglsZSB2YWNhcm1lCglxdWFuZCBjJ2VzdCBicnV5YW50CgpMSUtFX05FSUdIQk9SCgklTmVpZ2hib3IlCk5laWdoYm9yCglhdm9pciBkZXMgdm9pc2lucyAoYXV0b3VyIGRlIGx1aSkKCXF1YW5kIGlsIHkgYSBkdSBtb25kZSBhdXRvdXIgZGUgbHVpCglsYSBwcsOpc2VuY2UgZGUgdm9pc2lucyAoYXV0b3VyIGRlIGx1aSkKCQoKQ0xJRU5UX0RJU0xJS0VTX1RSQU5TSVRJT04KCSwgbWFpcwoKQ0xJRU5UX0RJU0xJS0VTCglpbCBkw6l0ZXN0ZQoJaWwgbidhaW1lIHBhcwoJaWwgbmUgc3VwcG9ydGUgcGFzCglpbCBuZSB0b2zDqHJlIHBhcwoJaWwgbidhaW1lIHZyYWltZW50IHBhcwoKRElTTElLRV9GSVJFCglsYSBjaGFsZXVyCglsYSBjYW5pY3VsZQoJCkRJU0xJS0VfV0FURVIKCWwnaHVtaWRpdMOpCglsJ2VhdQoJCkRJU0xJS0VfRk9PRAoJbGEgbm91cnJpdHVyZQoJCkRJU0xJS0VfT0RPUgoJbGVzIG1hdXZhaXNlcyBvZGV1cnMKCQpESVNMSUtFX05PSVNFCglsZXMgYnJ1aXRzCgkKRElTTElLRV9ORUlHSEJPUgoJJU5laWdoYm9yJQoKSGVsbG8KCUJvbmpvdXIgIQoJQm9uam91ci4KCUJvbmpvdXIuCglCb25qb3VyLgoJU2FsdXQuCglTYWx1dC4KCUhleSAhCglDb3Vjb3UgIQoJQmllbiBsZSBib25qb3VyICEKCUNvb2wsIHVuIGjDtHRlbC4KCUplIHZldXggdW5lIGNoYW1icmUuCglGYXV0IGZhaXJlIGxhIHF1ZXVlID8KCUlsIHkgYSBkZSBsJ2F0dGVudGUgPwoJWSBhIGxhIHF1ZXVlID8KCVkgYSBxdWVscXUndW4gPwoJQ2hhbWJyZS4gTWFpbnRlbmFudC4KCQpDbGllbnRDbGlja1JlcGx5CglBaCwgYydlc3QgcGFzIHRyb3AgdMO0dC4KCU1hIGNoYW1icmUgZXN0IHByw6p0ZSA:CglBaCBlbmZpbi4KCUhtbSA:CglPdWkgPwoJQWggIQoJSmUgZG9ycyBvw7kgPwoJRW5maW4gb24gcydvY2N1cGUgZGUgbW9pICEKCVBhcyB0cm9wIHTDtHQuCglPw7kgZXN0IG1hIGNoYW1icmUgPwoJQ29uZHVpc2V6LW1vaSDDoCBtYSBjaGFtYnJlLgoJTGUgbGl0IGVzdCBmYWl0ID8KCUMnZXN0IHBhciBvw7kgPwoJRWxsZSB2aWVudCBjZXR0ZSBjaGFtYnJlID8KCUJvbiwgZXQgbWEgY2hhbWJyZSA:CglVbiBwZXUgbGVudCBsZSBzZXJ2aWNlLi4uCglKJ2FpIGZhaWxsaSBhdHRlbmRyZS4KCUFoICEgRU5GSU4gIQoKUm9vbUNsaWNrUmVwbHkKCU91aSA:CglRdSd5IGEtdC1pbCA:CglDJ2VzdCDDoCBxdWVsIHN1amV0ID8KCUhtbSA:CglWb3VzIHZvdWxleiBxdW9pID8KCUMnZXN0IHBvdXIgcXVvaSA:CglPdWksIGVudHJleiA:CglPdWksIGMnZXN0IG91dmVydC4KCUlsIHkgYSB1biBwcm9ibMOobWUgPwoJVW4gcHJvYmzDqG1lID8KCVVuIHNvdWNpID8KCkNsaWVudFRoaW5rR29vZAoJUGFzIG1hbCAldGhpc1BsYWNlJS4uLgoJSidhaW1lIGJpZW4gJXRoaXNQbGFjZSUuCglKZSBtZSBwbGFpcyBiaWVuIGljaSAhCglDJ2VzdCBjb25mb3J0YWJsZS4uLgoJU3VwZXIgbGUgbGl0ICEKCUonYWkgYmllbiBmYWl0IGRlIGRvcm1pciBpY2kuCglDaG91ZXR0ZSAldGhpc1BsYWNlJS4uLgoJSmUgc2VucyBxdWUgamUgdmFpcyBiaWVuIGRvcm1pci4KCUfDqW5pYWxlIGxhIGNoYW1icmUgIQoJQydlc3QgdG9wICEKCVRvdXQgZXN0IG5pY2tlbC4KCUhvcCwgamUgcGlxdWUgdW5lIHNhdm9ubmV0dGUuLi4KCVdhaG91LCBtb24gbm9tIGVzdCBicm9kw6kgc3VyIGxlcyBkcmFwcyAhCglUcm9wIGJpZW4gJXRoaXNQbGFjZSUuLi4KCVF1ZWxsZSBjbGFzc2UsICV0aGlzUGxhY2UlLi4uCglRdWVsbGUgY2hhbWJyZSAhCglWcmFpbWVudCBiaWVuICV0aGlzUGxhY2UlLi4uCglKJ2Fkb3JlIGxlIHBhcGllciBwZWludC4KCU9oICVob3RlbEdhZGdldCUgIQoJTW9ydGVsLCAlaG90ZWxHYWRnZXQlICEKCVRyb3AgYmllbiwgJWhvdGVsR2FkZ2V0JS4uLgoJU3VwZXIsIHkgYSBtw6ptZSAlaG90ZWxHYWRnZXQlICEKCVkgYSAlaG90ZWxHYWRnZXQlICEgU3VwZXIgIQoJQ2hvdWV0dGUsICVob3RlbEdhZGdldCUuLi4KCSVob3RlbEdhZGdldCUsIGonYWRvcmUgIQoJQ29vbCAhCgkKQ2xpZW50SW5MYWIKCU91aSwgYm9uam91ciBkb2N0ZXVyID8KCUNhIG5lIHJlc3NlbWJsZSBwYXMgw6AgdW5lIGNoYW1icmUuCglKZSBkb2lzIG0nYWxsb25nZXIgaWNpID8KCUMnZXN0IHBvdXIgcXVvaSwgJVRoaXNMYWJUb29sJSA:CglFdWguLi4gUXVpIHNvbnQgY2VzIGdlbnMgPwoJSGVpbiA:IFF1ZWxzICJhbnTDqWPDqWRlbnRzIG3DqWRpY2F1eCIgPwoJRXVoLi4uIE1haXMgbGFjaGV6LW1vaSAhCglWb3VzIGFsbGV6IGZhaXJlIFFVT0kgYXZlYyAlVGhpc0xhYlRvb2wlID8KCVZvdXMgYWxsZXogbWV0dHJlICVUaGlzTGFiVG9vbCUuLi4gb8O5IMOnYSAhPwoJUXVvaSA:IFF1ZWxsZSBhbmVzdGjDqXNpZSA:CgkKVGhpc0xhYlRvb2wKCWNldHRlIGFpZ3VpbGxlCgljZXR0ZSBzY2llCgljZSBzY2FscGVsCgljZXR0ZSBzZXJpbmd1ZQoJY2V0dGUgcGVyw6dldXNlCgp0aGlzUGxhY2UKCWNldCBow7R0ZWwKCWNldCBow7R0ZWwKCWNldHRlIGNoYW1icmUKCWNldHRlIHBpYXVsZQoJY2V0IGVuZHJvaXQKCQpob3RlbEdhZGdldAoJdW4gZmF1dGV1aWwgbWFzc2FudAoJdW5lIHTDqWzDqSBwbGFzbWEKCXVuIG1pbmktYmFyCgl1biBiaWxsYXJkCgl1biBqYWN1enppCgl1biBtYXRlbGFzIMOgIGVhdQoJdW5lIERyZWFtR2FzcAoJZGVzIGJvbmJvbnMKCXVuIHRvYm9nZ2FuCgl1biB0cmFtcG9saW5lCgl1biBmbGlwcGVyCglkZXMgYmlzY3VpdHMgYXDDqXJvCgl1bmUgcGlzdGUgZGUgZGFuc2UKCXVuIGJhaW4gw6AgcmVtb3VzCgl1biB2YXNlIE1pbmcKCWxhIEpvY29uZGUKCXVuZSBiaWJsaW90aMOocXVlCgl1biBjb3VydCBkZSB0ZW5uaXMKCXVuIHRlcnJhaW4gZGUgZm9vdAoJdW5lIGZvbnRhaW5lCgl1bmUgY2FzY2FkZSBkZSBzb2RhCgl1biBqYXJkaW4gemVuCgl1bmUgdGjDqWnDqHJlCglkdSBjYWbDqSBNb3VzcHJlc3NvdQoJdW4gbWluaS1nb2xmCgkKQ2xpZW50VGhpbmtOZXV0cmFsCglNb3VhaXMuCglTYW5zIHBsdXMsICV0aGlzUGxhY2UlLgoJQm9mLgoJQm9uLCBvaywgaidhaSB2dSBwaXJlLi4uCglWb3VzIG4nYXZleiBwYXMgbWlldXggPwoJQydlc3Qgdm90cmUgbWVpbGxldXJlIGNoYW1icmUgPwoJSmUgZG9pcyB2cmFpbWVudCBkb3JtaXIgbMOgID8KCU1vdWFpcywgw6dhIGlyYSBwb3VyIHVuZSBudWl0Li4uCglQYXMgdGVycmlibGUuLi4KCUonYWkgZMOpasOgIHZ1IG1pZXV4LgoJQm9mIGJvZi4uLgoJUGFzIHRyYW5zY2VuZGFudC4KCUMnZXN0IHZyYWltZW50IGxpbWl0ZS4KCVR1IHBhcmxlcyBkJ3VuIGjDtHRlbC4uLgoJSmUgc3VpcyBwYXMgc8O7ciBkZSByZXZlbmlyLi4uCglCb2YsICV0aGlzUGxhY2UlLi4uCgkKQ2xpZW50VGhpbmtCYWQKCSV0aGlzQmFkUGxhY2UlIGNyYWludCAhCglKZSBkw6l0ZXN0ZSAldGhpc0JhZFBsYWNlJS4KCVF1ZWwgaMO0dGVsIG1pbmFibGUuLi4KCU1pbmFibGUsICV0aGlzQmFkUGxhY2UlLgoJUXVlbCB0cm91IMOgIHJhdC4uLgoJUGZmZiwgdml2ZW1lbnQgbGUgZMOpcGFydC4KCUMnZXN0IHBvdXJyaSBpY2kuCglRdWVsIHRyb3UgIQoJTcOqbWUgbGEgdMOpbMOpIGVzdCBudWxsZSAhCglRdWVsbGUgbGl0ZXJpZSBtb2lzaWUgIQoJTm9uLi4gQydlc3QgbGUgbGl0IGNlIHRydWMgPyEKCVBmZmYuLi4KCVrDqXJvLCAldGhpc0JhZFBsYWNlJS4KCUNldCBow7R0ZWwgZXN0IG1pdGV1eC4uLgoJQydlc3QgbnV1dXVsICEKCUxhbWVudGFibGUgJXRoaXNCYWRQbGFjZSUuLi4KCVF1ZWwgaMO0dGVsIHJpbmdhcmQuLi4KCU5vbiwgbWFpcyBqZSByw6p2ZS4uLgoJUXVlbGxlIG51bGxpdMOpICEKCUplIHZhaXMgbW91cmlyIGljaS4uLgoJTnVsbGUsIGNldHRlIHBpYXVsZSAhCglIw7R0ZWwgZGUgc2Vjb25kZSB6b25lLi4uCglJbCBtZSBmYXV0IHVuIHRheGkgZXQgdml0ZS4uLgoJT2ggbWlzw6hyZS4uLgoJQydlc3QgbW9pc2kgaWNpLgoJSidhdXJhaXMgamFtYWlzIGTDuyB2ZW5pci4uLgoJSmUgaGFpcyAldGhpc0JhZFBsYWNlJS4KCUZhdXQgdml0ZSBxdWUgamUgcGFydGUuLi4KCU9uIHNlIGNyb2lyYWl0IGRhbnMgU2hpbmluZy4uLgoJT2suLi4gQ2V0dGUgbnVpdCBqZSBtJ8OpdmFkZS4KCQp0aGlzQmFkUGxhY2UKCWNldCBow7R0ZWwKCWNlIHRyb3UKCWNlIHRyb3Ugw6AgcmF0cwoJY2V0dGUgcGlhdWxlCgljZXQgZW5kcm9pdAoJClN0YWZmVGhpbmsKCVF1ZWwgYm91bG90IG1pbmFibGUuCglDZSB0cmF2YWlsIGVzdCBkJ3VuIGVubnVpICEKCUNlIGJvdWxvdCBtZSBnb25mbGUuLi4KCU9uIG4nYXJyw6p0ZSBqYW1haXMgZGUgYm9zc2VyLi4uCglGYWlzIGNpLCBmYWlzIMOnYS4uLiBFdCBtYSBwYXVzZSA:CglFdCBjJ2VzdCBlbmNvcmUgYmliaSBxdWkgZmFpdCB0b3V0LgoJQm9zc2VyLCB0b3Vqb3VycyBib3NzZXIuLi4KCVZpdmVtZW50IGxhIHBhdXNlLi4uCglJbHMgbWUgZ29uZmxlbnQgY2VzIGNsaWVudHMuLi4KCUZhdWRyYSBxdWUgaidlbiBwYXJsZSBhdSBzeW5kaWMuCglKJ2F1cmFpcyBkw7sgZmFpcmUgJW90aGVySm9iJS4KCUMnZXN0IHRvdWpvdXJzIHBvdXIgbWEgcG9tbWUgIQoJSmUgZmVyYWlzIGJpZW4gdW5lIHNpZXN0ZSBtb2kuCglKZSBwcmVuZHJhaXMgYmllbiBkZXMgdmFjYW5jZXMuCglWaXZlbWVudCBsZXMgdmFjYW5jZXMgIQoJVG91am91cnMgbGVzIG3Dqm1lcyBxdWkgYm9zc2VudC4uLgoJSMOpICEgQyfDqXRhaXQgcGFzIGRhbnMgbW9uIGNvbnRyYXQgIQoKb3RoZXJKb2IKCWRlbnRpc3RlCglhdm9jYXQKCWNoaXJ1cmdpZW4KCXBsb21iaWVyCgl1biBhdXRyZSBqb2IKCnJvb21BY2NpZGVudAoJJXJvb21JdGVtJSAlaXRlbUFjY2lkZW50JQoKcm9vbUl0ZW0KCWxhIHR1eWF1dGVyaWUKCWwnw6l2aWVyCglsYSBkb3VjaGUKCWxlIGx1c3RyZQoJbGUgbGl0CglsYSBwZW5kZXJpZQoJbCdhcm1vaXJlCglsZSB0w6lsw6lwaG9uZQoJbGUgZm91ciDDoCBtaWNyby1vbmRlcwoJbGEgY3V2ZXR0ZSBkZXMgV0MKCWxhIHRhYmxlIGRlIGNoZXZldAoJbGEgbWFjaGluZSDDoCBjYWbDqQoJdW5lIGJvdWlsbG9pcmUKCXVuIHBvdCBkZSBmbGV1cnMKCXVuIHRhYmxlYXUKCWxlIHZlbnRpbGF0ZXVyCglsZSBzeXN0w6htZSBkJ2HDqXJhdGlvbgoJbGEgY291ZXR0ZSBkdSBsaXQKCXVuIG9yZWlsbGVyCglsZSBzw6hjaGUtY2hldmV1eAoKaXRlbUFjY2lkZW50CglhdXJhaXQgZXhwbG9zw6kKCWF1cmFpdCBwdWx2w6lyaXPDqSBsYSBjaGFtYnJlCglzZXJhaXQgZW50csOpKGUpIGVuIGZ1c2lvbgoJYXVyYWl0IGTDqWdhZ8OpIGRlcyB2YXBldXJzIHRveGlxdWVzCglhdXJhaXQgdHJhdmVyc8OpIGxhIGNoYW1icmUKCWF1cmFpdCBtYW5xdcOpIGRlIGTDqWNhcGl0ZXIgdW4gZW1wbG95w6kKCWF1cmFpdCBhdHRhcXXDqSB1biBjbGllbnQgYXZhbnQgZCdleHBsb3NlcgoJYXVyYWl0IHByaXMgZmV1CglhdXJhaXQgZGlzcGFydSBkYW5zIHVuZSBkaW1lbnNpb24gcGFyYWxsw6hsZQoJc2Ugc2VyYWl0IGVuY2FzdHLDqShlKSBkYW5zIGxlIHBsYW5jaGVyCglhdXJhaXQgdHJhdmVyc8OpIGxhIGZlbsOqdHJlCglhdXJhaXQgZXNzYXnDqSBkZSBkw6l2b3JlciB1biBlbXBsb3nDqQoJYXVyYWl0IMOpdMOpIHByb3B1bHPDqShlKSDDoCB0cmF2ZXJzIGxhIHBvcnRlCglhdXJhaXQgYXR0ZWludCBsYSBtYXNzZSBjcml0aXF1ZSBldCBhIGV4cGxvc8OpCglhdXJhaXQgaW1wbG9zw6kgZGFucyB1biBncmFuZCBmbGFzaCBibGFuYwoJYXVyYWl0IMOpdMOpIHZvbMOpKGUpIHBhciBkZXMgYWxpZW5zCglhdXJhaXQgZW5jbGVuY2jDqSBzb24gcHJvZ3JhbW1lIGQnYXV0by1kZXN0cnVjdGlvbgoJYXVyYWl0IGluc3VsdMOpIHVuIGNsaWVudCBhdmFudCBkJ2ltcGxvc2VyCglzZXJhaXQgcmVzcG9uc2FibGUgZCd1biBtaWNybyB0cm91IG5vaXIKCWF1cmFpdCDDqXTDqSBwdWx2w6lyaXPDqShlKSBwYXIgdW5lIMOpcXVpcGUgZGUgZMOpbWluZXVycyBlbiBtaXNzaW9uIHNlY3LDqHRlCglhdXJhaXQgw6l0w6kgbGEgY2libGUgZGUgdGVycm9yaXN0ZXMgc8OpcGFyYXRpc3RlcwoJYXVyYWl0IMOpdMOpIHB1bHbDqXJpc8OpKGUpIHBhciB1bmUgbWluaSBtw6l0w6lvcml0ZQoJCgkKZmxvb3JBY2NpZGVudAoJJWJpZ1RoaW5nJSAlYmlnQWNjaWRlbnQlCgkKYmlnVGhpbmcKCXVuIGF2aW9uIGZ1cnRpZgoJdW4gYXZpb24gZGUgY2hhc3NlIHVrcmFpbmllbgoJdW4gbWlzc2lsZSBzb3Zpw6l0aXF1ZQoJdW5lIGZ1c8OpZSBhbcOpcmljYWluZQoJdW4gc2F0ZWxsaXRlCgl1biBtaXNzaWxlIFNDVUQKCXVuIMOpbMOpcGhhbnQKCXVuZSBzb3Vjb3VwZSB2b2xhbnRlCgl1biBoaXBwb3BvdGFtZQoJdW4gT1ZOSQoJdW4gaMOpbGljb3B0w6hyZSBkZSBsJ2FybcOpZQoKYmlnQWNjaWRlbnQKCWEgdHJhdmVyc8OpICV5b3VySG90ZWwlCglhIHRyYXZlcnPDqSAleW91ckhvdGVsJQoJcydlc3Qgw6ljcmFzw6kgc3VyICV5b3VySG90ZWwlCglhIHBlcmN1dMOpICV5b3VySG90ZWwlCglhIGV4cGxvc8OpIGNvbnRyZSAleW91ckhvdGVsJQoJYSBtYW5xdcOpIGRlIHB1bHbDqXJpc2VyICV5b3VySG90ZWwlCglhIGZyYXBww6kgZGUgcGxlaW4gZm91ZXQgJXlvdXJIb3RlbCUKCQp5b3VySG90ZWwKCXZvdHJlIGjDtHRlbAoJbCdow7R0ZWwKCWxlIGLDonRpbWVudAoJdm90cmUgYsOidGltZW50Cgl2b3RyZSBpbW1ldWJsZQoJCmdpZnQKCXVuZSBwb3Vww6llIHZhdWRvdQoJdW4gQ0QgZGUgJWFydGlzdCUKCWxlIERWRC1saXZlIGRlICVhcnRpc3QlCglsYSBiaW9ncmFwaGllIGRlICVhcnRpc3QlCglsJ2ludMOpZ3JhbGUgZGUgU2l4IEZlZXQgVW5kZXIKCXVuZSBib3V0ZWlsbGUgZGUgQm9yZGVhdXgKCXVuZSBjYWlzc2UgZGUgYmnDqHJlcwoJdW4gZnJpc2JlZQoJdW4gw6ljdXJldWlsCgl1biBsYXBpbiBuYWluCgl1biBiaWNob24gbWFsdGFpcwoJdW5lIHBvcnTDqWUgZGUgY2hhdG9ucwoJZGVzIGdyZW5hZGVzIGFsbGVtYW5kZXMKCXVuIGNoYXIgZCdhc3NhdXQgcnVzc2UKCXVuIFdpbGxpIFdhbGxlciAyMDA2Cgl1biBzYXBpbiBkZSBOb8OrbAoJdW5lIHBsYW50ZSBjYXJuaXZvcmUKCXVuZSBwbGFudGUgdmVydGUKCWxlIGpldSAlZ2FtZSUKCmFydGlzdAoJRnJhbmNpcyBMYWxhbGFsYW5lCglQYXRyaWMgVHJ1ZWxsZQoJUmljaGFyZCBDbGF5aGFuZ2xhaXNlCglSb2NrIHZvaXNpbgoJS3lvdG8gTW90ZWwKCUxhZHkgTWFtYQoJRnJhbsOnb2lzIFBvdXDDqWUtcnVzc2UKCU1pY2hhZWwgS2xheG9uCgkKc21hbGxBY2NpZGVudAoJaWwgcydlc3QgcGxhbnTDqSB1biBjbG91IGRhbnMgbGUgcGllZAoJaWwgYXVyYWl0IGdsaXNzw6kgZGFucyBsYSBkb3VjaGUKCWlsIHNlIHNlcmFpdCBicsO7bMOpIGF1IDPDqG1lIGRlZ3LDqSBhdmVjICVyb29tSXRlbSUKCWlsIGF1cmFpdCBtYW5xdcOpIGRlIHMnw6l0b3VmZmVyIGVuIGVzc2F5YW50IGQnYXZhbGVyICVyb29tSXRlbSUKCWlsIGF1cmFpdCBwcmlzICVyb29tSXRlbSUgZW4gcGxlaW5lIHTDqnRlCglpbCBhdXJhaXQgw6l0w6kgYWdyZXNzw6kgcGFyICVyb29tSXRlbSUKCWlsIGF1cmFpdCDDqXTDqSBhdHRhcXXDqSBwYXIgJWFuaW1hbCUKCWlsIHNlIHNlcmFpdCDDqWxlY3Ryb2N1dMOpIGRhbnMgc2EgYmFpZ25vaXJlCglpbCBhdXJhaXQgcHJpcyAlcm9vbUl0ZW0lIGRhbnMgbGVzIGRlbnRzCgklcm9vbUl0ZW0lIGF1cmFpdCB0ZW50w6kgZGUgbCdhc3Nhc3NpbmVyCglpbCBhdXJhaXQgbWFucXXDqSBkZSBzJ8OpdG91ZmZlciBhdmVjIHNhIGNvdWV0dGUKCWlsIGF1cmFpdCBmYWlsbGkgw6p0cmUgZW5sZXbDqSBwYXIgJWFuaW1hbCUKCSVhbmltYWwlIGF1cmFpdCB0ZW50w6kgZGUgbGUgZMOpdm9yZXIKCWlsIGF1cmFpdCBkw6ljb3V2ZXJ0ICVhbmltYWwlIGRhbnMgc29uIGxpdAoJaWwgYXVyYWl0IHRyb3V2w6kgJWFuaW1hbCUgZGFucyBzb24gY2Fmw6kKCWlsIGF1cmFpdCB0cm91dsOpICVhbmltYWwlICVyb29tUGxhY2UlCglpbCBhdXJhaXQgcGVyZHUgdG91dGVzIGxlcyBzYXV2ZWdhcmRlcyBkdSBqZXUgJWdhbWUlCgklc29tZW9uZSUgbCdhdXJhaXQgY29tcGzDqHRlbWVudCDDqWNyYXPDqSBhdSBqZXUgJWdhbWUlCglzb24gY2Fmw6kgYXVyYWl0IHVuIGdvw7t0IGRlICV0YXN0ZSUKCWlsIGF1cmFpdCDDqXTDqSBhdHRhcXXDqSBwYXIgdW4gc2JsdXJiIGNhY2jDqSBkYW5zICVyb29tSXRlbSUKCXVuIHNibHVyYiBhdXJhaXQgdGVudMOpIGRlIGx1aSBzdWNlciBsZSBjZXJ2ZWF1CgkKdGFzdGUKCWJyb2NvbGkKCWNob3UtZmxldXIKCWNob3UgZGUgQnJ1eGVsbGUKCXBvaXJlYXUKCQpzbWFsbEhhcHB5RXZlbnQKCWlsIGEgdHJvdXbDqSAlZ2lmdCUgJXJvb21QbGFjZSUKCWlsIGEgZMOpY291dmVydCAlZ2lmdCUgJXJvb21QbGFjZSUKCSVzb21lb25lJSBsdWkgYSBvZmZlcnQgJWdpZnQlCgklc29tZW9uZSUgbHVpIGEgc29ydGkgdW5lIGJvbm5lIGJsYWd1ZQoJJXNvbWVvbmUlIGx1aSBhIGTDqWNsYXLDqSBzYSBmbGFtbWUKCWlsIGF1cmFpdCBkb3JtaSAlcm9vbVBsYWNlJSBldCBhdXJhaXQgYWRvcsOpIMOnYQoJaWwgYXVyYWl0IHZyYWltZW50IGFkb3LDqSAlcm9vbUl0ZW0lIGRhbnMgc2EgY2hhbWJyZQoJaWwgYXVyYWl0IHJlw6d1IHVuZSBjb3F1ZXR0ZSBzb21tZSBwb3VyIHNvbiBkZXJuaWVyIGJvdWxvdAoJc2EgZGVybmnDqHJlIG1pc3Npb24gc2Ugc2VyYWl0IHRyw6hzIGJpZW4gZMOpcm91bMOpZQoJaWwgYXVyYWl0IMOpdMOpIGF1Z21lbnTDqSBwYXIgc29uIGFnZW5jZQoJaWwgYSBtYW5nw6kgJWdpZnQlIHBvdXIgc29uIGRlcm5pZXIgZW5jYXMKCWlsIGEgYmF0dHUgc29uIHJlY29yZCDDoCBzb24gamV1IGZhdm9yaSA6ICVnYW1lJQoJaWwgYSBtaXMgdW5lIHJhY2zDqWUgw6AgdW4gZW1wbG95w6kgc3VyIGxlIGpldSAlZ2FtZSUKCWlsIGF1cmFpdCBlbnRlbmR1IGRpcmUgcXVlIGxlIGpldSAlZ2FtZSUgMiBzb3J0aXJhaXQgYmllbnTDtHQKCWlsIGEgdHJvdXbDqSBkdSBEaWFtYW50IGRhbnMgbGUgamV1IE1pbmVjcmFmdAoJCmdhbWUKCVdhcm5pbmcgRm9yZXZlcgoJSWthcnVnYQoJQXRvbWljIFN1cGVyIEJvc3MKCUNhc3RsZSBDcmFzaGVyCglNaW5vdGF1ciBDaGluYSBTaG9wCglIZXJvY29yZQoJRGlubyBSdW4KCVJhZGlhbnQgU2lsdmVyZ3VuCglSZXoKCUxhLU11bGFuYQoJQ29ycG9yYXRlIENsaW1iZXIKCUNhbmFiYWx0CglEb29tIChUaGUgUm9ndWVsaWtlKQoJUm9ib3QgVW5pY29ybiBBdHRhY2sKCVNwZWx1bmt5CglTdXBlciBDcmF0ZSBCb3gKCVBvcnRhbAoJVHJpbGJ5Cgpzb21lb25lCgl1biBlbXBsb3nDqQoJcXVlbHF1J3VuCgl1biBhbWkKCXVuIGF1dHJlIG1vbnN0cmUKCQpyb29tUGxhY2UKCXNvdXMgc29uIGxpdAoJZGFucyBzb24gcGxhY2FyZAoJZGFucyBsJ2FybW9pcmUKCWNvbnRyZSBsZSBtdXIKCXN1ciBzYSB0YWJsZSBkZSBjaGV2ZXQKCXN1ciBzb24gb3JlaWxsZXIKCWRhbnMgbGEgYmFpZ25vaXJlCglkZXZhbnQgc2EgcG9ydGUKCQphbmltYWwKCXVuZSBtaXRlIGfDqWFudGUKCXVuIGNhZmFyZCBnw6lhbnQKCXVuZSBjb2xvbmllIGRlIGJsYXR0ZXMKCXVuZSBmYW1pbGxlIGRlIHRhcmFudHVsZXMKCXVuZSBtaXRlIGRlIDMwIGtnCgl1bmUgdGFyYW50dWxlCgl1bmUgw6lub3JtZSB0aXF1ZSB2YW1waXJlCgl1biBwb3UgZGUgJW4lIGtnCgl1biDDqW5vcm1lIHNjb3JwaW9uCgl1bmUgbW91Y2hlIGRlICVuJSBrZwoJdW4gcmF0IGRlIGxhIHRhaWxsZSBkJ3VuIHRpZ3JlCgl1bmUgaHnDqG5lIGVucmFnw6llCgl1biBzYW5nbGllcgoJdW5lIGxpbWFjZSBnw6lhbnRlCgl1biBtaWxsZS1wYXR0ZXMgZGUgJW4lIG3DqHRyZXMKCXVuZSBudcOpZSBkZSBndcOqcGVzIGNhbm5pYmFsZXMKCgkKYmFzaWNKb2IKCWVtcGxvecOpCglyZXByw6lzZW50YW50Cgl0ZWNobmljaWVuCgljb21tZXJjaWFsCgljaGVmIGRlIHByb2pldAoJY2FkcmUKCXZlbmRldXIKCXBsb21iaWVyCgkKdmlwSm9iCglTdXBlci1zdGFyICVtZWRpYSUKCVN0YXIgJW1lZGlhJQoJQ8OpbMOpYnJpdMOpICVtZWRpYSUKCURpZXUgJW1lZGlhJQoJVmVkZXR0ZSAlbWVkaWElCglWZWRldHRlICVzcG9ydCUKCUNoYW1waW9uICVzcG9ydCUKCVZpY2UtQ2hhbXBpb24gJXNwb3J0JQoJTcOpZGFpbGxlIGQnb3IgJXNwb3J0JQoJUHJvZmVzc2V1ciAlcmVzZWFyY2glCglEb2N0ZXVyICVyZXNlYXJjaCUKCSVib3NzJSAlb3JnYW5pemF0aW9uJQoJJWJvc3MlICVvcmdhbml6YXRpb24lCgkKYm9zcwoJQWdlbnQKCUNvbnNlaWxsZXIKCUNhZHJlCglQb2ludHVyZQoJR3JvcyBib25uZXQKCU1hZ25hdAoKb3JnYW5pemF0aW9uCglkdSBDb25zb3J0aXVtCglkJ3VuIHB1aXNzYW50IHN5bmRpY2F0CglkJ3VuIHN5bmRpY2F0IG1hamV1cgoKcmVzZWFyY2gKCWVuIEJpb2xvZ2llIGR1IFNibHVyYgoJZW4gUG9ydGFpbGxvbG9naWUKCWVuIFRlcnJldXJzIGluZmFudGlsZXMKCWVuIE1vbWlmaWNhdGlvbgoJZW4gUGxlaW5lIEx1bmUKCWVuIENoaW1pZSBNb25zdHJ1ZXVzZQoJZW4gUMOpdG9jaGUKCWVuIFLDqXB1Z25hbmNlCgpzcG9ydAoJZGUga3VuZy1mdSAlbmF0aW9uYWxpdHklCglkZSBrYXJhdMOpICVuYXRpb25hbGl0eSUKCWRlIG1hcmF0aG9uICVuYXRpb25hbGl0eSUKCWQnYXJ0IG1hcnRpYWwgJW5hdGlvbmFsaXR5JQoJZGUga2FydGluZwoJZGUgY3JpY2tldCAlbmF0aW9uYWxpdHklCglkZSBxdWludHVwbGUgc2F1dAoJZGUgcGluZy1wb25nICVuYXRpb25hbGl0eSUKCWRlIG5hdGF0aW9uCglkZSBzYXV0IMOgIGwnZWxhc3RpcXVlCglkZSBqZXUgdmlkw6lvCglkZSBzdXJmICVuYXRpb25hbGl0eSUKCWRlIHNraSAlbmF0aW9uYWxpdHklCglkZSBNQkwKCm1lZGlhCglkdSByb2NrIGluZMOpICVuYXRpb25hbGl0eSUKCWR1IHRyaXAtaG9wICVuYXRpb25hbGl0eSUKCWR1IGphenogJW5hdGlvbmFsaXR5JQoJZHUgaGVhdnktbWV0YWwgJW5hdGlvbmFsaXR5JQoJZHUgcmVnZ2FlICVuYXRpb25hbGl0eSUKCWR1IGZ1bmsgJW5hdGlvbmFsaXR5JQoJZHUgZ3J1bmdlICVuYXRpb25hbGl0eSUKCWRlIGxhIHBvcAoJZGUgbGEgc291bAoJZGUgbGEgcmFkaW8KCWR1IGpldSB2aWTDqW8KCWR1IGZpbG0gWCAlbmF0aW9uYWxpdHklCglkdSBmaWxtIGdvcmUgJW5hdGlvbmFsaXR5JQoJZHUgZmlsbSBhYnN0cmFpdCAlbmF0aW9uYWxpdHklCglkdSBmaWxtIGFuaW1hbGllcgoJZHUgY2luw6ltYSAlbmF0aW9uYWxpdHklCglkZSBzw6lyaWVzIFoKCWR1IGJvbGx5d29vZCAlbmF0aW9uYWxpdHklCglkZSBsYSB0w6lsw6kKCWR1IHBldGl0IMOpY3JhbiAlbmF0aW9uYWxpdHklCglkdSBqb3VybmFsIHTDqWzDqXZpc8OpCgpuYXRpb25hbGl0eQoJaG9uZ3JvaXMKCWl0YWxpZW4KCWhvbGxhbmRhaXMKCXJ1c3NlCglwb2xvbmFpcwoJZ3VhdMOpbWFsdMOocXVlCglhenTDqHF1ZQoJcMOpcnV2aWVuCglpcmxhbmRhaXMKCXN1w6lkb2lzCgoJCnNwb25zb3IKCSVzcG9uc29ySm9iJSAlc3BvbnNvclByZSUlc3BvbnNvclN1ZiUKCnNwb25zb3JQcmUKCVdhbAoJUHJvCglTdXBlcgoJSHlwZXIKCVVsdHJhCglGZQoJR3JvCglHb28KCVBlcAoJQmVzdAoJR28KCU1pY3JvCglQYXkKCU9yYQoJRmFjZQoJSGFhZ2VuCglLbGVlCglNYWMKCUNob3VwaQoJTnVsbGkKCUJhZAoJVm9taQoJQ3JhZG8KCURlZ291CglQdXRyw6kKCVB1dHJpCglOYXVzw6lhCglDb2NvCglTdWludG8KCnNwb25zb3JTdWYKCWZsZXgKCWRleAoJcGFsCgljb2xhCglsaW5ldAoJc29mdAoJZGlkYXMKCXRvCgl6aXVtCglnaXAKCS1tYXJrZXQKCW1hcnQKCWJsdWUKCWRhawoJYmF5CglncmFzCglkZWcnCglmbG91cAoJZml4Cglwcm8KCXBhawoJdGVsCgluaWxlCgktaW1wb3J0CgpzcG9uc29ySm9iCglTcGFjaW8tcG9ydGFpbHMKCUNoYW1icmVzIMOgIGFpcgoJTHVzdHJlcwoJQ3JhbXBvbnMKCUNyb2NoZXRzCglWaXNzZXJpZXMKCVNhbGxlcyBkZSBiYWluCglTYW5pdGFpcmVzCglGb3NzZXMgc2NlcHRpcXVlcwoJTGFuY2UtZ3JlbmFkZXMKCVZlbnRpbGF0ZXVycwoJUGVuZGVyaWVzCglDdWlsbMOocmVzIMOgIGNhZsOpCglQb3Vww6llcyBnb25mbGFibGVzCglKYXJkaW5lcmllcwoJVHVldXJzIMOgIGdhZ2UKCVN1cmdlbMOpcwoJU29kYXMKCUPDtHRlcyBkZSBib2V1ZgoJUMOidMOpcwoJVHJ1ZWxsZXMKCUTDqW3DqW5hZ2V1cnMKCUNhbWlvbnMgYmVubmVzCglUcmFjdGV1cnMKCVB1YmxpY2l0w6lzCglDaGFyY3V0ZXJpZXMKCVRyYW5zcG9ydGV1cnMgZGUgcHVyaW4KCUx1YnJpZmlhbnRzCmhvdGVsTmFtZQoJJWhvdGVsUHJlZml4JSAlaG90ZWxTdWZmaXglCgkKaG90ZWxQcmVmaXgKCVRhdWRpcwoJUmVmdWdlCglNb3RlbAoJUmVwYWlyZQoJQ2xvYXF1ZQoJR2FyZ290ZQoJUGVuc2lvbgoJQ2FtYnVzZQoKaG90ZWxTdWZmaXgKCWR1IGNvaW4gcGF1bcOpCglnbGF1cXVlCglkdSBwb3J0IG1vaXNpCglkZSBsYSBkw6ljaGFyZ2UKCWRlIGxhIGNhbWJyb3Vzc2UKCWRlIGxhIHBhbXBhCglkZSBsYSBtYXV2YWlzZSBudWl0CglkZXMgZGFtbsOpcwoJZGVzIMOibWVzIHBlcmR1ZXMKCWRlIGxhIGRhbW5hdGlvbgoKbgoJMgoJMwoJNAoJNQoJNgoKY2xpZW50UXVvdGUKCSVxdW90ZUludHJvJSAlcXVvdGVFdmVudCUKCQpxdW90ZUludHJvCglKJ2FpIGRvcm1pICVuJSBudWl0cyBkYW5zICV0aGlzQmFkUGxhY2UlLi4uCglBdSBkw6lidXQsIMOnYSBhdmFpdCBsJ2FpciBkJ3VuIGjDtHRlbCBub3JtYWwuCglKJ2F2YWlzIGdhZ27DqSB1biBzw6lqb3VyIGRlICJyw6p2ZSIgZGFucyB1biAiaMO0dGVsIGRlIHByZXN0aWdlIi4uLgoJSidhaSBwYXMgdG91dCBkZSBzdWl0ZSBjb21wcmlzIG:DuSBqJ8OpdGFpcy4uLgoJQSBsJ2FjY3VlaWwsIHRvdXQgc2VtYmxhaXQgbm9ybWFsLCBqZSBtZSBzdWlzIGRvdXTDqSBkZSByaWVuLgoJTGVzIGJydWl0cyBiaXphcnJlcyBhdXJhaWVudCBkw7sgbWUgbWV0dHJlIGxhIHB1Y2Ugw6AgbCdvcmVpbGxlLi4uCgklbiUgbnVpdHMgZGFucyAldGhpc0JhZFBsYWNlJS4uLgoJVW4gY2F1Y2hlbWFyICV0aGlzQmFkUGxhY2UlLi4uIEoneSBzdWlzIHJlc3TDqSAlbiUgbnVpdHMuCglNb24gc8Opam91ciA:IFN1cGVyIGF1IGTDqWJ1dC4KCUplIGNvbm5haXNzYWlzIHBhcyB2cmFpbWVudCAldGhpc0JhZFBsYWNlJS4uLgoJw4dhIGF2YWl0IGwnYWlyIHN5bXBhIHN1ciBsYSBicm9jaHVyZSAhCgpteVBsYWNlCgltYSBjaGFtYnJlCgltYSBwaWF1bGUKCW1vbiBsaXQKCW1hIHNhbGxlIGRlIGJhaW4KCW1hIGJhaWdub2lyZQoJbWEgdGFibGUgZGUgbnVpdAoJbWVzIGJhZ2FnZXMKCW1vbiBwbGFjYXJkCgp0cmFuc2l0aW9uCglFdCBwdWlzCglQdWlzLAoJUHVpcwoJUHVpcwoJTGUgcHJlbWllciBzb2lyLAoJTGEgcHJlbWnDqHJlIG51aXQsCgpxdW90ZUV2ZW50CgkldHJhbnNpdGlvbiUgaWwgeSBhIGV1IGNldHRlIENIT1NFLi4uICVhbmltYWwlLi4uIGF2ZWMgc2VzIGhvcnJpYmxlcyB5ZXV4IGdsb2J1bGV1eC4uLgoJVm91cyBhdmV6IGTDqWrDoCDDqXTDqSBwb3Vyc3VpdmkgcGFyICVhbmltYWwlID8KCSV0cmFuc2l0aW9uJSBpbCB5IGEgZXUgbGUgInBldGl0IGluY2lkZW50IiA6ICViaWdUaGluZyUgYSBwdWx2w6lyaXPDqSAlbXlQbGFjZSUuCgkldHJhbnNpdGlvbiUgJWFuaW1hbCUgZGFucyAlbXlQbGFjZSUgYSB0ZW50w6kgZGUgbWUgZMOpdm9yZXIuCgkldHJhbnNpdGlvbiUgaidhaSB0cm91dsOpICVhbmltYWwlIGRhbnMgJW15UGxhY2UlLgoJJXRyYW5zaXRpb24lICViaWdUaGluZyUgYSBwdWx2w6lyaXPDqSAlbXlQbGFjZSUuCgkldHJhbnNpdGlvbiUgJXJvb21JdGVtJSBhIHRlbnTDqSBkZSBtZSBkw6ljYXBpdGVyLi4uCgkldHJhbnNpdGlvbiUgJXJvb21JdGVtJSBhIGVzc2F5w6kgZGUgbSdhc3Nhc3NpbmVyLgoJJXRyYW5zaXRpb24lICVyb29tSXRlbSUgYSB0cmF2ZXJzw6kgbWEgY2hhbWJyZS4KCUplIHBlbnNhaXMgcGFzIHF1ZSBqZSBtZSBmZXJhaXMgYWdyZXNzZXIgcGFyICVyb29tSXRlbSUuCglKJ2FpIHRlbnTDqSBkJ8OpY2hhcHBlciDDoCAlYW5pbWFsJSB0b3V0ZSBsYSBudWl0LgoJTGUgbWF0aW4sIGonYWkgcmVtYXJxdcOpIHF1J2lsIG1lIG1hbnF1YWl0IHVuIHJlaW4uCglDYSBmYWl0IHZyYWltZW50IGJpemFycmUgZGUgdHJvdXZlciAlYW5pbWFsJSBkYW5zIHNvbiBjYWbDqS4KCnF1b3RlRW5kCglVbiBjb25zZWlsIDogbid5IGFsbGV6IGphbWFpcy4KCUplIG1lIGRlbWFuZGUgZW5jb3JlIGNvbW1lbnQgaidhaSBwdSBtJ2VuIHNvcnRpciB2aXZhbnQuLi4KCUonYWkgdnJhaW1lbnQgY3J1IHF1ZSBqJ2FsbGFpcyB5IHJlc3Rlci4KCUonaWdub3JlIGNvbW1lbnQgamUgbSdlbiBzdWlzIHNvcnRpIGluZGVtbmUuLi4KCUplIHByw6lmw6lyZXJhaXMgZW5jb3JlIGZpbmlyIHNvdXMgdW4gY2FtaW9uIHBsdXTDtHQgcXVlIGQneSByZXRvdXJuZXIuCg"},{ name : "shop", data : "s2559:PHNob3A%Cgk8Y2F0IG5hbWU9IlRydWNzIGFkbWluaXN0cmF0aWZzIiB0YWc9InNnbG9iYSI%CgkJPHAgaWQ9InN0YWZmIiBpY29uPSJzdGFmZiIgbmFtZT0iTm91dmVsIGVtcGxvecOpLWxhcmJpbiIgcHJpb3JpdHk9IjEiPlZvcyBsYXJiaW5zIHBldXZlbnQgw6p0cmUgYXNzaWduw6lzIMOgIGRpZmbDqXJlbnRlcyB0w6JjaGVzIDogcsOpcGFyZXIgdW5lIGNoYW1icmUsIGFjY3VlaWxsaXIgbGVzIGNsaWVudHMgb3UgcHJlbmRyZSBzb2luIGRlcyBjbGllbnRzIGTDqWrDoCBpbnN0YWxsw6lzLjwvcD4KCQk8cCBpZD0ibW9uZXkoNTAwKSIgaWNvbj0ibW9uZXkiIG5hbWU9IkTDqXRvdXJuZW1lbnQgZGUgZm9uZHMgSSIgdG9rZW49IjMwIj5VbmUgcGV0aXRlIG1hZ291aWxsZSBhdXByw6hzIGR1IENvbnNvcnRpdW0gcG91ciBpbmplY3RlciBkZXMgZm9uZHMgKDxzdHJvbmc%KyUgPGltZyBzcmM9Ii9pbWcvaWNvbnMvbW9uZXkucG5nIiBhbHQ9IkPigqwiLz48L3N0cm9uZz4pIGRhbnMgbGVzIGNhaXNzZXMuPC9wPgoJCTxwIGlkPSJtb25leSgyMDAwKSIgaWNvbj0ibW9uZXkiIG5hbWU9IkTDqXRvdXJuZW1lbnQgZGUgZm9uZHMgSUkiIHRva2VuPSIxMTAiPlVuZSDDqW5vcm1lIG1hZ291aWxsZSBhdXByw6hzIGR1IENvbnNvcnRpdW0gcG91ciBpbmplY3RlciBkZXMgZm9uZHMgKDxzdHJvbmc%KyUgPGltZyBzcmM9Ii9pbWcvaWNvbnMvbW9uZXkucG5nIiBhbHQ9IkPigqwiLz48L3N0cm9uZz4pIGRhbnMgbGVzIGNhaXNzZXMuPC9wPgoJPC9jYXQ%CgoJPGNhdCBuYW1lPSJBbcOpbmFnZW1lbnRzIGRlIGJhc2UiIHNob3J0PSJCYXNlIiB0YWc9InNiYXNpYyI%CgkJPHAgaWQ9Iml0ZW0oUkFESUFUT1IpIiB0b2tlbj0iNCIvPgoJCTxwIGlkPSJpdGVtKEhVTUlESUZJRVIpIiB0b2tlbj0iNCIvPgoJCTxwIGlkPSJpdGVtKFNUSU5LX0JPTUIpIiB0b2tlbj0iNCIvPgoJCTxwIGlkPSJpdGVtKEJVRkZFVCkiIHRva2VuPSI0Ii8%CgkJPHAgaWQ9Iml0ZW0oSElGSV9TWVNURU0pIiB0b2tlbj0iNCIvPgoJCTxwIGlkPSJpdGVtKEZSSUVORCkiIHRva2VuPSI0Ii8%CgkJPHAgaWQ9InBhY2siIHRva2VuPSIyMCIgcHJpb3JpdHk9IjEiIG5hbWU9IktpdCBkJ2Ftw6luYWdlbWVudHMiLz4KCTwvY2F0PgoKCTxjYXQgbmFtZT0iRMOpY29yYXRpb25zIiBzaG9ydD0iRMOpY28iIHRhZz0ic2RlY28iPgoJCTxwIGlkPSJpdGVtKFJBTkRQQUlOVCkiIHRva2VuPSIyIi8%CgkJPHAgaWQ9Iml0ZW0oUkFORFBBSU5UV0FSTSkiIHRva2VuPSIzIi8%CgkJPHAgaWQ9Iml0ZW0oUkFORFBBSU5UQ09PTCkiIHRva2VuPSIzIi8%CgkJPHAgaWQ9Iml0ZW0oUkFOREJPVFRPTSkiIHRva2VuPSI0Ii8%CgkJPHAgaWQ9Iml0ZW0oUkFORFRFWFRVUkUpIiB0b2tlbj0iMyIvPgoJCTxwIGlkPSJpdGVtKFJBTkRERUNPKSIgdG9rZW49IjUiLz4KCQk8cCBpZD0icGFjayIgdG9rZW49IjE1IiBwcmlvcml0eT0iMSIgbmFtZT0iS2l0IGRlIGTDqWNvcmF0aW9uIi8%Cgk8L2NhdD4KCQoJPGNhdCBuYW1lPSJBbcOpbmFnZW1lbnRzIHNww6ljaWF1eCIgc2hvcnQ9IlNww6ljaWF1eCIgdGFnPSJzc3BlYyI%CgkJPHAgaWQ9Iml0ZW0oTEFCWV9DVVBCT0FSRCkiIHRva2VuPSI1Ii8%CgkJPHAgaWQ9Iml0ZW0oUkVQQUlSKSIgdG9rZW49IjUiIHByaW9yaXR5PSIzIi8%CgkJPHAgaWQ9Iml0ZW0oUFJFU0VOVCkiIHRva2VuPSIyIiBwcmlvcml0eT0iMiIvPgoJCTxwIGlkPSJpdGVtKFBSRVNFTlRfWEwpIiB0b2tlbj0iNSIgcHJpb3JpdHk9IjEiLz4KCQk8cCBpZD0iaXRlbShXQUxMRVQpIiB0b2tlbj0iNSIvPgoJCTxwIGlkPSJpdGVtKElTT0xBVElPTikiIHRva2VuPSI1Ii8%CgkJPHAgaWQ9Iml0ZW0oTUFUVFJFU1MpIiB0b2tlbj0iNSIvPgoJCTxwIGlkPSJpdGVtKEZJUkVXT1JLUykiIHRva2VuPSI1Ii8%Cgk8L2NhdD4KPC9zaG9wPgo"}];
}
{
	String.prototype.__class__ = String;
	String.__name__ = ["String"];
	Array.prototype.__class__ = Array;
	Array.__name__ = ["Array"];
	Int = { __name__ : ["Int"]};
	Dynamic = { __name__ : ["Dynamic"]};
	Float = Number;
	Float.__name__ = ["Float"];
	Bool = { __ename__ : ["Bool"]};
	Class = { __name__ : ["Class"]};
	Enum = { };
	Void = { __ename__ : ["Void"]};
}
{
	Math.__name__ = ["Math"];
	Math.NaN = Number["NaN"];
	Math.NEGATIVE_INFINITY = Number["NEGATIVE_INFINITY"];
	Math.POSITIVE_INFINITY = Number["POSITIVE_INFINITY"];
	Math.isFinite = function(i) {
		return isFinite(i);
	}
	Math.isNaN = function(i) {
		return isNaN(i);
	}
}
{
	var d = Date;
	d.now = function() {
		return new Date();
	}
	d.fromTime = function(t) {
		var d1 = new Date();
		d1["setTime"](t);
		return d1;
	}
	d.fromString = function(s) {
		switch(s.length) {
		case 8:{
			var k = s.split(":");
			var d1 = new Date();
			d1["setTime"](0);
			d1["setUTCHours"](k[0]);
			d1["setUTCMinutes"](k[1]);
			d1["setUTCSeconds"](k[2]);
			return d1;
		}break;
		case 10:{
			var k = s.split("-");
			return new Date(k[0],k[1] - 1,k[2],0,0,0);
		}break;
		case 19:{
			var k = s.split(" ");
			var y = k[0].split("-");
			var t = k[1].split(":");
			return new Date(y[0],y[1] - 1,y[2],t[0],t[1],t[2]);
		}break;
		default:{
			throw "Invalid date format : " + s;
		}break;
		}
	}
	d.prototype["toString"] = function() {
		var date = this;
		var m = date.getMonth() + 1;
		var d1 = date.getDate();
		var h = date.getHours();
		var mi = date.getMinutes();
		var s = date.getSeconds();
		return date.getFullYear() + "-" + (m < 10?"0" + m:"" + m) + "-" + (d1 < 10?"0" + d1:"" + d1) + " " + (h < 10?"0" + h:"" + h) + ":" + (mi < 10?"0" + mi:"" + mi) + ":" + (s < 10?"0" + s:"" + s);
	}
	d.prototype.__class__ = d;
	d.__name__ = ["Date"];
}
{
	js.Lib.document = document;
	js.Lib.window = window;
	onerror = function(msg,url,line) {
		var f = js.Lib.onerror;
		if( f == null )
			return false;
		return f(msg,[url+":"+line]);
	}
}
_Hotel.WAKEUP_HOUR = 6;
_Hotel.DATA_VERSION = 12;
mt.deepnight.deprecated.TalentTree.DEFAULT_TALENT_MAX = 3;
mt.deepnight.deprecated.TalentTree.STEP_REQ = mt.deepnight.deprecated.TalentTree.DEFAULT_TALENT_MAX;
Xml.enode = new EReg("^<([a-zA-Z0-9:_-]+)","");
Xml.ecdata = new EReg("^<!\\[CDATA\\[","i");
Xml.edoctype = new EReg("^<!DOCTYPE ","i");
Xml.eend = new EReg("^</([a-zA-Z0-9:_-]+)>","");
Xml.epcdata = new EReg("^[^<]+","");
Xml.ecomment = new EReg("^<!--","");
Xml.eprolog = new EReg("^<\\?[^\\?]+\\?>","");
Xml.eattribute = new EReg("^\\s*([a-zA-Z0-9:_-]+)\\s*=\\s*([\"'])([^\\2]*?)\\2","");
Xml.eclose = new EReg("^[ \r\n\t]*(>|(/>))","");
Xml.ecdata_end = new EReg("\\]\\]>","");
Xml.edoctype_elt = new EReg("[\\[|\\]>]","");
Xml.ecomment_end = new EReg("-->","");
haxe.Unserializer.DEFAULT_RESOLVER = Type;
haxe.Unserializer.BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789%:";
haxe.Unserializer.CODES = null;
T.get = T.parse();
T.format = new _T.AllDataFormat($closure(T,"_format"));
ShopXml.ICON_PATH = "img/icons/%.png";
ShopXml.BASE = ShopXml.init();
DateTools.DAYS_OF_MONTH = [31,28,31,30,31,30,31,31,30,31,30,31];
Config.DEBUG = false;
Config.LANG = "fr";
Config.TPL = "";
Const.TAX_NIGHT = mt.deepnight.Day.Sunday;
Const.ROOM_WID = 130;
Const.FLOOR_HEI = 105;
Const.HOTEL_NAME_LIMIT = 28;
Const.MAX_WIDTH = 7;
Const.MAX_HEIGHT = 22;
Const.MAX_ROOM_LEVEL = 2;
Const.MAX_LOBBY_LEVEL = 4;
Const.NEON_COLORS = [{ c : 13587558, t : 10300734},{ c : 16480633, t : 14222854},{ c : 15644495, t : 11490320},{ c : 15980827, t : 9199371},{ c : 13039915, t : 6846225},{ c : 7007260, t : 5932829},{ c : 2221976, t : 951147},{ c : 511480, t : 223614},{ c : 7509489, t : 2906255},{ c : 11040238, t : 6440325},{ c : 15301336, t : 9312124},{ c : 13286297, t : 8742990},{ c : 13425889, t : 5531506}];
Const.WALL_MIDS = 6;
Const.WALL_BOTTOMS = 5;
Const.WALL_PAPERS = 7;
Const.WALL_COLOR_BASE = 6912135;
Const.WALL_COLOR_DESTROY = 4865598;
Const.WALL_COLORS_WARM = [12198691,15167749,15190529,4213151,1991886,104907,7720658,7388422,12700419,10831804,12935060,16023735];
Const.WALL_COLORS_COOL = [6504233,8150834,9995052,7032954,11164002,2973756,7184500,11450766,8679837,12627847,2900820,9550255];
Const.LEAVE_TIME = 10;
Const.SERVICE_VISIBILITY = DateTools.hours(6);
Const.ABSENCE_DURATION = DateTools.days(5);
Const.ABSENCE_BONUS = 250;
Const.BUILD_RESET_COST = 20;
Const.BASE_ATTENDING_CHANCE = 40;
Const.BASE_DROP_CHANCE = 20;
Const.BASE_DIRT_CHANCE = 50;
Const.BASE_BREAK_CHANCE = 50;
Const.JOB_ATTENDING_DURATION = DateTools.hours(4);
Const.JOB_REPAIR_DURATION = DateTools.minutes(2) + DateTools.seconds(30);
Const.BUILD_BEDROOM_DURATION = DateTools.minutes(5);
Const.BUILD_SPECIAL_DURATION = DateTools.minutes(30);
Const.LEVELUP_DURATION = DateTools.minutes(10);
Const.ACTIVITY_DURATION = Std["int"](DateTools.hours(2));
Const.LAB_STEP_REQ = 4;
Const.LAB_MAX_TREE_POINTS = 25;
Const.LAB_CLIENT = 1;
Const.LAB_CLIENT_SPEC = 2;
Const.LAB_NEEDED_POINTS = 5;
Const.LAB_SUPER_CLIENT = 2;
Const.LAB_DURATION = DateTools.hours(2);
Const.MAX_LOBBY_CAPACITY = [2,3,4,5,6];
Const.FIRST_CLIENTS = 1;
Const.HYSTERIA_LIMIT = 4;
Const.MAX_FRIEND_CLIENTS = Config.DEBUG?15:3;
Const.HYPNO_MIN_HAPPYNESS = 8;
Const.STARTING_MONEY = 0;
Const.BUILD_SERVICE_COST = 300;
Const.BUILD_ROOM_COST = 100;
Const.BUILD_LAB_COST = 250;
Const.REPAIR_COST = 6;
Const.LEVELUP_COST = [0,250,600];
Const.LEVELUP_LOBBY_COST = [0,250,500,1500,3000];
Const.ATTENDING_COST = 10;
Const.CLIENT_COST = 0;
Const.CLIENT_MONEY = 50;
Const.SPECIAL_ROOM_GAIN = 5;
Const.MONEY_PICKUP = 25;
Const.CLIENT_CALL = 5;
Const.MIN_BUILDING_SIZE_FAME = 9;
Const.FAME_CLIENT_HAPPY = 1;
Const.FAME_VIP = 30;
Const.FAME_RESEARCH = 1;
Const.FAME_QUEST = 5;
Const.FAME_BUILDING_SIZE = 1;
Const.FAME_LUX_BEDROOM = 1;
Const.FAME_TAX = 20;
Const.FAME_RETREAT = 150;
Const.H_BASE = 3;
Const.H_MOVE = -2;
Const.H_PRESENT = 1;
Const.H_PRESENT_XL = 2;
Const.H_FIREWORK = 6;
Const.H_MATTRESS = 1;
Const.H_SPECIAL_ROOM = 0;
Const.H_SERVICE_OK = 1;
Const.H_SERVICE_NOK = 0;
Const.H_LAB_HORROR = -1;
Const.H_HYSTERIC = -3;
Const.H_JOY = 1;
Const.H_LIKE_OK = 2;
Const.H_LIKE_NOK = -3;
Const.H_DISLIKE_OK = 2;
Const.H_DISLIKE_NOK = -3;
Const.H_STAFF_ATTENDANT = 1;
TalentXml.MAX_LEVEL = 0;
TalentXml.get = TalentXml.init();
_Client.MAX_HAPPYNESS = 10;
_Client.GEN = new Gen(KtFiles.get("texts"));
App.api = new KtApi();
App.fullApi = App.api;
App.user = null;
App.session = { key : "solo"};
App.GOALS = { lab : "lab", serv : "serv", room : "room", hosted : "hosted", okvip : "okvip", okbase : "okbase", okfrnd : "okfrnd", pick : "pick"};
Solver.MAX_GAME_LOG = 200;
Solver.MAX_DEBUG_LOG = 100;
haxe.Serializer.USE_CACHE = false;
haxe.Serializer.USE_ENUM_INDEX = false;
haxe.Serializer.BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789%:";
js.Lib.onerror = null;
KtServer.DATA_URL = ".";
KtServer.TOKEN = 15;
KtServer.CALL_PRICE = Const.CLIENT_CALL * KtServer.TOKEN;
QuestXml.steps = new Hash();
QuestXml.ALL = QuestXml.init();
_Room.MAX_LIFE = 5;
KtServer.main()