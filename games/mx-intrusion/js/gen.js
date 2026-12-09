$estr = function() { return js.Boot.__string_rec(this,''); }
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
if(typeof mt=='undefined') mt = {}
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
IntrusionGen = function() { }
IntrusionGen.__name__ = ["IntrusionGen"];
IntrusionGen.texts = null;
IntrusionGen.fsNames = null;
IntrusionGen.names = null;
IntrusionGen.init = function(adult) {
	IntrusionGen.fsNames = new data.TextXml(0,haxe.Resource.getString("xml_fsNames_fr"),"xml_fsNames",adult);
	IntrusionGen.fsNames.fl_underscoreRep = true;
	IntrusionGen.texts = new data.TextXml(0,haxe.Resource.getString("xml_texts_fr"),"xml_texts",adult);
	IntrusionGen.texts.fl_autoCaps = true;
	IntrusionGen.names = new data.TextXml(0,haxe.Resource.getString("xml_names_fr"),"xml_names",adult);
	IntrusionGen.names.fl_autoCaps = true;
	IntrusionGen.texts.registerOtherXml(IntrusionGen.names);
	IntrusionGen.fsNames.registerOtherXml(IntrusionGen.names);
}
IntrusionGen.setSeed = function(s) {
	var _g = 0, _g1 = [IntrusionGen.fsNames,IntrusionGen.texts,IntrusionGen.names];
	while(_g < _g1.length) {
		var t = _g1[_g];
		++_g;
		var r = new mt.Rand(0);
		r.initSeed(s);
		t.rseed = r;
	}
}
IntrusionGen.generate = function(gl,seed,adult) {
	IntrusionGen.init(adult);
	IntrusionGen.setSeed(seed);
	var mg = new MissionGen(IntrusionGen.texts,IntrusionGen.fsNames,IntrusionGen.names);
	var m = mg.generate(gl,seed);
	return { ser : haxe.Serializer.run(m), seed : m._seed, corp : m._corp, color : m._color, 'short' : m._short, details : m._details, prime : m._prime, bonus : m._bonus, xp : m._xp, gl : m._gl, type : m._type[0], tutorial : MissionGen.isTutorial(m), time : MissionGen.getTime(m,false)};
}
IntrusionGen.main = function() {
	var o = { generate : $closure(IntrusionGen,"generate"), getGameLevel : $closure(MissionGen,"getGameLevel"), getXp : $closure(MissionGen,"getXp"), getPrime : $closure(MissionGen,"getPrime"), getMaxTries : $closure(MissionGen,"getMaxTries"), getPrimeByLevel : function(gl) {
		return MissionGen.getPrimeByLevel(gl);
	}};
	js.Lib.window.KtIntrusionGen = o;
}
IntrusionGen.prototype.__class__ = IntrusionGen;
_MissionPattern = { __ename__ : ["_MissionPattern"], __constructs__ : ["_MModerate","_MDelete","_MDeleteAll","_MCopy","_MSteal","_MCrashDB","_MDeliverFile","_MCrashPrinter","_MCrashTerminal","_MCleanTerminal","_MCopyMail","_MFindMails","_MPasswords","_MCleanSecurity","_MCamRec","_MCleanCriminal","_MSpy","_MCompromiseMail","_MFalsifyCam","_MSpyCam","_MArrest","_MCorruptDisplay","_MOverwriteFiles","_MGameHack","_MInfectNet","_MGetVirus","_MTutorial","_MTutorialDelete","_MTutorialBypass","_MTV","_MTVCrash","_MTVTheft"] }
_MissionPattern._MModerate = function(owner) { var $x = ["_MModerate",0,owner]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MDelete = function(owner,fname) { var $x = ["_MDelete",1,owner,fname]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MDeleteAll = function(owner,ext) { var $x = ["_MDeleteAll",2,owner,ext]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MCopy = function(fname,owner) { var $x = ["_MCopy",3,fname,owner]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MSteal = function(fname,owner) { var $x = ["_MSteal",4,fname,owner]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MCrashDB = function(fname) { var $x = ["_MCrashDB",5,fname]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MDeliverFile = function(parentKey,parentName,file,to) { var $x = ["_MDeliverFile",6,parentKey,parentName,file,to]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MCrashPrinter = function(name) { var $x = ["_MCrashPrinter",7,name]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MCrashTerminal = function(owner) { var $x = ["_MCrashTerminal",8,owner]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MCleanTerminal = function(owner) { var $x = ["_MCleanTerminal",9,owner]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MCopyMail = function(owner,sender) { var $x = ["_MCopyMail",10,owner,sender]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MFindMails = function(owner,n) { var $x = ["_MFindMails",11,owner,n]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MPasswords = function(name) { var $x = ["_MPasswords",12,name]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MCleanSecurity = ["_MCleanSecurity",13];
_MissionPattern._MCleanSecurity.toString = $estr;
_MissionPattern._MCleanSecurity.__enum__ = _MissionPattern;
_MissionPattern._MCamRec = function(fname) { var $x = ["_MCamRec",14,fname]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MCleanCriminal = function(name) { var $x = ["_MCleanCriminal",15,name]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MSpy = function(name) { var $x = ["_MSpy",16,name]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MCompromiseMail = function(owner) { var $x = ["_MCompromiseMail",17,owner]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MFalsifyCam = function(sector) { var $x = ["_MFalsifyCam",18,sector]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MSpyCam = ["_MSpyCam",19];
_MissionPattern._MSpyCam.toString = $estr;
_MissionPattern._MSpyCam.__enum__ = _MissionPattern;
_MissionPattern._MArrest = function(name) { var $x = ["_MArrest",20,name]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MCorruptDisplay = function(place) { var $x = ["_MCorruptDisplay",21,place]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MOverwriteFiles = function(owner,ext) { var $x = ["_MOverwriteFiles",22,owner,ext]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MGameHack = function(game,serv,char) { var $x = ["_MGameHack",23,game,serv,char]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MInfectNet = function(v) { var $x = ["_MInfectNet",24,v]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MGetVirus = function(v,ext,n) { var $x = ["_MGetVirus",25,v,ext,n]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MTutorial = ["_MTutorial",26];
_MissionPattern._MTutorial.toString = $estr;
_MissionPattern._MTutorial.__enum__ = _MissionPattern;
_MissionPattern._MTutorialDelete = function(ext,n) { var $x = ["_MTutorialDelete",27,ext,n]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MTutorialBypass = function(f) { var $x = ["_MTutorialBypass",28,f]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MTV = function(tvFrom,tvTo) { var $x = ["_MTV",29,tvFrom,tvTo]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MTVCrash = function(tv) { var $x = ["_MTVCrash",30,tv]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
_MissionPattern._MTVTheft = function(tv,program) { var $x = ["_MTVTheft",31,tv,program]; $x.__enum__ = _MissionPattern; $x.toString = $estr; return $x; }
MissionGen = function(t,fs,n) { if( t === $_ ) return; {
	this.texts = t;
	this.fsNames = fs;
	this.names = n;
}}
MissionGen.__name__ = ["MissionGen"];
MissionGen.getPrimeByLevel = function(gl,rseed) {
	var total = Math.floor(400 + Math.pow(gl,1.45) * 400);
	if(rseed != null) total = Math.round(0.7 * total + ((rseed.seed = rseed.seed * 16807 % 2147483647) & 1073741823) % 30 / 100 * total);
	return { total : total, prime : Math.floor(total * 0.6 / 10) * 10, bonus : Math.floor(total * 0.4)};
}
MissionGen.getMissionEffectName = function(mdata) {
	var $e = mdata._type;
	switch( $e[1] ) {
	case 25:
	var n = $e[4], ext = $e[3], v = $e[2];
	{
		return v;
	}break;
	default:{
		return null;
	}break;
	}
}
MissionGen.getTime = function(mdata,leetMode) {
	var t = 999 + (function($this) {
		var $r;
		var $e = mdata._type;
		switch( $e[1] ) {
		case 27:
		var n = $e[3], ext = $e[2];
		{
			$r = DateTools.hours(24);
		}break;
		default:{
			$r = DateTools.minutes(2 + mdata._gl * 0.5);
		}break;
		}
		return $r;
	}(this));
	if(mdata._gl == 4) t += DateTools.minutes(10);
	if(mdata._gl == 5) t += DateTools.minutes(1);
	if(leetMode) t += DateTools.seconds(40);
	return t;
}
MissionGen.hasTimer = function(mdata) {
	return !MissionGen.isTutorial(mdata);
}
MissionGen.getGameLevel = function(xp) {
	var gl = 0;
	{
		var _g = 0, _g1 = MissionGen.XP_LEVELS;
		while(_g < _g1.length) {
			var lxp = _g1[_g];
			++_g;
			if(xp >= lxp) gl++;
		}
	}
	return gl;
}
MissionGen.getXp = function(gl) {
	if(gl <= 0) return 0;
	if(gl > MissionGen.XP_LEVELS.length) return 9999;
	else return MissionGen.XP_LEVELS[gl - 1];
}
MissionGen.getPrime = function(base,tries) {
	if(tries <= 0) return base;
	if(tries >= MissionGen.getMaxTries()) return 0;
	else return Math.ceil(base * MissionGen.TRIES_REDUC[tries - 1]);
}
MissionGen.getMaxTries = function() {
	return MissionGen.TRIES_REDUC.length;
}
MissionGen.getTutorial = function(mdata) {
	null;
}
MissionGen.isType = function(mdata,mtype) {
	return mdata._type[1] == mtype[1];
}
MissionGen.isTutorial = function(mdata) {
	return mdata._gl <= 3;
}
MissionGen.prototype.texts = null;
MissionGen.prototype.fsNames = null;
MissionGen.prototype.names = null;
MissionGen.prototype.generate = function(glevel,seed) {
	var rseed = new mt.Rand(0);
	rseed.initSeed(seed);
	var list = this.getMissionList(rseed,glevel);
	var mtype = list[((rseed.seed = rseed.seed * 16807 % 2147483647) & 1073741823) % list.length];
	var mprime = MissionGen.getPrimeByLevel(glevel,rseed);
	var $e = mtype;
	switch( $e[1] ) {
	case 26:
	{
		mprime.prime = 500;
		mprime.bonus = 0;
	}break;
	case 27:
	var n = $e[3], ext = $e[2];
	{
		mprime.prime = 700;
		mprime.bonus = 0;
	}break;
	case 28:
	var f = $e[2];
	{
		mprime.prime = 800;
		mprime.bonus = 0;
	}break;
	default:{
		null;
	}break;
	}
	var m = { _seed : seed, _color : this.getCorpColor(rseed), _prime : mprime.prime, _bonus : mprime.bonus, _corp : this.names.get("corp"), _short : "", _details : "", _type : mtype, _xp : 1, _gl : glevel, _cards : new List()};
	this.fillObjective(m);
	return m;
}
MissionGen.prototype.drawOne = function(rseed,list) {
	return list[((rseed.seed = rseed.seed * 16807 % 2147483647) & 1073741823) % list.length];
}
MissionGen.prototype.getMissionList = function(rseed,glevel) {
	var list = new Array();
	if(glevel == 1) list = list.concat([_MissionPattern._MTutorial]);
	if(glevel == 2) list = list.concat([_MissionPattern._MTutorialDelete("mail",5)]);
	if(glevel == 3) list = list.concat([_MissionPattern._MTutorialBypass(this.fsNames.get("tutorial_doc"))]);
	if(glevel >= 4 && glevel < 5) list = list.concat([_MissionPattern._MDelete(this.names.get("musername"),this.fsNames.get("mission_doc"))]);
	if(glevel >= 4 && glevel < 6) list = list.concat([_MissionPattern._MCleanTerminal(this.names.get("musername")),_MissionPattern._MCopy(this.names.get("musername"),this.fsNames.get("mission_doc")),_MissionPattern._MSteal(this.names.get("musername"),this.fsNames.get("mission_doc"))]);
	if(glevel >= 4 && glevel < 7) list = list.concat([_MissionPattern._MCopyMail(this.names.get("musername"),this.names.get("musername"))]);
	if(glevel >= 5) {
		var parentKey = this.drawOne(rseed,["/doc","/mail"]);
		list = list.concat([_MissionPattern._MSpy(this.names.get("musername")),_MissionPattern._MDeliverFile(parentKey,this.fsNames.get(parentKey),this.fsNames.get("secret.doc"),this.names.get("musername"))]);
	}
	if(glevel >= 5 && glevel < 7) list = list.concat([_MissionPattern._MGetVirus(this.names.get("virusname"),this.drawOne(rseed,["lib","prog"]),((rseed.seed = rseed.seed * 16807 % 2147483647) & 1073741823) % 5 + 5),_MissionPattern._MCrashPrinter(this.fsNames.get("/sys_printer")),_MissionPattern._MCrashTerminal(this.names.get("musername"))]);
	if(glevel >= 6) list = list.concat([_MissionPattern._MCorruptDisplay(this.texts.get("place").toLowerCase()),_MissionPattern._MPasswords(this.fsNames.get("/sys_db")),_MissionPattern._MDeleteAll(this.names.get("musername"),"mail")]);
	if(glevel >= 6 && glevel < 9) list = list.concat([_MissionPattern._MDeleteAll(this.names.get("musername"),"doc"),_MissionPattern._MModerate(this.names.get("musername")),_MissionPattern._MOverwriteFiles(this.names.get("musername"),"doc"),_MissionPattern._MOverwriteFiles(this.names.get("musername"),"mail")]);
	if(glevel >= 7) list = list.concat([_MissionPattern._MFindMails(this.names.get("musername"),((rseed.seed = rseed.seed * 16807 % 2147483647) & 1073741823) % 3 + 2),_MissionPattern._MCompromiseMail(this.names.get("musername")),_MissionPattern._MTV(this.names.get("hotTv"),this.names.get("badTv")),_MissionPattern._MTVTheft(this.names.get("tv"),this.names.get("tvProgTheft")),_MissionPattern._MTVTheft(this.names.get("hotTv"),this.names.get("hotProgTheft")),_MissionPattern._MTVCrash(this.names.get("tv")),_MissionPattern._MCrashDB(this.fsNames.get("/sys_db"))]);
	if(glevel >= 8) list = list.concat([_MissionPattern._MSpyCam,_MissionPattern._MCleanSecurity,_MissionPattern._MCamRec(this.fsNames.get("archive.video")),_MissionPattern._MGameHack(this.names.get("gameName"),this.names.get("gameServer"),this.names.get("gameChar"))]);
	if(glevel >= 9) list = list.concat([_MissionPattern._MCleanCriminal(this.names.get("musername")),_MissionPattern._MFalsifyCam(this.fsNames.get("roomMission")),_MissionPattern._MArrest(this.names.get("musername"))]);
	return list;
}
MissionGen.prototype.getCorpColor = function(rseed) {
	var cstr = MissionGen.CORP_COLORS[rseed.random(MissionGen.CORP_COLORS.length)];
	return Std.parseInt(StringTools.replace(cstr,"#","0x"));
}
MissionGen.prototype.makeTextData = function(m) {
	var $e = m._type;
	switch( $e[1] ) {
	case 0:
	var str = $e[2];
	{
		this.texts.set("owner",str,true);
	}break;
	case 1:
	var fname = $e[3], owner = $e[2];
	{
		this.texts.set("owner",owner,true);
		this.texts.set("file",fname);
	}break;
	case 2:
	var ext = $e[3], owner = $e[2];
	{
		this.texts.set("owner",owner,true);
		this.texts.set("ext",ext);
	}break;
	case 3:
	var fname = $e[3], owner = $e[2];
	{
		this.texts.set("owner",owner,true);
		this.texts.set("file",fname);
	}break;
	case 4:
	var fname = $e[3], owner = $e[2];
	{
		this.texts.set("owner",owner,true);
		this.texts.set("file",fname);
	}break;
	case 7:
	var str = $e[2];
	{
		this.texts.set("target",str);
	}break;
	case 8:
	var owner = $e[2];
	{
		this.texts.set("owner",owner,true);
	}break;
	case 5:
	var str = $e[2];
	{
		this.texts.set("target",str);
	}break;
	case 9:
	var owner = $e[2];
	{
		this.texts.set("owner",owner,true);
	}break;
	case 10:
	var sender = $e[3], owner = $e[2];
	{
		this.texts.set("owner",owner,true);
		this.texts.set("sender",sender,true);
	}break;
	case 11:
	var n = $e[3], owner = $e[2];
	{
		this.texts.set("owner",owner,true);
	}break;
	case 12:
	var str = $e[2];
	{
		this.texts.set("target",str);
	}break;
	case 13:
	{
		null;
	}break;
	case 14:
	var fname = $e[2];
	{
		this.texts.set("file",fname);
	}break;
	case 15:
	var name = $e[2];
	{
		this.texts.set("name",name,true);
	}break;
	case 16:
	var name = $e[2];
	{
		this.texts.set("name",name,true);
	}break;
	case 17:
	var name = $e[2];
	{
		this.texts.set("name",name,true);
	}break;
	case 18:
	var sector = $e[2];
	{
		this.texts.set("sector",sector,true);
	}break;
	case 19:
	{
		null;
	}break;
	case 20:
	var name = $e[2];
	{
		this.texts.set("name",name);
	}break;
	case 21:
	var place = $e[2];
	{
		this.texts.set("place",place);
	}break;
	case 6:
	var to = $e[5], file = $e[4], pname = $e[3], pk = $e[2];
	{
		this.texts.set("folder",pname);
		this.texts.set("file",file);
		this.texts.set("name",to);
	}break;
	case 22:
	var ext = $e[3], owner = $e[2];
	{
		this.texts.set("name",owner);
		this.texts.set("ext",ext.toUpperCase());
	}break;
	case 23:
	var char = $e[4], server = $e[3], game = $e[2];
	{
		this.texts.set("game",game);
		this.texts.set("server",server);
		this.texts.set("char",$char);
	}break;
	case 24:
	var v = $e[2];
	{
		this.texts.set("vname",v);
	}break;
	case 25:
	var n = $e[4], ext = $e[3], v = $e[2];
	{
		this.texts.set("vname",v);
		this.texts.set("ext",ext.toUpperCase());
	}break;
	case 26:
	{
		null;
	}break;
	case 27:
	var n = $e[3], ext = $e[2];
	{
		this.texts.set("ext",ext.toUpperCase());
		this.texts.set("n",Std.string(n));
	}break;
	case 28:
	var f = $e[2];
	{
		this.texts.set("file",f);
	}break;
	case 29:
	var tt = $e[3], tf = $e[2];
	{
		this.texts.set("tvFrom",tf);
		this.texts.set("tvTo",tt);
	}break;
	case 31:
	var program = $e[3], tv = $e[2];
	{
		this.texts.set("tv",tv);
		this.texts.set("program",program);
	}break;
	case 30:
	var tv = $e[2];
	{
		this.texts.set("tv",tv);
	}break;
	}
	this.texts.set("corp",m._corp);
}
MissionGen.prototype.fillObjective = function(m) {
	this.makeTextData(m);
	var tkey = Std.string(m._type).substr(1).split("(")[0];
	m._short = this.texts.get(tkey);
	var details = this.texts.get(tkey + "_details");
	var $e = m._type;
	switch( $e[1] ) {
	case 27:
	var n = $e[3], ext = $e[2];
	{
		m._details = details;
	}break;
	default:{
		this.texts.set("briefing",details);
		if(MissionGen.isTutorial(m)) m._details = this.texts.get("briefing");
		else m._details = this.texts.get("missionDetails");
	}break;
	}
}
MissionGen.prototype.__class__ = MissionGen;
if(typeof haxe=='undefined') haxe = {}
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
if(typeof js=='undefined') js = {}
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
DateTools = function() { }
DateTools.__name__ = ["DateTools"];
DateTools.__format_get = function(d,e) {
	return (function($this) {
		var $r;
		switch(e) {
		case "%":{
			$r = "%";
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
if(typeof data=='undefined') data = {}
data.TextXml = function(seed,raw,xname,fl_adult) { if( seed === $_ ) return; {
	if(fl_adult == null) fl_adult = false;
	this.xmlName = xname;
	if(raw == null || raw == "") throw "no data for " + this.xmlName;
	this.rseed = new mt.Rand(0);
	this.otherTextXml = new List();
	this.rseed.initSeed(seed);
	this.texts = new Hash();
	this.tvars = new Hash();
	this.fl_autoCaps = false;
	this.fl_underscoreRep = false;
	var lines = raw.split("\n");
	var key = null;
	{
		var _g = 0;
		while(_g < lines.length) {
			var line = lines[_g];
			++_g;
			var trimmed = this.trim(line);
			if(trimmed.length == 0) continue;
			if(line.charAt(0) == " ") this.fatal("unexpected leading space around key " + key);
			if(line.charAt(0) != "\t") key = trimmed.toLowerCase();
			else {
				if(key == null) this.fatal("unexpected : " + line);
				if(this.texts.get(key) == null) this.texts.set(key,new Array());
				if(trimmed.indexOf("__adult__") >= 0) {
					if(!fl_adult) continue;
					else trimmed = StringTools.replace(trimmed,"__adult__","");
				}
				this.texts.get(key).push(trimmed);
			}
		}
	}
}}
data.TextXml.__name__ = ["data","TextXml"];
data.TextXml.prototype.xmlName = null;
data.TextXml.prototype.rseed = null;
data.TextXml.prototype.texts = null;
data.TextXml.prototype.tvars = null;
data.TextXml.prototype.fl_autoCaps = null;
data.TextXml.prototype.fl_underscoreRep = null;
data.TextXml.prototype.otherTextXml = null;
data.TextXml.prototype.registerOtherXml = function(tx) {
	if(this.otherTextXml == null) this.otherTextXml = new List();
	this.otherTextXml.add(tx);
}
data.TextXml.prototype.getOtherXml = function(xname,key) {
	{ var $it0 = this.otherTextXml.iterator();
	while( $it0.hasNext() ) { var tx = $it0.next();
	if(tx.xmlName.toLowerCase() == xname.toLowerCase()) return tx.get(key);
	}}
	this.fatal("external reference [" + key + "] not found in [" + xname + "] (forgot to register ?)");
	return null;
}
data.TextXml.prototype.exists = function(key) {
	return this.texts.get(key) != null;
}
data.TextXml.prototype.get = function(key,rs,fl_firstRecurs) {
	if(fl_firstRecurs == null) fl_firstRecurs = true;
	if(rs == null) rs = this.rseed;
	key = key.toLowerCase();
	if(key.indexOf(data.TextXml.EXTERNAL_SEP) >= 0) {
		var a = key.split(data.TextXml.EXTERNAL_SEP);
		var str = this.getOtherXml(a[0],a[1]);
		return str;
	}
	var list = this.texts.get(key);
	if(key == null || list == null || list.length == 0) this.fatal("unknown reference " + key + " list=" + list + " texts=" + this.texts);
	var str = list[((rs.seed = rs.seed * 16807 % 2147483647) & 1073741823) % list.length];
	var list1 = str.split("%");
	if(list1.length > 1) {
		str = "";
		var i = 1;
		{
			var _g = 0;
			while(_g < list1.length) {
				var v = list1[_g];
				++_g;
				if(i % 2 == 0) {
					var append = this.get(v,rs,false);
					str += data.TextXml.GROUP_SEP + append + data.TextXml.GROUP_SEP;
				}
				else {
					str += v;
				}
				i++;
			}
		}
	}
	var list2 = str.split("¤");
	var str1 = "";
	{
		var _g1 = 0, _g = list2.length;
		while(_g1 < _g) {
			var i = _g1++;
			str1 += list2[i];
			var fid = ((rs.seed = rs.seed * 16807 % 2147483647) & 1073741823) % 100 + 1;
			if(i < list2.length - 1) str1 += "<img src='img_faces/" + fid + ".gif' alt='" + fid + "' class='face'/>";
		}
	}
	var list3 = str1.split("#");
	var str2 = "";
	{
		var _g1 = 0, _g = list3.length;
		while(_g1 < _g) {
			var i = _g1++;
			str2 += list3[i];
			if(i < list3.length - 1) str2 += "" + (((rs.seed = rs.seed * 16807 % 2147483647) & 1073741823) % 9 + 1);
		}
	}
	var list4 = str2.split("µ");
	var str3 = "";
	{
		var _g1 = 0, _g = list4.length;
		while(_g1 < _g) {
			var i = _g1++;
			str3 += list4[i];
			if(i < list4.length - 1) str3 += "" + String.fromCharCode("a".charCodeAt(0) + ((rs.seed = rs.seed * 16807 % 2147483647) & 1073741823) % 26);
		}
	}
	str3 = StringTools.replace(str3,"*"," ");
	str3 = StringTools.replace(str3,"€","");
	str3 = this.replaceVars(str3);
	if(fl_firstRecurs) {
		str3 = this.applyLang("fr",str3);
		str3 = StringTools.replace(str3,data.TextXml.GROUP_SEP,"");
		if(this.fl_autoCaps) str3 = this.capitalize(str3);
		str3 = StringTools.replace(str3,",.",".");
		str3 = StringTools.replace(str3,"\"\"","\"");
		str3 = StringTools.replace(str3,", ?","?");
		str3 = StringTools.replace(str3,", !","!");
		if(this.fl_underscoreRep) str3 = StringTools.replace(str3,"_"," ");
		str3 = this.trim(str3);
		str3 = StringTools.replace(str3,"| ","|");
		str3 = StringTools.replace(str3,"|","\n");
		str3 = StringTools.replace(str3,"[PCT]","%");
	}
	return str3;
}
data.TextXml.prototype.check = function() {
	{ var $it0 = this.texts.keys();
	while( $it0.hasNext() ) { var k = $it0.next();
	{
		var wlist = this.texts.get(k);
		{
			var _g = 0;
			while(_g < wlist.length) {
				var w = wlist[_g];
				++_g;
				if(w.split(data.TextXml.VAR_SEP).length % 2 == 0) this.fatal("invalid var : [" + w + "]");
				var keys = w.split("%");
				var i = 1;
				if(keys.length % 2 == 0) this.fatal("(CHECK) invalid string [" + w + "] in [" + k + "]");
				{
					var _g1 = 0;
					while(_g1 < keys.length) {
						var v = keys[_g1];
						++_g1;
						v = v.toLowerCase();
						if(i % 2 == 0) {
							if(v.indexOf(data.TextXml.EXTERNAL_SEP) >= 0) {
								var a = v.split(data.TextXml.EXTERNAL_SEP);
								if(this.getOtherXml(a[0],a[1]) == null) this.fatal("(CHECK) unknown external reference [" + v + "] in [" + k + "]");
							}
							else if(this.texts.get(v) == null) this.fatal("(CHECK) unknown reference [" + v + "] in [" + k + "]");
						}
						i++;
					}
				}
			}
		}
	}
	}}
}
data.TextXml.prototype.set = function(key,value,fl_isName) {
	if(fl_isName == null) fl_isName = false;
	if(fl_isName) {
		var words = value.split("_");
		{
			var _g1 = 0, _g = words.length;
			while(_g1 < _g) {
				var i = _g1++;
				words[i] = words[i].substr(0,1).toUpperCase() + words[i].substr(1);
			}
		}
		value = words.join(" ");
	}
	this.tvars.set(key,value);
}
data.TextXml.prototype.resetVars = function() {
	this.tvars = new Hash();
}
data.TextXml.prototype.capitalize = function(str) {
	var chars = str.split("");
	chars[0] = chars[0].toUpperCase();
	str = "";
	var fl_cap = true;
	{
		var _g = 0;
		while(_g < chars.length) {
			var c = chars[_g];
			++_g;
			if(this.isLetter(c)) if(fl_cap) {
				c = this.superUpper(c);
				fl_cap = false;
			}
			if(!Math.isNaN(Std.parseInt(c))) fl_cap = false;
			str += c;
			if(c == "." || c == "?" || c == "!" || c == "|") fl_cap = true;
		}
	}
	return str;
}
data.TextXml.prototype.isLetter = function(c) {
	var code = c.charCodeAt(0);
	return code >= 65 && code <= 90 || code >= 97 && code <= 122 || data.TextXml.SPECIAL_LETTERS.indexOf(c) >= 0;
}
data.TextXml.prototype.isVoyel = function(c) {
	c = c.toLowerCase();
	return c == "a" || c == "e" || c == "i" || c == "o" || c == "u" || c == "y" || data.TextXml.VOYEL_LOWERS.indexOf(c) >= 0 || data.TextXml.VOYEL_UPPERS.indexOf(c) >= 0;
}
data.TextXml.prototype.superUpper = function(c) {
	var up = c.toUpperCase();
	if(up != c) return up;
	else {
		var lowers = data.TextXml.VOYEL_LOWERS + data.TextXml.CONS_LOWERS;
		var uppers = data.TextXml.VOYEL_UPPERS + data.TextXml.CONS_UPPERS;
		var idx = lowers.indexOf(c);
		if(idx >= 0) return uppers.substr(idx,1);
		return c;
	}
}
data.TextXml.prototype.matchTransition = function(w1,w2,v1,v2) {
	if(w2 == null) return false;
	if(w1.indexOf(data.TextXml.GROUP_SEP) < 0 && w2.indexOf(data.TextXml.GROUP_SEP) < 0) return false;
	w1 = StringTools.replace(w1.toLowerCase(),data.TextXml.GROUP_SEP,"");
	w2 = StringTools.replace(w2.toLowerCase(),data.TextXml.GROUP_SEP,"");
	return w1 == v1 && w2 == v2;
}
data.TextXml.prototype.matchVoyelTransition = function(w1,w2,v1) {
	if(w2 == null) return false;
	if(w1.indexOf(data.TextXml.GROUP_SEP) < 0 && w2.indexOf(data.TextXml.GROUP_SEP) < 0) return false;
	w1 = StringTools.replace(w1.toLowerCase(),data.TextXml.GROUP_SEP,"");
	w2 = StringTools.replace(w2,data.TextXml.GROUP_SEP,"");
	return w1 == v1 && this.isVoyel(w2.substr(0,1));
}
data.TextXml.prototype.applyLang = function(lang,str) {
	var words = str.split(" ");
	switch(lang) {
	case "fr":{
		str = "";
		{
			var _g1 = 0, _g = words.length;
			while(_g1 < _g) {
				var i = _g1++;
				var w = words[i].toLowerCase();
				if(this.matchVoyelTransition(w,words[i + 1],"de")) str += "d'";
				else if(this.matchVoyelTransition(w,words[i + 1],"que")) str += "qu'";
				else if(this.matchVoyelTransition(w,words[i + 1],"du")) str += "de l'";
				else if(this.matchVoyelTransition(w,words[i + 1],"le")) str += "l'";
				else if(this.matchTransition(w,words[i + 1],"de","le")) {
					str += "du";
					words[i + 1] = "";
				}
				else if(this.matchTransition(w,words[i + 1],"à","le")) {
					str += "au";
					words[i + 1] = "";
				}
				else str += words[i] + " ";
			}
		}
	}break;
	}
	return str;
}
data.TextXml.prototype.replaceVars = function(str) {
	var base = str;
	if(str == null || str.length <= 0) return str;
	var list = str.split(data.TextXml.VAR_SEP);
	if(list.length == 1) return str;
	str = "";
	var i = 0;
	{
		var _g = 0;
		while(_g < list.length) {
			var key = list[_g];
			++_g;
			if(i++ % 2 == 0) {
				str += key;
				continue;
			}
			else {
				if(this.tvars.get(key) == null) this.fatal("unknown variable '" + key + "' in : " + base);
				str += this.tvars.get(key);
			}
		}
	}
	return str;
}
data.TextXml.prototype.trim = function(str) {
	while(str.charAt(0) == " " || str.charAt(0) == "\t") str = str.substr(1);
	while(str.charAt(str.length - 1) == " " || str.charAt(str.length - 1) == "\t") str = str.substr(0,str.length - 1);
	while(str.indexOf("  ") >= 0) str = StringTools.replace(str,"  "," ");
	str = StringTools.replace(str," ,",",");
	str = StringTools.replace(str,"\n","");
	str = StringTools.replace(str,"\r","");
	return str;
}
data.TextXml.prototype.fatal = function(msg) {
	throw "[" + this.xmlName + "] " + msg;
}
data.TextXml.prototype.__class__ = data.TextXml;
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
$_ = {}
js.Boot.__res = {}
js.Boot.__init();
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
	js.Lib.document = document;
	js.Lib.window = window;
	onerror = function(msg,url,line) {
		var f = js.Lib.onerror;
		if( f == null )
			return false;
		return f(msg,[url+":"+line]);
	}
}
{
	haxe.Resource.content = [{ name : "xml_fsNames_fr", data : "s14544:ZmlsZS5kb2MKCSVkb2NuYW1lJSMuZG9jCgklZG9jbmFtZSUuZG9jCgpmaWxlLmRvY19zdHVkZW50CgklZG9jc3R1ZGVudG5hbWUlIy5kb2MKCSVkb2NzdHVkZW50bmFtZSUuZG9jCgpmaWxlLmxpYgoJJWxpYm5hbWUlLmxpYgoKZmlsZS5kYXRhCgklbGlibmFtZSUuZGF0YQoKZmlsZS5wcm9nCgklcHJvZ25hbWUlLnByb2cKCmZpbGUucnVubmVyCgklcnVubmVybmFtZSUucHJvZwoKZmlsZS5zZXR1cAoJJXNldHVwbmFtZSUucHJvZwoKZmlsZS52aWRlbwoJJXZpZGVvbmFtZSUudmlkZW8KCmZpbGUuaW1hZ2UKCSVpbWFnZW5hbWUlLmltYWdlCgpmaWxlLm11c2ljCgklbXVzaWNuYW1lJS5tcDMKCmZpbGUucGFzcwoJcGFzc3dkJXZlciUucGFzcwoJcGFzc3dvcmRzJXZlciUucGFzcwoJYXV0aGVudGlmaWNhdGlvbiV2ZXIlLnBhc3MKCmdsb2JhbC5wYXNzCgltYXN0ZXIgcGFzc3dvcmRzJXZlciUucGFzcwoJZ2xvYmFsIHBhc3N3b3JkcyV2ZXIlLnBhc3MKCXBhc3N3b3JkIGRhdGFiYXNlJXZlciUucGFzcwoKZmlsZS5tYWlsCglyZWN1ICVkYXRlJS5tYWlsCgpmaWxlLmd1YXJkaWFuCglkZWYtwrUjIyMuZ2FyZGllbgoKZmlsZS5jb3JlCglNQUlUUkUtIyPCtS5DT0VVUgoKZmlsZS5jb250cm9sCgkjIyPCtS5jb250cm9sCgkjI8K1LSMuY29udHJvbAoKZmlsZS5hbnRpdmlyCglOL0EKCmZpbGUucGFjawoJYXJjaGl2ZSAlZGF0ZSUucGFjawoKZmlsZS5sb2cKCWVucmVnaXN0cmVtZW50cyAjIyMtIyMtwrUubG9nCglzdXJ2ZWlsbGFuY2UgIyMjLSMjLcK1LmxvZwoKZmlsZS5yb3V0ZQoJY29ubmV4aW9ucyV2ZXIlLnJlc2VhdQoKYW50aXZpci5pbmRleAoJYW50aXZpcnVzJXZlciUuaW5kZXgKCmFsbC5pbmRleAoJZmljaGllcnMldmVyJS5pbmRleAoKY3JpbWUuZGF0YQoJdXRpbGlzYXRldXIgIyMjLSMjIy3CtS5kYXRhCgphcmNoaXZlLmRhdGEKCWFyY2hpdmUgJXRpbWUlICVkYXRlJS5kYXRhCgphcmNoaXZlLnZpZGVvCglyZWMgJXRpbWUlICVkYXRlJS52aWRlbwoKbW9uZXkuZ2FtZQoJZ29sZC5nYW1lCgpzdGF0cy5nYW1lCglzdGF0aXN0aXF1ZXMuZ2FtZQoKaW52LmdhbWUKCWVxdWlwZW1lbnQuZ2FtZQoKZmlsZS5iYWNrdXAKCWJhY2t1cC0jIyMjLcK1wrUjLmFyY2hpdmUKCnBsYXlsaXN0LmRhdGEKCWFmZmljaGFnZSAldGltZSUuZGF0YQoJcHVibGljaXRlICV0aW1lJS5kYXRhCgltYXJrZXRpbmcgJXRpbWUlLmRhdGEKCnBsYXlsaXN0LnN1YnZlcnNpdmUuZGF0YQoJcG9ybi0jIyMjLmRhdGEKCWxvbC0jIyMuZGF0YQoJWFhYLSMjIy5kYXRhCgloYWNrZXJTcGFtLSMjIy5kYXRhCgp0dnByb2cuZGF0YQoJJXhtbF9uYW1lczp0dlByb2clLmRhdGEKCmFudGl2aXJFeHQKCUFOVElWSVIKCm1pc3Npb25fZG9jCgklc2VjcmV0JS0jIy3CtS5kb2MKCSVzZWNyZXQlLSVtb250aCUtwrUjIy5kb2MKCXJhcHBvcnQgJXNlY3JldCUgIyMtwrUuZG9jCgklc2VjcmV0JSAtIGRvbm7DqWVzICVkb21haW4lLmRvYwoJJXNlY3JldCUgLSByw6lzdWx0YXRzICMjLcK1Iy5kb2MKCSVzZWNyZXQlIC0gcsOpc3VsdGF0cyAlbW9udGglLmRvYwoKdHV0b3JpYWxfZG9jCglDSUJMRSBNSVNTSU9OLmRvYwoKL3N5c190ZXJtaW5hbF8xCgkldGVybWluYWwlIDo6b3duZXI6OgoKL3N5c190ZXJtaW5hbF8yCgkldGVybWluYWwlIDo6b3duZXI6OgoKL3N5c190ZXJtaW5hbF8zCgkldGVybWluYWwlIDo6b3duZXI6OgoKL3N5c190ZXJtaW5hbF80CgkldGVybWluYWwlIDo6b3duZXI6OgoKL3N5c190ZXJtaW5hbF81CgkldGVybWluYWwlIDo6b3duZXI6OiA1Cgovc3lzX3RyZWFzdXJlCgklYmFja3VwTmFtZSUKCi9zeXNfdHV0bwoJVGVybWluYWwgZCdlbnRyYcOubmVtZW50Cgovc3lzX3R1dG9fZmlyZXdhbGwKCUZpcmV3YWxsIGQnZW50cmHDrm5lbWVudAoKL3N5c19tdWx0aV91c2VycwoJQ2VudHJhbGUgdXRpbGlzYXRldXJzCglTZXJ2ZXVyIGNlbnRyYWwKCSV0ZXJtaW5hbCUgY2VudHJhbAoJU2VydmV1ciBtdWx0aS11dGlsaXNhdGV1cnMKCi9zeXNfcHJpbnRlcgoJJXByaW50ZXJuYW1lJQoJSW1wcmltICVwcmludGVybmFtZSUKCi9zeXNfZ2F0ZQoJRmlyZXdhbGwgJWZpcmV3YWxsTmFtZSUKCVBhcmVmZXUgJWZpcmV3YWxsTmFtZSUKCi9zeXNfZGIKCVNlcnZldXIgZGUgZG9ubmVlcyDCtSMjCglEYXRhYmFzZSDCtSMKCU15U0tMIDEwLiMjCglBdXJhY2xlIGRvbm5lZXMgI8K1CglkQmFjbGUgJXJvbWFuJQoJREIjICVyb21hbiUKCU1GIEFzY2VzcyAjLiMKCVNLTCBMaXRlICMKCUluZm9ybWF4ICVyb21hbiUKCi9zeXNfc2xvd2VyCglyYWxlbnRpc3NldXJfIyPCtQoKL3N5c19rZXlwYWQKCUNvZGUgZCdhY2PDqHMgJXJvb20lCglDb250csO0bGUgZGUgcG9ydGUgJXJvb20lCglEaWdpY29kZSAlcm9vbSUKCi9zeXNfY2FtZXJhCgklY2FtTmFtZSUgJXJvb20lCgovc3lzX2NyaW1lX2RiCglmaWNoaWVyIGNyaW1pbmVscyAjIyMtIy0jwrUKCXJlZ2lzdHJlIGNyaW1pbmVsICMjIy0jLSPCtQoKL3N5c19hbGFybQoJQW50aS1pbnRydXNpb24gJWZpcmV3YWxsTmFtZSUKCi9zeXNfbG9jawoJU2VydmV1ciBWZXJyb3UgJWxvY2tOYW1lJQoKL3N5c19sb2NrX2xpZ2h0CglTZXJ2ZXVyIE1pY3JvLVZlcnJvdSAlbG9ja05hbWUlCgovc3lzX2Rpc3BsYXkKCVNlcnZldXIgw6ljcmFuLWfDqWFudCAlcm9tYW4lCgnDiWNyYW4gZ8OpYW50ICVyb21hbiUKCUFmZmljaGFnZSBwdWJsaWMgY2VudHJhbCAlcm9tYW4lCglTZXJ2ZXVyIGFmZmljaGFnZSBwdWJsaWMgJXJvbWFuJQoKL3N5c19nYW1lCgkleG1sX25hbWVzOmdhbWVTZXJ2ZXIlCgovc3lzX2Z0cAoJU2VydmV1ciBGaWNoaWVycyAlcm9tYW4lCglTZXJ2ZXVyIEZUUCAlcm9tYW4lCglGaWNoaWVycyAlcm9tYW4lCgovc3lzX3R2CgkleG1sX25hbWVzOnR2JQoKCgovcHJvZ3JhbXMKCXByb2cKCXByb2dyYW1tZXMKCW1lc1Byb2dyYW1tZXMKCWxvZ2ljaWVscwoKL3Byb2dyYW1zX3Nob3J0CglQUkcKCi9wcm9ncmFtCgklcHJvZ25hbWUlCgovZG9jCglkb2N1bWVudHMKCWRvY3MKCW1lcyBkb2NzCgovcGFjawoJcmVzc291cmNlICMjIyMtIyPCtQoKL3BhY2tzCglyZXNzb3VyY2VzCgoKL2RvY19zaG9ydAoJRE9DCgovbWFpbAoJbWFpbHMKCWNvdXJyaWVycwoJZS1tYWlscwoKL21haWxfc2hvcnQKCU1MCgovZnRwCglmaWNoaWVycyV2ZXIlCglmaWxlcyV2ZXIlCgovdHJlYXN1cmUKCWNvcmJlaWxsZSAlbW9udGglICMjIy0jIwoKL29sZG1haWwKCWFyY2hpdmVzICUvbWFpbCUgIy0jCgovb2xkbWFpbF9zaG9ydAoJTUwKCi9jb3JlCglub3lhdSV2ZXIlCi9jb3JlX3Nob3J0CglDT1IKCi9zeXN0ZW1fdHV0bwoJRG9zc2llciAjIy3CtQoKL3N5c3RlbV90dXRvX2ZpcmV3YWxsCglTeXN0ZW1lCgovc3lzdGVtX2xpZ2h0Cgl3aW4ld2ludmVyJQoKL3N5c3RlbV9zdHJvbmcKCXN5cyV2ZXIlIHBybwoJc3lzdGVtJXZlciUgcHJvZmVzc2lvbmFsCglzeXMldmVyJSBwcm9mZXNzaW9uYWwKCXN5c3RlbSV2ZXIlIHVsdGltYXRlCglzeXN0ZW0ldmVyJSBleHBlcnQKCi9zeXN0ZW1fc21hbGwKCXN5c3RlbWUldmVyJQoKL2dhdGVfc3lzdGVtCglzeXN0ZW1lJXZlciUKCi9zeXN0ZW1fbGlnaHRfc2hvcnQKCVNZUwovc3lzdGVtX3N0cm9uZ19zaG9ydAoJU1lTCi9zeXN0ZW1fc21hbGxfc2hvcnQKCVNZUwovZ2F0ZV9zeXN0ZW1fc2hvcnQKCVNZUwoKL2p1bmsKCSVkb3dubG9hZCUKCSVmdW4lJWV4dHJhJQoJJWp1bmslJWRhdGVleHRyYSUKCSVuZXclCgklcGVyc29uYWwlJWRhdGVleHRyYSUKCi9oaXN0b3J5Cglkb2NfcmVjZW50cwoJaGlzdG9yaXF1ZQoJZmljaF9yZWNlbnRzCgovaGlzdG9yeV9zaG9ydAoJRE9DCgovbGliCglsaWIldmVyJQoJbGlicmFpcmllJXZlciUKCWJhc2UldmVyJQoJY29tJXZlciUKCWludGVyZmFjZSV2ZXIlCglkYXRhJXZlciUKCi91c2VycwoJdXRpbGlzYXRldXJzCgljb21wdGVzCgovdXNlcgoJJXhtbF9uYW1lczp1c2VybmFtZSUKCi9hZG1pbgoJYWRtaW5pc3RyYXRldXIKCWFkbWluCgovdXNlcnNpbmdsZQoJdXRpbGlzYXRldXIKCW1lcyBmaWNoaWVycwoJcGVyc29ubmVsCglwZXJzbwoKL3VzZXJzaW5nbGVfbm9kb2MKCXBlcnNvCgltZXMgZmljaGllcnMKCXBlcnNvbm5lbAoKCi91c2VyZG9jcwoJRG9ubsOpZXMgOjpvd25lcjo6CglQcm9maWwgOjpvd25lcjo6CglFc3BhY2UgOjpvd25lcjo6CglDb21wdGUgOjpvd25lcjo6CgovdXNlcnNpbmdsZV9jbGVhbgoJUHJvZmlsIDo6b3duZXI6OgoJQ29tcHRlIDo6b3duZXI6OgoJRXNwYWNlIDo6b3duZXI6OgoKL3dvcmsKCXRyYXZhaWwlZGF0ZWV4dHJhJQoJdHJhdmF1eCVkYXRlZXh0cmElCglib3Vsb3QlZGF0ZWV4dHJhJQoJZG9jc190cmF2YWlsJWRhdGVleHRyYSUKCi9tdXNpYwoJbXVzaXF1ZQoJemlrCgltdXNpYwoKL3ZpZGVvCgl2aWRlb3MKCXZpZGVvc18lZnVuJQoKL2ltYWdlCglwaG90b3NfJWZ1biUKCWltYWdlc18lZnVuJQoJaW1hZ2VzJWV4dHJhJQoJbWVzIGltYWdlcwoJbWVzIHBob3RvcwoJcGljJWV4dHJhJQoKL2NvbnRyb2wKCWNvbnRyb2xldXIldmVyJQoJY29udHJvbGUldmVyJQoJY29udHJvbCV2ZXIlCgovY29udHJvbF9zaG9ydAoJQ1RSCgovYW50aXZpcgoJQU5USS1WSVJVUyAlcHJvZ3N1Zml4JQoKL2NvbmZpZwoJcGFyYW1ldHJlcyV2ZXIlCgljb25maWcldmVyJQoJcmVnbGFnZXMldmVyJQoKL2NvbmZpZ19zaG9ydAoJQ0ZHCgovcGFzcwoJJS9jb25maWclCgovZGJkYXRhCglkb25uZWVzJXZlciUKCWRhdGEldmVyJQoJZGIldmVyJQoJZGF0YWJhc2UldmVyJQoKL2RiZGF0YV9zaG9ydAoJREIKCi9kYXRhCglkb25uZWVzJXZlciUKCWRhdGEldmVyJQoKL3BhZAoJaW50ZXJmYWNlIHNhaXNpZSAldmVyJQoJcGFkICV2ZXIlCgljbGF2aWVyICV2ZXIlCgovcG93ZXIKCWFsaW1lbnRhdGlvbiAldmVyJQoJYWxpbSAldmVyJQoJcG93ZXIgJXZlciUKCi9kaXNwbGF5CglhZmZpY2hhZ2UgJXZlciUKCWVjcmFuICV2ZXIlCglkaXNwbGF5ICV2ZXIlCgovZGVmZW5zZQoJcHJvdGVjdGlvbiAldmVyJQoJZGVmZW5zZSAldmVyJQoJc3lzZGVmICV2ZXIlCglhbnRpdmlydXMgJXZlciUKCXByb3RlY3QgJXZlciUKCXNlY3VyaXR5IGNlbnRlciAldmVyJQoKL2FyY2hpdmUKCWFyY2hpdmVzICMKCXNhdXZlZ2FyZGVzICMKCi92aWRlb19hcmNoaXZlCglyZWNvcmRzICMjIy3CtS0jIwoJdmlkZW9zICMjIy3CtS0jIwoJc2F1dmVnYXJkZXMgIyMjLcK1LSMjCgllbnJlZ2lzdHJlbWVudHMgIyMjLcK1LSMjCgovY3JpbWVEYXRhCglkb25uZWVzIHV0aWxpc2F0ZXVycyDCtcK1LSMjIwoJYmFzZSB1dGlsaXNhdGV1cnMgwrXCtS0jIyMKCWZpY2hpZXJzIHV0aWxpc2F0ZXVycyDCtcK1LSMjIwoKL2NyaW1lRGF0YV9zaG9ydAoJQ1JJCgovc3ViQ3JpbWVEYXRhCglhcmNoaXZlcyAlZGF0ZSUKCi9pbmRleAoJaW5kZXgldmVyJQoKL2luZGV4X3Nob3J0CglJRFgKCi9wbGF5bGlzdAoJbGlzdGUgZGUgbGVjdHVyZQoJcGxheS1saXN0CgovdHYKCXByb2dyYW1tYXRpb24tIyMtI8K1CgovY2hhcnMKCXBlcnNvbm5hZ2VzLSMjIy3CtQoKL2NoYXIKCSV4bWxfbmFtZXM6Z2FtZUNoYXIlCgoKdGVybWluYWwKCUJ1cmVhdQoJUEMKCVBvc3RlCglUZXJtaW5hbAoKd2ludmVyCgnigqwKCSV2ZXIlCglkb3dzCglkaXIKCVhUCglWaXNwYQoKdmVyCgnigqwKCTMyCgk2NAoJOTcKCTEyOAoJIwoJX3dpbgoKcGVyc29uYWwKCXBlcnNvJWV4dHJhJQoJbWFpc29uCglwcml2ZQoJcGVyc29ubmVsCglwYXNfdG91Y2hlCgpuZXcKCW5vdXZlYXVfIwoJbm91dmVhdV9kb3NzaWVyXyMKCmp1bmsKCXRydWNzCglib3JkZWwKCWJhemFyCgl2cmFjCglmaWNoaWVycwoJbXlGaWxlcwoJbm9uVHJpZQoKZnVuCglmdW4KCWlkaW90CglzdHVwaWRlCglyaWRpY3VsZQoJZGViaWxlCglmdW5ueQoJYW11c2FudAoJYml6YXJyZQoJbWRyCglodW1vdXIKCW1hcnJhbnQKCWRyb2xlCgljb29sCglyaWdvbG8KCWxvbAoJZXhjZWxsZW50Cgl0ZXJyaWJsZQoKZG93bmxvYWQKCWRvd25sb2FkJWV4dHJhJQoJZG93bmxvYWRzCglmaWNoaWVyc1JlY3VzCglmaWNoaWVyc1JlY3VzCglmaWNoaWVyc1JlY3VzCgl0ZWxlY2hhcmdlbWVudAoJdGVsZWNoYXJnZW1lbnQKCXRlbGVjaGFyZ2VtZW50CglyZWNlcHRpb24lZXh0cmElCglhdHRhY2hlbWVudHMlZXh0cmElCgpkb2NuYW1lCgklZG9tYWluJSVleHRyYSUKCXJhcHBvcnQlZXh0cmElCglyZWNoXyVkb21haW4lCglwcmV2aXMKCWxpc3RlCglkZWJyaWVmJWV4dHJhJQoJcmVzdW0lZXh0cmElCglsaXN0aW5nCglwbGFubmluZyVleHRyYSUKCWRvbm5lZXMlZXh0cmElCglyZXN1bHRhdHMKCWlkZWVzJWV4dHJhJQoJdHJhdmF1eCVleHRyYSUKCXJldW5pb24lZXh0cmElCgkleG1sX25hbWVzOnVzZXJuYW1lJSVleHRyYSUKCmRvY3N0dWRlbnRuYW1lCgklZG9tYWluJSVleHRyYSUKCXJhcHBvcnQlZXh0cmElCglyZWNoXyVkb21haW4lCglpZGVlc18lZXh0cmElCgl0cmF2YXV4XyVleHRyYSUKCSV4bWxfbmFtZXM6dXNlcm5hbWUlJWV4dHJhJQoJcHJvamV0JWRvbWFpbiUlZXh0cmElCgljb3Vyc18lZG9tYWluJSVleHRyYSUKCXNlYW5jZSVkb21haW4lJWV4dHJhJQoJcG9seWNvcF8lZG9tYWluJSVleHRyYSUKCm1vbnRoCglqYW52CglmZXYKCW1hcnMKCWF2cgoJanVpbgoJanVpbAoJYW91dAoJc2VwdAoJb2N0Cglub3YKCWRlYwoKZGF5CglsdW5kaQoJbWFyZGkKCW1lcmNyCglqZXVkaQoJdmVuZHJlZGkKCXNhbWVkaQoKeWVhcgoJMjAwMQoJMjAwMgoJMjAwNQoJMjAwNgoJMjAwOAoJMjAwOQoJMjAxMAoKZG9tYWluCgltYXJrZXQKCWluZm9zCgl2ZW50ZXMKCWZpbmFuYwoJdGVjaAoKZGF0ZWV4dHJhCgnigqwKCeKCrAoJXyVtb250aCUKCV8leWVhciUKCmV4dHJhCgnigqwKCeKCrAoJ4oKsCgnigqwKCeKCrAoJ4oKsCgnigqwKCeKCrAoJXyVtb250aCUKCV8leWVhciUKCV8lZGF5JQoJXyVkb21haW4lCglfdXJnZW50CglfY29waWUKCV9iYWNrdXAKCV90b2RvCglfcmVjdQoJIyMKCSMKCSMKCgpsaWJuYW1lCglwZXJmJXZlciUKCWRhdGEjCgl3aW4ldmVyJQoJYmluYWlyZSV2ZXIlCglwYWNrYWdlIwoJbnNyZWcldmVyJQoJbWVtb3J5ICVsaWJleHRyYSUKCWNhY2hlICVsaWJleHRyYSUKCWd1aSAlbGliZXh0cmElCglhcGkgJWxpYmV4dHJhJQoJZmlsZSAlbGliZXh0cmElCglzaGVsbCAlbGliZXh0cmElCglkaWFsb2cgJWxpYmV4dHJhJQoKbGliZXh0cmEKCWFwaSAldmVyJQoJcGFjayAldmVyJQoJYW5zaSAldmVyJQoJZXJyb3IgJXZlciUKCW1hbmFnZXIgJXZlciUKCnJ1bm5lcm5hbWUKCXN0YXJ0CglsYW5jZXIKCWRlbWFycmVyCglleGVjdXRlcgoKcHJvZ25hbWUKCSVwcm9nZnVuYyVfJXByb2dkb21haW4lJXByb2dzdWZpeCUKCSVwcm9ncHJlZml4JSVwcm9nZnVuYyUlcHJvZ3N1Zml4JQoJJXByb2dwcmVmaXglJXByb2dkb21haW4lJXByb2dzdWZpeCUKCSVwcm9nZnVuYyUlcHJvZ2RvbWFpbiUjCgklcHJvZ2Z1bmMlJXByb2dzdWZpeCUKCSVwcm9nZG9tYWluJSMKCnByb2dmdW5jCgl0cmFpdAoJZWRpdGV1cgoJY3JlYXQKCWdlc3Rpb24KCXZpc3UKCWVudm9pCglleHBvcnQKCWV4cGxvcmV1cgoJY29tcHJlc3MKCWJhY2t1cAoJb2ZmaWNlCgpwcm9nZG9tYWluCgltYWlsCgl0ZXh0ZQoJaW1hZ2UKCWdyYXBoCgl0YWJsZXVyCglmaWNoaWVyCglkb2MKCXNpdGUKCW5vdGUKCXRyYW5zZmVydAoKcHJvZ3ByZWZpeAoJemlwCglzdXBlcgoJbWFnaWMKCWZhc3QKCWVhc3kKCW1lZ2EKCXVsdHJhCglzaW1wbGUKCnByb2dzdWZpeAoJ4oKsCgnigqwKCeKCrAoJX2ZyCglfc3VpdGUKCV9wcm8KCV9hZHYKCV9saWdodAoJXyPCtQoJIwoJJXZlciUKCnNldHVwbmFtZQoJaW5zdGFsbGV1cl8lcHJvZ2RvbWFpbiUKCWluc3RhbGxfJXByb2dkb21haW4lJXByb2dzdWZpeCUKCWluc3RhbGxhdGlvbgoJc2V0dXBfJXByb2dkb21haW4lJXByb2dzdWZpeCUKCSVmdW4lX2luc3RhbGwKCmNvcmVuYW1lCgljb3JlICVjb3JlZXh0cmElCglrZXJuZWwgJWNvcmVleHRyYSUKCXdpbiAlY29yZWV4dHJhJQoJY3JpdGljYWwgJWNvcmVleHRyYSUKCmNvcmVleHRyYQoJ4oKsCgkzMgoJNjQKCTEyOAoJIwoKYW5pbWFsCglwb3VsZXQKCXNpbmdlCgljaGllbgoJY2hhdAoJY2FuYXJkCglvaXNlYXUKCWxhcGluCglsaW9uCgl6ZWJyZQoJcGFudGhlcmUKCXRpZ3JlCgljaGV2YWwKCWh5ZW5lCgloYW1zdGVyCglwYW5kYQoKdmlkZW9uYW1lCgkleG1sX25hbWVzOmZpcnN0bmFtZSUgJWZ1biUKCSV2aWRlb0NoYXIlICV2aWRlb1RvcGljJSAlZnVuJQoJJXZpZGVvVG9waWMlICVmdW4lCglfX2FkdWx0X18ldmlkZW9Ub3BpYyUgJWhvdG5hbWUlCgkldmlkZW9DaGFyJSAlZnVuJQoJJWFuaW1hbCUgJWZ1biUKCV9fYWR1bHRfXyVmdW4lICVob3RuYW1lJSAldmlkZW9DaGFyJQoKaW1hZ2VuYW1lCgkldmlkZW9DaGFyJSAlZnVuJQoJJXZpZGVvVG9waWMlICVmdW4lCgkldmlkZW9DaGFyJSAlZnVuJQoJJXZpZGVvVG9waWMlICVmdW4lCgklYW5pbWFsJSAlZnVuJQoKdmlkZW9DaGFyCgklYW5pbWFsJQoJJXhtbF9uYW1lczpmaXJzdG5hbWUlCglfX2FkdWx0X19maWxsZQoJX19hZHVsdF9fZmVtbWUKCV9fYWR1bHRfX25hbmEKCWdhcmNvbgoJX19hZHVsdF9fbWVjCglob21tZQoJcG9saWNlCgltaWxpdGFpcmUKCXNvbGRhdAoJbmluamEKCWZhbnRvbWUKCWdob3N0Cgl0cnVjCgloYWNrZXIKCWVtcGxveWUKCXBpcmF0ZQoJdmlldXgKCWFydGlzdGUKCV9fYWR1bHRfX21pc3MKCVZJUAoJamV1bmVzCgloZXJvcwoJcHJlc2lkZW50Cglwb2xpdGlxdWUKCXZhbiBkYW1tZQoJbGFkeQoKdmlkZW9Ub3BpYwoJZXBpc29kZQoJc2VyaWUKCWFuaW1lCgltb250YWdlCglwb2tlcgoJamV1CglnYW1lCgl1cGxpbmsKCXNvY2lldGUKCWNvcnBvCgl0cmFpbGVyCgljaW5lbWEKCWdhbWVwbGF5Cglmb290YmFsbAoJdGVubmlzCglydWdieQoJY291cnNlCglzcG9ydAoJM2QKCWdyaXBwZQoJcGFydHkKCWZldGUKCWdyb3VwZQoJbXVzaXF1ZQoJZmlsbQoJZXh0cmFpdAoJbm91dmVhdQoJcmVjZW50Cglzb2Z0d2FyZQoJaWxsZWdhbAoJZGFuY2UKCW1vZGUKCXlldXgKCW11c2NsZQoJaXBob25lCgljb21iYXQKCWNvdXJzZQoJaW50ZXJ2aWV3Cgl0dgoJZGVtbwoKaG90bmFtZQoJYXNpYXRpcXVlCgl0b3AKCXRvcG1vZGVsCglob3QKCXNleHkKCWJvbWJlCgludQoJY2hhdWQKCmFydGlzdAoJJXN0YXIxJSVzdGFyMiUlbmFtZWV4dHJhJQoJJXN0YXIxJSVuYW1lZXh0cmElCgklc3RhcjElJXN0YXIyJQoKc3RhcjEKCWphY2sKCXN0aW4KCWJyaXQKCWcKCXgKCXBvd2VyCglyb2NrCglzdXBlcgoJbXVzaWMKCnN0YXIyCglmaXJlCglzb24KCXN0YXIKCWdpcmxzCgluZXkKCm5hbWVleHRyYQoJ4oKsCgnigqwKCeKCrAoJanIKCV9lcAoJX3JlbWl4CglfbWl4CgptdXNpY25hbWUKCSVhcnRpc3QlICMjCgklYXJ0aXN0JQoJcGlzdGUgIwoJcGlzdGUgMSMKCXRyYWNrICMKCXRyYWNrIDEjCgpwcmludGVybmFtZQoJY2Ftb24gwrXCtcK1ICMjCglkZXNrIMK1IyMgwrUKCWJlbGwgwrUjIwoJc3VwZXJqZXQgaMK1CglsYXNlciAjI8K1Cgljb2xvciBpwrUjCglzdHlsZXQgwrUjIyMKCXNtYXJ0IDYjIwoJc2VyaWUgIwoJZXBzaW4gIyPCtQoJb2ZmaWNlICMjwrUKCnJpZ2h0cwoJcGVybWlzc2lvbnMKCWRyb2l0cwoJYWNjZXMKCWF1dG9yaXNhdGlvbnMKCXV0aWxpc2F0ZXVycwoKY3JpdGljYWwKCeKCrAoJY3JpdGlxdWUKCWltcG9ydGFudAoJdXJnZW50CglzZWNyZXQKCXByaXZlCgpzZWNyZXQKCXRvcHNlY3JldAoJY29uZmlkZW50aWVsCglzZWNyZXQKCXByaXZlCgpjYW1OYW1lCglDYW3DqXJhCglWaWRlbyBzdXJ2ZWlsbGFuY2UKCUNhbWVyYSBzw6ljdXJpdGUKCnJvb20KCXBvcnRlICVkaXIlCgllbnRyZWUgJWRpciUKCXJldW5pb24KCWNvdWxvaXIgJWRpciUtIyMKCWJ1cmVhdSAjCglldGFnZSAjCglhc2NlbnNldXIgIwoJc2FsbGUgIyPCtQoKcm9vbU1pc3Npb24KCXNvdXMtc29sICMKCXN0b2NrYWdlICVkaXIlCglhcmNoaXZlcyAjCglzYWxsZSBzZXJ2ZXVyICPCtQoJc2VjdGV1ciAlZGlyJS0jCgpkaXIKCW5vcmQKCXN1ZAoJZXN0CglvdWVzdAoKdGltZQoJMCM6JW1pbiUKCTAjOiVtaW4lCgkxIzolbWluJQoJMSM6JW1pbiUKCTIwOiVtaW4lCgkyMTolbWluJQoJMjI6JW1pbiUKCTIzOiVtaW4lCgptaW4KCTEjCgkyIwoJMyMKCTQjCgk1IwoKZGF0ZQoJMCMtMCMtMjAxOQoJMSMtMCMtMjAxOQoJMiMtMCMtMjAxOQoJMiMtMTEtMjAxOQoJMSMtMTItMjAxOQoKcm9tYW4KCUlJCglJSUkKCUlWCglWSQoJWEkKCUlYCgpsZXR0ZXIKCUEKCUIKCUMKCUsKCVQKCVYKCVgKCVoKCmJhY2t1cE5hbWUKCSViYWsxJSViYWsyJSAlcm9tYW4lCgpiYWsxCglTYWZlCglDb29sCglTZWN1cmUKCVZpZ2lsYW50CglSQUlEIy0KCmJhazIKCUJhY2t1cAoJQXJjaGl2ZQoJU3RvcmFnZQoKZmlyZXdhbGxOYW1lCgklZncxJSVmdzIlICVyb21hbiUKCmxvY2tOYW1lCglNayAlcm9tYW4lCglMb2NrLSVyb21hbiUKCVRoaWVmLSVyb21hbiUKCmZ3MQoJQmxhY2sKCVJlZAoJU29saWQKCUNsZWFyCgpmdzIKCUljZQoJU3RvbmUKCVNtb2tlCglEcmFnb24KCVNuYWtlCglTdGVlbAoJSXJvbgoJVGl0YW4KCnNlY3JldC5kb2MKCXRvcCBzZWNyZXQgIyMjLmRvYwoJc2VjcmV0IyMjLmRvYwoJY29uZmlkZW50aWVsIyMtwrUuZG9jCgpyZWNlaXB0RXh0cmEKCSVtb250aCUKCSVtb250aCUgKCMjIykKCSV5ZWFyJQoJJWRheSUKCSVkb21haW4lCgljb3BpZQoJc2F1dmVnYXJkZQoKY3JlZGl0Q2FyZC5kb2MKCVJlw6d1IHBhaWVtZW50ICVyZWNlaXB0RXh0cmElLmRvYwoJUGFpZW1lbnQgJXJlY2VpcHRFeHRyYSUuZG9jCglGYWN0dXJlICVyZWNlaXB0RXh0cmElLmRvYwoJQ29tbWFuZGUgJXJlY2VpcHRFeHRyYSUuZG9jCglCb24gY29tbWFuZGUgJXJlY2VpcHRFeHRyYSUuZG9jCgpmaWxlLnJhcgoJYXJjaGl2ZSDCtSMjIyMtIyMucmFyCglhcmNoaXZlIMK1IyMjIy0jIy5yMCMK"},{ name : "xml_names_fr", data : "s8976:dXNlcm5hbWUKCSVmaXJzdG5hbWUlICVsYXN0bmFtZSUKCm11c2VybmFtZQoJJWZpcnN0bmFtZSUgJW1sYXN0bmFtZSUKCmxvZ2luCgnCtSVsYXN0bmFtZSUKCmxhc3RuYW1lCgkldXNlcjElJXVzZXIyJQoKbWxhc3RuYW1lCgklbXVzZXIxJSV1c2VyMiUKCnVzZXIxCglQYQoJQmUKCUZvdQoJRHUKCU5pCglTb3UKCU5hCglMZXkKCUFsZQoJRGVsYQoJRGFuCglEYWxhCglOaQoJQmF1CglWaQoJVGEKCVBhdQoJRGUKCm11c2VyMQoJSm8KCU1hcgoJUXVpCglCYQoJVGFyCglBbmUKCUluZQoJSmEKCUpvbGkKCU1pbm8KCVJ1ZGUKCVZvdQoJRGFsbwoJUG8KCUx5CglCb3UKCVBvdQoJRGFsYQoJQmkKCUxvdQoJTW9yCglDYQoJVmFuCglTdQoJR2FsYQoJRXRhCglSb3UKCUNoaQoJQ2hvCgp1c2VyMgoJYm91cmcKCWNhaXNlCglsaW4KCW5ldAoJcG9uCglsZW5uZQoJdGFuCgl0ZWluCgl2b24KCWNoYW4KCXBlaXgKCWxpbmUKCXJhbgoJZHJpZW4KCXRhbGlzCgl6YW4KCW5hcmQKCWxhaGUKCXRpZW4KCXNlYXUKCmZpcnN0bmFtZQoJJWZpcnN0bWFuJQoJJWZpcnN0d29tYW4lCgpmaXJzdG1hbgoJTWljaGVsCglTZWJhc3RpZW4KCUJlbgoJTmljb2xhcwoJRnJhbmNvaXMKCVN0ZXBoYW5lCglQYXNjYWwKCU1hdGhpZXUKCVBhdHJpY2sKCVRob21hcwoJUmVtaQoJUm9tYWluCglWaW5jZW50CglGcmVkZXJpYwoJQ2hyeXMKCVJhcGhhZWwKCUFsZXhpcwoJSGVydmUKCUpvaG4KCUxvdWlzCglQaGlsCglJc2FhYwoJR2VvcmdlCglKdWxpZW4KCUFsZXgKCURhdmlkCglFbGlvdHQKCmZpcnN0d29tYW4KCU1hcnRpbmUKCVBhdWxpbmUKCUp1bGllCglKZXNzaWNhCglTYXJhaAoJQ2xhaXJlCglBdWRlCglNYXJ5CglNYWdnaWUKCVNvbmlhCglKYWRlCglDYXJsYQoJQ2xhcmlhCglTYW5kcmluZQoJTWljaGVsbGUKCgpuaWNrbmFtZQoJJW5uMSUlbm4yJQoKbm4xCglCbGFjawoJU2lsdmVyCglEYXJrCglHcmF5CglSZWQKCVNlYQoJQ2l0aXplbgoJwrUtCglNYXN0ZXIKCVJhbmRvbQoJUm9vdAoJQmlvcwoJQmx1ZQoJR3JlZW4KCVNlcmlhbAoJWmVybwoJVGVybWluYWwKCUVsaXRlCglBbHBoYQoJTG9yZAoKbm4yCgkjIwoJbWFuYmEKCXNuYWtlCglob3dsCgl3b2xmCglzcGlyaXQKCWxpZ2h0Cgl0aWdsZQoJdGlnZXIKCXNreQoJbmlnaHQKCW1vb24KCWZhbGwKCWNvb2wKCVZlbG9jaXR5CgkxMzM3CglFY2hvCgoKY29ycAoJVWx0cmEgT3JhbmdlICVjb3Jwc3VmZml4JQoJU29uaWMgQnJhaW4KCVVXRSBXaW5nCglTYW5hdG8gJWNvcnBzdWZmaXglCglPdGFzaGkgJWNvcnBzdWZmaXglCglBdXJpY29tICVjb3Jwc3VmZml4JQoJSWNhcmFzICVjb3Jwc3VmZml4JQoJR290ZWtpICVjb3Jwc3VmZml4JQoJRmVpc2FyICVjb3Jwc3VmZml4JQoKY29ycHN1ZmZpeAoJSW5jCglJbnRlcm5hdGlvbmFsCglHcm91cAoJUGFydG5lcnMKCUV1cm9wZQoKCgpnYW1lU2VydmVyCgklZ3MxJSVnczIlLSVsYW5nJQoJJWdzMSUlZ2MyJS0lbGFuZyUKCSVnYzElJWdzMiUtJWxhbmclCgpnczEKCVNpbmlzCglMb3IKCUh5agoJRWwKCUlsCglHYXIKCUtyYQoJTWVkCglLaXIKCU5heHgKCUR1bgoJS2FlbAoJS2hhegoJRHJlawoJSm9yCglNaW5hCgpnczIKCXRyYWxpcwoJdGlhCglsYXMKCWFsCgl1bmUKCW5pZGlhbgoJb25hCglpbnRvcgoJemh1bAoJbW9kYXIKCXJhbmQKCWVycwoJZWxsCglzdHJvbQoJdGlhcwoKbGFuZwoJRlIKCVVTCglFUwoJREUKCnJvbWFuCglJSQoJSUlJCglJVgoJVkkKCVZJSQoJWEkKCUlYCgoKZ2FtZUNoYXIKCSVnYzElJWdjMiUKCSVnYzElJWdjMiUjIwoKZ2MxCglDb3IKCUxlCglUb2xrCglTeWwKCUJpbAoJU29sCglCb3JvCglHYWxhCglWb2wKCUNlbGUKCVNhcm91CglCYWwKCVZhcgoJVmFsCglJdGgKCU5vcgoJS2hhCglFbAoJT2wKCUFsCglNdXIKCVZhbmFzCgpnYzIKCXRheAoJdmF4Cgl2YW5hcwoJbGFzCglsaXVzCglkZW4KCWdvbGFzCglpdXMKCXJpdXMKCWRvawoJYm8KCWlvbgoJZ3JpbgoJbWlyCgltb3IKCWdyb20KCXZvcmcKCXJpZWwKCXJpYWwKCWxlbmUKCXNpcnVzCgl0b3JpdXMKCWJvcm4KCXJvZwoJenVsCglyb3RoCgl6dWxrCglyaWFuCglqaW4KCWlvbmRyZQoJdHVrCgl0aGFyCgl0YXMKCXJpYXMKCW1vbgoJZ3JpbQoJbG9rCgl3YXIKCWxlbm4KCXJldGgKCmdhbWVOYW1lCgklZ24lCgklZ24lCgklZ24lCgklZ24lCgklZ24lCgklZ24lCgklZ2FtZVByZWZpeCUgJWduMSUlZ24yJQoJJWdhbWVQcmVmaXglICVnbjElJWduMiUKCSVncmVhdCUgJWduJQoJJWdyZWF0JSAlYWR2ZW50dXJlJQoJJWFkdmVudHVyZSUgJWdhbWVFeHRyYSUKCSVnb29kJSAmICVldmlsJSAlZ2FtZUV4dHJhJQoJJW10Z2FtZSUgJWdhbWVFeHRyYSUKCm10Z2FtZQoJSG9yZGVzCglDcm9xdWVNb25zdGVyCglEaW5vUlBHCglTa3lXYXIKCUFscGhhYm91bmNlCgpnbgoJJWduMSUlZ24yJSAlZ2FtZUV4dHJhJQoKZ24xCglFdGhlcgoJQ2xlYXIKCUZydXRpCglGaXJlCglDb2xkCglEYXJrCglTaW0KCUJsb29kCglOaW5qYQoJU2VjcmV0CglTcGFjZQoJU2VhCglHdWlsZAoJQXV0bwoJQnJ1dGUKCUNyaW1lCglGcmVlCglEZWF0aAoJQXRvbQoJVW5yZWFsCglMb3N0CgpnbjIKCWNyYWZ0CglxdWVzdAoJY29ucXVlc3QKCUFzc2F1bHQKCUZvcmNlCglzdGFyCgluaWdodHMKCUJhdHRsZQoJd2FycwoJaGFtbWVyCglQbGFuZXQKCXNjYXBlCglzdG9ybQoJbml1bQoJbmlhCglSdW4KCWZhbGwKCWNoYW9zCgpnYW1lRXh0cmEKCTIKCTMKCTQKCTUKCTYKCUlJCglJSUkKCUlWCglYCglPbmxpbmUKCU9ubGluZQoJT25saW5lCglVbml2ZXJzZQoJV29ybGRzCglHYWxheGllcwoJS2luZ2RvbQoJUmVsb2FkZWQKCVJlYWxtcwoJRW1waXJlCgpnb29kCglIZXJvZXMKCUtuaWdodHMKCUJyYXZlcwoJVmFsaWFudHMKCVdhcnJpb3JzCglSb2d1ZXMKCmV2aWwKCUdob3N0cwoJR2hvdWxzCglHb2JsaW5zCglEZW1vbnMKCUV2aWwKCURhcmtuZXNzCglWYW1waXJlcwoJTW9uc3RlcnMKCU15c3RlcmllcwoJU2F0YW5pc3RzCglDdWx0aXN0cwoKZ2FtZVByZWZpeAoJSGVyb2VzIG9mCglXb3JsZCBvZgoJU2VjcmV0cyBvZgoJVGFsZXMgb2YKCUxlZ2VuZHMgb2YKCVJlaWduIG9mCglSZWFsbXMgb2YKCSVnb29kJSBvZgoJJWV2aWwlIG9mCgpncmVhdAoJRmluYWwKCVVsdGltYXRlCglFcGljCglTdXBlcgoJRWxpdGUKCUV0ZXJuYWwKCUJpZwoJVG90YWwKCUxhc3QKCmFkdmVudHVyZQoJQWR2ZW50dXJlCglGYW50YXN5CglRdWVzdAoJU2FnYQoJRmFibGUKCUxlZ2VuZAoJVG91cm5hbWVudAoJV2FycwoJQmF0dGxlcwoJRmlnaHRzCgoKCnZpcnVzbmFtZQoJJXZuMSUldm4yJSV2aXJTZXAlJXZpcnVzRXh0cmElCgp2bjEKCUJsYXN0CglTYXNzCglUb3hpYwoJRG9TCglXaW4KCVRyYWNrCglEb3duCglCYWNrCglEcm9wCglSdW4KCVN5c3RlbQoJRmljawoJU2VjdXIKCUJsYWNrCglOZXQKCVdlYgoJU3lzCgp2bjIKCWVyCgl4b3IKCVgKCUJvdAoJcGFjawoJZG9vcgoJegoJSWNlCglFeHBsb2l0CglmYWlsdXJlCglSZXAKCUFsZXJ0CgloYWNrCgl0cmFzaAoJd2FyZQoJRml4ZXIKCWxlZXQKCWxvYWQKCnZpcnVzRXh0cmEKCTMyCgk2NAoJMTI4CglXMzIKCVBXUwoJV2ViCglnZW5lcmljCglnZW4KCUcKCUEKCUIKCUMKCSVyb21hbiUKCnZpclNlcAoJLwoJLQoKdHYKCSV0djElJXR2MiUKCSV0djElJXR2MiUKCSV0djElJXR2MiUKCSV0djElJXR2MiUjCgkldHYxJSV0djIlIwoJJXR2MSUldHYyJSMKCSV0djElJXR2MiVPbmUKCmJhZFR2CgklYmFkVHYxJSV0djIlCgklYmFkVHYxJSV0djIlCgklYmFkVHYxJSV0djIlCgklYmFkVHYxJSV0djIlIwoJJWJhZFR2MSUldHYyJSMKCSViYWRUdjElJXR2MiUjCgklYmFkVHYxJSV0djIlT25lCgp0djEKCUdsb2JhbAoJTG9jYWwKCUNlbnRyYWwKCVNNCglNUgoJQ0IKCVR3aW4KCU1Ud2luLQoJQXJ0CglOYXR1cmUKCVNwb3J0CglNb3ZpZQoJQ2luZW1hCglTb2FwCglTY2lGaQoJQWR1bHQKCUZ1bgoJTXVzaWMKCUNsaXAKCVNhbnRlCglQbGFuZXQKCVNjaWVuY2UKCURpc2NvdmVyCglHZW8KCmJhZFR2MQoJQ2F0aG8KCVNjaWVudG9sb2d5CglDdWx0aXN0cwoJUG9saXRpY3MKCVJlbGlnaW9uCglNb25leQoJSW5zdXJhbmNlCglBZHZvY2F0ZQoJRXh0cmVtaXN0Cgp0djIKCVRWCglUZWxldmlzaW9uCglCQwoJTmV0Y2FzdAoJTmV0d29yawoJQnJvYWRjYXN0CglOZXdzCglDaGFubmVsCglDYXN0CglMaXZlCgp0dlByb2cKCSV0dnAxJSV0dnAyJQoJJXR2cDElJXR2cDIlCgkldHZwMSUldHZwMiUKCSV0dnAxJSV0dnAyJQoJJXR2cFByZWZpeCUgJXR2cEV4dHJhJQoJTGUgZHJvaXQgZGUgJXR2VmVyYiUKCUF1dGFudCAldHZWZXJiJQoJUmllbiBuZSBzZXJ0IGRlICV0dlZlcmIlCglBIHZvdXMgZGUgJXR2VmVyYiUKCUMnZXN0ICV0dkFkdmVyYiUKCUxlICV0dkdyZWF0JSAldHZFdmVudCUKCUxlIG1hZyBkZSAlZmlyc3RuYW1lJQoJNjAgbWludXRlcyBwb3VyICV0dlZlcmIlCgkldHZJbnZlc3QlICV0dkludmVzdFN1ZmZpeCUKCnR2UHJvZ1RoZWZ0CgkldHZJbnZlc3QlICV0dkludmVzdFN1ZmZpeCUgKHByZS1wcm9kKQoKdHZwMQoJTG9mdAoJTWluaQoJRG9jdQoJR2VvCglTdXBlcgoJQnVyZ2VyCglGYW1pbHkKCUN1bHR1cmUKCUNpbmUKCU11c2ljCglQdWJsaWMKCUZ1bgoJQ29vbAoKdHZwMgoJU3RvcnkKCVN0YXJzCglDaXR5CglRdWl6CglTaG93CglNYWcKCnR2cFByZWZpeAoJUmVuZGV6LXZvdXMKCU1hdGluCglOdWl0CglMJ8OubGUKCUpvdXJuYWwKCUhpc3RvaXJlCglSw6ljaXQKCU1hZ2F6aW5lCgp0dnBFeHRyYQoJZGUgbGEgQ3VsdHVyZQoJZHUgQ2luw6ltYQoJZHUgbXlzdMOpcmUKCWRlIGxhIFRlbnRhdGlvbgoJZGUgU3RhcnMKCWR1IHZveWFnZQoJZGUgbCfDqXZhc2lvbgoJw6AgbGEgVW5lCglkZXMgbXlzdMOocmVzCglkZSBsJ0luZm8KCWRlIGwnQWN0dQoJZGUgbGEgU2FudMOpCglkdSBTacOoY2xlCgp0dlZlcmIKCVNhdm9pcgoJUGFydGlyCglNYW5nZXIKCVBhcmxlcgoJUsOpcG9uZHJlCglHYWduZXIKCURpc2N1dGVyCglEZW1hbmRlcgoKdHZBZHZlcmIKCXNvbiBjaG9peAoJbW9uIGRyb2l0CglzdXBlcgoJbGV1ciBidXQKCWxldXIgcsO0bGUKCWJpZW4gZGUgJXR2VmVyYiUKCnR2R3JlYXQKCUdyYW5kCglOb3V2ZWF1CglSZXRlbnRpc3NhbnQKCVN1cGVyCgp0dkV2ZW50CglEw6lmaQoJRMOpYmF0CglDb25jb3VycwoJUmV0b3VyCglSYWlkCglKb3VybmFsCglEb3NzaWVyCglSZXBvcnRhZ2UKCVJlbmRlei12b3VzCgp0dkludmVzdAoJRW5xdcOqdGUKCUwnZW5xdcOqdGUKCUV4cGVydGlzZQoJSW52ZXN0aWdhdGlvbgoJWm9uZQoJUGVycXVpc2l0aW9uCglBdWRpdGlvbgoJRMOpbGliw6lyYXRpb24KCUluZm9ybWF0aW9uCgp0dkludmVzdFN1ZmZpeAoJSW50ZXJkaXRlCglTcMOpY2lhbGUKCVByb2hpYsOpZQoJSWxsaWNpdGUKCUlsbMOpZ2FsZQoJZCdleGNlcHRpb24KCWRlcyBBY2N1c8OpcwoJUGFyYWxsw6hsZQoJQ29uZmlkZW50aWVsbGUKCVNlY3LDqHRlCglFeGNsdXNpdmUKCU5vbi1jZW5zdXLDqWUKCWRlIGxhIGTDqWZlbnNlCgpob3RUdgoJJWhvdFR2MSUldHYyJQoJJWhvdFR2MSUldHYyJSMKCmhvdFR2MQoJSG90CglBZHVsdAoJUGluawoJU2V4eQoJWFhYCglYdHJlbWUKCUNvcXVpbmUKCUxpYmVydGluZQoJUHIwbgoKaG90UHJvZwoJTGVzIGF2ZW50dXJlcyBkZSAlZmlyc3R3b21hbiUKCSVmaXJzdHdvbWFuJSBldCAlaG90Q29tcGFuaW9uJQoJJWhvdEV2ZW50JSAlaG90UGxhY2UlCgklaG90RXZlbnQlICVob3RQbGFjZSUgIwoJJWhvdEV2ZW50JSAlaG90UGxhY2UlICMKCmhvdFByb2dUaGVmdAoJJWhvdFByb2clIChkaXJlY3RvcidzIGN1dCkKCSVob3RQcm9nJSAodW5jZW5zb3JlZCkKCSVob3RQcm9nJSAoYWx0ZXJuYXRpdmUgZW5kaW5nKQoJJWhvdFByb2clIChleHRyZW1lIGVkaXRpb24pCgpob3RDb21wYW5pb24KCXNlcyBhbWllcwoJc2VzIHZvaXNpbmVzCglzZXMgY29sbMOoZ3VlcwoJbGVzIG1vaW5lcwoJbGVzIGhvdGVzc2VzIGRlIGwnYWlyCglsZXMgbWFyaW5zCglsZXMgb3V2cmllcnMKCWxlIHBsb21iaWVyCglsZSByw6lwYXJhdGV1cgoJbGUgZ2FyYWdpc3RlCglsJ8OpcXVpcGUgZGUgcnVnYnkKCmhvdEV2ZW50CglUcmlvCglOdWl0cyAlaG90QWRqJQoJRmFudGFzbWVzCglSw6p2ZXMgdG9ycmlkZXMKCVNvbmdlcyBicsO7bGFudHMKCUdhbGlwZXR0ZXMKCUNhYnJpb2xlcwoJUGlyb3VldHRlcyAlaG90QWRqJQoJUmVuY29udHJlcyAlaG90QWRqJQoJT2R5c8OpZXMgJWhvdEFkaiUKCUNyb2lzacOocmVzICVob3RBZGolCglDb25mw6lyZW5jZXMgJWhvdEFkaiUKCURpc2N1c3Npb25zICVob3RBZGolCglTw6ltaW5haXJlcyBzdWxmdXJldXgKCUNvbGxvcXVlIHRvcnJpZGUKCmhvdEFkagoJYnLDu2xhbnRlcwoJdG9ycmlkZXMKCWNvcXVpbmVzCglhcmRlbnRlcwoJc3VsZnVyZXVzZXMKCWVuZmxhbW3DqWVzCgpob3RQbGFjZQoJw6AgUmlvCgnDoCBDYXNhYmxhbmNhCgnDoCBOZXcgWW9yawoJw6AgUm9tZQoJw6AgTWFkcmlkCgnDoCBNZXVsaW4KCcOgIENhbGN1dGEKCWF1IEJyw6lzaWwKCXNvdXMgbGUgc29sZWlsCglzb3VzIGxlcyB0cm9waXF1ZXMKCWRhbnMgbGVzIEFudGlsbGVzCgljaGV6IGxlcyBtb2luZXMKCcOgIDEjMDAwIG3DqHRyZXMKCSVob3RIb21lUGxhY2UlCgpob3RIb21lUGxhY2UKCWRhbnMgbGUgcGxhY2FyZAoJZGFucyBsJ2FybW9pcmUKCXNvdXMgbGUgbGl0CglkYW5zIGxhIGN1aXNpbmUKCWRhbnMgbGUgYnVyZWF1CglzdXIgbGUgbGF2ZS12YWlzc2VsbGUK"},{ name : "xml_texts_fr", data : "s74912:PCEtLSAqKiBNSVNTSU9OUyAqKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLT4KCm1pc3Npb25EZXRhaWxzCgklYnJpZWZpbmclCgklYnJpZWZpbmclCgklbmVlZFlvdSUgJWJyaWVmaW5nJQoJJWJyaWVmaW5nJSAlbWlzc2lvbkVuZCUKCSVicmllZmluZyUgJW1pc3Npb25FbmQlCgpicmllZmluZwoJOjpicmllZmluZzo6CgpNQ29weQoJQ29waWVyIGxlIGZpY2hpZXIgIjo6ZmlsZTo6IiBhcHBhcnRlbmFudCDDoCA6Om93bmVyOjouCgpNQ29weV9kZXRhaWxzCgklY2xpZW50JSBzb3VoYWl0ZSAlZ2V0JSAlY3JpdGljYWxkYXRhJSBhY3R1ZWxsZW1lbnQgZW4gcG9zc2Vzc2lvbiBkZSA6OmNvcnA6Oi4gUGVuc2V6IMOgIHbDqXJpZmllciBsZXMgaW1wcmltYW50ZXMgZHUgcsOpc2VhdSBzaSBsZSBmaWNoaWVyIG4nZXN0IHBsdXMgc3VyIHNvbiBwb3N0ZS4gJWZyZWVzdHlsZVJhbmQlCgpNU3RlYWwKCUNvcGllciBwdWlzIGVmZmFjZXIgbGUgZmljaGllciAiOjpmaWxlOjoiIGFwcGFydGVuYW50IMOgIDo6b3duZXI6Oi4KCk1TdGVhbF9kZXRhaWxzCgklY29tcGFueSUgYSByw6ljZW1tZW50IG9idGVudSAlY3JpdGljYWxkYXRhJSBxdWUgbm91cyBzb3VoYWl0b25zIG5vdXMgYXBwcm9wcmllci4gVHJvdXZlei1sZXMsIGZhaXRlcy1lbiB1bmUgY29waWUgZXQgZWZmYWNlei1sZXMgZGUgbGV1ciBzeXN0w6htZS4gJWZyZWVzdHlsZVJhbmQlCgpNRGVsZXRlCgklZGVsZXRlJSBsZSBmaWNoaWVyICI6OmZpbGU6OiIgYXBwYXJ0ZW5hbnQgw6AgOjpvd25lcjo6LgoKTURlbGV0ZV9kZXRhaWxzCgkldGFyZ2V0UGxhY2UlIDogJWNsaWVudCUgdm91cyBkZW1hbmRlIGRlICVkZWxldGUlICVjb21wcm9taXNpbmdEYXRhJS4KCSV5b3VXaWxsJSAlZGVsZXRlJSB1biBmaWNoaWVyIGNvbnRlbmFudCAlY29tcHJvbWlzaW5nRGF0YSUgOiAiOjpmaWxlOjoiLgoJTGUgZmljaGllciBxdWUgJWNsaWVudCUgdmlzZSBjb250aWVudCAlY29tcHJvbWlzaW5nRGF0YSUgOiBlZmZhY2V6LWxlLgoKTU1vZGVyYXRlCgklZGVsZXRlJSB0b3V0ZXMgbGVzIG11c2lxdWVzIGV0IHZpZMOpb3MgZHUgc2VydmV1ciBjZW50cmFsLgoKTU1vZGVyYXRlX2RldGFpbHMKCVVuIGVtcGxvecOpIGRvbnQgbm91cyBpZ25vcm9ucyBsJ2lkZW50aXTDqSBwb3Nzw6hkZSBzdXIgc29uIGVzcGFjZSBtdXR1YWxpc8OpLCBkYW5zIGxlIHNlcnZldXIgY2VudHJhbCwgZGUgbm9tYnJldXggZmljaGllcnMgaWxsw6lnYXV4LiBTdXBwcmltZXotbGVzIHRvdXMuCglOb3MgcsOpY2VudHMgY29udHLDtGxlcyBkZSBwcm9kdWN0aXZpdMOpIG9udCByw6l2w6lsw6kgcXVlIGwnZW1wbG95w6kgOjpvd25lcjo6IHBvc3PDqWRhaXQgc3VyIHN1ciBzb24gZXNwYWNlIG11dHVhbGlzw6ksIGRhbnMgbGUgc2VydmV1ciBjZW50cmFsLCBkZSBub21icmV1eCBmaWNoaWVycyBpbGzDqWdhdXguIFN1cHByaW1lei1sZXMgdG91cy4KCVVuIG9yZ2FuaXNtZSBnb3V2ZXJuZW1lbnRhbCBjb250cmUgbGEgZnJhdWRlIGluZm9ybWF0aXF1ZSBhIHByw6l2dSBkZSBjb250csO0bGVyIG5vcyBzeXN0w6htZXMgJWRheSUgJW5kYXklLiBWw6lyaWZpZXogbGUgc2VydmV1ciBjZW50cmFsIGV0IHN1cHByaW1leiB0b3V0IGZpY2hpZXIgaWxsw6lnYWwgKG11c2lxdWUgb3Ugdmlkw6lvKS4KCk1EZWxldGVBbGwKCSVkZWxldGUlIHRvdXMgbGVzIGZpY2hpZXJzICI6OmV4dDo6IiBhcHBhcnRlbmFudCDDoCA6Om93bmVyOjouCglGYWl0ZXMgbGUgbcOpbmFnZSBkYW5zIGxlcyBmaWNoaWVycyA6OmV4dDo6IGRlIDo6b3duZXI6Oi4KCk1EZWxldGVBbGxfZGV0YWlscwoJJWNsaWVudCUgc291aGFpdGUgJWJhZEFjdGlvbiUuIExvY2FsaXNleiBsZSAldGVybWluYWwlIGRlIDo6b3duZXI6OiBwdWlzIHN1cHByaW1leiBUT1VTIGxlcyBmaWNoaWVycyBwb3J0YW50IGwnZXh0ZW5zaW9uICI6OmV4dDo6Ii4KCk1DcmFzaFByaW50ZXIKCUTDqXRydWlzZXogbCdpbXByaW1hbnRlICI6OnRhcmdldDo6Ii4KCk1DcmFzaFByaW50ZXJfZGV0YWlscwoJTm90cmUgJWJvc3MlIHJlZnVzZSBkZSBzdWJ2ZW50aW9ubmVyIGxlIHJlbm91dmVsbGVtZW50IGRlIG5vdHJlIHBhcmMgaW5mb3JtYXRpcXVlLiAleW91V2lsbCUgJWRlc3Ryb3klIGwnaW1wcmltYW50ZSAiOjp0YXJnZXQ6OiIgcG91ciBsZXVyICJmb3JjZXIiIHVuIHBldSBsYSBtYWluLgoKTUNyYXNoVGVybWluYWwKCVBsYW50ZXogbGUgJXRlcm1pbmFsJSBkZSA6Om93bmVyOjouCgpNQ3Jhc2hUZXJtaW5hbF9kZXRhaWxzCgkleW91V2lsbCUgJWRlc3Ryb3klIGxlICV0ZXJtaW5hbCUgZGUgOjpvd25lcjo6IGFmaW4gZGUgJWJhZEFjdGlvbiUgcG91ciBsZSBjb21wdGUgZGUgJWNsaWVudCUuICVmcmVlc3R5bGUlCglOb3VzIHZvdWxvbnMgJWJhZEFjdGlvbiU7ICV5b3VXaWxsJSAlZGVzdHJveSUgbGUgJXRlcm1pbmFsJSBkZSA6Om93bmVyOjouICVmcmVlc3R5bGUlCgklY2xpZW50JSB2b3VzIGRlbWFuZGUgZGUgJWRlc3Ryb3klIGxlICV0ZXJtaW5hbCUgZGUgOjpvd25lcjo6IHBvdXIgJWJhZEFjdGlvbiUuCgpNQ3Jhc2hEQgoJUGxhbnRleiBsZSBzZXJ2ZXVyIGRlIGJhc2UgZGUgZG9ubsOpZXMgIjo6dGFyZ2V0OjoiLgoKTUNyYXNoREJfZGV0YWlscwoJUG91ciAlYmFkQWN0aW9uJSwgJWNsaWVudCUgdm91cyBkZW1hbmRlIGRlICVkZXN0cm95JSBsZSBzZXJ2ZXVyIGRlIGJhc2UgZGUgZG9ubsOpZXMgIjo6dGFyZ2V0OjoiIGjDqWJlcmfDqSBjaGV6IDo6Y29ycDo6LiAlZnJlZXN0eWxlJQoKTUNsZWFuVGVybWluYWwKCVN1cHByaW1lciB0b3VzIGxlcyBhbnRpLXZpcnVzIGR1IHBvc3RlIGRlIDo6b3duZXI6Oi4KCk1DbGVhblRlcm1pbmFsX2RldGFpbHMKCTo6b3duZXI6OiwgdW4gZW1wbG95w6kgZXhhc3DDqXLDqSBkZSAlY29tcGFueSUsIHZvdXMgZGVtYW5kZSBkZSAlZGVzdHJveSUgdG91cyBsZXMgYW50aS12aXJ1cyBwcsOpc2VudHMgc3VyIHNvbiBwb3N0ZS4gTmUgdG91Y2hleiDDoCByaWVuIGQnYXV0cmUgIQoKTUNvcHlNYWlsCglDb3BpZXIgbGUgbWFpbCBlbnZvecOpIHBhciA6OnNlbmRlcjo6IMOgIDo6b3duZXI6Oi4KCk1Db3B5TWFpbF9kZXRhaWxzCgklY2xpZW50JSBzb3Vww6dvbm5lIDo6b3duZXI6OiBkZSB2b3Vsb2lyICVzYWJvdGUlIG5vcyAlcmVjaEl0ZW1zJSBlbiAlcmVjaFRvcGljJS4gRm91aWxsZXogc2VzIGZpY2hpZXJzIGV0IHJldHJvdXZleiB1biBtYWlsIGVudHJlIGNldCBlbXBsb3nDqSBldCBzb24gY29tcGxpY2UsIDo6c2VuZGVyOjouCgpNRmluZE1haWxzCglUcm91dmVyIGRlcyBpbmRpY2VzIGNvbXByb21ldHRhbnRzIGNvbnRyZSA6Om93bmVyOjouCgpNRmluZE1haWxzX2RldGFpbHMKCSVyZWNlbnRJbnZlc3QlIGF1cmFpdCByw6l2w6lsw6kgcGx1c2lldXJzIHRyYW5zYWN0aW9ucyBzdXNwZWN0ZXMgdG91dGVzIGxpw6llcyDDoCBsJ2VtcGxvecOpIDo6b3duZXI6Oi4gJWNsaWVudCUgdm91cyBkZW1hbmRlIGRlIHZvdXMgaW50cm9kdWlyZSBzdXIgc29uICV0ZXJtaW5hbCUgcG91ciB5IHLDqWN1cMOpcmVyIFRPVVMgbGVzIMOpbMOpbWVudHMgY29tcHJvbWV0dGFudHMgcXVpIHBvdXJyYWllbnQgw6l0YXllciBjZXMgc3VzcGljaW9ucy4KCk1QYXNzd29yZHMKCVLDqWN1cMOpcmVyIGxlIGZpY2hpZXIgY2VudHJhbCBkZXMgbW90cyBkZSBwYXNzZSBzdXIgIjo6dGFyZ2V0OjoiCgpNUGFzc3dvcmRzX2RldGFpbHMKCSVjbGllbnQlIGEgYmVzb2luIGQnYWNjw6lkZXIgw6AgbCdlbnNlbWJsZSBkZXMgbW90cyBkZSBwYXNzZSBkJ3VuIHN5c3TDqG1lIGRlIDo6Y29ycDo6LiBMb2NhbGlzZXogZXQgY29waWV6IGxlIGZpY2hpZXIgY2VudHJhbCBkZXMgbW90cyBkZSBwYXNzZSBzdXIgbGUgc2VydmV1ciBkZSBiYXNlIGRlIGRvbm7DqWVzICI6OnRhcmdldDo6Ii4KCk1DbGVhblNlY3VyaXR5CglQbGFudGV6IHRvdXMgbGVzIHN5c3TDqG1lcyBkZSBzw6ljdXJpdMOpIChjYW3DqXJhcywgZGlnaWNvZGVzLCAuLi4pCgpNQ2xlYW5TZWN1cml0eV9kZXRhaWxzCgklY2xpZW50JSBzb3VoYWl0ZSBpbnRyb2R1aXJlIHVuIGFnZW50IGRhbnMgJW9mZmljZSUgJWNvbXBhbnklIDogdm91cyBpbnRlcnZpZW5kcmV6IGljaSBlbiBhbW9udCBlbiBzYWJvdGFudCBsJ2Vuc2VtYmxlIGRlcyBkaXNwb3NpdGlmcyBkZSBzw6ljdXJpdMOpIGR1IGLDonRpbWVudC4KCk1DYW1SZWMKCUNvcGllciBsJ2VucmVnaXN0cmVtZW50IGRlIGNhbcOpcmEgIjo6ZmlsZTo6Ii4KCk1DYW1SZWNfZGV0YWlscwoJJWNsaWVudCUgc291aGFpdGUgJWdldCUgdW4gZW5yZWdpc3RyZW1lbnQgZGUgbCd1bmUgZGVzIGNhbcOpcmFzIGRlIHPDqWN1cml0w6kgZGUgJWNvbXBhbnklLiBMb2NhbGlzZXogZXQgY29waWV6IGxlIGZpY2hpZXIgIjo6ZmlsZTo6Ii4gJWZyZWVzdHlsZVJhbmQlCgklY2xpZW50JSB2b3VzIGRlbWFuZGUgZGUgJWdldCUgdW4gZW5yZWdpc3RyZW1lbnQgZGUgY2FtZXJhLiBMYSB2aWTDqW8gZW4gcXVlc3Rpb24gYSDDqXTDqSBwcmlzZSBkYW5zICVjb21wYW55JSBldCBhdXJhaXQgw6l0w6kgc2F1dmVnYXJkw6llIHNvdXMgbGUgbm9tICI6OmZpbGU6OiIgc2Vsb24gbm9zIHNvdXJjZXMuIFRyb3V2ZXotbGEgZXQgcmFtZW5lei1sYSBub3VzLiAlZnJlZXN0eWxlUmFuZCUKCk1DbGVhbkNyaW1pbmFsCglTdXBwcmltZXIgbGUgY2FzaWVyIGp1ZGljaWFpcmUgZGUgOjpuYW1lOjouCgpNQ2xlYW5DcmltaW5hbF9kZXRhaWxzCgklY2xpZW50JSBzb3VoYWl0ZSBkb25uZXIgdW5lIHNlY29uZGUgY2hhbmNlIMOgIDo6bmFtZTo6IGVuIGVmZmHDp2FudCB0b3V0ZXMgdHJhY2VzIGQnYWN0aXZpdMOpcyBjcmltaW5lbGxlcyBkZSBzb24gY2FzaWVyLgoJOjpuYW1lOjogYSBjb21taXMgcXVlbHF1ZXMgImVycmV1cnMiIHBhciBsZSBwYXNzw6ksIG1haXMgJWNsaWVudCUgc291aGFpdGUgeSByZW3DqWRpZXIuIFVuIG5vdXZlYXUgZMOpcGFydCBlbiBzb21tZS4KCk1TcHkKCUluc3RhbGxleiB1biB2aXJ1cyBlc3Bpb24gc3VyIGxlIHBvc3RlIGRlIDo6bmFtZTo6LgoKTVNweV9kZXRhaWxzCgklY2xpZW50JSBzb3Vww6dvbm5lIGwnZW1wbG95w6kgOjpuYW1lOjogZGUgdm91bG9pciAlc2Fib3RlJSB1bmUgcGFydGllIGRlIG5vcyAlcmVjaEl0ZW1zJS4gSWwgZG9pdCDDqnRyZSBwbGFjw6kgc291cyBzdXJ2ZWlsbGFuY2UgaW1tw6lkaWF0ZW1lbnQuICV5b3VXaWxsJSBpbmZlY3RlciB0b3VzIGxlcyBmaWNoaWVycyBDT0VVUiBkZSBzb24gJXRlcm1pbmFsJSBncsOiY2UgYXUgdmlydXMgRXNwaW9uIHF1aSB2b3VzIHNlcmEgZm91cm5pLgoKTUNvbXByb21pc2VNYWlsCglQbGFjZXogdW4gZmljaGllciBjb21wcm9tZXR0YW50IGRhbnMgbGUgZG9zc2llciBNQUlMIGR1ICV0ZXJtaW5hbCUgZGUgOjpuYW1lOjoKCk1Db21wcm9taXNlTWFpbF9kZXRhaWxzCglMZXMgJXJlY2hJdGVtcyUgZGUgOjpuYW1lOjogc29udCB1biByaXNxdWUgcG91ciAlY2xpZW50JS4gR3LDomNlIGF1IHZpcnVzIFVQTE9BRCBmb3VybmksIHBsYWNleiB1biBlLW1haWwgY29tcHJvbWV0dGFudCBkYW5zIHNvbiBkb3NzaWVyIE1BSUwgcGVyc29ubmVsLCBub3VzIGZlcm9ucyBsZSByZXN0ZS4KCk1GYWxzaWZ5Q2FtCglGYWxzaWZpZXogdG91cyBsZXMgZW5yZWdpc3RyZW1lbnRzIHZpZMOpbyBjb25jZXJuYW50IGxhIHpvbmUgOjpzZWN0b3I6Oi4KCk1GYWxzaWZ5Q2FtX2RldGFpbHMKCSVjbGllbnQlIHNvdWhhaXRlIGNvdXZyaXIgdW4gZGUgc2VzIGFnZW50cyBpbmZpbHRyw6kgY2hleiA6OmNvcnA6Oi4gTG9jYWxpc2V6IGxlcyBlbnJlZ2lzdHJlbWVudHMgdmlkw6lvIGRlIGxhIHpvbmUgOjpzZWN0b3I6OiwgcHVpcyBmYWxzaWZpZXotbGVzIHRvdXMgZ3LDomNlIGF1IHZpcnVzIEZJTkFMLUNVVCBmb3VybmkuCgpNU3B5Q2FtCglJbnN0YWxsZXogZGVzIG1vdWNoYXJkcyBzdXIgdG91dGVzIGxlcyBjYW3DqXJhcyBkdSByw6lzZWF1LgoKTVNweUNhbV9kZXRhaWxzCgklY2xpZW50JSB2b3VzIGRlbWFuZGUgZCdpbmZpbHRyZXIgbGUgY2VudHJhbCBkZSBzw6ljdXJpdMOpIGRlICVjb21wYW55JS4gJXlvdVdpbGwlIGluZmVjdGVyIHRvdXMgbGVzIGZpY2hpZXJzIENPRVVSIGRlIGxldXJzIGNhbcOpcmFzIGF2ZWMgdW4gdmlydXMgRXNwaW9uLiBOb3VzIHByZW5kcm9ucyBlbnN1aXRlIGxlIHJlbGFpLiAlZnJlZXN0eWxlUmFuZCUKCUVuIHByw6l2aXNpb24gZGUgJWJhZE1pc3Npb24lLCAlY2xpZW50JSB2b3VzIGRlbWFuZGUgZGUgcHJlbmRyZSBsZSBjb250csO0bGUgZGUgdG91dGVzIGxlcyBjYW3DqXJhcyBkZSAlY29tcGFueSUuICV5b3VXaWxsJSBpbnN0YWxsZXIgdW4gbW91Y2hhcmQgc3VyIHRvdXMgbGVzIGZpY2hpZXJzIENPRVVSIGRlIGxldXJzIGNhbcOpcmFzLgoKTUFycmVzdAoJRmFpdGVzIGNvbmRhbW5lciA6Om5hbWU6Oi4KCk1BcnJlc3RfZGV0YWlscwoJJWNsaWVudCUgc291aGFpdGUgdm9pciA6Om5hbWU6OiB0b21iZXIuICV5b3VXaWxsJSB2b3VzIGludHJvZHVpcmUgZGFucyBsZSBmaWNoaWVyIGNlbnRyYWwgZGUgbGEgcG9saWNlIHBvdXIgYWpvdXRlciBxdWVscXVlcyDDqWzDqW1lbnRzIGNvbXByb21ldHRhbnRzIMOgIHNvbiBkb3NzaWVyLiBOZSBsYWlzc2V6IHBhcyB0cmHDrm5lciBkJ8OpdmVudHVlbCBmaWNoaWVyIExPRyBzdXIgbGUgc2VydmV1ciAhICVmcmVlc3R5bGVSYW5kJQoJJWNsaWVudCUgdm91cyBkZW1hbmRlIGRlIGZvcmNlciBsYSBtYWluIMOgIGxhIGp1c3RpY2UgZW4gYWpvdXRhbnQgcXVlbHF1ZXMgcGnDqGNlcyBjb21wcm9tZXR0YW50ZXMgYXUgY2FzaWVyIGRlIDo6bmFtZTo6LiBQZW5zZXogw6AgJWRlbGV0ZSUgbGVzIMOpdmVudHVlbHMgZmljaGllcnMgTE9HIGR1IHNlcnZldXIgISAlZnJlZXN0eWxlUmFuZCUKCk1Db3JydXB0RGlzcGxheQoJJWRpc3BsYXlBY3Rpb24lIGFmZmljaGFnZXMgcHVibGljcyBkZSAlcGxhY2VNaXNzaW9uJS4KCk1Db3JydXB0RGlzcGxheV9kZXRhaWxzCgklY2xpZW50JSB2b3VzIGRlbWFuZGUgZGUgbWV0dHJlIGVuIHBsYWNlIHVuZSBkaXZlcnNpb24gZGFucyAlcGxhY2VNaXNzaW9uJSBwb3VyIGNvdXZyaXIgJWJhZE1pc3Npb24lLiAleW91V2lsbCUgaW5maWx0cmVyIGxldXIgcsOpc2VhdSBwb3VyIGVudm95ZXIgJWJhZE1lc3NhZ2UlIHN1ciB0b3VzIGxlcyDDqWNyYW5zIHB1YmxpY3MuIEVmZmFjZXogbGUgY29udGVudSBkdSBkb3NzaWVyIFBMQVlMSVNUIHN1ciBsZSBzZXJ2ZXVyIGNlbnRyYWwgZCdhZmZpY2hhZ2UsIHB1aXMgcGxhY2V6LXkgbm90cmUgcHJvcHJlIGNvbnRlbnUuLi4KCk1EZWxpdmVyRmlsZQoJJWRlbGl2ZXIlICVkZWxpdmVyZWRGaWxlJSDDoCA6Om5hbWU6Oi4KCk1EZWxpdmVyRmlsZV9kZXRhaWxzCgklY2xpZW50JSB2b3VzIGRlbWFuZGUgZCdlZmZlY3R1ZXIgdW5lIGxpdnJhaXNvbiDDqWxlY3Ryb25pcXVlIHVyZ2VudGUgYXVwcsOocyBkZSA6Om5hbWU6Oi4gU2VydmV6LXZvdXMgZHUgdmlydXMgVVBMT0FEIGZvdXJuaSBwb3VyIHBsYWNlciBsZSBmaWNoaWVyIMOgIGxpdnJlciBkYW5zIGxlIGRvc3NpZXIgIjo6Zm9sZGVyOjoiIGRlIHNvbiAldGVybWluYWwlLgoKTU92ZXJ3cml0ZUZpbGVzCgklb3ZlcndyaXRlJSB0b3VzIGxlcyBmaWNoaWVycyA6OmV4dDo6IGRlIDo6bmFtZTo6LgoKTU92ZXJ3cml0ZUZpbGVzX2RldGFpbHMKCSVjbGllbnQlIHZvdXMgZGVtYW5kZSBkZSAlb3ZlcndyaXRlJSBkZSB0b3VzIGxlcyBmaWNoaWVycyA6OmV4dDo6IGRlIDo6bmFtZTo6LiBQb3VyIMOqdHJlIGNlcnRhaW4gZGUgbmUgbGFpc3NlciBwYXNzZXIgYXVjdW4gZmljaGllciwgcGVuc2V6IMOgIGZhaXJlIGRlIG3Dqm1lIGRhbnMgbGVzIGltcHJpbWFudGVzIGRlIGxldXIgcsOpc2VhdS4gVW4gdmlydXMgc3DDqWNpYWxlbWVudCBjb27Dp3UgcG91ciBjZXR0ZSBtaXNzaW9uIHZvdXMgc2VyYSBmb3VybmkuCgpNR2FtZUhhY2sKCSVib29zdCUgbGUgcGVyc29ubmFnZSA6OmNoYXI6OiBzdXIgbGUgamV1IDo6Z2FtZTo6LgoKTUdhbWVIYWNrX2RldGFpbHMKCVVuIHJpY2hlIGNsaWVudCB2b3VzIGRlbWFuZGUgZGUgcGlyYXRlciBsZSBzZXJ2ZXVyIDo6c2VydmVyOjogZHUgamV1IDo6Z2FtZTo6IHBvdXIgeSBtb2RpZmllciBzb24gcGVyc29ubmFnZSBldCBsdWkgYWNjb3JkZXIgZGVzIGF2YW50YWdlcyBzdWJzdGFuY2llbHMuCgpNSW5mZWN0TmV0CglJbmZlY3RlciB0b3VzIGxlcyB0ZXJtaW5hdXggZCd1biByw6lzZWF1IGF2ZWMgOjp2bmFtZTo6LgoKTUluZmVjdE5ldF9kZXRhaWxzCglJbnN0YWxsZXogdW4gJXZpcnVzJSA6OnZuYW1lOjogKGZvdXJuaSkgc3VyIHRvdXMgbGVzIHRlcm1pbmF1eCBkJ3VuIHLDqXNlYXUgOjpjb3JwOjogcG91ciBsZSAlZGVzdHJveSUuIFBvdXIgZm9uY3Rpb25uZXIsIGNlIHZpcnVzIGRvaXQgw6p0cmUgbGFuY8OpIHN1ciB0b3VzIGxlcyBmaWNoaWVycyBDT05UUk9MIGRlcyB0ZXJtaW5hdXggdXRpbGlzYXRldXJzLgoJJWNsaWVudCUgdmV1dCAlZGVzdHJveSUgbGVzIGluc3RhbGxhdGlvbnMgZCd1biByw6lzZWF1IDo6Y29ycDo6LiBEw6lwbG95ZXogdW4gJXZpcnVzJSA6OnZuYW1lOjogKGZvdXJuaSkgc3VyIHRvdXMgbGV1cnMgdGVybWluYXV4IGVuIGNpYmxhbnQgbGVzIGZpY2hpZXJzIENPTlRST0wgZGUgY2VzIG9yZGluYXRldXJzLgoKTUdldFZpcnVzCglSw6ljdXDDqXJleiBsZSBjb2RlIHNvdXJjZSBkdSAldmlydXMlIDo6dm5hbWU6Oi4KCk1HZXRWaXJ1c19kZXRhaWxzCgklY2xpZW50JSBzb3VoYWl0ZSAlZ2V0JSB1biAldmlydXMlIGR1IG5vbSBkZSA6OnZuYW1lOjouIFNlbG9uIG5vcyBzb3VyY2VzLCA6OnZuYW1lOjogYXVyYWl0IGluZmVjdMOpIHVuICV0ZXJtaW5hbCUgZCd1biByw6lzZWF1IDo6Y29ycDo6LiBMb2NhbGlzZXogbGEgbWFjaGluZSBlbiBxdWVzdGlvbiBldCB1dGlsaXNleiBsZSB2aXJ1cyBWRVhUUkFDVCBxdWUgbm91cyB2b3VzIGZvdXJuaXJvbnMgc3VyIHVuIG1heGltdW0gZGUgZmljaGllcnMgOjpleHQ6OiBpbmZlY3TDqXMuIFJhcHBvcnRlei1ub3VzIGxlIHZpcnVzIGFpbnNpIHJlY29uc3RpdHXDqS4KCk1UdXRvcmlhbAoJRmFpdGVzIHBsYW50ZXIgbGUgdGVybWluYWwgZCdlbnRyYcOubmVtZW50LgoKTVR1dG9yaWFsX2RldGFpbHMKCUNvbm5lY3Rlei12b3VzIHN1ciBsZSB0ZXJtaW5hbCBkJ2VudHJhw65uZW1lbnQgZGUgY2UgcsOpc2VhdSBldCBkw6l0cnVpc2V6LWxlLgoKTVR1dG9yaWFsRGVsZXRlCglTdXBwcmltZXogOjpuOjogZmljaGllcnMgOjpleHQ6Oi4KCk1UdXRvcmlhbERlbGV0ZV9kZXRhaWxzCglOb3VzIGFsbG9ucyBtYWludGVuYW50IHbDqXJpZmllciB2b3MgY29tcMOpdGVuY2VzIGVuIHNpdHVhdGlvbiBSw4lFTExFLiBWb3RyZSBvYmplY3RpZiBpY2kgZXN0IHRyw6hzIHNpbXBsZSA6IGNvbm5lY3Rlei12b3VzIHN1ciBuJ2ltcG9ydGUgcXVlbCB0ZXJtaW5hbCBkZSBjZSByw6lzZWF1IGV0IHN1cHByaW1leiA6Om46OiBmaWNoaWVycyA6OmV4dDo6LiBBIHZvdXMgZGUgam91ZXIgIQoKTVR1dG9yaWFsQnlwYXNzCglDb3BpZXogbGUgZmljaGllciAiOjpmaWxlOjoiIHF1aSBzZSB0cm91dmUgc3VyIGxlIHRlcm1pbmFsIGQnZW50cmHDrm5lbWVudC4KCk1UdXRvcmlhbEJ5cGFzc19kZXRhaWxzCglWb3VzIGRldmV6IHBhc3NlciBhdSB0cmF2ZXJzIGR1IEZpcmV3YWxsIGluc3RhbGzDqSBzdXIgY2UgcsOpc2VhdS4gVm91cyBwb3VycmV6IGVuc3VpdGUgYXR0ZWluZHJlIGV0IGNvcGllciB1biBmaWNoaWVyIHByw6lzZW50IGRhbnMgbGUgdGVybWluYWwgZCdlbnRyYcOubmVtZW50ICgiOjpmaWxlOjoiKS4KCk1UVgoJU2Fib3RlciBsZXMgcHJvZ3JhbW1lcyB0w6lsw6l2aXPDqXMgZGUgbGEgY2hhw65uZSA6OnR2VG86Oi4KCURpc2Nyw6lkaXRlciBsYSBjaGHDrm5lIGRlIHTDqWzDqXZpc2lvbiA6OnR2VG86Oi4KCk1UVl9kZXRhaWxzCgklY2xpZW50JSAld2FudHNZb3VUbyUgJWJhZFR2QWN0aW9uJSBsYSBjaGHDrm5lIDo6dHZUbzo6LiBDb25uZWN0ZXotdm91cyBhdXggc2VydmV1cnMgY2VudHJhdXggZGUgbGEgdMOpbMOpdmlzaW9uIGV0IGNvcGlleiB1bmUgw6ltaXNzaW9uIGRlIGxhIGNoYcOubmUgOjp0dkZyb206Oi4gJWZpbmROYXN0eSUgUmVtcGxhY2V6IGVuc3VpdGUgdG91cyBsZXMgcHJvZ3JhbW1lcyBkZSA6OnR2VG86OiBwYXIgY2V0dGUgY29waWUuCgpNVFZUaGVmdAoJVm9sZXIgdW5lIMOpbWlzc2lvbiB0w6lsw6l2aXPDqWUgYXZhbnQgc2EgZGlmZnVzaW9uLgoKTVRWVGhlZnRfZGV0YWlscwoJJWNsaWVudCUgJXdhbnRzWW91VG8lIG9idGVuaXIgdW5lIGNvcGllIGRlIGwnw6ltaXNzaW9uICI6OnByb2dyYW06OiIgYXZhbnQgc2EgZGlmZnVzaW9uIG9mZmljaWVsbGUgc3VyIDo6dHY6Oi4gTCdleGVtcGxhaXJlIHF1ZSBub3VzIHJlY2hlcmNob25zIGVzdCBjZXJ0YWluZW1lbnQgY3J5cHTDqSA6IGTDqWNvZGV6LWxlIGV0IHJhbWVuZXotbGUgbm91cy4KCk1UVkNyYXNoCgklZGVzdHJveSUgbGUgc2VydmV1ciBkZSBsYSBjaGHDrm5lIDo6dHY6Oi4KCk1UVkNyYXNoX2RldGFpbHMKCSVjbGllbnQlIG4nYSBwYXMgdnJhaW1lbnQgYXBwcsOpY2nDqSBsZXMgZGVybmnDqHJlcyBwcm9ncmFtbWF0aW9ucyBkZSBsYSBjaGHDrm5lICI6OnR2OjoiLiBGYWl0ZXMtbGUgbGV1ciBzYXZvaXIgZW4gZMOpdHJ1aXNhbnQgbGV1ciBzZXJ2ZXVyIGNlbnRyYWwgZGVzIHByb2dyYW1tZXMuIEF0dGVudGlvbiA6IG5lIHRvdWNoZXogw6AgYXVjdW4gYXV0cmUgc2VydmV1ciBkZSB0w6lsw6l2aXNpb24gIQoKZmluZE5hc3R5CglUcm91dmV6IHF1ZWxxdWUgY2hvc2UgZGUgdnJhaW1lbnQgZ3JhdmVsZXV4Li4uCglDaGVyY2hleiBxdWVscXVlIGNob3NlIGRlIHBhcnRpY3VsacOocmVtZW50IGNvbXByb21ldHRhbnQuCglJbCBub3VzIGZhdXQgZHUgcG9saXRpcXVlbWVudCB0csOocyBpbmNvcnJlY3QuCglJbCBub3VzIGZhdXQgcXVlbHF1ZSBjaG9zZSBkZSB2cmFpbWVudCBhZGFwdMOpLgoJQ2hvaXNpc3NleiBxdWVscXVlIGNob3NlIGRlIGJpZW4gw6l2b2NhdGV1ci4KCVByZW5leiBjZSBxdWkgdm91cyBzZW1ibGVyYSBsZSAibWlldXgiLgoJJWNsaWVudCUgdmV1dCBkdSB0cmFzaC4KCmJhZFR2QWN0aW9uCgludWlyIGF1eCBpbnTDqXLDqnRzIGRlCglwb3J0ZXIgYXR0ZWludGUgYXV4ICJpbnTDqXLDqnRzIiBkZQoJZMOpdHJ1aXJlIGxhIHLDqXB1dGF0aW9uIGRlCglkaXNjcsOpZGl0ZXIgdG90YWxlbWVudAoJc2Fib3RlciBsZXMgcHJvZ3JhbW1lcyBkZQoJbWV0dHJlIHVuIHRlcm1lIGF1eCBhY3Rpdml0w6lzIGRlCglyaWRpY3VsaXNlcgoKd2FudHNZb3VUbwoJdm91cyBkZW1hbmRlIGRlCglzb3VoYWl0ZSBmYWlyZSBhcHBlbCDDoCB2b3VzIHBvdXIKCmRlbGV0ZQoJZWZmYWNlcgoJc3VwcHJpbWVyCglkw6l0cnVpcmUKCmdldAoJb2J0ZW5pcgoJc2UgcHJvY3VyZXIKCWludGVyY2VwdGVyCglyw6ljdXDDqXJlcgoJbWV0dHJlIGxhIG1haW4gc3VyCgp2aXJ1cwoJdmlydXMKCXdvcm0KCXZlcgoJdHJvamFuCgpib29zdAoJQW3DqWxpb3JlcgoJTW9kaWZpZXIKCUJvb3N0ZXIKCmRlbGl2ZXIKCWxpdnJlcgoJdHJhbnNtZXR0cmUKCWZhaXJlIHBhcnZlbmlyCglmb3VybmlyCgpkZWxpdmVyZWRGaWxlCgl1biBmaWNoaWVyCgl1biBkb2N1bWVudCBpbXBvcnRhbnQKCWRlcyBkb25uw6llcyBjcml0aXF1ZXMKCWRlcyByw6lzdWx0YXRzIGQnYW5hbHlzZQoJdW4gZmljaGllciBpbXBvcnRhbnQKCnJlY2VudEludmVzdAoJdW5lIGVucXXDqnRlIHLDqWNlbnRlCgl1biByYXBwb3J0IGQnZW5xdcOqdGUKCXVuZSBpbnNwZWN0aW9uIGRlIHJvdXRpbmUKCXVuZSBwZXJxdWlzaXRpb24gcsOpY2VudGUKCXVuIHJhcHBvcnQgYWRtaW5pc3RyYXRpZgoJdW5lIGFuYWx5c2UgZGUgcm91dGluZQoJdW4gcsOpY2VudCByYXBwb3J0IGQnYW5hbHlzZSBjb21wb3J0ZW1lbnRhbGUKCXVuIHJhcHBvcnQgZCdhbmFseXNlIHLDqXNlYXUKCXVuZSByw6ljZW50ZSBhbmFseXNlIGR1IHRyYWZmaWMgcsOpc2VhdQoKZGlzcGxheUFjdGlvbgoJUHJlbmRyZSBsZSBjb250csO0bGUgZGVzCglQZXJ0dXJiZXIgbGVzCglEw6l0b3VybmVyIGxlcwoKcGxhY2VNaXNzaW9uCgk6OnBsYWNlOjoKCnlvdVdpbGwKCXZvdHJlIG9iamVjdGlmIDoKCXZvdHJlIHLDtGxlIHNlcmEgZGUKCXZvdXMgZGV2cmV6CglpbCB2b3VzIGZhdWRyYQoJY2UgcXVlIG5vdXMgYXR0ZW5kb25zIGRlIHZvdXMgZXN0IHNpbXBsZSA6Cgl0b3V0IGNlIHF1ZSB2b3VzIGF1cmV6IMOgIGZhaXJlIHNlcmEgZGUKCXZvdHJlIGJ1dCBzZXJhIGRlCgpjbGllbnQKCW5vdHJlIGNsaWVudAoJbm90cmUgb3JnYW5pc2F0aW9uCglub3RyZSBncm91cGUKCW5vdHJlIGNvbXBhZ25pZQoJbm90cmUgY29uc2VpbCBkZSBkaXJlY3Rpb24KCW5vdHJlIGNvbW1hbmRpdGFpcmUKCmNyaXRpY2FsZGF0YQoJZGVzIGRvbm7DqWVzIGNyaXRpcXVlcwoJZGVzIGluZm9ybWF0aW9ucyBjbMOpcwoJZGl2ZXJzZXMgZG9ubsOpZXMgY29uZmlkZW50aWVsbGVzCglkZXMgY2hpZmZyZXMgZXQgcsOpc3VsdGF0cyBtYWpldXJzCglkZXMgZG9ubsOpZXMgY2FwaXRhbGVzCglkZXMgaW5mb3JtYXRpb25zIHRvcC1zZWNyw6h0ZXMKCWRlcyByw6lzdWx0YXRzIGRlIHJlY2hlcmNoZQoKY29tcHJvbWlzaW5nRGF0YQoJZGVzIGRvbm7DqWVzIGNyaXRpcXVlcyB0csOocyBjb21wcm9tZXR0YW50ZXMKCWRlcyBpbmZvcm1hdGlvbnMgZ8OqbmFudGVzCglkaXZlcnNlcyBkb25uw6llcyBjb21wcm9tZXR0YW50ZXMKCWRlcyBjaGlmZnJlcyBldCBkb25uw6llcyBtYWpldXJlcyBjb21wcm9tZXR0YW50ZXMKCWRlcyBpbmZvcm1hdGlvbnMgY29tcHJvbWV0dGFudGVzCglkZXMgcsOpc3VsdGF0cyAlZGF0YURvbWFpbiUgZ8OqbmFudHMKCmRhdGFEb21haW4KCSVkb21haW4lCglkJ8OpdHVkZQoJZGUgcmVjaGVyY2hlCglkJ2FuYWx5c2UgJWRvbWFpbiUKCnRlcm1pbmFsCglwb3N0ZQoJdGVybWluYWwKCW9yZGluYXRldXIKCXBvc3RlIGRlIHRyYXZhaWwKCnRhcmdldFBsYWNlCglWb3RyZSBjaWJsZSBzZXJhICVjb21wYW55JQoJTGUgc3lzdMOobWUgY2libMOpIGVzdCBpbnN0YWxsw6kgZGFucyAlb2ZmaWNlJSAlY29tcGFueSUKCU5vdXMgdmlzb25zICVvZmZpY2UlICVjb21wYW55JQoJTm91cyB2b3Vsb25zIHF1ZSB2b3VzIGluZmlsdHJpZXogJWNvbXBhbnklCglWb3VzIGRldnJleiB2b3VzIGludHJvZHVpcmUgZGFucyAlb2ZmaWNlJSAlY29tcGFueSUKCmNvbXBhbnkKCXVuZSBzb2Npw6l0w6kgJXB1cnBvc2UlCgl1biBjZW50cmUgJXB1cnBvc2UlCgl1biBsYWJvcmF0b2lyZSAlcHVycG9zZSUKCXVuZSBzdWNjdXJzYWxlIGRlIDo6Y29ycDo6Cgl1bmUgZmlsaWFsZSBkZSA6OmNvcnA6OgoKb2ZmaWNlCglsZXMgbG9jYXV4IGRlCglsZXMgYnVyZWF1eCBkZQoJbCdhZ2VuY2UgZGUKCWwnYWRtaW5pc3RyYXRpb24gZGUKCnB1cnBvc2UKCWQnYW5hbHlzZSBtYXJrZXRpbmcKCWQnw6l0dWRlIGVuICVyZWNoVG9waWMlCglkZSByZWNoZXJjaGUgZW4gJXJlY2hUb3BpYyUKCWRlICVyZWNoVG9waWMlCglkZSBkw6lwbG9pZW1lbnQgJXJlY2hUb3BpYyUKCWRlIHJlc3NvdXJjZSAlcmVjaFRvcGljJQoKYmFkQWN0aW9uCgklc2Fib3RlJSBsZXMgJXJlY2hJdGVtcyUgZW4gJXJlY2hUb3BpYyUgZGUgJWNvbXBhbnklCgklc2Fib3RlJSBsZXMgJXJlY2hJdGVtcyUgZGUgJWNvbXBhbnklCglsaW1pdGVyIGwnYXZhbmPDqWUgZGUgJWNvbXBhbnklIGVuIG1hdGnDqHJlIGRlICVyZWNoVG9waWMlCgklc2Fib3RlJSBsZXMgJXJlY2hJdGVtcyUgZGUgJWNvbXBhbnklCgklc2Fib3RlJSBsZXMgZGVybmnDqHJlcyBhdmFuY8OpZXMgZGUgJWNvbXBhbnklIGVuIG1hdGnDqHJlIGRlICVyZWNoVG9waWMlCgklc2Fib3RlJSBsZXMgZGVybmllcnMgbW9pcyBkZSByZWNoZXJjaGUgZGUgJWNvbXBhbnklCglwcmVuZHJlIGxlIGRlc3N1cyBzdXIgbGVzICVyZWNoSXRlbXMlIGVuICVyZWNoVG9waWMlCgljb21wcm9tZXR0cmUgbGEgcG9zaXRpb24gZCd1biBlbXBsb3nDqSBkZSA6OmNvcnA6OgoJJXNhYm90ZSUgbGUgdHJhdmFpbCBkJ3VuIGVtcGxvecOpIGRlIDo6Y29ycDo6CglzZW1lciBsZSBkw6lzb3JkcmUgYXUgc2VpbiBkZSAlY29tcGFueSUKCmJhZE1pc3Npb24KCXVuIHNhYm90YWdlIGRlICVyZWNoSXRlbXMlCgl1bmUgbWlzc2lvbiBkZSBzYWJvdGFnZQoJdW5lIG1pc3Npb24gc3VyIGxlIHRlcnJhaW4KCXVuZSBtaXNzaW9uIGZ1dHVyZQoJbCdpbnRlcnZlbnRpb24gZCd1biBhZ2VudCBzdXIgbGUgdGVycmFpbgoJdW5lIGludGVydmVudGlvbiBzdXIgcGxhY2UKCmJhZE1lc3NhZ2UKCWRlcyBpbWFnZXMgw6AgY2FyYWN0w6hyZSBwb3Jub2dyYXBoaXF1ZQoJZGVzIG1lc3NhZ2VzIHN1YnZlcnNpZnMKCWRlcyB0ZXh0ZXMgc3VidmVyc2lmcwoJZGl2ZXJzIG1lc3NhZ2VzCglkaXZlcnNlcyBpbWFnZXMKCWRlIHF1b2kgc2VtZXIgbGEgY29uZnVzaW9uCglkZXMgaW1hZ2VzIHF1aSBmZXJvbnQgZGl2ZXJzaW9uCglxdWVscXVlcyBpbWFnZXMgc3VidmVyc2l2ZXMKCWR1IGNvbnRlbnUgaWxsw6lnYWwKCnNhYm90ZQoJc2Fib3RlcgoJc2Fib3RlcgoJZGlzY3LDqWRpdGVyCgltZXR0cmUgw6AgbWFsCglyw6lkdWlyZSDDoCBuw6lhbnQKCW1ldHRyZSDDoCBtYWwKCXJhbGVudGlyCglhbm5paGlsZXIKCWTDqXRydWlyZQoJc2FjY2FnZXIKCWTDqXZhc3RlcgoKb3ZlcndyaXRlCglzYWJvdGVyCgnDqWNyYXNlcgoJZWZmYWNlciBsZSBjb250ZW51IGRlCgpkZXN0cm95CglzYWJvdGVyCglwbGFudGVyCgljcmFzaGVyCgltZXR0cmUgZW4gcGnDqGNlcwoJZMOpdHJ1aXJlCgltZXR0cmUgaG9ycy1zZXJ2aWNlCgltZXR0cmUgw6AgZ2Vub3V4CgpyZWNoVG9waWMKCXN0YXRpc3RpcXVlICVkb21haW4lCglzZXJ2aWNlICVkb21haW4lCgljb21tZXJjZSAlZG9tYWluJQoJaW5mb3JtYXRpcXVlICVkb21haW4lCglzw6ljdXJpdMOpCglzb2x1dGlvbiAlZG9tYWluJQoJaW50w6lyYWN0aW9uICVkb21haW4lCgl0ZWNobm9sb2dpZSAlZG9tYWluJQoJYnVzaW5lc3MgJWRvbWFpbiUKCWTDqXZlbG9wcGVtZW50ICVkb21haW4lCglhcHBsaWNhdGlvbiAlZG9tYWluJQoKZG9tYWluCglvbmxpbmUKCW1lZGlhCgl3ZWIKCXN0cmF0w6lnaXF1ZQoJbWFya2V0aW5nCgltaWRkbGUtd2FyZQoJZnJvbnQtbWVkaWEKCWFkdmVydGlzaW5nCgpyZWNoSXRlbXMKCXJlY2hlcmNoZXMKCXRyYXZhdXgKCcOpdHVkZXMKCnVzZQoJZW1wbG95ZXIKCXV0aWxpc2VyCglmYWlyZSB1c2FnZSBkZQoJcmVjb3VyaXIgw6AKCXVzZXIgZGUKCmdvb2RIYWNrZXIKCXVuIGhhY2tlciBjb21ww6l0ZW50Cgl1biBoYWNrZXIgZG91w6kKCXF1ZWxxdSd1biBkZSBjb21ww6l0ZW50Cgl1biBwcm9mZXNzaW9ubmVsCgl1biBwaXJhdGUgaW5mb3JtYXRpcXVlIGV4cGVydAoJdW4gaGFja2VyIGRlIGhhdXQgbml2ZWF1Cgl1biBpbmTDqXBlbmRhbnQKCXVuIGFnZW50IGluZMOpcGVuZGFudAoKbmVlZHlvdQoJbm91cyBhdm9ucyBiZXNvaW4gZGUgdm9zIHRhbGVudHMgcG91ciB1bmUgdMOiY2hlIHVuIHBldSBwYXJ0aWN1bGnDqHJlLgoJbm91cyByZWNoZXJjaG9ucyAlZ29vZEhhY2tlciUgcG91ciB1bmUgbWlzc2lvbiBzcMOpY2lhbGUuCglub3VzIGlnbm9yb25zIHNpIHZvdXMgZmVyZXogbCdhZmZhaXJlLCBtYWlzIG5vdXMgcmVjaGVyY2hvbnMgJWdvb2RIYWNrZXIlIHRlbCBxdWUgdm91cy4KCW5vdXMgYXZvbnMgdW4gam9iIMOgIHZvdXMgcHJvcG9zZXIgOgoJbm91cyBhdm9ucyBkdSB0cmF2YWlsIHBvdXIgdm91cyA6Cglub3VzIHJlY2hlcmNob25zICVnb29kSGFja2VyJS4KCmZyZWVzdHlsZVJhbmQKCeKCrAoJ4oKsCgklZnJlZXN0eWxlJQoKZnJlZXN0eWxlCgklY2xpZW50JSBhIGxhaXNzw6kgZW50ZW5kcmUgcXVlIHZvdXMgcG91dmlleiAldXNlJSB0b3VzIGxlcyBtb3llbnMgcXVlIHZvdXMganVnZXJpZXogbsOpY2Vzc2FpcmUgcG91ciBwYXJ2ZW5pciDDoCB2b3MgZmlucy4KCWZhaXRlcyBjb21tZSBib24gdm91cyBzZW1ibGVyYSwgJWNsaWVudCUgdm91cyBkb25uZSBjYXJ0ZSBibGFuY2hlLgoJdm91cyBwb3V2ZXogJXVzZSUgdG91dGVzIGxlcyBtw6l0aG9kZXMgcXVpIHZvdXMgc2VtYmxlcm9udCB1dGlsZXMuCgptaXNzaW9uRW5kCglOZSBub3VzIGTDqWNldmV6IHBhcy4KCU5vdXMgdm91cyByZWNvbnRhY3Rlcm9ucyBiaWVudMO0dC4KCVZvdXMgc2F2ZXogY2UgcXUnaWwgdm91cyByZXN0ZSDDoCBmYWlyZS4KCU5lIHZvdXMgZmFpdGVzIHBhcyByZXDDqXJlciAhCglBZ2lzc2V6IHJhcGlkZW1lbnQuCglMJ8OpY2hlYyBuJ2VzdCBwYXMgdW5lIG9wdGlvbi4KCVZvdXMgbidhdmV6IHBhcyBsZSBkcm9pdCDDoCBsJ8OpY2hlYy4KCU5vdXMgYXR0ZW5kb25zIGRlIHZvcyBub3V2ZWxsZXMuCglOZSBub3VzIGTDqWNldmV6IHBhcy4KCU5vdXMgbidhY2NlcHRlcm9ucyBhdWN1biDDqWNoZWMuCglBZ2lzc2V6IHZpdGUgY2FyIGxlIHRlbXBzIHZvdXMgZXN0IGNvbXB0w6kuCglOb3RleiBxdWUgdm91cyBuJ2FnaXJleiBwYXMgb2ZmaWNpZWxsZW1lbnQgZW4gbm90cmUgbm9tLgoJTm91cyBuaWVyb25zIGF2b2lyIGV1IGNvbm5haXNzYW5jZSBkZSB2b3MgYWdpc3NlbWVudHMgZW4gY2FzIGQnw6ljaGVjLgoJQWdpc3NleiBlZmZpY2FjZW1lbnQgZXQgcmFwaWRlbWVudC4KCSVjbGllbnQlIGVzcMOocmUgcXVlIHZvdXMgc2VyZXogw6AgbGEgaGF1dGV1ci4KCSVjbGllbnQlIHBhaWVyYSBjZSBxdSdpbCBmYXV0LgoKCgo8IS0tICoqIE1JU0MgKiogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0%Cgp3ZWxjb21lCgklaGVsbG9Vc2VyJV9fJWNvcnBvU3BhbSUKCmhlbGxvVXNlcgoJQmllbnZlbnVlIGVtcGxvecOpIDo6dXNlcjo6LgoJQm9uam91ciBlbXBsb3nDqSA6OnVzZXI6Oi4KCVJlcHJlbmV6IHZvdHJlIHRyYXZhaWwsIGVtcGxvecOpIDo6dXNlcjo6LgoJVm91cyDDqnRlcyBtYWludGVuYW50IGNvbm5lY3TDqShlKSwgZW1wbG95w6kgOjp1c2VyOjoKCmNvcnBXZWxjb21lCglSw6lzZWF1IDo6Y29ycDo6LgoJQmllbnZlbnVlIGNoZXogOjpjb3JwOjouCgk6OmNvcnA6OiB2b3VzIGFjY3VlaWxsZS4KCUJvbmpvdXIsIGVtcGxvecOpLgoKc2hvcnRDb3Jwb1NwYW0KCTo6Y29ycDo6IHZvdXMgcHJvdMOoZ2UuCglTaWduYWxleiB0b3V0IGNvbXBvcnRlbWVudCBzdXNwZWN0LgoJVHJhdmFpbGxleiBwbHVzLgoJU295ZXogZMOpdm91w6koZSkgw6AgOjpjb3JwOjouCglSZXN0ZXogcHJvZHVjdGlmLgoJQXR0ZW50aWZzLCBlbnNlbWJsZS4KCSV5b3VyQm9zcyUgdm91cyBvYnNlcnZlLgoJQW3DqWxpb3JleiB2b3RyZSByZW5kZW1lbnQuCglWb3VzIGRldmV6ICVvYmplY3RpdmUlLgoJQ29uY2VudHJhdGlvbiBldCBhc3NpZHVpdMOpLgoJSGFkb3BpIHZlaWxsZSBzdXIgdm91cy4KCTo6Y29ycDo6LCBwYXJ0ZW5haXJlIGRlIHZvdHJlIHZpZS4KCSVjb3JwU3RhdCUKCSVjb3JwU3RhdCUKCSVjb3JwU3RhdCUKCSVjb3JwU3RhdCUKCSVjb3JwU3RhdCUKCmNvcnBTdGF0Cgklc3RhdExhYmVsJSA6ICslcGN0JQoJJXN0YXRMYWJlbCUgOiArJXBjdCUKCSVzdGF0TGFiZWwlIDogKyVwY3QlCgklc3RhdExhYmVsJSA6ICslcGN0JQoJUMO0bGUgJXJlY2hUb3BpYyUgOiArJXBjdCUKCSViYWRTdGF0TGFiZWwlIDogLSVwY3QlCgpwY3QKCTAuMCNbUENUXQoJMC4jI1tQQ1RdCgkwLiMjW1BDVF0KCTAuIyNbUENUXQoJMS4wI1tQQ1RdCgkxLiMjW1BDVF0KCnN0YXRMYWJlbAoJUHJvZ3Jlc3Npb24gJWRvbWFpbiUKCVByb2R1Y3Rpdml0w6kgJWRvbWFpbiUKCULDqW7DqWZpY2UgJWRvbWFpbiUKCVBlcmZvcm1hbmNlICVkb21haW4lCglJbmZsYXRpb24gJWRvbWFpbiUKCVJlbmRlbWVudCAlZG9tYWluJQoJQ3JvaXNzYW5jZSAlZG9tYWluJQoJRMOpdmVsb3BwZW1lbnQgJWRvbWFpbiUKCUV4cGFuc2lvbiAlZG9tYWluJQoJU2VjdGV1ciAlZG9tYWluJQoJU2F0aXNmYWN0aW9uCglCaWVuLcOqdHJlIGRlcyBzYWxhcmnDqXMKCUNvbnNvbW1hdGlvbgoJUXVhbGl0w6kgZGUgdmllCgpiYWRTdGF0TGFiZWwKCUNvbmN1cnJlbmNlICVkb21haW4lCglDb8O7dHMgJWRvbWFpbiUKCURldHRlIHNlY3RldXIgJWRvbWFpbiUKCUTDqWZpY2l0ICVkb21haW4lCgpjb3JwSW50cm8KCTo6Y29ycDo6IHZvdXMgb2ZmcmUgdW5lIG5vdXZlbGxlIGpvdXJuw6llIHByb2R1Y3RpdmUgZXQgY3LDqWF0aXZlLgoJOjpjb3JwOjogdm91cyB2ZXV0IGR1IGJpZW4uCgk6OmNvcnA6OiB2b3VzIHByb3TDqGdlLgoJOjpjb3JwOjogb2V1dnJlIHBvdXIgdW4gbW9uZGUgbWVpbGxldXIuCgpjb3Jwb1NwYW0KCSVjb3JwSW50cm8lCgklY29ycEludHJvJQoJJWxpZmVTdHVmZiUgcGVybWV0IGRlICVyYWlzZSUgdm90cmUgJXBlcmZTdHVmZiUgZGUgIy4jI1tQQ1RdLgoJJWxpZmVTdHVmZiUgcGV1dCAlcmFpc2UlIHZvdHJlICVwZXJmU3R1ZmYlLgoJVm90cmUgJXBlcmZTdHVmZiUgcGV1dCBlbmNvcmUgw6p0cmUgYWNjcnVlIGRlIDAuIyNbUENUXS4KCVZvdHJlICVwZXJmU3R1ZmYlIGNvbnRyaWJ1ZSDDoCBhbcOpbGlvcmVyIHZvdHJlIHF1b3RpZGllbi4KCUF1Z21lbnRleiB2b3RyZSAlcGVyZlN0dWZmJSBkZSArI1tQQ1RdIHBvdXIgJXJhaXNlJSB2b3RyZSBwcmltZSBkZSBmaW4gZCdhbm7DqWUuCglWb3RyZSBvYmplY3RpZiBkdSBqb3VyIDogJW9iamVjdGl2ZSUuCglVbiB0cmF2YWlsIHNvaWduw6kgZXN0IGdhcmFudCBkZSB2b3RyZSBhdmVuaXIgZGFucyBub3RyZSBlbnRyZXByaXNlLCBlbXBsb3nDqS4KCVNveWV6IHByb2R1Y3RpZiBldCBlZmZpY2FjZS4gJXlvdXJCb3NzJSBjb21wdGUgc3VyIHZvdXMuCgkleW91ckJvc3MlIHZvdXMgc291aGFpdGUgdW5lIGpvdXJuw6llIHByb2R1Y3RpdmUuCglTaWduYWxleiB0b3V0IGNvbXBvcnRlbWVudCBjb250cmUtcHJvZHVjdGlmLgoJTCdlZmZpY2FjaXTDqSBldCBsZSByZW5kZW1lbnQgcHLDqXZhbGVudC4KCVZvdHJlICVwZXJmU3R1ZmYlIHByw6l2YXV0LgoJTWF4aW1pc2V6IHZvdHJlIGNhcGl0YWwgJXBlcmZTdHVmZiUuCglOJ2jDqXNpdGV6IHBhcyDDoCBjb25zdWx0ZXIgJWFkdmlzb3IlLgoJUGVuc2V6IMOgIG1heGltaXNlciB2b3RyZSBjYXBpdGFsIGRlICVwb2ludFR5cGUlLgoJTm91cyB2b3VzIG9ic2Vydm9ucy4KCVNveWV6IHRvdWpvdXJzIGF1IG1laWxsZXVyIG5pdmVhdSBkZSBwZXJmb3JtYW5jZS4KCU1haW50ZW5leiB1bmUgcHJvZHVjdGl2aXTDqSDDqWxldsOpZS4KCVRSQVZBSUxMRVouCgklc2hvcnRDb3Jwb1NwYW0lCgklc2hvcnRDb3Jwb1NwYW0lCgpsaWZlU3R1ZmYKCXVuZSB2aWUgc2FpbmUKCXVuZSBhbGltZW50YXRpb24gw6lxdWlsaWJyw6llCgl1bmUgY29uY2VudHJhdGlvbiDDqWxldsOpZQoJbWFuZ2VyIGRlcyBPR00KCWJvaXJlIGRlcyBzb2RhcwoJY29uc29tbWVyCglvYsOpaXIKCXJlc3BlY3RlciBsYSBoacOpcmFyY2hpZQoJw6p0cmUgcsOpY2VwdGlmIMOgIGxhIHB1YmxpY2l0w6kKCSMgbWludXRlcyBkZSBwdWJsaWNpdMOpIHBhciBqb3VyCgpwZXJmU3R1ZmYKCXBlcmZvcm1hbmNlCgllZmZpY2llbmNlCglwcm9kdWN0aXZpdMOpCglyZW5kZW1lbnQKCmFkdmlzb3IKCSVhZHZpc29yTmFtZSUgJXBlcmZTdHVmZiUKCmFkdmlzb3JOYW1lCgl2b3RyZSBDb25zZWlsbGVyCgl2b3RyZSBDb25zZWlsbMOocmUKCWxhIENlbGx1bGUKCnlvdXJCb3NzCglsZSAlYm9zcyUKCXZvdHJlICVib3NzJQoKYm9zcwoJY29uc2VpbCBkZSBkaXJlY3Rpb24KCWNoZWYgZGUgcHJvamV0CgloYXV0LWNvbnNlaWwgZGUgZGlyZWN0aW9uCglyZXNwb25zYWJsZSBkZSBzZXJ2aWNlCglyZXNwb25zYWJsZSBkZSBkaXZpc2lvbgoJYWRtaW5pc3RyYXRpb24KCgpvYmplY3RpdmUKCWFtw6lsaW9yZXIgJW9iamVjdGl2ZVN0dWZmJQoJbXVsdGlwbGllciAlb2JqZWN0aXZlU3R1ZmYlCglhdWdtZW50ZXIgJW9iamVjdGl2ZVN0dWZmJQoJc3RpbXVsZXIgJW9iamVjdGl2ZVN0dWZmJQoJZG91YmxlciAlb2JqZWN0aXZlU3R1ZmYlCgl0cmF2YWlsbGVyIGVuY29yZSBwbHVzIHBvdXIgZ2FnbmVyIHBsdXMKCXByb2R1aXJlIHBsdXMKCm9iamVjdGl2ZVN0dWZmCgl2b3RyZSByZW5kZW1lbnQKCXZvdHJlIHByb2R1Y3Rpdml0w6kKCXZvdHJlIGVmZmljYWNpdMOpCgl2b3RyZSByZW50YWJpbGl0w6kKCmhhY2tlclNwYW0KCSVnb3RjaGElCglMaWLDqXJlei12b3VzIGRlICVlbmVteSUgIQoJQSBtb3J0ICVlbmVteSUgIQoJQ29tYmF0dGV6ICVlbmVteSUgIQoJJWVuZW15JSBuZSBkb2l0IHBsdXMgZGlyaWdlciB2b3RyZSB2aWUuCglQcmVuZXogbGUgY29udHLDtGxlIGRlIHZvdHJlIHZpZS4KCUTDqWNpZGV6IHBhciB2b3VzLW3Dqm1lICEKCVBlbnNleiBwYXIgdm91cy1tw6ptZSAhCglOZSBsYWlzc2V6IHBsdXMgJWVuZW15JSBkaWN0ZXIgdm90cmUgdmllLgoKZ290Y2hhCglWb3VzIGF2ZXogw6l0w6kgaGFja8OpICVzbWlsZSUKCVZvdXMgYXZleiDDqXTDqSBwaXJhdMOpICVzbWlsZSUKCUVwaWMgRmFpbCAhIExPTCAhICVzbWlsZSUKCUZBSUwgISAlc21pbGUlCglQYWYuCglEb21tYWdlICEgVm91cyBhdmV6IMOpdMOpIGhhY2vDqSAhICVzbWlsZSUKCUxPTCBMT0wgTE9MIExPTCBMT0wgTE9MIExPTCBMT0wKCVN5c3TDqG1lIHBpcmF0w6kgJXNtaWxlJQoJJXNtaWxlJQoJIkFsbCB5b3VyIGJhc2UuLi4gYXJlIGJlbG9uZyB0byB1cyAhIiAlc21pbGUlCglIYWRvcGkgcG93ZXIuLi4gTE9MICVzbWlsZSUKCnNtaWxlCgk6LSkKCTotUAoJXl9eCgk7LSkKCT0pCgplbmVteQoJOjpjb3JwOjoKCWxhIHNvY2nDqXTDqSBkZSBjb25zb21tYXRpb24KCWxlIGNhcGl0YWxpc21lCgljZXR0ZSBjb3Jwb3JhdGlvbiB2w6lyZXVzZQoJbGEgcHVibGljaXTDqQoKZGF5CglsdW5kaQoJbWFyZGkKCW1lcmNyZWRpCglqZXVkaQoJdmVuZHJlZGkKCXNhbWVkaQoKbmV4dERheQoJJWRheSUKCSVkYXklCglkZW1haW4KCWFwcsOocy1kZW1haW4KCWxlICVkYXklICVuZGF5JQoKCm5kYXkKCSMKCTEjCgkyIwoKbm1vbnRoCgkwIwoJMCMKCTAjCgkxMAoJMTEKCTEyCgpkYXRlCgklbmRheSUvJW5tb250aCUKCnRpbWUKCSVob3VyJTolbWluJQoKaG91cgoJMCMKCTEjCgkyMQoJMjMKbWluCgkwIwoJMSMKCTIjCgkzIwoJNCMKCTUjCgpwcmV2RGF0ZQoJY2V0dGUgYW5uw6llCglsJ2FubsOpZSBkZXJuacOocmUKCWxlIG1vaXMgZGVybmllcgoJMjAwIwoJJWRheSUKCnJvbWFuCglJSQoJSUlJCglJVgoJVkkKCVZJSQoJSVgKCVgKCVhJCglYSUkKCm1haWwKCSVtYWlsSGVhZGVyJSAlZ29zc2lwJSAlYnlUaGVXYXklICVwaHJhc2VQZXJzbyUgJW1haWxFbmRQZXJzbyUKCSVtYWlsSGVhZGVyJSAlcGhyYXNlUGVyc28lICVieVRoZVdheSUgJWdvc3NpcCUKCSVtYWlsSGVhZGVyJSAlZ29zc2lwJQoJJW1haWxIZWFkZXIlICVnb3NzaXAlCgklbWFpbEhlYWRlciUgJWdvc3NpcCUKCSVtYWlsSGVhZGVyJSAlZ29zc2lwJQoJJW1haWxIZWFkZXIlICVwaHJhc2VQZXJzbyUgJW1haWxFbmRQZXJzbyUKCSVtYWlsSGVhZGVyJSAlcGhyYXNlUGVyc28lICVtYWlsRW5kUGVyc28lCgklbWFpbEhlYWRlciUgJXBocmFzZVBlcnNvJSAlbWFpbEVuZFBlcnNvJQoJJW1haWxIZWFkZXIlICVwaHJhc2VDb3JwbyUKCSVtYWlsSGVhZGVyJSAlcGhyYXNlQ29ycG8lCgklbWFpbEhlYWRlciUgJWhpJSAlcGhyYXNlJSAlbWFpbEVuZCUKCmZvcmNlZE1haWwKCTxkaXYgY2xhc3M9Im1haWxIZWFkZXIiPkRlIDogOjpmcm9tOjp8U3VqZXQgOiAlcmUlICVpbXBvcnRhbnRTdWJqZWN0JTwvZGl2PnwgOjptY29udGVudDo6Cgpmb3JjZWRNYWlsTm9TdWJqZWN0Cgk8ZGl2IGNsYXNzPSJtYWlsSGVhZGVyIj5EZSA6IDo6ZnJvbTo6fFN1amV0IDogSUQgIyMjIyMjLcK1PC9kaXY%fCA6Om1jb250ZW50OjoKCmltcG9ydGFudFN1YmplY3QKCXVyZ2VudAoJaW1wb3J0YW50CglkZW1hbmRlCgltYWlsCglxdWVzdGlvbgoKcGFzc3dvcmRNYWlsCglhdSBmYWl0LCB0b24gJXB3JSBhIMOpdMOpIGNoYW5nw6ksIGMnZXN0IDo6cGFzczo6IG1haW50ZW5hbnQuIE5lIGwnb3VibGllIHBhcyAhCgl2b3RyZSBub3V2ZWF1ICVwdyUgZXN0IDo6cGFzczo6Cglub3VzIGF2b25zIHLDqS1pbml0aWFsacOpIHZvdHJlICVwdyUgZW4gOjpwYXNzOjoKCXZvdHJlICVwdyUgYSDDqXTDqSBjb21wcm9taXMuIE5vdXMgbCdhdm9ucyByw6ktaW5pdGlhbGlzw6kgZW4gOjpwYXNzOjouCglMZXMgZGlyZWN0aXZlcyBkZSBzw6ljdXJpdMOpIG9udCDDqXTDqSBhcHBsaXF1w6llcy4gVm90cmUgJXB3JSBhIMOpdMOpIG1vZGlmacOpIGVuIGNvbnPDqXF1ZW5jZSA6IDo6cGFzczo6LgoKZGFuZ2Vyb3VzTWFpbAoJJWRtSW50cm8lICVkbUNvbnRlbnQlICVkbUZvb3RlciUKCSVkbUludHJvJSAlZG1Db250ZW50JSAlZG1Gb290ZXIlCgklZG1JbnRybyUgJWRtQ29udGVudCUgfCVwYWllbWVudCUuICVkbUZvb3RlciUKCSVkbUludHJvJSAlcGFpZW1lbnQlLiAlZG1Db250ZW50JSAlZG1Gb290ZXIlCgklZG1JbnRybyUgJXBhaWVtZW50JSA6ICVkbUNvbnRlbnQlICVkbUZvb3RlciUKCmRtQ29udGVudAoJbm91cyBhdm9ucyBiaWVuIHJlw6d1IGxlcyAlc3RvbGVuU3R1ZmZzJS4KCWNlcyAlc3RvbGVuU3R1ZmZzJSBub3VzIHNlcm9udCB0csOocyB1dGlsZXMuCgklY2xpZW50JSBhIGJpZW4gcmXDp3UgbCdlbnNlbWJsZSBkZXMgJXN0b2xlblN0dWZmcyUuCgljJ2VzdCB1biBib24gZMOpYnV0LCBtYWlzICVjbGllbnQlIGF1cmEgYmVzb2luIGRlIGJpZW4gcGx1cyBxdWUgY2VzIHNldWxzICVzdG9sZW5TdHVmZnMlLgoJdHJhbnNtZXR0ZXogJXN0b2xlblN0dWZmcyUgw6Agdm90cmUgYWdlbnQgZGUgbGlhaXNvbi4KCWMnZXN0IHVuZSBjaGFuY2UgcG91ciB2b3VzIHF1ZSBsYSBzw6ljdXJpdMOpIG4nYWl0IHBhcyByZW1hcnF1w6kgbm90cmUgdHJhbnNhY3Rpb24uCglub3VzIHZvdXMgZGVtYW5kb25zIG1haW50ZW5hbnQgZGUgdm91cyBwcm9jdXJlciB1bmUgY29waWUgZGUgJXN0b2xlblN0dWZmcyUuCglub3VzIGF0dGVuZG9ucyBtYWludGVuYW50IGxhIHNlY29uZGUgcGFydGllIGRlIGNlcyAlc3RvbGVuU3R1ZmZzJS4KCXBsYWNleiBzaW1wbGVtZW50IGxlcyAlc3RvbGVuU3R1ZmZzJSDDoCBsJ2VuZHJvaXQgY29udmVudSAlZGF5JSBzb2lyLgoKcGFpZW1lbnQKCWxhIHByZW1pw6hyZSBtb2l0acOpIGRlcyAjIzAwICVjdXJyZW5jeSUgdm91cyBzZXJvbnQgdmVyc8OpcyAlbmV4dERheSUKCUxlIHBhaWVtZW50IHZvdXMgcGFydmllbmRyYSBkw6hzICVuZXh0RGF5JQoJbGVzICMwMDAgJWN1cnJlbmN5JSBvbnQgw6l0w6kgY3LDqWRpdMOpcyBzdXIgdm90cmUgY29tcHRlCgljb21tZSBjb252ZW51LCBub3VzIHZvdXMgYXZvbnMgY3LDqWRpdMOpIGxlcyAjMDAwICVjdXJyZW5jeSUgZW4gcGFpZW1lbnQgZGUgdm9zIHNlcnZpY2VzCgklY2xpZW50JSBzYWl0IHLDqWNvbXBlbnNlciBzZXMgYWxsacOpcy4gVm9zICMwMDAgJWN1cnJlbmN5JSB2b3VzIHNlcm9ucyB2ZXJzw6lzIGTDqHMgJW5leHREYXklCgpzdG9sZW5TdHVmZnMKCWRvY3VtZW50cyB2b2zDqXMKCWluZm9ybWF0aW9ucyBjb25maWRlbnRpZWxsZXMKCXLDqXN1bHRhdHMgY29uZmlkZW50aWVscwoJZG9ubsOpZXMgY29tbWVyY2lhbGVzIGNvbmZpZGVudGllbGxlcwoJcmFwcG9ydHMgc2VjcmV0cwoJw6lsw6ltZW50cyBjb25maWRlbnRpZWxzCglmaWNoaWVycyBkZSBjb2RlIHNvdXJjZQoJcmFwcG9ydHMgY29tbWVyY2lhdXggbm9uLXB1Ymxpw6lzCgpkbUludHJvCgnigqwKCeKCrAoJ4oKsCglCaWVuLgoJUGFyZmFpdCAhCglEb25jLCB0b3V0IHNlIGTDqXJvdWxlIGNvbW1lIHByw6l2dS4KCUMnZXN0IGV4YWN0ZW1lbnQgY2UgcXVlIG5vdXMgY2hlcmNoaW9ucyA6CglUcsOocyBiaWVuLgoJQydlc3QgcGFyZmFpdC4KCU1pZXV4IHZhdXQgdGFyZCBxdWUgamFtYWlzIDoKCmRtRm9vdGVyCglDb250aW51ZXouCglDb250aW51ZXogY29tbWUgY29udmVudS4KCVBlbnNlciDDoCBzdXBwcmltZXIgY2V0IGUtbWFpbCBkw6hzIHF1ZSB2b3VzIGwnYXVyZXogbHUgIQoJTmUgbGFpc3NleiDDqXZpZGVtbWVudCBwYXMgdHJhw65uZXIgY2V0IGUtbWFpbC4KCSVtaXNzaW9uRW5kJQoJJW1pc3Npb25FbmQlCgpzZWxsZXJNYWlsCglTZXJ2aWNlIGNsaWVudAoJUmVsYXRpb25zIGNsaWVudAoKY3JlZGl0Q2FyZERvYwoJJWNjSW50cm8lfHw8ZGl2IGNsYXNzPSJmaXhlZCI%JWNjQ29udGVudCU8L2Rpdj58JXNlcGFyYXRvciV8JWNjRm9vdGVyJXwlc2VwYXJhdG9yJXwlY2NEb2NGb290ZXIlCgpjcmVkaXRDYXJkTWFpbAoJJWNjSW50cm8lfHw8ZGl2IGNsYXNzPSJmaXhlZCI%JWNjQ29udGVudCU8L2Rpdj58JXNlcGFyYXRvciV8JWNjRm9vdGVyJQoKY2NJbnRybwoJKiVzZWxsZXJOYW1lJSp8KkFjY3Vzw6kgcsOpY2VwdGlvbiBkZSBwYWllbWVudCp8JXNlcGFyYXRvciUKCSolc2VsbGVyTmFtZSUqfCpGQUNUVVJFICMtIyMjKnwlc2VwYXJhdG9yJQoJKiVzZWxsZXJOYW1lJSp8KkNPTU1BTkRFICMjIyMtIyp8JXNlcGFyYXRvciUKCmNjQ29udGVudAoJJXNlbGxlclByb2R1Y3QlCgklc2VsbGVyUHJvZHVjdCV8JXNlbGxlclByb2R1Y3QlCgklc2VsbGVyUHJvZHVjdCV8JXNlbGxlclByb2R1Y3QlfCVzZWxsZXJQcm9kdWN0JQoJJXNlbGxlclByb2R1Y3QlfCVzZWxsZXJQcm9kdWN0JXwlc2VsbGVyUHJvZHVjdCV8JXNlbGxlclByb2R1Y3QlCgpjY0Zvb3RlcgoJTW9kZSBkZSBwYWllbWVudCA6ICVjY1R5cGUlfE51bcOpcm8gOiA6OmNhcmQ6OnwlY2NUaGFua3MlCglSw6hnbGVtZW50IDogOjpjYXJkOjogKCVjY1R5cGUlKXwlY2NUaGFua3MlCglNb2RlIGRlIHLDqGdsZW1lbnQgOiAlY2NUeXBlJSAobsKwOjpjYXJkOjopfCVjY1RoYW5rcyUKCmNjRG9jRm9vdGVyCglDb25zZXJ2ZXogY2UgZG9jdW1lbnQsIGlsIHRpZW50IGxpZXUgZGUgZmFjdHVyZS4KCUdhcmRleiB1bmUgY29waWUgZGUgZG9jdW1lbnQuCglFbiBjYXMgZGUgcsOpY2xhbWF0aW9uLCBjZSBkb2N1bWVudCB0aWVuZHJhIGxpZXUgZGUgZmFjdHVyZS4KCmNjVHlwZQoJY2FydGUgVklKQQoJVWJlckNhcmQKCUJheWJhbAoJZS1WSUpBCglFdXJvcGVhbiBFeHByZXNzCgljYXJ0ZSBEaW5lcnMKCmNjVGhhbmtzCglWb3RyZSB0cmFuc2FjdGlvbiBhIGJpZW4gw6l0w6kgZW5yZWdpc3Ryw6llLnxWb3VzIHJlY2V2cmV6IHVuIHNlY29uZCBlLW1haWwgZGUgY29uZmlybWF0aW9uIGxvcnNxdWUgcXVlIHZvdHJlIG91IHZvcyBwcm9kdWl0cyBzZXJvbnQgZXhww6lkacOpcy4KCVRvdXRlIGwnw6lxdWlwZSB2b3VzIHJlbWVyY2llIGRlIHZvdHJlIGNvbmZpYW5jZS4KCU1lcmNpIGRlIHZvdHJlIGNvbmZpYW5jZS4KCnNlcGFyYXRvcgoJKl9fX19fX19fX19fX19fX19fX19fX19fXyoKCnNlbGxlclByb2R1Y3QKCSVzZWxsZXJQcm9kdWN0TmFtZSUgKHLDqWY6IyMjLSMjLcK1wrUpCgpzZWxsZXJQcm9kdWN0TmFtZQoJUHJvZHVpdCBtdWx0aW3DqWRpYQoJRFZEICV4bWxfbmFtZXM6aG90UHJvZyUKCUxpdnJlICIleG1sX25hbWVzOmhvdFByb2clIgoJTXVzaXF1ZQoJTG9naWNpZWwKCUdvb2RpZXMKCnNlbGxlck5hbWUKCSV4bWxfbmFtZXM6aG90VHYlICgxOCsgJXNlbGxlckV4dHJhJSkKCSV4bWxfbmFtZXM6aG90VHYlIChhZHVsdCAlc2VsbGVyRXh0cmElKQoJJXhtbF9uYW1lczpnYW1lTmFtZSUgJXNlbGxlckV4dHJhJQoJJXhtbF9uYW1lczpjb3JwJSAlc2VsbGVyRXh0cmElCgnCtUJheS0lc2VsbGVyRXh0cmElICVzZWxsZXJDb3VudHJ5JQoJZS0lc2VsbGVyRXh0cmElICVzZWxsZXJDb3VudHJ5JQoJR2xvYmFsICVzZWxsZXJFeHRyYSUKCnNlbGxlckNvdW50cnkKCUV1cm9wZQoJVVMKCVRoYWlsYW5kCglDaGluYQoJSmFwYW4KCnNlbGxlckV4dHJhCglzaG9wCgltYXJrZXQKCW1hcmtldHBsYWNlCglzdG9yZQoJbWFsbAoJbWFydAoKbWFpbEhlYWRlcgoJPGRpdiBjbGFzcz0ibWFpbEhlYWRlciI%RGUgOiAlZnJvbSV8U3VqZXQgOiAlcmUlICVtYWlsU3ViamVjdCU8L2Rpdj58CgptYWlsU3ViamVjdAoJKHBhcyBkZSBzdWpldCkKCShwYXMgZGUgc3VqZXQpCgklYml6T2JqJQoJc2FsdXQKCWhlbGxvCglib25qb3VyCglhdSBmYWl0CglkZW1hbmRlCglpbmZvcwoJcmFwcG9ydAoJJWltcG9ydGFudFN1YmplY3QlCgklZGF5JSBkZXJuaWVyCgpmcm9tCgkleG1sX25hbWVzOmZpcnN0bmFtZSUgLSBzZXJ2aWNlICVkb21haW4lCgnCtcK1IyNAOjpjb3JwOjoKCXVzZXJfwrUjI0A6OmNvcnA6OgoJJXhtbF9uYW1lczpuaWNrbmFtZSVAOjpjb3JwOjoKCWVtcGxveWVfIyPCtUA6OmNvcnA6OgoJJXhtbF9uYW1lczpmaXJzdG5hbWUlQDo6Y29ycDo6CgkldW5rbm93blNlbmRlciUKCnVua25vd25TZW5kZXIKCT8gKGFkcmVzc2UgaW5jb25udWUpCgpyZQoJ4oKsCglSZToKCVJlOgoJUmU6CglSZTogUmU6CgpzeXNhZG1pbgoJYWRtaW5pc3RyYXRldXIKCWFkbWluCgltYXN0ZXIKCW1haXRyZQoJZGlldXRwCgllbCBwYXBhCgltYWludGVuYW5jZQoJc3lzX2FkbWlucwoJSEFMLTkwMDAKCXJvb3QKCW10d2luCgpoaQoJ4oKsCgnigqwKCeKCrAoJamUgbmUgc3VpcyBwYXMgZCdhY2NvcmQgOgoJY29udHJhaXJlbWVudCDDoCBjZSBxdWkgYSDDqXTDqSBkaXQsCgljJ2VzdCB2cmFpIDoKCW91aSwgZW5maW4gdHUgc2ltcGxpZmllcyB1biBwZXUuLi4KCW5vbiwgamUgdm9pcyBwYXMgcG91cnF1b2kgdHUgZGlzIMOnYSA:CglmYXV0IGZhaXJlIHNpbXBsZS4KCW1vaSBjZSBxdWUgaidlbiBkaXMsCgl0dSBhcyB0b3V0IGZhdXguCglkaXMgcGFzIG4naW1wb3J0ZSBxdW9pIDoKCWVuIHLDqXBvbnNlIMOgIHRvbiBtYWlsLAoJaidhaSBiaWVuIHJlw6d1IHRvbiBtYWlsIG1haXMKCWonYWkgZHUgbm91dmVhdSBtYWlzCglhdXggZGVybmnDqHJlcyBub3V2ZWxsZXMsCgpkb2N1bWVudAoJJWRvY0ludHJvJSAlcGhyYXNlJSAlc28lICVwaHJhc2UlICVzbyUgJXBocmFzZSUgWy4uLl0KCSVkb2NJbnRybyUgJXBocmFzZSUgJXNvJSAlcGhyYXNlJSAlc28lICVwaHJhc2UlICVzbyUgJXBocmFzZSUgWy4uLl0KCSVkb2NJbnRybyUgJXBocmFzZSUgJXNvJSAlcGhyYXNlJSAlcGhyYXNlJSAlc28lICVwaHJhc2UlIFsuLi5dCgpkb2NJbnRybwoJ4oKsCgnigqwKCeKCrAoJ4oKsCgkldGVjaFN1amV0JSBlc3QgY29tcGxleGUgbWFpcyBuJ2VzdCBwYXMgJWltcG9ydGFuY2UlLgoJJXRlY2hTdWpldCUgZXN0IHVuIHN1amV0IGltcG9ydGFudCA6CgklYml6T2JqJSBlc3Qgw6AgbCdvcmRyZSBkdSBqb3VyLAoJPGgyPkRlIGwnaW1wb3J0YW5jZSBkZSAldGVjaFN1amV0JSBkYW5zICViaXpPYmolPC9oMj58Cgk8aDI%QW5hbHlzZSBkZSAlYW55U3ViamVjdCU8L2gyPnwKCTxoMj5SZWNoZXJjaGVzIHN1ciAlYW55U3ViamVjdCU8L2gyPnwKCTxoMj5Sw6lmbGV4aW9ucyBzdXIgJWFueVN1YmplY3QlPC9oMj58Cgk8aDI%JWV4cGFuZCUgJWFueVN1YmplY3QlPC9oMj58Cgk8aDI%VmVycyAldGVjaEZhaWx1cmUlPC9oMj58Cgk8aDI%Q29tbWVudCAlb2JqZWN0aXZlJSA:PC9oMj58Cgk8aDI%JW9iamVjdGl2ZSUgOiAlYml6T2JqJTwvaDI%fAoKcGhyYXNlCgklcGludHJvJSAlYml6UGhyYXNlJQoJJXBpbnRybyUgJXRlY2hQaHJhc2UlCgpiaXpQaHJhc2UKCSViaXpTdWpldCUgZG9pdCBmb25jdGlvbm5lciB1bmlxdWVtZW50IGF2ZWMgJWJpek9iaiUuCgklYml6U3VqZXQlIGRvaXQgc2Ugc3RydWN0dXJlciBhdmVjICViaXpPYmolLCAlYml6T2JqJSBldCAlYml6U3VqZXQlICV0ZWNoRXh0cmElLgoJJWJpek9iaiUgZXN0IHVuaXF1ZSBzdXIgbGUgbWFyY2jDqS4KCWxhIHNpdHVhdGlvbiBkZSAlYml6U3VqZXQlIHN1ciAlYml6T2JqJSBldCAlYml6T2JqJSBwZXJtZXQgZGUgcHLDqXZvaXIgJWJpek9iaiUgZWZmaWNhY2VtZW50LgoJJWJpelN1amV0JSBwZXV0ICVyYWlzZSUgJWJpek9iaiUuCgklYml6T2JqJSBwZXJtZXQgZGUgJWV4cGFuZCUgJWJpelN1amV0JSBzdXIgJWJpek9iaiUuCglsYSBuw6lnb2NpYXRpb24gc3VyICViaXpPYmolIGVzdCAlaW1wb3J0YW5jZSUuCglsJ2VtcGxvaSBkZSAlYml6T2JqJSBkZXZpZW50IGltbcOpZGlhdGVtZW50ICV1c2VsZXNzJS4KCXNpIG9uIGludGVydmVydGkgJWJpek9iaiUgZXQgJWJpek9iaiUsICViaXpTdWpldCUgcG91cnJhICVleHBhbmQlICViaXpPYmolLgoJJWJpek9iaiUgZHUgbWFyY2jDqSBwZXJtZXR0cmEgJWJpek9iaiUgZGUgJWJpelN1amV0JS4KCSViaXpPYmolIGRvaXQgYXNzdXJlciAlYml6T2JqJSBkZSAlYml6U3VqZXQlLgoJJWJpelN1amV0JSBkb2l0ICVleHBhbmQlICViaXpPYmolIGV0ICViaXpPYmolLgoKdGVjaFBocmFzZQoJdG91dGUgbGEgcHJvYmzDqW1hdGlxdWUgZGUgJXRlY2hTdWpldCUgcmVwb3NlIHN1ciAldGVjaCUgOiBpbCBmYXV0ICVleHBhbmQlICV0ZWNoU3VqZXQlLgoJJXRlY2glLCBldCBkb25jICV0ZWNoJSwgcGV1dmVudCDDqnRyZSBpbnTDqWdyw6lzIGRhbnMgJXRlY2hTdWpldCUuCgllbiBkw6l0w6lyaW9yYW50ICV0ZWNoJSwgb24gcG91cnJhaXQgZ8OpbsOpcmVyICV0ZWNoRmFpbHVyZSUsIGNlIHF1aSBjb25zdGl0dWVyYWl0ICV0ZWNoJS4KCSV0ZWNoU3VqZXQlIGltcGxpcXVlICV0ZWNoRmFpbHVyZSUgb3UgJXRlY2hGYWlsdXJlJS4KCSV0ZWNoJSBwZXV0IGVudHJhw65uZXIgJXRlY2hGYWlsdXJlJSwgZG9uYyAldGVjaFN1amV0JSBuZSBwb3VycmEgw6p0cmUgYXBwbGlxdcOpLgoJdW4gZG93bmdyYWRlIGRlICV0ZWNoJSBwb3VycmFpdCBvY2Nhc2lvbm5lciAldGVjaEZhaWx1cmUlLgoJJXRlY2hGYWlsdXJlJSBwcm92b3F1ZXJhIHByb2JhYmxlbWVudCAldGVjaEZhaWx1cmUlLgoJJXRlY2hTdWpldCUgbm91cyBhbcOobmUgZGlyZWN0ZW1lbnQgdmVycyAldGVjaFN1amV0JS4KCW5vdHJlIHBvc2l0aW9uIHN1ciAldGVjaFN1amV0JSBzZSBkb2l0IGQnw6p0cmUgY2xhaXJlIDogJWV4cGFuZCUgJXRlY2glIGVzdCAlaW1wb3J0YW5jZSUuCglsYSBydXB0dXJlIGRlICV0ZWNoJSBuZSBkb2l0IHBhcyBlbnRyYcOubmVyICV0ZWNoRmFpbHVyZSUuCglsJ3V0aWxpc2F0aW9uIGRlICV0ZWNoJSBkYW5zICV0ZWNoU3VqZXQlIHBldXQgw6p0cmUgb3B0aW1pc8OpZSBwYXIgJXRlY2hTdWpldCUuCglzaSBvbiBkw6lwbG9pZSAldGVjaCUgc3VyICV0ZWNoJSwgJXRlY2hTdWpldCUgZGV2aWVudCAldXNlbGVzcyUuCgllbiByZWJvb3RhbnQgJXRlY2glLCAldGVjaCUgbXVsdGlwbGllcmFpdCBzb24gc3dhcCAldGVjaEV4dHJhJS4KCWwnYW5hbHlzZSBlbiBwcm9mb25kZXVyIGRlICV0ZWNoU3VqZXQlIGVzdCAlaW1wb3J0YW5jZSUuCglsZSBkw6lwbG9pZW1lbnQgZGUgJXRlY2glIHByb3ZvcXVlIGfDqW7DqXJhbGVtZW50ICV0ZWNoRmFpbHVyZSUgb3UgJXRlY2hGYWlsdXJlJS4KCSV0ZWNoJSBwZXJkIHVuZSBwYXJ0aWUgZGUgc29uIHNlbnMgc2kgb24gYWNjZXB0ZSBjZSBwb2ludCBkZSB2dWUgcG91ciAldGVjaFN1amV0JS4KCSV0ZWNoRmFpbHVyZSUgcGV1dCBhdm9pciBkZXMgY29uc8OpcXVlbmNlcyBkw6lzYXN0cmV1c2VzIHBvdXIgJWJpek9iaiUuCgkldGVjaCUgc2VyYSAlaW1wb3J0YW5jZSUgc2kgb24gw6l2aXRlICV0ZWNoRmFpbHVyZSUuCgkldGVjaEZhaWx1cmUlIG4nZXN0IGphbWFpcyAlaW1wb3J0YW5jZSUgc2kgb24gaW50w6hncmUgbGVzIHJpc3F1ZXMgbGnDqXMgw6AgJXRlY2hTdWpldCUuCgppbXBvcnRhbmNlCglpbnV0aWxlCglzYW5zIGludMOpcsOqdAoJc2FucyBmb25kZW1lbnQKCW7DqWdsaWdlYWJsZQoJc2FucyBpbXBvcnRhbmNlCgluw6ljZXNzYWlyZQoJaW5kaXNwZW5zYWJsZQoJY3JpdGlxdWUKCWRlIGxhIHBsdXMgaGF1dGUgaW1wb3J0YW5jZQoJc2FucyDDqXF1aXZvcXVlCglpbmVzdGltYWJsZQoJcmVtYXJxdWFibGUKCnNvCgnigqwKCeKCrAoJ4oKsCgnigqwKCeKCrAoJZG9uYwoJYWxvcnMsCglkw6hzIGxvcnMsCgljZSBxdWkgaW1wbGlxdWUgcXVlCglwYXIgYWlsbGV1cnMsCglhdSBkZWzDoCBkZSDDp2EsCgllbiBwbHVzLAoJb3IsCglpbiBleHRlbnNvLAoJcGFydGFudCBkZSBsw6AsCglzaSBvbiBlbnZpc2FnZSBjZXR0ZSBwb3NzaWJpbGl0w6ksCglwYXJ0YW50IGRlIGNldCDDqXRhdCwKCnVzZWxlc3MKCWNhZHVxdWUKCW9ic29sw6h0ZQoJaW51dGlsZQoJdXNlbGVzcwoJdW5lIHBlcnRlIGRlIHRlbXBzCgpiaXpTdWpldAoJbCdlbnRyZXByaXNlCglub3RyZSBncm91cGUKCWxlIHByb2ZpbGluZyAldGVjaEV4dHJhJQoJbCdlLW1lcmNoYW5kaXNpbmcKCW5vdHJlIHNvbHV0aW9uICV0ZWNoRXh0cmElCglsJ2lubm92YXRpb24KCW5vdHJlIMOpcXVpcGUgY29tbWVyY2lhbGUKCmJpek9iagoJbGUgbWFpbGluZyAlYml6RXh0cmElCglsJ2FuYWx5c2UgZGUgcsOpc3VsdGF0cyAlYml6RXh0cmElCglsZSBwb3N0LWVuZ2VlbmVyaW5nICViaXpFeHRyYSUKCWxlIGJyYWluLXN0b3JtaW5nICViaXpFeHRyYSUKCWxlIGRhdGEtbWluaW5nICViaXpFeHRyYSUKCWwnZS1idXNpbmVzcyAlYml6RXh0cmElCglsJ2luZm9ybWF0aW9uICViaXpFeHRyYSUKCWwnaW1wb3J0ICViaXpFeHRyYSUKCWwnw6l0dWRlICViaXpFeHRyYSUKCmJpekV4dHJhCglxdWFsaXTDqQoJZCdleHBhbnNpb24KCWJ1enoKCWQnYW50aWNpcGF0aW9uCglkZXMgYWZmYWlyZXMKCXdlYiAzLjAKCSViaXpQcmVmaXglbWFya2V0aW5nCgklYml6UHJlZml4JWNvbW11bmljYXRpb24KCSViaXpQcmVmaXglbWVkaWEKCSV0ZWNoRXh0cmElCgpiaXpQcmVmaXgKCeKCrAoJ4oKsCgnigqwKCeKCrAoJZnJvbnQtCglwb3N0LQoJb2ZmLQoKcmFpc2UKCWFjY3Jvw650cmUKCWFtw6lsaW9yZXIKCXN0aW11bGVyCglhdWdtZW50ZXIKCW11bHRpcGxpZXIKCWJvb3N0ZXIKCmV4cGFuZAoJYWNjZW50dWVyCglhY2PDqWzDqXJlcgoJYW1wbGlmaWVyCglhdWdtZW50ZXIKCWFjY3Jvw650cmUKCWTDqXBsb3llcgoJZMOpdmVsb3BwZXIKCW11bHRpcGxpZXIKCXLDqXbDqWxlcgoJaW52ZXN0aXIgZGFucwoJc3RpbXVsZXIKCnN1amV0CglsYSByw6l1bmlvbiBkZSAlZGF5JQoJbGUgYnJhaW4tc3Rvcm1pbmcgZGUgJWRheSUKCWNlIHJhcHBvcnQKCWwnZS1sZWFybmluZwoJbGEgcXVlc3Rpb24gJXN1amV0RXh0cmElCgp0ZWNoU3VqZXQKCWxhIHPDqWN1cml0w6kgJXN1amV0RXh0cmElCglsYSBwcm90ZWN0aW9uICVzdWpldEV4dHJhJQoJbGEgcHLDqXZlbnRpb24gJXN1amV0RXh0cmElCglsZSB0cmFuc2ZlcnQgJXN1amV0RXh0cmElCglsZSBkYXRhLXNoYXJpbmcKCWxhIG1haW50ZW5hbmNlICVzdWpldEV4dHJhJQoKYW55U3ViamVjdAoJJXRlY2hTdWpldCUKCSVzdWpldCUKCnN1amV0RXh0cmEKCWRlcyBpbmZvcm1hdGlvbnMKCWR1IGhhY2tpbmcKCWRlcyBkb25uw6llcwoJcsOpc2VhdQoJaW5mb3JtYXRpcXVlCglkZSBsYSBzdHJ1Y3R1cmUKCWR1IGdyb3VwZQoKdGVjaAoJbGUgZ2F0ZXdheSAldGVjaEV4dHJhJQoJbGUgZmlyZXdhbGwgJXRlY2hFeHRyYSUKCWxlIGZpbHRyZSAldGVjaEV4dHJhJQoJbm90cmUgcG9ydGFpbCAldGVjaEV4dHJhJQoJbGUgc2VydmV1ciAldGVjaEV4dHJhJQoJbGUgcHJvY2VzcyAldGVjaEV4dHJhJQoJbGEgYmFzZSBkZSBkb25uw6llcyAldGVjaEV4dHJhJQoJbGUgbGlua2FnZSAldGVjaEV4dHJhJQoJbGUgYmFja2Rvb3IgJXRlY2hFeHRyYSUKCWxlIGJhY2stb2ZmaWNlICV0ZWNoRXh0cmElCglsYSBtaXNlIMOgIGpvdXIgJXRlY2hFeHRyYSUKCWwndXBkYXRlICV0ZWNoRXh0cmElCgp0ZWNoRXh0cmEKCeKCrAoJ4oKsCgnigqwKCeKCrAoJ4oKsCglwcm94eQoJZCdpbnRlcmZhY2UKCWRlIHJlY2hlcmNoZQoJdXNlci1zYWZlCglzeXN0w6ltaXF1ZQoJdW5zYWZlCglkJ2ludHJ1c2lvbgoJaGlnaC1wYXNzCglkZSB0cmkgb25lLXdheQoJZCd1cGxvYWQKCXZlcnNpb24gJXZlcnNpb24lCgkldmVyc2lvbiUKCnZlcnNpb24KCSMuJXN1YlZlciUKCSMuJXN1YlZlciUKCnN1YlZlcgoJMAoJMAoJMAoJMQoJMgoJNQoKdGVjaEZhaWx1cmUKCXVuZSBwYW5uZSBkZSAldGVjaCUKCXVuZSBjb3JydXB0aW9uIGRhbnMgJXRlY2glCgl1bmUgZXJyZXVyIGRhbnMgJXRlY2glCgl1biBjcmFzaCBkZSAldGVjaCUKCXVuIGltcG9ydGFudCBzd2FwIGRlICV0ZWNoJQoJdW4gcmVib290IGRlICV0ZWNoJQoJZGVzIGVycmV1cnMgc3VyICV0ZWNoJQoJdW4gY3Jhc2ggY29tcGxldCBkZSAldGVjaCUKCXVuZSBmYWlsbGUgZGUgJXRlY2hTdWpldCUKCnBpbnRybwoJ4oKsCgnigqwKCeKCrAoJ4oKsCgnigqwKCeKCrAoJ4oKsCgnigqwKCWRlcHVpcyAlcHJldkRhdGUlLAoJdG91dCBkJ2Fib3JkLCBpbCBmYXV0IHJlbGV2ZXIgcXVlCglub3VzIGRldm9ucyBwcmVuZHJlIGVuIGNvbXB0ZSBxdWUKCWRhbnMgdW4gc2PDqW5hcmlvIGNsYXNzaXF1ZSwKCWNlIHF1ZSBsZSByYXBwb3J0IHLDqXbDqGxlIGMnZXN0IHF1ZQoJcG91ciBhdHRlaW5kcmUgbm90cmUgb2JqZWN0aWYsCglpbCBkZXZpZW50IMOpdmlkZW50IHF1ZQoJb24gcGV1dCBjZXJ0aWZpZXIgcXVlCgl0b3V0ZXMgbGVzIMOpdHVkZXMgbW9udHJlbnQgcXVlCgpwaHJhc2VQZXJzbwoJdHUgdmllbnMgJWRheSUgcG91ciAlZXZlbnQlID8KCXBvdXIgJWV2ZW50JSwgamUgdGUgY29uZmlybWUgw6dhICVkYXklLgoJdHUgYXMgcmXDp3UgbGUgZG9jdW1lbnQgc3VyICViaXpPYmolID8KCW9uIGZhaXQgY29tbWUgb24gYSBkaXQgJWRheSUuCgkleWVzTm8lIGonYXR0ZW5kcyB0b3Vqb3VycyAlZG9jU3R1ZmYlLi4uCgkleWVzTm8lIGonYWkgZMO7IGFubnVsZXIgJWV2ZW50JS4KCSV5ZXNObyUgb24gbGFpc3NlIHRvbWJlciAlZXZlbnQlLgoJdHUgYXMgcmVnYXJkw6kgcG91ciAlZXZlbnQlID8KCWlscyBvbnQgcmVwb3J0w6kgJWV2ZW50JSwgdHUgdmllbnMgcXVhbmQgbcOqbWUgPwoJJXllc05vJSBmYXVkcmEgcXVlIGplIHRlIHBhcmxlIGRlICVldmVudCUuCgl0J2VzIGF1IGNvdXJhbnQgcG91ciAlZXZlbnQlID8KCW9uIG9yZ2FuaXNlICVldmVudCUsIGlsIGZhdXQgcXVlIHZyYWltZW50IHR1IHZpZW5uZXMuCgkldGVjaCUgYSBlbmNvcmUgcGxhbnTDqSAlZGF5JSwgdHUgdCdlbiBjaGFyZ2VzID8KCXF1ZWxxdSd1biBhIGVuY29yZSBjaGFuZ8OpICV0ZWNoJSBzdXIgJXRlY2glLi4uCgkleWVzTm8lIGonYXR0ZW5kcyBsZSByYXBwb3J0IHN1ciAldGVjaCUuCgl0dSBhcyBkdSB0ZW1wcyBwb3VyICViaXpPYmolID8KCWVsbGUgYSBwcm9wb3PDqSBkZSBmYWlyZSB1biBwb2ludCBzdXIgbCdpbnN0YWxsYXRpb24gZGUgJXRlY2glLgoJJXllc05vJSBsZSByZW5kZXotdm91cyAlbWVldGluZ0RldGFpbCUuCgkleWVzTm8lIGlsIG1lIG1hbnF1ZSAlZG9jU3R1ZmYlLgoJJXRlY2glIG5vdXMgYSBlbmNvcmUgbMOiY2jDqSwgdHUgcGV1eCBmYWlyZSBxdWVscXVlIGNob3NlID8KCXR1IHBldXggbSdlbnZveWVyICVkb2NTdHVmZiUgPwoJJXllc05vJSBqJ2FpIGVudm95w6kgJWRvY1N0dWZmJSBoaWVyLgoJb24gYSBlbmZpbiByZcOndSAlZG9jU3R1ZmYlICEgVHUgdmFzIMOqdHJlIHN1cnByaXNlLi4uCgkleWVzTm8lIG1haXMgbGUgcHJvYmzDqG1lIHJlc3RlICVkb2NTdHVmZiUuLi4KCWplIHQnZW52b2llIMOnYSAlZGF5JQoJc29pcyDDoCBsJ2hldXJlIMOgICVldmVudCUuCglsZSBkZWJyaWVmaW5nICVtZWV0aW5nRGV0YWlsJQoJbWVyY2kgYXUgZmFpdCBwb3VyICVldmVudCUgIQoJYydlc3QgYmllbiBub3TDqSBwb3VyICVldmVudCUuCglpbCBub3VzIGZhdXQgYXUgbW9pbnMgJWJpek9iaiUuCgklYml6T2JqJSBzZXJhaXQgdnJhaW1lbnQgdXRpbGUuLi4KCmdvc3NpcAoJJXllc05vJSAlZ29zc2lwSW50cm8lICVnb3NzaXBQZW9wbGUlIGwnYXVyYWl0IGRpdCBwZW5kYW50ICVldmVudCUuCgkleWVzTm8lICVnb3NzaXBJbnRybyUgJWdvc3NpcEV2ZW50JSBsJ2EgdnJhaW1lbnQgYWZmZWN0w6klZSUuLi4KCSVnb3NzaXBJbnRybyUgZGVwdWlzICVnb3NzaXBFdmVudCUsIHJpZW4gbmUgdmEgcGx1cy4KCXR1IG4nYXMgcmllbiDDoCB2b2lyIGF2ZWMgJWdvc3NpcEV2ZW50JS4uLgoJJWdvc3NpcEV2ZW50JSwgZXQgdG91dCwgJWJhZEV2ZW50RW5kJSAhCgkleWVzTm8lICViYWRFdmVudEVuZCUsIGMnZXN0IGNlIHF1ZSBqZSBsdWkgYWkgZGlzICEKCSV0ZWxsTWUlIHR1IHZvaXMgZW5jb3JlICVnb3NzaXBQZW9wbGUlICVleGNsJQoJJWdvc3NpcEludHJvJSB0dSB0J2Vudm9pZXMgZW4gbCdhaXIgYXZlYyAlZ29zc2lwUGVvcGxlJSA:ICVzbWlsZSUKCXRpZW5zLCBqJ2FpIHJldnUgJWdvc3NpcFBlb3BsZSUuLi4KCSVnb3NzaXBQZW9wbGUlIMOpdGFpdCDDoCAlZXZlbnQlICVkYXklLgoJJWdvc3NpcFBlb3BsZSUgbSdhIGludml0w6kgw6AgJWV2ZW50JSAlZGF5JS4gJXNtaWxlJQoJJWdvc3NpcEludHJvJSBjJ2VzdCAlZ29zc2lwUGVvcGxlJSBxdWkgZXN0IHJlc3BvbnNhYmxlIGRlICVnb3NzaXBFdmVudCUuCgkldGVsbE1lJSB0dSBlcyBhdSBjb3VyYW50IHBvdXIgJWdvc3NpcEV2ZW50JSA:CgklZ29zc2lwSW50cm8lICVnb3NzaXBQZW9wbGUlIHNlcmFpdCBlbmNvcmUgZGFucyBsZSBjb2luID8gJXNtaWxlJQoJJXRlbGxNZSUgdHUgYXMgZGVzIG5ld3MgZGUgJWdvc3NpcFBlb3BsZSUgPwoJJWdvc3NpcEludHJvJSAlZ29zc2lwUGVvcGxlJSBmYWl0IHRvdXQgcG91ciByw6ljdXDDqXJlciAlYml6T2JqJS4uLgoJJWdvc3NpcEludHJvJSAldGVjaCUgc2VyYSBjaGFuZ8OpIGQnaWNpICVkYXklICVleGNsJQoJJWdvc3NpcEludHJvJSBjJ2VzdCAlZ29zc2lwUGVvcGxlJSBxdWkgZ8OocmUgJWJpek9iaiUgbWFpbnRlbmFudCAlZXhjbCUKCSVnb3NzaXBJbnRybyUgJWdvc3NpcFBlb3BsZSUgbidhIHBhcyDDqXTDqSBmb3V0dSBzJ29jY3VwZXIgZGUgJXRlY2glLi4uICVzbWlsZSUKCSVnb3NzaXBJbnRybyUgYydlc3QgJWdvc3NpcFBlb3BsZSUgcXVpIGF1cmFpdCBwbGFudMOpICV0ZWNoJSA:CgklZ29zc2lwSW50cm8lICVnb3NzaXBQZW9wbGUlIHZvdWRyYWl0IG5vdXMgcmFjaGV0ZXIgJXRlY2glLgoJJWdvc3NpcEludHJvJSB0dSBhcyByw6ljdXDDqXLDqSAlY29udGFjdCUgZGUgJWdvc3NpcFBlb3BsZSUgJWV4Y2wlCglzaSAlYml6T2JqJSBmb2lyZSwgZmF1ZHJhIGRpcmUgbWVyY2kgw6AgJWdvc3NpcFBlb3BsZSUuCgklZ29zc2lwSW50cm8lICVnb3NzaXBQZW9wbGUlIHZvdWRyYWl0IG1hIHBsYWNlICVleGNsJSAlc21pbGUlCgklZ29zc2lwSW50cm8lIGlscyB2ZXVsZW50IHRlIHZpcmVyICVleGNsJQoJJWdvc3NpcEludHJvJSAlZXZlbnQlLCBjJ8OpdGFpdCBjaGlhbnQgw6AgbW91cmlyID8KCXBsdXTDtHQgY3JldmVyIHF1ZSBkJ2FsbGVyIMOgICVldmVudCUgYXZlYyAlZ29zc2lwUGVvcGxlJS4KCSV0ZWxsTWUlIGMnw6l0YWl0IGNvbW1lbnQgYXZlYyAlZ29zc2lwUGVvcGxlJSDDoCAlZXZlbnQlID8KCWonYWkgcsOpY3Vww6lyw6kgJWNvbnRhY3QlIGRlICVnb3NzaXBQZW9wbGUlLi4uICVzbWlsZSUKCXNpICVnb3NzaXBQZW9wbGUlIHMneSBtZXQsICViYWRFdmVudEVuZCUuICVzbWlsZSV8CgkldGVsbE1lJSBjJ8OpdGFpdCBjb21tZW50IGF1IGxpdCBhdmVjICVnb3NzaXBQZW9wbGUlID8gJXNtaWxlJSBfX2FkdWx0X18KCSVnb3NzaXBQZW9wbGUlIMOpdGFpdCBsw6AgOiByw6lzdWx0YXQgbGUgcmVuZGV6LXZvdXMgJW1lZXRpbmdEZXRhaWwlCgklYmFkRXZlbnRFbmQlLCAldGVjaCUgJXN1Y2tzJS4KCcOnYSBhIGVuY29yZSBwbGFudMOpLCAldGVjaCUgJXN1Y2tzJS4gJWJhZEV2ZW50RW5kJSAhCgklZ29zc2lwSW50cm8lIGxlICVib3NzJSB2b3VkcmFpdCBlbmNvcmUgY2hhbmdlciAldGVjaCUgZXQgYydlc3QgJWdvc3NpcFBlb3BsZSUgcXVpIHMnZW4gY2hhcmdlcmFpdCAhICVzbWlsZSUKCSVnb3NzaXBJbnRybyUgJWdvc3NpcFBlb3BsZSUgJXN1Y2tzJSAlc21pbGUlCgklZ29zc2lwSW50cm8lICVnb3NzaXBQZW9wbGUlIG4nYXVyYWl0IHBhcyDDqXTDqSBjYXBhYmxlIGRlIGZhaXJlIG1hcmNoZXIgJXRlY2glICVzbWlsZSUKCSVnb3NzaXBJbnRybyUgJWdvc3NpcFBlb3BsZSUgcGFzc2VyYWl0IHNvbiB0ZW1wcyBzdXIgJXdlYnNlcnZpY2UlICVzbWlsZSUKCXJlZ2FyZGUgbW9pIMOnYSA6ICIlaGFja2VyU3BhbSUiLiBDb25uZXJpZSBkZSBoYWNrZXIuLi4KCSVnb3NzaXBJbnRybyUgdHUgYXMgYXVzc2kgcmXDp3UgY2UgbWVzc2FnZSBjZSBtYXRpbiA6ICIlaGFja2VyU3BhbSUiID8gQydlc3QgcXVpIMOgIHRvbiBhdmlzID8gJWhhY2tlcnMlID8KCSVnb3NzaXBJbnRybyUgJXRlY2glIGF1cmFpdCDDqXTDqSBoYWNrw6ksIHkgYXZhaXQgw6ljcml0IHBhcnRvdXQgOiAiJWhhY2tlclNwYW0lIi4uLgoJJWdvc3NpcEludHJvJSB0dSBhdXJhaXMgcGVyZHUgdG91cyB0ZXMgdHJhdmF1eCA:ICVoYWNrZXJzJSA:CgklZ29zc2lwSW50cm8lICVnb3NzaXBQZW9wbGUlIHNlcmFpdCBlbiBjb250YWN0IGF2ZWMgJWhhY2tlcnMlLi4uCgluZSBwYXJsZSBwYXMgZGUgJWdvc3NpcEV2ZW50JSBwYXIgbWFpbCwgamUgdGllbnMgw6AgbWVzICVwb2ludFR5cGUlLgoJJWdvc3NpcEludHJvJSAldGVjaCUgYSDDqXTDqSBwbGFudMOpIHBhciAlaGFja2VycyUuICViYWRFdmVudEVuZCUuCgklZ29zc2lwSW50cm8lICVnb3NzaXBQZW9wbGUlIGF1cmFpdCBjb3VjaMOpIGF2ZWMgJWdvc3NpcFBlb3BsZSUgJWV4Y2wlIF9fYWR1bHRfXwoJJWdvc3NpcEludHJvJSAlZ29zc2lwUGVvcGxlJSBmZXJhaXQgdnJhaW1lbnQgdG91dCBwb3VyICVzYWJvdGUlIG5vcyAlcmVjaEl0ZW1zJS4gJWJhZEV2ZW50RW5kJSAhCgklZ29zc2lwSW50cm8lICVnb3NzaXBQZW9wbGUlIHQnYXZhaXQgcmFwcGVsw6kgPwoJdHUgYXMgcmVwYXJsw6kgw6AgJWdvc3NpcFBlb3BsZSUgZmluYWxlbWVudCA:CglhdmVjICVnb3NzaXBQZW9wbGUlLCAlYmFkRXZlbnRFbmQlLi4uCgkleWVzTm8lICVnb3NzaXBQZW9wbGUlIGwnYSBlbnZvecOpJWUlIGNoaWVyLgoJJXllc05vJSAlZ29zc2lwUGVvcGxlJSBhIGZpbmFsZW1lbnQgcsOpcG9uZHUgJXNtaWxlJQoJJWdvc3NpcEludHJvJSAlYm9zcyUgdm91ZHJhaXQgYmxvcXVlciBsJ2FjY8OocyDDoCAld2Vic2VydmljZSUgIQoJw6dhIG1hcmNoZSwgJXRlY2glLCBjaGV6IHRvaSA:Cgl0J2Fycml2ZXMgw6AgdGUgY29ubmVjdGVyIHN1ciAld2Vic2VydmljZSUsIHRvaSA:CgklZ29zc2lwSW50cm8lIHR1IGFzIHVuIGNvbXB0ZSBzdXIgJXdlYnNlcnZpY2UlID8gJXNtaWxlJQoKZ29zc2lwSW50cm8KCeKCrAoJaWwgcGFyYcOudCBxdWUKCW9uIHJhY29udGUgcXVlCglhbG9ycyBjb21tZSDDp2EsCglqJ2FpIGVudGVuZHUgZGlyZSBxdWUKCXRvdXQgbGUgbW9uZGUgZGl0IHF1ZQoJw6AgY2UgcXUnb24gZGl0LAoJZGVzIGdlbnMgZGlzZW50IHF1ZQoJb24gbSdhIGRpdCBxdWUKCW9uIG0nYSByYWNvbnTDqSBxdWUKCmJhZEV2ZW50RW5kCglvbiBlc3QgcGFzIHNvcnRpcwoJw6dhIHZhIG1hbCB0b3VybmVyCgnDp2EgZmluaXJhIG1hbAoJb24gZW4gYSBwb3VyIGRlcyBsdXN0cmVzCgnDp2EgdmEgw6p0cmUgY29tcGxpcXXDqQoJw6dhIHByb21ldAoJb24gZXN0IHBhcyByZW5kdXMKCW9uIHkgZXN0IHBhcyBlbmNvcmUKCW9uIHBldXQgdG91dCBhcnLDqnRlciBtYWludGVuYW50CgpzdWNrcwoJw6l0YWl0IHVuZSBjYWxhbWl0w6kKCcOpdGFpdCB1bmUgaG9ycmV1cgoJw6l0YWl0IGNhdGFzdHJvcGhpcXVlCglnb25mbGUgdG91dCBsZSBtb25kZQoJbm91cyBhIGZhaXQgcGVyZHJlIHVuIHRlbXBzIGZvdQoJZW1tZXJkZSB0b3V0IGxlIG1vbmRlCgnDqXRhaXQgaW5lZmZpY2FjZSBhdSBwb3NzaWJsZQoJYnJpbGxlIHBhciBzb24gaW5lZmZpY2FjaXTDqQoJcG9zZSBkZXMgdG9ubmVzIGRlIHByb2Jsw6htZXMKCnRlbGxNZQoJ4oKsCglhbG9ycyByYWNvbnRlLAoJYWxsZXosCglhbG9ycywKCWRpcyBkb25jLAoJZGlzIG1vaSB0b3V0ICVzbWlsZSUKCXJhc3N1cmUtbW9pLAoJYm9uIGFsb3JzLAoJZGlzLAoKY29udGFjdAoJbGUgbWFpbAoJbGUgbnVtw6lybwoJbCdhZHJlc3NlCglsZSBOU00KCmdvc3NpcFBlb3BsZQoJbCdhdXRyZSB0YWNoZQoJY2UgbG9vc2VyCgl0b24gY29sbMOoZ3VlCgkleG1sX25hbWVzOmZpcnN0bmFtZSUKCSV4bWxfbmFtZXM6Zmlyc3RuYW1lJSAlZ29zc2lwUGVvcGxlRXh0cmElCgkleG1sX25hbWVzOmZpcnN0bmFtZSUsIGRlICVldmVudENvcnBvJSwKCWxlIGNvbW1lcmNpYWwgJWdvc3NpcFBlb3BsZUV4dHJhJQoJbGUgdHlwZSAlZ29zc2lwUGVvcGxlRXh0cmElCglsZSBnYXJzICVnb3NzaXBQZW9wbGVFeHRyYSUKCWxhIGZpbGxlICVnb3NzaXBQZW9wbGVFeHRyYSUKCWxhIG5hbmEgJWdvc3NpcFBlb3BsZUV4dHJhJQoJbGUgdG9wLW1vZGVsICVnb3NzaXBQZW9wbGVFeHRyYSUKCWxlIGJvdWxldCAlZ29zc2lwUGVvcGxlRXh0cmElCglsJ2VtbWVyZGV1ciAlZ29zc2lwUGVvcGxlRXh0cmElCgpnb3NzaXBQZW9wbGVFeHRyYQoJ4oKsCgnigqwKCWRlIGwnYXV0cmUgc29pcgoJZGUgbCdhdXRyZSBmb2lzCglkZSAlZGF5JSBzb2lyCglkZSAlZGF5JSBkZXJuaWVyCglhdmVjIHF1aSB0dSBhcyBwYXJsw6kgJWRheSUKCWF2ZWMgcXVpIG9uIGEgcGFybMOpICVkYXklCglkZSAlZXZlbnRDb3JwbyUKCmhhY2tlcnMKCXVuIGdyb3VwZSBkZSBoYWNrZXJzCgl1biBoYWNrZXIKCXVuIHBpcmF0ZSBpbmZvcm1hdGlxdWUKCWRlcyBwaXJhdGVzCglkZXMgaGFja2VycwoKd2Vic2VydmljZQoJRmFjZWJvb2sKCVlvdXR1YmUKCURhaWx5bW90aW9uCglNZWV0aWMKCmdvc3NpcEV4dHJhCgnigqwKCeKCrAoJ4oKsCgnigqwKCSVieVRoZVdheSUgJXBocmFzZVBlcnNvJQoKYnlUaGVXYXkKCWF1IGZhaXQsICVieVRoZVdheUV4dHJhJQoJfEF1IGZhaXQsICVieVRoZVdheUV4dHJhJQoJfFNpbm9uLCAlYnlUaGVXYXlFeHRyYSUKCXxFdCBzaW5vbiwgJWJ5VGhlV2F5RXh0cmElCgl8U2lub24sICVieVRoZVdheUV4dHJhJQoKYnlUaGVXYXlFeHRyYQoJ4oKsCgnigqwKCeKCrAoJdGFudCBxdWUgaid5IHBlbnNlLAoJcmllbiDDoCB2b2lyLAoJw6AgcGFydCDDp2EsCglwb3VyIHBhcmxlciBkJ2F1dHJlIGNob3NlLAoJYXV0cmUgc3VqZXQsCgpnb3NzaXBFdmVudAoJc2EgcnVwdHVyZQoJc29uIGxpY2VuY2llbWVudAoJc29uIMOpY2hlYwoJbCdhbm51bGF0aW9uIGRlIHNvbiBwcm9qZXQKCXNvbiBkw6lwYXJ0Cglzb24gYWNjaWRlbnQKCWNldHRlIGhpc3RvaXJlCgljZSBib3JkZWwKCWNlIGJhemFyCgljZSBjaGFuZ2VtZW50CgljZXR0ZSBkw6ljaXNpb24KCWNldCDDqXbDqG5lbWVudAoKZXhjbAoJIQoJPyEKCT8KCT8:CgplCgnigqwKCWUKCnllc05vCgnigqwKCeKCrAoJJXllc05vVmFsdWUlCgp5ZXNOb1ZhbHVlCglvdWkKCW91aSwKCW5vbgoJbm9uLAoJZXhhY3QsCglleGFjdGVtZW50LAoJYydlc3QgdnJhaSwKCm1lZXRpbmdEZXRhaWwKCXMnZXN0IHBsdXTDtHQgYmllbiBkw6lyb3Vsw6kuCglzJ2VzdCB2cmFpbWVudCBtYWwgcGFzc8OpICEKCWRlICVkYXklIMOpdGFpdCB1biBmaWFzY28gIQoJZXN0IHJlcG91c3PDqSDDoCAlZGF5JSBwcm9jaGFpbi4uLgoJZXN0IG1haW50ZW51IHBvdXIgJWRheSUuCgllc3QgY29uZmlybcOpLCBpbCBmYXVkcmEgcGVuc2VyIMOgIGFwcG9ydGVyICVkb2NTdHVmZiUuCgpkb2NTdHVmZgoJZGVzIMOpbMOpbWVudHMgY29tcGzDqW1lbnRhaXJlcwoJbGVzIGRvY3VtZW50cwoJdG9uIHJhcHBvcnQKCWxlIHJhcHBvcnQKCWwnZW5zZW1ibGUgZHUgZG9zc2llcgoJbGVzIHLDqXN1bHRhdHMKCWxlIHJhcHBvcnQgZHUgc2VydmljZSAlZG9tYWluJQoKbWFpbEVuZAoJ4oKsCgnigqwKCeKCrAoJ4oKsCgnigqwKCeKCrAoJ4oKsCglwZXJzbywgamUgc2FpcyBwYXMgdHJvcCBxdW9pIGZhaXJlLi4uCgl0dSBlbiBwZW5zZXMgcXVvaSA:CglqZSBwZW5zZSBxdSdvbiBwZXV0IMOqdHJlIGQnYWNjb3JkIGzDoC1kZXNzdXMuCglkw6hzIGxvcnMsIHRvdXQgc2VtYmxlIGJlYXVjb3VwIHBsdXMgY2xhaXIuCgl1bmUgaWTDqWUgc3VyIGxhIHF1ZXN0aW9uID8KCWplIGNyb2lzIHF1J29uIHRpZW50IHVuIGJvbiB0cnVjIGzDoC4KCWplIHRlIGxhaXNzZSBjcmV1c2VyIGxlIHN1amV0LgoJb24gcG91cnJhIGZhaXJlIHVuIHBvaW50IGzDoC1kZXNzdXMgdG91dCDDoCBsJ2hldXJlLgoJb24gZW4gZGlzY3V0ZXJhICVkYXklLgoJZmF1ZHJhIHF1J29uIGVuIHBhcmxlLgoJaidlc3DDqHJlIHF1ZSBjJ2VzdCBiaWVuIGNsYWlyID8KCXF1ZWwgZXN0IHRvbiBhdmlzIGzDoC1kZXNzdXMgPwoJdHUgbWUgc3VpcyA:CgptYWlsRW5kUGVyc28KCeKCrAoJ4oKsCgnigqwKCeKCrAoJJXNtaWxlJQoJfG1lcmNpLgoJfEErCgl0aHgKCXwrKwoJfC0tfCVhZCUKCXwtLXwlYWQlCgl8LS18JWFkJQoJfC0tfCVhZCUKCXwtLXwlYWQlCgoKYWQKCTxkaXYgY2xhc3M9ImFkIj4lYWRMaW5rJTwvZGl2PgoKYWRMaW5rCgk8YSB0YXJnZXQ9Il9ibGFuayIgaHJlZj0iaHR0cDovL3d3dy5za3l3YXIubmV0Ij53d3cuc2t5d2FyLm5ldDwvYT4gLSBiYXN0b24gZGUgbW91c3RhY2h1cyZuYnNwOyEKCTxhIHRhcmdldD0iX2JsYW5rIiBocmVmPSJodHRwOi8vd3d3LmthZG9rYWRvLmNvbSI%d3d3LmthZG9rYWRvLmNvbTwvYT4gLSBkZXMgamV1eCBldCBkZXMgY2FkZWF1eCZuYnNwOyEKCTxhIHRhcmdldD0iX2JsYW5rIiBocmVmPSJodHRwOi8vd3d3LmRpbm9ycGcuY29tIj53d3cuZGlub3JwZy5jb208L2E%IC0gdW4gZ3JhbmQgamV1IGQnYXZlbnR1cmUmbmJzcDshCgk8YSB0YXJnZXQ9Il9ibGFuayIgaHJlZj0iaHR0cDovL3d3dy5hbHBoYWJvdW5jZS5jb20iPnd3dy5hbHBoYWJvdW5jZS5jb208L2E%IC0gcHJpc29ubmllciBkYW5zIGwnZXNwYWNlLi4uCgk8YSB0YXJnZXQ9Il9ibGFuayIgaHJlZj0iaHR0cDovL3d3dy5ob3JkZXMuZnIiPnd3dy5ob3JkZXMuZnI8L2E%IC0gc3Vydml2ZXogYXV4IHpvbWJpZXMuLi4KCTxhIHRhcmdldD0iX2JsYW5rIiBocmVmPSJodHRwOi8vd3d3LmNyb3F1ZW1vbnN0ZXIuY29tIj53d3cuY3JvcXVlbW9uc3Rlci5jb208L2E%IC0gdm90cmUgYWdlbmNlIGRlIG1vbnN0cmVzJm5ic3A7IQoJPGEgdGFyZ2V0PSJfYmxhbmsiIGhyZWY9Imh0dHA6Ly93d3cucG9wb3RhbW8uZnIiPnd3dy5wb3BvdGFtby5mcjwvYT4gLSBqZXUgZGUgbW90cyByZWxheCZuYnNwOyEKCTxhIHRhcmdldD0iX2JsYW5rIiBocmVmPSJodHRwOi8vd3d3LmxhYnJ1dGUuZnIiPnd3dy5sYWJydXRlLmZyPC9hPiAtIGNvbWJhdHRleiB2b3MgYW1pcyZuYnNwOyEKCnBocmFzZUNvcnBvCgklY29ycG9TcGFtJQoJJWNvcnBvU3BhbSUKCSV5b3VyQm9zcyUgdm91cyBjb252b3F1ZSAlZGF5JSAlbmRheSUuCgklYWR2aXNvciUgc291aGFpdGUgdm91cyByZW5jb250cmVyLiBDb250YWN0ZXotbGVzIGF1IHBsdXMgdml0ZS4KCVZvaWNpIGxlcyByw6lzdWx0YXRzIGRlIGwnw6l2YWx1YXRpb24gaGViZG9tYWRhaXJlIGRlIHZvdHJlIHRyYXZhaWwgc3VyICViaXpPYmolIHBhciAlYWR2aXNvciUuIFZvdXMgYXZleiBvYnRlbnUgIy8xMC4KCVZvdHJlIGVmZmljaWVuY2UgcG91ciAlYW55U3ViamVjdCUgYSDDqXTDqSDDqXZhbHXDqWUgw6AgJWxvd3JhbmsxMDAlLzEwMC4gVm91cyBhdmV6IHBlcmR1ICMjICVwb2ludFR5cGUlLCBsZSBzeXN0w6htZSBhIGluZm9ybcOpICVhZHZpc29yJSBhdXRvbWF0aXF1ZW1lbnQuCglWb3VzIGF2ZXogcGVyZHUgIyMgJXBvaW50VHlwZSUsICVhZHZpc29yJSB2b3VzIGNvbnRhY3RlcmEgdHLDqHMgcHJvY2hhaW5lbWVudC4KCVZvdHJlIGTDqW5vbmNpYXRpb24gYSBiaWVuIMOpdMOpIGVucmVnaXN0csOpZSwgbWVyY2kgZGUgdm90cmUgY29sbGFib3JhdGlvbiwgZW1wbG95w6kuCglWb3RyZSBjb21wdGUgIiVwb2ludFR5cGUlIiBzJ8OpbMOodmUgw6AgIyMgcG9pbnRzIMOgIGxhIGRhdGUgZHUgJWRheSUgJW5kYXklLgoJVm90cmUgJWdvb2RBY3Rpb24lIHZvdXMgYSBwZXJtaXMgZCdvYnRlbmlyICMjICVwb2ludFR5cGUlLgoJTm91cyBuJ2F2b25zIGVucmVnaXN0csOpIHF1ZSAjIG1haWwocykgZGUgZMOpbm9uY2lhdGlvbiBkZSB2b3RyZSBwYXJ0IGRlcHVpcyAjIyBqb3Vycy4gJWFkdmlzb3IlIHZvdXMgcmVjb21tYW5kZSBwbHVzIGQnYXR0ZW50aW9uIGV0IGQnYXNzaWR1aXTDqSBwb3VyIGdhZ25lciBkZXMgJXBvaW50VHlwZSUuCglWb3VzIGF2ZXogZmFpdCBsJ29iamV0IGQndW4gc2lnbmFsZW1lbnQgOiB2b3VzIHBlcmRleiAxIyAlcG9pbnRUeXBlJS4gQ29udGFjdGV6ICVhZHZpc29yJS4KCVZvdHJlIHByw6lzZW5jZSDDoCAlZXZlbnRDb3JwbyUgbidlc3QgcGx1cyBzb3VoYWl0w6llLiAlZW5kQ29ycG8lCglWb3VzIGF2ZXogw6l0w6kgc8OpbGVjdGlvbm7DqShlKSBwb3VyIHBhcnRpY2lwZXIgw6AgJWV2ZW50Q29ycG8lLgoJQUdFTkRBICglZGF5JSAlbm1vbnRoJSwgJWhvdXIlOjAwKSA6ICVldmVudENvcnBvJSB8VG91dGUgYWJzZW5jZSBkb2l0IMOqdHJlIHNpZ25hbMOpZSA2IG1vaXMgw6AgbCdhdmFuY2UuIFVuZSBhYnNlbmNlIGluanVzdGlmacOpZSBlbnRyYcOubmVyYSB2b3RyZSBsaWNlbmNpZW1lbnQgYXV0b21hdGlxdWVtZW50LgoJVm90cmUgcHJvZ3Jlc3Npb24gWyVwZXJmU3R1ZmYlXSBlc3QgaW5zdWZmaXNhbnRlICgrJXBjdCUpLiBWb3VzIGRpc3Bvc2V6IGRlIDE1IGpvdXJzIHBvdXIgcmVkcmVzc2VyIGxhIHNpdHVhdGlvbi4gQXUgZGVsw6AgZGUgY2UgZMOpbGFpLCAleW91V2lsbEJlRmlyZWQlCgp5b3VXaWxsQmVGaXJlZAoJdm91cyByZWNldnJleiB1biBTTVMgZGUgbGljZW5jaWVtZW50LgoJdm90cmUgbGljZW5jaWVtZW50IHNlcmEgYXV0b21hdGlxdWVtZW50IHByb2dyYW1tw6kgcGFyIGxlIHNlcnZldXIgY2VudHJhbC4KCWxlIHNlcnZldXIgY2VudHJhbCB2b3VzIGxpY2VuY2llcmEgYXV0b21hdGlxdWVtZW50LgoJdm91cyBzZXJleiBsaWNlbmNpw6kgcG91ciB1bmUgZHVyw6llIGluZMOpdGVybWluw6llLgoJdG91dGVzIHZvcyBwcmltZXMgc2Vyb250IGFubnVsw6llcyByw6l0cm9hY3RpdmVtZW50LgoJdm90cmUgc2FsYWlyZSBzZXJhIHLDqWR1aXQgZGUgIyMgW3BjdF0uCgplbmRDb3JwbwoJ4oKsCgnigqwKCeKCrAoJ4oKsCglDb250aW51ZXogdm90cmUgdHJhdmFpbC4KCVZvdXMgcG91dmV6IG1haW50ZW5hbnQgcmVwcmVuZHJlIHZvdHJlIGFjdGl2aXTDqSBub3JtYWxlLgoKZ29vZEFjdGlvbgoJbWFpbCBkZSBkw6lub25jaWF0aW9uCglyYXBwb3J0IHN1ciBsJ2VtcGxvecOpICMjIwoJc2lnbmFsZW1lbnQgc3VyIGwnZW1wbG95w6kgIyMjCgltYWlsIGRlIHNpZ25hbGVtZW50Cgljb21wb3J0ZW1lbnQgZXhlbXBsYWlyZQoJbG95YXV0w6kgZW52ZXJzIDo6Y29ycDo6Cglkw6l2b3VlbWVudCBlbnZlcnMgJXlvdXJCb3NzJQoJYXNzaWR1aXTDqQoJesOobGUKCnBvaW50VHlwZQoJcG9pbnRzIENvbmZpYW5jZQoJcG9pbnRzIE1vdGl2YXRpb24KCXBvaW50cyBJbmNlbnRpdicKCXBvaW50cyAlcGVyZlN0dWZmJQoJcG9pbnRzIEZpZGVseXMtOjpjb3JwOjoKCXBvaW50cyBEZXZvdHlzLTo6Y29ycDo6Cglwb2ludHMgQXZhbnRhZ2UKCXBvaW50cyBTdGltdWxhdGlvbgoJcG9pbnRzIEJpZW4tw6p0cmUgZXQgJXBlcmZTdHVmZiUKCVJlbnRhYmlsaS1wb2ludHMgOjpjb3JwOjoKCmxvd3JhbmsxMDAKCTEjCgkyIwoJMyMKCTQjCgpldmVudENvcnBvCglsYSByw6l1bmlvbiAlYml6T2JqJQoJbGUgbWVldGluZyAlYml6RXh0cmElCglsZSBzw6ltaW5haXJlICViaXpFeHRyYSUKCWxlIGNvbGxvcXVlICViaXpFeHRyYSUKCWxhIGZvcm1hdGlvbiBzdXIgJWJpek9iaiUKCWxlIGRlYnJpZWZpbmcgc3VyICViaXpPYmolCgpldmVudAoJbGEgcsOpdW5pb24gc3VyICViaXpPYmolCglsZSBtZWV0aW5nICViaXpFeHRyYSUKCWxhIHZpcsOpZSBhdSBiYXIKCWxhIHNvcnRpZSBkdSBDRQoJbGEgc29pcsOpZQoJbGUgY2luw6kKCWxlIHJlbmRlei12b3VzCglsYSByZW5jb250cmUKCWxlIHPDqW1pbmFpcmUgJWJpekV4dHJhJQoJbGUgY29sbG9xdWUgJWJpekV4dHJhJQoJbGEgZm9ybWF0aW9uIHN1ciAlYml6T2JqJQoJbGUgZGVicmllZmluZyBzdXIgJWJpek9iaiUKCWxlIHN0YWdlICViaXpFeHRyYSUKCgpwYXNzd29yZERvYwoJPGVtPi8vIFJlZ2lzdHJlIGNoYW5nZW1lbnRzICVwdyU8L2VtPnwlc3RvcmVJblNhZmV0eSUlcGFzc0hpc3RvJQoJPGVtPi8vIEhpc3RvcmlxdWUgJXB3JSA6PC9lbT58JXN0b3JlSW5TYWZldHklJXBhc3NIaXN0byUKCTxlbT4vLyBGaWNoaWVyICVwdyUgOjwvZW0%fCVzdG9yZUluU2FmZXR5JSVwYXNzSGlzdG8lCgpzdG9yZUluU2FmZXR5CgnigqwKCTxlbT4vLyBBVFRFTlRJT04gOiBjZSBmaWNoaWVyIG5lIGRvaXQgcGFzIMOqdHJlIGxhaXNzw6kgZW4gbGlicmUgYWNjw6hzLiBQbGFjZXotbGUgZGFucyB1biBkb3NzaWVyIHByb3TDqWfDqSAhPC9lbT58Cgk8ZW0%Ly8gTmUgcGFzIGxhaXNzZXIgY2UgZmljaGllciBlbiBsaWJyZSBhY2PDqHMgITwvZW0%fAoJPGVtPi8vIE5lIG1vZGlmaWV6IEpBTUFJUyBjZSBmaWNoaWVyIG1hbnVlbGxlbWVudC48L2VtPnwKCTxlbT4vLyBMZSBjb250ZW51IGRlIGNlIGZpY2hpZXIgZG9pdCDDqnRyZSBjcnlwdMOpLiBDb250YWN0ZXogdm90cmUgYWRtaW5pc3RyYXRldXIgcsOpc2VhdSBwb3VyIGNvbm5hw650cmUgbGEgcHJvY8OpZHVyZSDDoCBzdWl2cmUuPC9lbT58CgpwYXNzSGlzdG8KCSVvbGRQYXNzJSAlb2xkUGFzcyUgJW9sZFBhc3MlICVvbGRQYXNzJSAlb2xkUGFzcyUgJW9sZFBhc3MlICVuZXdQYXNzJSAlb2xkUGFzcyUKCSVvbGRQYXNzJSAlb2xkUGFzcyUgJW9sZFBhc3MlICVuZXdQYXNzJSAlb2xkUGFzcyUgJW9sZFBhc3MlCgklb2xkUGFzcyUgJW5ld1Bhc3MlICVvbGRQYXNzJSAlb2xkUGFzcyUgJW9sZFBhc3MlCgklb2xkUGFzcyUgJW5ld1Bhc3MlICVvbGRQYXNzJSAlb2xkUGFzcyUgJW9sZFBhc3MlICVvbGRQYXNzJSAlb2xkUGFzcyUgJW9sZFBhc3MlCgklb2xkUGFzcyUgJW9sZFBhc3MlICVuZXdQYXNzJSAlb2xkUGFzcyUgJW9sZFBhc3MlICVvbGRQYXNzJSAlb2xkUGFzcyUgJW9sZFBhc3MlICVvbGRQYXNzJQoJJW9sZFBhc3MlICVvbGRQYXNzJSAlb2xkUGFzcyUgJW9sZFBhc3MlICVvbGRQYXNzJSAlbmV3UGFzcyUgJW9sZFBhc3MlICVvbGRQYXNzJQoJJW9sZFBhc3MlICVvbGRQYXNzJSAlb2xkUGFzcyUgJW9sZFBhc3MlICVuZXdQYXNzJSAlb2xkUGFzcyUgJW9sZFBhc3MlICVvbGRQYXNzJQoJJW9sZFBhc3MlICVuZXdQYXNzJQoKb2xkUGFzcwoJ4oKsCgk6OnVzZXI6OiA6ICVwYXNzd29yZCUgKHLDqXZvcXXDqSl8Cgk6OnVzZXI6OiA6ICVwYXNzd29yZCUgKG1vZGlmacOpKXwKCTo6dXNlcjo6IDogJXBhc3N3b3JkJSAobW9kaWZpw6kpfAoJOjp1c2VyOjogOiAlcGFzc3dvcmQlIChww6lyaW3DqSl8CgpuZXdQYXNzCgk6OnVzZXI6OiA6IDo6cGFzczo6fAoJOjp1c2VyOjogOiA6OnBhc3M6OiAoYWN0aWYpfAoKcHcKCXBhc3N3b3JkCgltb3QgZGUgcGFzc2UKCWNvZGUgZCdhY2PDqHMKCWNvZGUgc2VjcmV0CgpwYXNzd29yZAoJJXAxJSVwMiUjCgklcDElJXAyJSMKCSVwMSUlcDMlIwoJJXAzJSVwMiUjIwoJJXAzJSVwMiUjCgklcDMlJXAyJSMKCSVwMyXCtSMjCgklcDElIyMjIwoJJXhtbF9uYW1lczpmaXJzdG5hbWUlIyMKCnAxCglzdWIKCXNvcnQKCXJhbmQKCXBhc3MKCXNlY3IKCXByaW8KCXRlbGwKCWJyYW4KCWZ1bmQKCXBvcmcKCWtyYW0KCXByaXYKCWFyCgpwMgoJb3N0ZQoJYWxhbQoJZXRhbQoJaWxhcAoJYWdlbgoJdGluCglrZXIKCWJvbgoJZGVuCglwYXIKCWdvdAoJcnVzCglvcmUKCWFuZW0KCWZvcgoJdHVuZQoKcDMKCXNhdAoJem9sCgl0ZXIKCXJhbgoJa2lyCglwaXQKCW1vcAoJdmFyCgltZWwKCXR5cAoJdG9sCglodXYKCW5vdgoJc2VyCgl6dWwKCXR1cwoJdGFzCgpmaWxlU2V0dGluZ3MKCSVjb25maWdUaXRsZSV8JXZhciV8JXZhciV8JXZhciV8JXZhciV8JW1haW5WYXIlfCV2YXIlfCV2YXIlfAoJJWNvbmZpZ1RpdGxlJXwldmFyJXwldmFyJXwlbWFpblZhciV8JXZhciV8JWNvbmZpZ1RpdGxlJXwldmFyJXwldmFyJXwldmFyJXwKCSVjb25maWdUaXRsZSV8JXZhciV8JW1haW5WYXIlfCV2YXIlfCV2YXIlfCV2YXIlfCV2YXIlfCV2YXIlfCV2YXIlfCV2YXIlfAoKY29uZmlnVGl0bGUKCTxzcGFuIGNsYXNzPSJjb25maWdUaXRsZSI%JWNvbmZpZ1RpdGxlVmFsdWUlPC9zcGFuPgoKY29uZmlnVGl0bGVWYWx1ZQoJW2NvbmZpZyVjZmdFeHRyYSVdCglbcGFyYW1ldHJlcyVjZmdFeHRyYSVdCglbcmVnbGFnZXMlY2ZnRXh0cmElXQoKY2ZnRXh0cmEKCeKCrAoJMzIKCTY0CglfaW5pdAoJX3N0YXJ0Cgp2YXIKCWdsb2JhbCMjID0gJXZhbHVlJQoJZGF0YSMjID0gJXZhbHVlJQoJY2ZnIyMjID0gJXZhbHVlJQoJc2F2ZWQjIyMgPSAldmFsdWUlCgptYWluVmFyCglpbml0ID0gIjo6Y29udGVudDo6IgoJY29udHJvbCA9ICI6OmNvbnRlbnQ6OiIKCW1haW4gPSAiOjpjb250ZW50OjoiCgp2YWx1ZQoJMAoJIwoJIyMKCSMjIyMjCgkweCVoZXglJWhleCUlaGV4JTolaGV4JQoJMHglaGV4JSVoZXglJWhleCUlaGV4JQoJIsK1wrXCtcK1wrXCtcK1wrUiCgkiwrXCtcK1wrXCtSIKCSI6OmNvcnA6OiIKCSI6OnVzZXI6OiIKCmhleAoJJWhleExldHRlciUKCSMKCmhleExldHRlcgoJQQoJQgoJQwoJRAoJRQoJRgoKZ2xvYmFsUGFzc0hlYWRlcgoJPGVtPi8vICVwdyUgREIgJXZlcnNpb24lPC9lbT58JXN0b3JlSW5TYWZldHklCgk8ZW0%Ly8gU3RvY2thZ2UgZ2xvYmFsICVwdyUgKGRiJXZlcnNpb24lKTwvZW0%fCVzdG9yZUluU2FmZXR5JQoJPGVtPi8vIE1hw650cmUgJXB3JSAldmVyc2lvbiU8L2VtPnwlc3RvcmVJblNhZmV0eSUKCmdsb2JhbFBhc3NGb290ZXIKCeKCrAoJPGVtPi8vIEVPRjwvZW0%Cgk8ZW0%Ly8gUmV2ICMjIyM8L2VtPgoJPGVtPi8vIEZpbiBkdSBmaWNoaWVyPC9lbT4KCTxlbT4vLyAtLUVORC0tPC9lbT4KCTxlbT4vLyBSw6l2aXNpb24gIyMjIywgZ8OpbsOpcsOpZSDDoCAldGltZSU8L2VtPgoKCmN1cnJlbmN5CglOZW9ZZW4KCmJpcnRoCgklbmRheSUvJW5tb250aCUvMTk2IwoJJW5kYXklLyVubW9udGglLzE5NiMKCSVuZGF5JS8lbm1vbnRoJS8xOTcjCgklbmRheSUvJW5tb250aCUvMTk4IwoKY3JpbWVMb2cKCcKkIE5PTSA6IDo6b3duZXI6OnxOQUlTU0FOQ0UgOiAlYmlydGglfEhJU1RPUklRVUUgOnwlY3JpbWVFbnRyeSV8JWNyaW1lUmFuZCUlY3JpbWVSYW5kJSVjcmltZVJhbmQlJWNyaW1lUmFuZCUlY3JpbWVSYW5kJSVjcmltZVJhbmQlCgpjcmltZVJhbmQKCeKCrAoJ4oKsCgklY3JpbWVFbnRyeSV8CgpjcmltZUVudHJ5CgkuICVyZWYlICVjcmltZSUKCS4gJXJlZiUgJWNyaW1lJQoJLiAlcmVmJSAlY3JpbWUlIChjYXQuICMpCgkuICVyZWYlIHRlbnRhdGl2ZSBkZSAlY3JpbWUlCgpyZWYKCVsjIyMtwrVdCglbIyMjLSNdCgpjcmltZQoJZnJhdWRlICVjcmltZURvbWFpbiUKCXZvbAoJdm9sIMOgIG1haW4gYXJtw6llCgl2aW9sZW5jZXMKCWV4dG9yc2lvbgoJcmVjZWwgJWNyaW1lSXRlbSUKCWTDqWdyYWRhdGlvbiAlY3JpbWVJdGVtJQoJZGVzdHJ1Y3Rpb24gJWNyaW1lSXRlbSUKCXBpcmF0YWdlCglkw6l0b3VybmVtZW50IGRlIGZvbmRzCglhYnVzIGRlIGJpZW5zIHNvY2lhdXgKCWZhbHNpZmljYXRpb24gZGUgJWxlZ2FsRG9jJQoKbGVnYWxEb2MKCXBhc3NlcG9ydAoJcGnDqGNlIGQnaWRlbnRpdMOpCgl2aXNhCgpjcmltZUl0ZW0KCWRlIHN5c3TDqG1lcyBpbmZvcm1hdGlxdWVzCglkZSBsb2dpY2llbHMgYW50aS12aXJ1cwoJZGUgYmllbnMKCWRlIGJpZW5zIHNvY2lhdXgKCWRlIGJpZW5zIGltbW9iaWxpZXJzCgpjcmltZURvbWFpbgoJaW5mb3JtYXRpcXVlCglmaXNjYWxlCgoKYm9vdExpbmUKCUF1dG8tZGV0ZWN0aW5nICVkZXZpY2UlLi4uCgklY2FyZCUuLi4KCSVkZXZpY2UlLi4uCgklZGV2aWNlJSA6CgklY2FyZCUgOgoJJWRldmljZSUgaW5pdCA6CglJbml0aWFsaXppbmcgJWRldmljZSUuLi4KCVRlc3RpbmcgJWRldmljZSUuLi4KCURldGVjdGluZyBbJWNhcmQlXSA6CglCb290aW5nICVkZXZpY2UlLi4uCgklZGV2aWNlJSA6ICVjYXJkJQoJJWRldmljZSUgIwkJOgoJJWRldmljZSUgIwkJOgoKYm9vdFJlc3VsdAoJWyBPSyBdCgpkZXZpY2UKCWRldmljZSAjCgklYWNyb24lIGNoYW5uZWwgIwoJJWFjcm9uJSBtYXN0ZXIKCSVhY3JvbiUgc2xhdmUKCSVhY3JvbiUgY29udHJvbGxlcgoKYWNyb24KCUlERQoJQVNBUEkKCURVQUwKCUNMWAoJVVJBTQoJVUZCCglTQUtBCglQQyMjMDAKCVBuSAoKY2FyZAoJJWNvbnN0cnVjdG9yJSBQQ0kgIyMjwrUKCSVjb25zdHJ1Y3RvciUtREFUQS0jIyAjIyMtI8K1CgklY29uc3RydWN0b3IlICVkZXZpY2UlIHYjLjAjCgpjb25zdHJ1Y3RvcgoJJWNvbnN0MSUlY29uc3QyJSAlY29uc3RFeHRyYSUKCmNvbnN0MQoJTWEKCUFzdQoJU28KCU4KCVdlcwoJRGVsCglGdWppCglECgpjb25zdDIKCXRyb3gKCXRvcgoJdmlkaW8KCXRlcm4KCXRzbwoJbGluawoJdGl1bQoKY29uc3RFeHRyYQoJ4oKsCgnigqwKCeKCrAoJRGlnaXRhbAoJSW5jCglDb3JwCglUZWNoCgpzcGFtTGluZQoJUHJvY2VzcyAlbnVtYmVyJSByZWNlaXZlZCBkYXRhLgoJUHJvY2VzcyAlbnVtYmVyJSBzdG9wcGVkLgoJVHJhbnNmZXIgc3RhcnRlZCA6ICVudW1iZXIlLgoJUmVjZWl2ZWQgcGFja2V0ICVudW1iZXIlCgklYm9vdExpbmUlCgpudW1iZXIKCTU2NDE5Cgk3NjEwNwoJODkwOTgKCTQ1NzEwCgk4Njc5NwoJOTA2NzQKCTg1NzIzCgkxMTA2MAoJMDA1NjQKCTg4NzU2Cgk1MzEwOQoJODMyMTMKCTU2Nzk2CgkxMDMwOQoJOTg3MDQKCTM1MjcxCgpyb3V0ZQoJPGVtPi8vIExpc3RlIGRlcyDDqWzDqW1lbnRzIHLDqXNlYXUgc3VpdmFudHM8L2VtPnw8ZW0%Ly8gTmUgbW9kaWZpZXogcGFzIG1hbnVlbGxlbWVudCBjZSBmaWNoaWVyICE8L2VtPnw6OnJvdXRlOjoKCm5vUm91dGUKCTxlbT4vLyBMaXN0ZSBkZXMgw6lsw6ltZW50cyByw6lzZWF1IHN1aXZhbnRzPC9lbT58PGVtPi8vIE5lIG1vZGlmaWV6IHBhcyBtYW51ZWxsZW1lbnQgY2UgZmljaGllciAhPC9lbT58LS1WSURFLS0KCnJvdXRlRW50cnkKCTo6aXA6OiA6IDo6c3lzTmFtZTo6CgpiYXNlSXAKCSVieXRlJS4lYnl0ZSUuJWJ5dGUlLgoKYnl0ZQoJIwoJIyMKCSMjCgkxIyMKCTEjIwoJMSMjCgkxIyMKCTIlYnl0ZTUlJWJ5dGU1JQoJMiVieXRlNSUlYnl0ZTUlCgpieXRlNQoJMAoJMQoJMgoJMwoJNAoJNQoKCgplcnJvcgoJRXJyZXVyIDogOjpmaWxlOjoKCUVycmV1ciA6ICVkZXZpY2UlCgpjb25uZWN0aW5nCglJbml0IDo6ZmlsZTo6Li4uIE9LCgplbmNvZGVkCgk8ZGl2IGNsYXNzPSJiaW4gZW5jb2RlZCI%JWVuY29kZWRIZWFkZXIlJWJpbmFyeUNvbnRlbnQlJWVuY29kZWRGb290ZXIlPC9kaXY%CgpiaW5hcnlDb250ZW50CgklZW5jb2RlZExpbmUlICVlbmNvZGVkTGluZSUgJWVuY29kZWRMaW5lJSAlZW5jb2RlZExpbmUlCgklZW5jb2RlZExpbmUlICVlbmNvZGVkTGluZSUgJWVuY29kZWRMaW5lJSAlZW5jb2RlZExpbmUlICVlbmNvZGVkTGluZSUKCSVlbmNvZGVkTGluZSUgJWVuY29kZWRMaW5lJSAlZW5jb2RlZExpbmUlICVlbmNvZGVkTGluZSUgJWVuY29kZWRMaW5lJSAlZW5jb2RlZExpbmUlCgklZW5jb2RlZExpbmUlICVlbmNvZGVkTGluZSUgJWVuY29kZWRMaW5lJSAlZW5jb2RlZExpbmUlICVlbmNvZGVkTGluZSUgJWVuY29kZWRMaW5lJSAlZW5jb2RlZExpbmUlCgklZW5jb2RlZExpbmUlICVlbmNvZGVkTGluZSUgJWVuY29kZWRMaW5lJSAlZW5jb2RlZExpbmUlICVlbmNvZGVkTGluZSUgJWVuY29kZWRMaW5lJSAlZW5jb2RlZExpbmUlICVlbmNvZGVkTGluZSUKCSVlbmNvZGVkTGluZSUgJWVuY29kZWRMaW5lJSAlZW5jb2RlZExpbmUlICVlbmNvZGVkTGluZSUgJWVuY29kZWRMaW5lJSAlZW5jb2RlZExpbmUlICVlbmNvZGVkTGluZSUgJWVuY29kZWRMaW5lJSAlZW5jb2RlZExpbmUlCgoKZW5jb2RlZEhlYWRlcgoJLS1CRUdJTiBFTkNPREUgJWVuY0Zvcm1hdCUgLS18CgplbmNGb3JtYXQKCVNTRS0jLiMocmV2IykKCUNSWVAjLcK1CglTRUNVLcK1IwoJU1NBLSMuIyMKCmVuY29kZWRGb290ZXIKCXwtLUVPRi0tCgplbmNvZGVkTGluZQoJODMgRTcgNUYgQjIgRjMgQjcgQjcgREYgNzEgNzcgMjYgNDcgNUIgMTkgNjQgRjgKCUU4IDIzIEEyIDZFIDM2IDA3IDVCIEUzIDM1IDVEIDUxIEY0IEI5IDI3IEM0IDY2CglFRCAxOSA4NiBCOCAzRiBBMyA5OCAyNyBBQyBCMiA4RCBGMiA3OSA1MiAwMSBFQgoJRjMgNTIgNkUgOUIgMDEgMDggODcgREQgQUMgMkQgNDMgRTYgNTEgODEgMDMgQUYKCTFDIDdGIDNCIENCIDAwIDE4IEFBIDUwIEExIDIzIEQ0IENDIDdEIDU5IEE1IDA0CgppbmRleEVudHJ5Cgk8ZW0%OjpwYXRoOjo8L2VtPjo6bmFtZTo6Cgpsb2cKCTxkaXYgY2xhc3M9Im9sZCI%fCVsb2dDb250ZW50JXwlbG9nVGltZSUgJWxvZ0Nvbm5lY3QlfCVsb2dGb290ZXIlPC9kaXY%Cgpsb2dDb250ZW50CgklbG9nTGluZSV8JWxvZ0xpbmUlfCVsb2dMaW5lJXwlbG9nTGluZSV8JWxvZ0xpbmUlfCVsb2dMaW5lJXwlbG9nTGluZSV8CgklbG9nTGluZSV8JWxvZ0xpbmUlfCVsb2dMaW5lJXwlbG9nTGluZSV8JWxvZ0xpbmUlfCVsb2dMaW5lJXwlbG9nTGluZSV8JWxvZ0xpbmUlfCVsb2dMaW5lJXwKCSVsb2dMaW5lJXwlbG9nTGluZSV8JWxvZ0xpbmUlfCVsb2dMaW5lJXwlbG9nTGluZSV8JWxvZ0xpbmUlfCVsb2dMaW5lJXwlbG9nTGluZSV8JWxvZ0xpbmUlfCVsb2dMaW5lJQoJJWxvZ0xpbmUlfCVsb2dMaW5lJXwlbG9nTGluZSV8JWxvZ0xpbmUlfCVsb2dMaW5lJXwlbG9nTGluZSV8JWxvZ0xpbmUlfCVsb2dMaW5lJXwlbG9nTGluZSV8JWxvZ0xpbmUlfCVsb2dMaW5lJXwlbG9nTGluZSUKCmxvZ0Zvb3RlcgoJPGVtPi8vIEZpbiBmaWNoaWVyIChnw6luw6lyw6kgcGFyICVsb2dWZXIlKTwvZW0%Cgk8ZW0%Ly8gRmluIGZpY2hpZXIgLSAlbG9nVmVyJTwvZW0%Cgk8ZW0%Ly8gRmluIHJlZ2lzdHJlICVsb2dWZXIlPC9lbT4KCmxvZ0xpbmUKCSVsb2dUaW1lJSAlbG9nTGluZVZhbHVlJQoKbG9nVGltZQoJPHNwYW4gY2xhc3M9InRpbWUiPlsldGltZSVdPC9zcGFuPgoKZm9yY2VkTG9nCgk8c3BhbiBjbGFzcz0idGltZSI%Wzo6dGltZTo6XTwvc3Bhbj4gOjpldmVudDo6Cgpsb2dMaW5lVmFsdWUKCSVsb2dDb25uZWN0JQoJQWNjw6hzICVmbmFtZSUKCUFjY8OocyAlZm5hbWUlCglBY2PDqHMgJWZuYW1lJQoJQWNjw6hzICVmbmFtZSUKCUFjY8OocyAlZm5hbWUlCglTYWlzaWUgcGFzc3dvcmQgWzo6cGFzczo6XQoJTGFuY2VtZW50IEVYRUMtwrUjIy0jIwoJTGFuY2VtZW50IEVYRUMtwrUjIy0jIwoJTGFuY2VtZW50IEVYRUMtwrUjIy0jIwoJT3V2ZXJ0dXJlIERPU1MtIyPCtQoJT3V2ZXJ0dXJlIERPU1MtIyPCtQoJTW9kaWZpY2F0aW9uICVmbmFtZSUKCUNyw6lhdGlvbiAlZm5hbWUlCglTdXBwcmVzc2lvbiAlZm5hbWUlCgpsb2dDb25uZWN0CglDb25uZXhpb24gVVNFUi0jIyMtIyPCtQoKZm5hbWUKCUZJQ0gtwrUjIy0jIwoKbG9nVmVyCglTUFktJXJvbWFuJQoJR08tMTk4NAoJQmlnQnJvdGhlciMtwrUKCUFnZW50LSVyb21hbiUKCVNtaXRoIyMKCnBsYWNlCgl1biBjZW50cmUgY29tbWVyY2lhbAoJdW5lIGdhbGVyaWUgY29tbWVyY2lhbGUKCXVuIGdyYW5kIG1hZ2FzaW4KCXVuIHJlc3RhdXJhbnQgZGUgbHV4ZQoJdW5lIGJvdXRpcXVlIGRlIGx1eGUKCXVuZSBkaXNjb3Row6hxdWUKCXVuIGltbWV1YmxlIGRlIGJ1cmVhdXgKCXVuIGNlbnRyZSBmaW5hbmNpZXIKCXVuIGjDtHBpdGFsIHByaXbDqQoJdW5lIGNsaW5pcXVlIHByaXbDqWUKCXVuZSDDqWNvbGUKCXVuIGNlbnRyZSBkZSBmb3JtYXRpb24KCXVuZSB1bml2ZXJzaXTDqQoJdW4gYcOpcm9wb3J0Cgl1biBwb3N0ZSBkZSBwb2xpY2UKCXVuIGdyYW5kIGjDtHRlbAoJdW4gY2VudHJlIGRlIGxvaXNpcnMKCXVuZSBnYXJlIGZlcnJvdmlhaXJlCglsYSBnYXJlIGNlbnRyYWxlCgppbnZlbnRvcnkKCSVpdGVtJXwlaXRlbSV8JWl0ZW0lfCVpdGVtJXwlaXRlbSUKCSVpdGVtJXwlaXRlbSV8JWl0ZW0lfCVpdGVtJXwlaXRlbSV8JWl0ZW0lCgklaXRlbSV8JWl0ZW0lfCVpdGVtJXwlaXRlbSV8JWl0ZW0lfCViaWdJdGVtJQoJJWl0ZW0lfCViaWdJdGVtJXwlaXRlbSV8JWl0ZW0lfCVpdGVtJXwlaXRlbSV8JWl0ZW0lCgklaXRlbSV8JWl0ZW0lfCVpdGVtJXwlaXRlbSV8JWJpZ0l0ZW0lfCVpdGVtJXwlaXRlbSUKCSVpdGVtJXwlaXRlbSV8JWl0ZW0lfCVpdGVtJXwlaXRlbSV8JWl0ZW0lfCVpdGVtJXwlaXRlbSV8JWl0ZW0lCgpiaWdJbnZlbnRvcnkKCSViaWdJdGVtJXwlYmlnSXRlbSV8JWJpZ0l0ZW0lfCViaWdJdGVtJXwlYmlnSXRlbSUKCSViaWdJdGVtJXwlYmlnSXRlbSV8JWJpZ0l0ZW0lfCViaWdJdGVtJXwlYmlnSXRlbSV8JWJpZ0l0ZW0lfCViaWdJdGVtJQoJJWJpZ0l0ZW0lfCViaWdJdGVtJXwlYmlnSXRlbSV8JWJpZ0l0ZW0lfCViaWdJdGVtJXwlYmlnSXRlbSV8JWJpZ0l0ZW0lfCViaWdJdGVtJXwlYmlnSXRlbSV8CgppdGVtCgklYmFzZUl0ZW1OYW1lJSAlYmFkSXRlbUFkaiUgKGx2bCAjKQoKYmlnSXRlbQoJJWJpZ0l0ZW1OYW1lJSAlZ29vZEl0ZW1BZGolIChsdmwgMSMjKQoKYmFzZUl0ZW1OYW1lCglDYW5pZgoJQ291dGVhdQoJQ2VpbnR1cmUKCVNhbmRhbGVzCgnDiXDDqWUKCUhhY2hldHRlCglEYWd1ZQoJTGFuY2UKCUJvdWNsaWVyCglHYW50cwoJQm90dGVzCglDYXNxdWUKCU1hc3F1ZQoJQ2VpbnR1cmUKCVNhbmRhbGVzCglBcm11cmUKCVBsYXN0cm9uCgpiaWdJdGVtTmFtZQoJJWJhc2VJdGVtTmFtZSUKCSViYXNlSXRlbU5hbWUlCglIYWNoZQoJSGFjaGUgw6AgZGV1eCBtYWlucwoJVHJhbmNob2lyCglCcm95ZXVzZQoJw4ljcmFzZXVyCglTYWNjYWdldXIKCUV4dGVybWluYXRldXIKCUTDqWNvdXBldXIKCUhhbGxlYmFyZGUKCUJvdWNsaWVyCglFcGF1bGnDqHJlcwoJUGFudG91ZmxlcwoJQ2Fzc2Vyb2xlCglNYWNoZXR0ZQoKZ29vZEl0ZW1BZGoKCWRlcyBFbmZlcnMKCWRlIGxhIE51aXQgJWVwaWNBZGpGZW0lCglkJ0FnaWxpdMOpICVlcGljQWRqRmVtJQoJZGUgRm9yY2UKCWRlIGxhIENob3VldHRlICVlcGljQWRqRmVtJQoJZGUgJXhtbF9uYW1lczpnczElJXhtbF9uYW1lczpnczIlCglkZSBsYSBNb3J0ICVlcGljQWRqRmVtJQoJZGUgbGEgRMOpY2FkZW5jZSAlZXBpY0FkakZlbSUKCWRlIGxhIFB1YW50ZXVyICVlcGljQWRqRmVtJQoJZHUgQ2FkYXZyZQoJZGUgU2FkaXNtZQoJZHUgU2FuZ3VpbmFpcmUKCWRlIGxhIEJhdGFpbGxlICVlcGljQWRqRmVtJQoJZGUgbGEgR3VlcnJlICVlcGljQWRqRmVtJQoJZGVzIERpZXV4CglkdSBGYW5hdGlxdWUKCWR1IFBzeWNob3BhdGhlCglkZSBsJ0Fwb2NhbHlwc2UgJWVwaWNBZGpGZW0lCglkdSBOw6lhbnQKCmJhZEl0ZW1BZGoKCeKCrAoJZCdlbnRyYcOubmVtZW50CglkdSBOb3ZpY2UKCWRlcyBBcHByZW50aXMKCWRlIGwnaW5pdGnDqQoJZHUgUGV0aXQgQ2FuYXJkCglkdSBOb29iCglkdSBNYW5hbnQKCWVuIENhcnRvbgoJZW4gQm9pcwoJZHUgUG91c3NpbgoJZGUgTWF1dmFpc2UgUXVhbGl0w6kKCWRlIFDDqW9uCgplcGljQWRqRmVtCgnigqwKCU9ic2N1cmUKCU5vaXJlCglIb3JyaWJsZQoJU3Vww6lyaWV1cmUKCVVsdGltZQoJRmluYWxlCglQZXN0aWbDqXLDqWUKCVNhZGlxdWUKCVBzeWNob3RpcXVlCglQc3ljaGlxdWUKCcOJdGjDqXLDqWUKCmdvbGQKCSMjIyBnb2xkCgpsb3RzR29sZAoJIzAwIyMwIGdvbGQKCnN0YXRzCglOSVZFQVUgJXNtYWxsTHZsJXxGb3JjZSBbI118QWdpbGl0w6kgWyNdfEVuZHVyYW5jZSBbI118SW50ZWxsaWdlbmNlIFsjXXxTYWdlc3NlWyNdfFZpZSBbIyMjXXxNYW5hIFsjI10Kc21hbGxMdmwKCSMKCTEjCgpiaWdTdGF0cwoJTklWRUFVICViaWdMdmwlfEZvcmNlIFslYmlnU3RhdCVdfEFnaWxpdMOpIFslYmlnU3RhdCVdfEVuZHVyYW5jZSBbJWJpZ1N0YXQlXXxJbnRlbGxpZ2VuY2UgWyViaWdTdGF0JV18U2FnZXNzZVslYmlnU3RhdCVdfFZpZSBbIyMjIyNdfE1hbmEgWyMjIyNdCmJpZ1N0YXQKCTEjCgkyIwpiaWdMdmwKCTYjCgk3IwoJOCMKCTkjCgkxMCMKCmNmTGluZU93bmVyCgk6Om93bmVyOjogKEFETUlOKQoKY2ZMaW5lCgkleG1sX25hbWVzOmxvZ2luJSAoJWNmTGV2ZWwlKQoKY2ZMZXZlbAoJbml2ZWF1ICMKCW5pdmVhdSAjCgluaXZlYXUgIwoJbml2ZWF1ICMKCW5pdmVhdSAjCgktLQoJaW52aXTDqQoJQURNSU4KCmNmTGluZUhhY2tlcgoJOjpoYWNrZXI6OiAoQURNSU4pCgpjb250cm9sRmlsZQoJPGVtPi8vIEF1dG9yaXNhdGlvbnMgZCdhY2PDqHM8L2VtPnwlc3RvcmVJblNhZmV0eSUlY2ZDb250ZW50JQoKY2ZDb250ZW50CgklY2ZMaW5lT3duZXIlfCVjZkxpbmUlfCVjZkxpbmUlfCVjZkxpbmUlCgklY2ZMaW5lT3duZXIlfCVjZkxpbmUlfCVjZkxpbmUlfCVjZkxpbmUlfCVjZkxpbmUlCgklY2ZMaW5lT3duZXIlfCVjZkxpbmUlfCVjZkxpbmUlfCVjZkxpbmUlfCVjZkxpbmUlfCVjZkxpbmUlCgklY2ZMaW5lT3duZXIlfCVjZkxpbmUlfCVjZkxpbmUlfCVjZkxpbmUlfCVjZkxpbmUlfCVjZkxpbmUlfCVjZkxpbmUlCgpsb2FkaW5nCgk8c3Ryb25nPjxpbWcgc3JjPSJpbWcvbG9hZGluZy5naWYiIGFsdD0iW2xvYWRpbmddIi8%IENIQVJHRU1FTlQgRU4gQ09VUlMuLi48L3N0cm9uZz4KCnZpZGVvRmlsZQoJRmljaGllciB2aWTDqW8gKCV2aWRlb0Zvcm1hdCUpfCVsb2FkaW5nJQoKaW1hZ2VGaWxlCglGaWNoaWVyIGltYWdlIChUT0RPKXwlbG9hZGluZyUKCnZpZGVvRm9ybWF0CgnCtVZJRCMKCU1wZWstJXJvbWFuJQoJTVBLLSMKCcK1Q09ERUMtJXJvbWFuJQoJVklERU8jCgnCtS1FTkMgIwoKc2hvcnRjdXQKCSpSYWNjb3VyY2kgY2xhdmllciA6Kgp0aXBzCglMYWlzc2V6IHZvdHJlIGN1cnNldXIgZGUgc291cmlzIHN1ciB1biBhbnRpLXZpcnVzIHBvdXIgY29ubmHDrnRyZSBzb24gZm9uY3Rpb25uZW1lbnQuCglBdmVjIHVuIHZpcnVzIGRlIGTDqWfDonRzIHN1ZmZpc2FtbWVudCBwdWlzc2FudCwgaWwgbidlc3QgcGFzIHRvdWpvdXJzIG7DqWNlc3NhaXJlIGQnZWZmYWNlciBsZXMgZmljaGllcnMgR0FSRElFTiBkJ3VuIHN5c3TDqG1lLgoJTGVzIGZpY2hpZXJzIE1BSUwgY29udGllbm5lbnQgcGFyZm9pcyBkZXMgaW5mb3JtYXRpb25zIHV0aWxlcy4gQ2xpcXVleiBzdXIgbCd1biBkJ2V1eCBwb3VyIGxlIGxpcmUuCglWb3VzIHBvdXZleiBsaXJlIGxlIGNvbnRlbnUgZGUgY2VydGFpbnMgZmljaGllcnMgKG1haWxzLCBkb2N1bWVudHMsIHZpZMOpb3MuLi4pIGVuIGNsaXF1YW50IHNpbXBsZW1lbnQgZGVzc3VzLgoJU3VydmVpbGxleiB0b3Vqb3VycyAqbGUgcmVnaXN0cmUgZW4gYmFzIMOgIGdhdWNoZSogZGUgdm90cmUgw6ljcmFuIDogaWwgdm91cyBmb3VybmlyYSBkZXMgaW5mb3JtYXRpb25zIGNydWNpYWxlcy4KCVZvdXMgcG91dmV6IGVuIHNhdm9pciBwbHVzIHN1ciB1biAqZWZmZXQqIHF1aSBhZmZlY3RlIHVuIGZpY2hpZXIgZW4gcGxhw6dhbnQgdm90cmUgY3Vyc2V1ciBkZSBzb3VyaXMgZGVzc3VzLgoJVXRpbGlzZXogKmxhIG1vbGV0dGUgZGUgdm90cmUgc291cmlzKiBwb3VyIHZvdXMgZMOpcGxhY2VyIGF1IHNlaW4gZCd1biBkb3NzaWVyLgoJQ29ubmFpc3Nlei12b3VzIGxlICptb2RlIFViZXItRWxlZXQqID8gSWwgdm91cyBwZXJtZXQgZGUgam91ZXIgw6AgSW50cnVzaW9uIGF1IGNsYXZpZXIgZXQgZW4gKmxpZ25lIGRlIGNvbW1hbmRlKiAhCgklc2hvcnRjdXQlIGxhIHRvdWNoZSBFQ0hBUCBpbnRlcnJvbXB0IGwnZXjDqWN1dGlvbiBkJ3VuIHZpcnVzLgoJJXNob3J0Y3V0JSBsYSB0b3VjaGUgRVNQQUNFIHBlcm1ldCBkZSByZXZlbmlyIGF1IGRvc3NpZXIgInBhcmVudCIuCgklc2hvcnRjdXQlIGxlcyB0b3VjaGVzICpQQUdFIFBSw4lDw4lERU5URSogZXQgKlBBR0UgU1VJVkFOVEUqIGR1IGNsYXZpZXIgdm91cyBwZXJtZXR0ZW50IGRlIHZvdXMgZMOpcGxhY2VyIHJhcGlkZW1lbnQgZGFucyB1biBkb3NzaWVyLgoJJXNob3J0Y3V0JSBsZXMgdG91Y2hlcyAxIMOgIDkgZW4gaGF1dCBkZSB2b3RyZSBjbGF2aWVyIGFjdGl2ZW50IGxlIHZpcnVzIGNvcnJlc3BvbmRhbnQgZGFucyB2b3RyZSBkZWNrLgoJVm91cyBwb3V2ZXogYWp1c3RlciBjZXJ0YWluZXMgb3B0aW9ucyBkdSBqZXUgZW4gb3V2cmFudCAqbCdoaXN0b3JpcXVlIGR1IHJlZ2lzdHJlKiBwdWlzIGVuIGNsaXF1YW50IHN1ciAqT3B0aW9ucyBkdSBqZXUqCgpyYXJGaWxlCgk8ZGl2IGNsYXNzPSJiaW4iPi0tIEFyY2hpdmUgJWNvbXBDb2RlYyUgLS18JWJpbmFyeUNvbnRlbnQlPC9kaXY%Cgpjb21wQ29kZWMKCcK1LXJhciAjCgl6UGFjayAlcm9tYW4lCgnCtS1hcmMKCWdudS3CtcK1wrUjCglBUkotJXJvbWFuJQoJSkFSLSVyb21hbiUK"}];
}
MissionGen.XP_LEVELS = [0,1,2,3,10,30,90,150,250];
MissionGen.TRIES_REDUC = [0.90,0.85,0.80,0.75,0.70,0.65,0.60,0.56,0.53,0.50];
MissionGen.CORP_COLORS = ["#14341F","#132335","#261B34","#371606","#2F380C","#2E0C17"];
haxe.Unserializer.DEFAULT_RESOLVER = Type;
haxe.Unserializer.BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789%:";
haxe.Unserializer.CODES = null;
haxe.Serializer.USE_CACHE = false;
haxe.Serializer.USE_ENUM_INDEX = false;
haxe.Serializer.BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789%:";
js.Lib.onerror = null;
DateTools.DAYS_OF_MONTH = [31,28,31,30,31,30,31,31,30,31,30,31];
data.TextXml.GROUP_SEP = "/\\";
data.TextXml.EXTERNAL_SEP = ":";
data.TextXml.VAR_SEP = "::";
data.TextXml.VOYEL_LOWERS = "àâäéèëêîïìôöòûüùÿ";
data.TextXml.VOYEL_UPPERS = "ÀÂÄÉÈËÊÎÏÌÔÖÒÛÜÙŸ";
data.TextXml.CONS_LOWERS = "çñ";
data.TextXml.CONS_UPPERS = "ÇÑ";
data.TextXml.SPECIAL_LETTERS = data.TextXml.VOYEL_LOWERS + data.TextXml.VOYEL_UPPERS + data.TextXml.CONS_LOWERS + data.TextXml.CONS_UPPERS;
IntrusionGen.main()