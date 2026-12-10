$estr = function() { return js.Boot.__string_rec(this,''); }
if(typeof kt=='undefined') kt = {}
kt.ColorTransform = function(rm,gm,bm,am,ro,go,bo,ao) { if( rm === $_ ) return; {
	if(ao == null) ao = 0.0;
	if(bo == null) bo = 0.0;
	if(go == null) go = 0.0;
	if(ro == null) ro = 0.0;
	if(am == null) am = 1.0;
	if(bm == null) bm = 1.0;
	if(gm == null) gm = 1.0;
	if(rm == null) rm = 1.0;
	this.rm = rm;
	this.gm = gm;
	this.bm = bm;
	this.am = am;
	this.ro = ro;
	this.go = go;
	this.bo = bo;
	this.ao = ao;
}}
kt.ColorTransform.__name__ = ["kt","ColorTransform"];
kt.ColorTransform.prototype.rm = null;
kt.ColorTransform.prototype.gm = null;
kt.ColorTransform.prototype.bm = null;
kt.ColorTransform.prototype.am = null;
kt.ColorTransform.prototype.ro = null;
kt.ColorTransform.prototype.go = null;
kt.ColorTransform.prototype.bo = null;
kt.ColorTransform.prototype.ao = null;
kt.ColorTransform.prototype.__class__ = kt.ColorTransform;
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
_GO = { __ename__ : ["_GO"], __constructs__ : ["GOWater","GOLava"] }
_GO.GOWater = ["GOWater",0];
_GO.GOWater.toString = $estr;
_GO.GOWater.__enum__ = _GO;
_GO.GOLava = ["GOLava",1];
_GO.GOLava.toString = $estr;
_GO.GOLava.__enum__ = _GO;
_Cmd = { __ename__ : ["_Cmd"], __constructs__ : ["CWatch","CGenLevel","CSetBlocks","CSavePos","CLoad","CGameOver","CDoCheck","CPing","CActiveKube","CUndo","CTeleport","CUpdateTuto","CAdminDelete","CSavePhoto"] }
_Cmd.CWatch = function(mx,my) { var $x = ["CWatch",0,mx,my]; $x.__enum__ = _Cmd; $x.toString = $estr; return $x; }
_Cmd.CGenLevel = function(mx,my,data) { var $x = ["CGenLevel",1,mx,my,data]; $x.__enum__ = _Cmd; $x.toString = $estr; return $x; }
_Cmd.CSetBlocks = function(data) { var $x = ["CSetBlocks",2,data]; $x.__enum__ = _Cmd; $x.toString = $estr; return $x; }
_Cmd.CSavePos = function(x,y,z,swim) { var $x = ["CSavePos",3,x,y,z,swim]; $x.__enum__ = _Cmd; $x.toString = $estr; return $x; }
_Cmd.CLoad = function(mx,my) { var $x = ["CLoad",4,mx,my]; $x.__enum__ = _Cmd; $x.toString = $estr; return $x; }
_Cmd.CGameOver = function(g) { var $x = ["CGameOver",5,g]; $x.__enum__ = _Cmd; $x.toString = $estr; return $x; }
_Cmd.CDoCheck = function(px,py,pz) { var $x = ["CDoCheck",6,px,py,pz]; $x.__enum__ = _Cmd; $x.toString = $estr; return $x; }
_Cmd.CPing = function(i) { var $x = ["CPing",7,i]; $x.__enum__ = _Cmd; $x.toString = $estr; return $x; }
_Cmd.CActiveKube = function(x,y,z) { var $x = ["CActiveKube",8,x,y,z]; $x.__enum__ = _Cmd; $x.toString = $estr; return $x; }
_Cmd.CUndo = ["CUndo",9];
_Cmd.CUndo.toString = $estr;
_Cmd.CUndo.__enum__ = _Cmd;
_Cmd.CTeleport = function(x,y,z,swim) { var $x = ["CTeleport",10,x,y,z,swim]; $x.__enum__ = _Cmd; $x.toString = $estr; return $x; }
_Cmd.CUpdateTuto = function(phase) { var $x = ["CUpdateTuto",11,phase]; $x.__enum__ = _Cmd; $x.toString = $estr; return $x; }
_Cmd.CAdminDelete = function(x,y) { var $x = ["CAdminDelete",12,x,y]; $x.__enum__ = _Cmd; $x.toString = $estr; return $x; }
_Cmd.CSavePhoto = function(zx,zy,big,small,hide) { var $x = ["CSavePhoto",13,zx,zy,big,small,hide]; $x.__enum__ = _Cmd; $x.toString = $estr; return $x; }
_Answer = { __ename__ : ["_Answer"], __constructs__ : ["ABlocks","ASet","APosSaved","AMap","AGenerate","ARedirect","AMessage","ANothing","AValue","AShowError","APong","ASetMany"] }
_Answer.ABlocks = function(a) { var $x = ["ABlocks",0,a]; $x.__enum__ = _Answer; $x.toString = $estr; return $x; }
_Answer.ASet = function(x,y,z,k) { var $x = ["ASet",1,x,y,z,k]; $x.__enum__ = _Answer; $x.toString = $estr; return $x; }
_Answer.APosSaved = ["APosSaved",2];
_Answer.APosSaved.toString = $estr;
_Answer.APosSaved.__enum__ = _Answer;
_Answer.AMap = function(mx,my,data,patches,zones) { var $x = ["AMap",3,mx,my,data,patches,zones]; $x.__enum__ = _Answer; $x.toString = $estr; return $x; }
_Answer.AGenerate = function(mx,my) { var $x = ["AGenerate",4,mx,my]; $x.__enum__ = _Answer; $x.toString = $estr; return $x; }
_Answer.ARedirect = function(url) { var $x = ["ARedirect",5,url]; $x.__enum__ = _Answer; $x.toString = $estr; return $x; }
_Answer.AMessage = function(text,error) { var $x = ["AMessage",6,text,error]; $x.__enum__ = _Answer; $x.toString = $estr; return $x; }
_Answer.ANothing = ["ANothing",7];
_Answer.ANothing.toString = $estr;
_Answer.ANothing.__enum__ = _Answer;
_Answer.AValue = function(v) { var $x = ["AValue",8,v]; $x.__enum__ = _Answer; $x.toString = $estr; return $x; }
_Answer.AShowError = function(text) { var $x = ["AShowError",9,text]; $x.__enum__ = _Answer; $x.toString = $estr; return $x; }
_Answer.APong = function(i) { var $x = ["APong",10,i]; $x.__enum__ = _Answer; $x.toString = $estr; return $x; }
_Answer.ASetMany = function(a) { var $x = ["ASetMany",11,a]; $x.__enum__ = _Answer; $x.toString = $estr; return $x; }
BlockKind = { __ename__ : ["BlockKind"], __constructs__ : ["BFixed","BWater","BSoilTree","BSoilTree1","BSoilTree2","BAutumnTree","BAutumnTree1","BAutumnTree2","BHighTree","BHighTree1","BHighTree2","BHighTree3","BClouds","BClouds1","BClouds2","BSphereTree","BSphereTree1","BLargeTree","BLargeTree1","BLargeTree2","BSnowSapin","BSnowSapin1","BSnowSapin2","BJungle","BJungle1","BJungle2","BJungle3","BCaverns","BCaverns1","BCaverns2","BField","BField1","BField2","BSwamp","BSwamp1","BSwamp2","BSwamp3","BSoilPeaks","BSoilPeaks1","BPilarPlain","BPilarPlain1","BPilarPlain2","BFlowerPlain","BFlowerPlain1","BFlowerPlain2","BFlowerPlain3","BSavana","BSavana1","BSavana2","BSavana3","BDesert","BDesert1","BFruit","BLava","BDolpart","BDolmen","BFlying","BFlying1","BFlying2","BKoala","BInvisible","BAmethyste","BEmeraude","BRubis","BSaphir","BFog","BShade","BLight","BGold","BMessage","BTeleport","BJump","BChest","BMulticol","BMTwin","BCrate","BNoel"] }
BlockKind.BFixed = ["BFixed",0];
BlockKind.BFixed.toString = $estr;
BlockKind.BFixed.__enum__ = BlockKind;
BlockKind.BWater = ["BWater",1];
BlockKind.BWater.toString = $estr;
BlockKind.BWater.__enum__ = BlockKind;
BlockKind.BSoilTree = ["BSoilTree",2];
BlockKind.BSoilTree.toString = $estr;
BlockKind.BSoilTree.__enum__ = BlockKind;
BlockKind.BSoilTree1 = ["BSoilTree1",3];
BlockKind.BSoilTree1.toString = $estr;
BlockKind.BSoilTree1.__enum__ = BlockKind;
BlockKind.BSoilTree2 = ["BSoilTree2",4];
BlockKind.BSoilTree2.toString = $estr;
BlockKind.BSoilTree2.__enum__ = BlockKind;
BlockKind.BAutumnTree = ["BAutumnTree",5];
BlockKind.BAutumnTree.toString = $estr;
BlockKind.BAutumnTree.__enum__ = BlockKind;
BlockKind.BAutumnTree1 = ["BAutumnTree1",6];
BlockKind.BAutumnTree1.toString = $estr;
BlockKind.BAutumnTree1.__enum__ = BlockKind;
BlockKind.BAutumnTree2 = ["BAutumnTree2",7];
BlockKind.BAutumnTree2.toString = $estr;
BlockKind.BAutumnTree2.__enum__ = BlockKind;
BlockKind.BHighTree = ["BHighTree",8];
BlockKind.BHighTree.toString = $estr;
BlockKind.BHighTree.__enum__ = BlockKind;
BlockKind.BHighTree1 = ["BHighTree1",9];
BlockKind.BHighTree1.toString = $estr;
BlockKind.BHighTree1.__enum__ = BlockKind;
BlockKind.BHighTree2 = ["BHighTree2",10];
BlockKind.BHighTree2.toString = $estr;
BlockKind.BHighTree2.__enum__ = BlockKind;
BlockKind.BHighTree3 = ["BHighTree3",11];
BlockKind.BHighTree3.toString = $estr;
BlockKind.BHighTree3.__enum__ = BlockKind;
BlockKind.BClouds = ["BClouds",12];
BlockKind.BClouds.toString = $estr;
BlockKind.BClouds.__enum__ = BlockKind;
BlockKind.BClouds1 = ["BClouds1",13];
BlockKind.BClouds1.toString = $estr;
BlockKind.BClouds1.__enum__ = BlockKind;
BlockKind.BClouds2 = ["BClouds2",14];
BlockKind.BClouds2.toString = $estr;
BlockKind.BClouds2.__enum__ = BlockKind;
BlockKind.BSphereTree = ["BSphereTree",15];
BlockKind.BSphereTree.toString = $estr;
BlockKind.BSphereTree.__enum__ = BlockKind;
BlockKind.BSphereTree1 = ["BSphereTree1",16];
BlockKind.BSphereTree1.toString = $estr;
BlockKind.BSphereTree1.__enum__ = BlockKind;
BlockKind.BLargeTree = ["BLargeTree",17];
BlockKind.BLargeTree.toString = $estr;
BlockKind.BLargeTree.__enum__ = BlockKind;
BlockKind.BLargeTree1 = ["BLargeTree1",18];
BlockKind.BLargeTree1.toString = $estr;
BlockKind.BLargeTree1.__enum__ = BlockKind;
BlockKind.BLargeTree2 = ["BLargeTree2",19];
BlockKind.BLargeTree2.toString = $estr;
BlockKind.BLargeTree2.__enum__ = BlockKind;
BlockKind.BSnowSapin = ["BSnowSapin",20];
BlockKind.BSnowSapin.toString = $estr;
BlockKind.BSnowSapin.__enum__ = BlockKind;
BlockKind.BSnowSapin1 = ["BSnowSapin1",21];
BlockKind.BSnowSapin1.toString = $estr;
BlockKind.BSnowSapin1.__enum__ = BlockKind;
BlockKind.BSnowSapin2 = ["BSnowSapin2",22];
BlockKind.BSnowSapin2.toString = $estr;
BlockKind.BSnowSapin2.__enum__ = BlockKind;
BlockKind.BJungle = ["BJungle",23];
BlockKind.BJungle.toString = $estr;
BlockKind.BJungle.__enum__ = BlockKind;
BlockKind.BJungle1 = ["BJungle1",24];
BlockKind.BJungle1.toString = $estr;
BlockKind.BJungle1.__enum__ = BlockKind;
BlockKind.BJungle2 = ["BJungle2",25];
BlockKind.BJungle2.toString = $estr;
BlockKind.BJungle2.__enum__ = BlockKind;
BlockKind.BJungle3 = ["BJungle3",26];
BlockKind.BJungle3.toString = $estr;
BlockKind.BJungle3.__enum__ = BlockKind;
BlockKind.BCaverns = ["BCaverns",27];
BlockKind.BCaverns.toString = $estr;
BlockKind.BCaverns.__enum__ = BlockKind;
BlockKind.BCaverns1 = ["BCaverns1",28];
BlockKind.BCaverns1.toString = $estr;
BlockKind.BCaverns1.__enum__ = BlockKind;
BlockKind.BCaverns2 = ["BCaverns2",29];
BlockKind.BCaverns2.toString = $estr;
BlockKind.BCaverns2.__enum__ = BlockKind;
BlockKind.BField = ["BField",30];
BlockKind.BField.toString = $estr;
BlockKind.BField.__enum__ = BlockKind;
BlockKind.BField1 = ["BField1",31];
BlockKind.BField1.toString = $estr;
BlockKind.BField1.__enum__ = BlockKind;
BlockKind.BField2 = ["BField2",32];
BlockKind.BField2.toString = $estr;
BlockKind.BField2.__enum__ = BlockKind;
BlockKind.BSwamp = ["BSwamp",33];
BlockKind.BSwamp.toString = $estr;
BlockKind.BSwamp.__enum__ = BlockKind;
BlockKind.BSwamp1 = ["BSwamp1",34];
BlockKind.BSwamp1.toString = $estr;
BlockKind.BSwamp1.__enum__ = BlockKind;
BlockKind.BSwamp2 = ["BSwamp2",35];
BlockKind.BSwamp2.toString = $estr;
BlockKind.BSwamp2.__enum__ = BlockKind;
BlockKind.BSwamp3 = ["BSwamp3",36];
BlockKind.BSwamp3.toString = $estr;
BlockKind.BSwamp3.__enum__ = BlockKind;
BlockKind.BSoilPeaks = ["BSoilPeaks",37];
BlockKind.BSoilPeaks.toString = $estr;
BlockKind.BSoilPeaks.__enum__ = BlockKind;
BlockKind.BSoilPeaks1 = ["BSoilPeaks1",38];
BlockKind.BSoilPeaks1.toString = $estr;
BlockKind.BSoilPeaks1.__enum__ = BlockKind;
BlockKind.BPilarPlain = ["BPilarPlain",39];
BlockKind.BPilarPlain.toString = $estr;
BlockKind.BPilarPlain.__enum__ = BlockKind;
BlockKind.BPilarPlain1 = ["BPilarPlain1",40];
BlockKind.BPilarPlain1.toString = $estr;
BlockKind.BPilarPlain1.__enum__ = BlockKind;
BlockKind.BPilarPlain2 = ["BPilarPlain2",41];
BlockKind.BPilarPlain2.toString = $estr;
BlockKind.BPilarPlain2.__enum__ = BlockKind;
BlockKind.BFlowerPlain = ["BFlowerPlain",42];
BlockKind.BFlowerPlain.toString = $estr;
BlockKind.BFlowerPlain.__enum__ = BlockKind;
BlockKind.BFlowerPlain1 = ["BFlowerPlain1",43];
BlockKind.BFlowerPlain1.toString = $estr;
BlockKind.BFlowerPlain1.__enum__ = BlockKind;
BlockKind.BFlowerPlain2 = ["BFlowerPlain2",44];
BlockKind.BFlowerPlain2.toString = $estr;
BlockKind.BFlowerPlain2.__enum__ = BlockKind;
BlockKind.BFlowerPlain3 = ["BFlowerPlain3",45];
BlockKind.BFlowerPlain3.toString = $estr;
BlockKind.BFlowerPlain3.__enum__ = BlockKind;
BlockKind.BSavana = ["BSavana",46];
BlockKind.BSavana.toString = $estr;
BlockKind.BSavana.__enum__ = BlockKind;
BlockKind.BSavana1 = ["BSavana1",47];
BlockKind.BSavana1.toString = $estr;
BlockKind.BSavana1.__enum__ = BlockKind;
BlockKind.BSavana2 = ["BSavana2",48];
BlockKind.BSavana2.toString = $estr;
BlockKind.BSavana2.__enum__ = BlockKind;
BlockKind.BSavana3 = ["BSavana3",49];
BlockKind.BSavana3.toString = $estr;
BlockKind.BSavana3.__enum__ = BlockKind;
BlockKind.BDesert = ["BDesert",50];
BlockKind.BDesert.toString = $estr;
BlockKind.BDesert.__enum__ = BlockKind;
BlockKind.BDesert1 = ["BDesert1",51];
BlockKind.BDesert1.toString = $estr;
BlockKind.BDesert1.__enum__ = BlockKind;
BlockKind.BFruit = ["BFruit",52];
BlockKind.BFruit.toString = $estr;
BlockKind.BFruit.__enum__ = BlockKind;
BlockKind.BLava = ["BLava",53];
BlockKind.BLava.toString = $estr;
BlockKind.BLava.__enum__ = BlockKind;
BlockKind.BDolpart = ["BDolpart",54];
BlockKind.BDolpart.toString = $estr;
BlockKind.BDolpart.__enum__ = BlockKind;
BlockKind.BDolmen = ["BDolmen",55];
BlockKind.BDolmen.toString = $estr;
BlockKind.BDolmen.__enum__ = BlockKind;
BlockKind.BFlying = ["BFlying",56];
BlockKind.BFlying.toString = $estr;
BlockKind.BFlying.__enum__ = BlockKind;
BlockKind.BFlying1 = ["BFlying1",57];
BlockKind.BFlying1.toString = $estr;
BlockKind.BFlying1.__enum__ = BlockKind;
BlockKind.BFlying2 = ["BFlying2",58];
BlockKind.BFlying2.toString = $estr;
BlockKind.BFlying2.__enum__ = BlockKind;
BlockKind.BKoala = ["BKoala",59];
BlockKind.BKoala.toString = $estr;
BlockKind.BKoala.__enum__ = BlockKind;
BlockKind.BInvisible = ["BInvisible",60];
BlockKind.BInvisible.toString = $estr;
BlockKind.BInvisible.__enum__ = BlockKind;
BlockKind.BAmethyste = ["BAmethyste",61];
BlockKind.BAmethyste.toString = $estr;
BlockKind.BAmethyste.__enum__ = BlockKind;
BlockKind.BEmeraude = ["BEmeraude",62];
BlockKind.BEmeraude.toString = $estr;
BlockKind.BEmeraude.__enum__ = BlockKind;
BlockKind.BRubis = ["BRubis",63];
BlockKind.BRubis.toString = $estr;
BlockKind.BRubis.__enum__ = BlockKind;
BlockKind.BSaphir = ["BSaphir",64];
BlockKind.BSaphir.toString = $estr;
BlockKind.BSaphir.__enum__ = BlockKind;
BlockKind.BFog = ["BFog",65];
BlockKind.BFog.toString = $estr;
BlockKind.BFog.__enum__ = BlockKind;
BlockKind.BShade = ["BShade",66];
BlockKind.BShade.toString = $estr;
BlockKind.BShade.__enum__ = BlockKind;
BlockKind.BLight = ["BLight",67];
BlockKind.BLight.toString = $estr;
BlockKind.BLight.__enum__ = BlockKind;
BlockKind.BGold = ["BGold",68];
BlockKind.BGold.toString = $estr;
BlockKind.BGold.__enum__ = BlockKind;
BlockKind.BMessage = ["BMessage",69];
BlockKind.BMessage.toString = $estr;
BlockKind.BMessage.__enum__ = BlockKind;
BlockKind.BTeleport = ["BTeleport",70];
BlockKind.BTeleport.toString = $estr;
BlockKind.BTeleport.__enum__ = BlockKind;
BlockKind.BJump = ["BJump",71];
BlockKind.BJump.toString = $estr;
BlockKind.BJump.__enum__ = BlockKind;
BlockKind.BChest = ["BChest",72];
BlockKind.BChest.toString = $estr;
BlockKind.BChest.__enum__ = BlockKind;
BlockKind.BMulticol = ["BMulticol",73];
BlockKind.BMulticol.toString = $estr;
BlockKind.BMulticol.__enum__ = BlockKind;
BlockKind.BMTwin = ["BMTwin",74];
BlockKind.BMTwin.toString = $estr;
BlockKind.BMTwin.__enum__ = BlockKind;
BlockKind.BCrate = ["BCrate",75];
BlockKind.BCrate.toString = $estr;
BlockKind.BCrate.__enum__ = BlockKind;
BlockKind.BNoel = ["BNoel",76];
BlockKind.BNoel.toString = $estr;
BlockKind.BNoel.__enum__ = BlockKind;
GameConst = function() { }
GameConst.__name__ = ["GameConst"];
GameConst.prototype.__class__ = GameConst;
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
kt.Vec = function() { }
kt.Vec.__name__ = ["kt","Vec"];
kt.Vec.alloc = function(n) {
	var a = new Array();
	a.length = n;
	return a;
}
kt.Vec.zeros = function(n) {
	var a = new Array();
	{
		var _g = 0;
		while(_g < n) {
			var i = _g++;
			a.push(0);
		}
	}
	return a;
}
kt.Vec.prototype.__class__ = kt.Vec;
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
kt.Mem = function() { }
kt.Mem.__name__ = ["kt","Mem"];
kt.Mem.cur = null;
kt.Mem.select = function(a) {
	kt.Mem.cur = a;
}
kt.Mem.getI32 = function(addr) {
	return kt.Mem.cur[addr >> 2];
}
kt.Mem.setI32 = function(addr,v) {
	kt.Mem.cur[addr >> 2] = v;
}
kt.Mem.prototype.__class__ = kt.Mem;
kt.Rect = function(x,y,w,h) { if( x === $_ ) return; {
	if(h == null) h = 0;
	if(w == null) w = 0;
	if(y == null) y = 0;
	if(x == null) x = 0;
	this.x = x;
	this.y = y;
	this.width = w;
	this.height = h;
}}
kt.Rect.__name__ = ["kt","Rect"];
kt.Rect.prototype.x = null;
kt.Rect.prototype.y = null;
kt.Rect.prototype.width = null;
kt.Rect.prototype.height = null;
kt.Rect.prototype.left = null;
kt.Rect.prototype.top = null;
kt.Rect.prototype.right = null;
kt.Rect.prototype.bottom = null;
kt.Rect.prototype.getLeft = function() {
	return this.x;
}
kt.Rect.prototype.getTop = function() {
	return this.y;
}
kt.Rect.prototype.getRight = function() {
	return this.x + this.width;
}
kt.Rect.prototype.getBottom = function() {
	return this.y + this.height;
}
kt.Rect.prototype.__class__ = kt.Rect;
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
kt.Point = function(x,y) { if( x === $_ ) return; {
	if(y == null) y = 0;
	if(x == null) x = 0;
	this.x = x;
	this.y = y;
}}
kt.Point.__name__ = ["kt","Point"];
kt.Point.prototype.x = null;
kt.Point.prototype.y = null;
kt.Point.prototype.__class__ = kt.Point;
World = function(seed) { if( seed === $_ ) return; {
	this.seed = seed;
}}
World.__name__ = ["World"];
World.prototype.hmap = null;
World.prototype.zmap = null;
World.prototype.seed = null;
World.prototype.islands = null;
World.prototype.alloc = function(k,p) {
	var m = new kt.Bmp(768,768);
	m.perlinNoise(k,k,1,this.seed,false,true,4,false,[p]);
	this.seed += 10000;
	var pixels = m.getVector(m.rect);
	m.dispose();
	return pixels;
}
World.prototype.dispose = function() {
	this.hmap.dispose();
	this.zmap.dispose();
}
World.prototype.generate = function(sx,sy) {
	this.init(sx,sy);
	this.finish();
}
World.prototype.init = function(sx,sy) {
	var p = new kt.Point(sx - 256,sy - 256);
	this.hmap = new kt.Bmp(768,768);
	this.hmap.perlinNoise(64,64,3,this.seed,false,true,4,false,[p,p,p]);
	var vmap = this.alloc(256,p);
	var cmap = this.alloc(512,p);
	var nmap = this.alloc(16,p);
	var hpixels = this.hmap.getVector(this.hmap.rect);
	{
		var _g1 = 0, _g = 589824;
		while(_g1 < _g) {
			var addr = _g1++;
			var h = hpixels[addr] & 255;
			var v = vmap[addr] & 255;
			var c = cmap[addr] & 255;
			var n = nmap[addr] & 255;
			var h0 = h;
			h -= 64;
			h = Std["int"](h * h / 64);
			h += (v - 128) * 3;
			if(c < 128) h += (c - 128) * 4;
			h = Std["int"](h * 0.6);
			if(h > 255) h = 255;
			if(h < 0) h = 0;
			h += n - 128 >> 2;
			if(h > 255) h = 255;
			if(h < 0) h = 0;
			var col = h | h << 8 | h << 16;
			hpixels[addr] = -16777216 | col;
		}
	}
	this.hmap.setVector(this.hmap.rect,hpixels);
	this.zmap = new kt.Bmp(768,768,true,0);
	this.zmap.lock();
	this.zmap.threshold(this.hmap,this.hmap.rect,World.P0,">",200,-131072,255,false);
	this.islands = new List();
	{
		var _g1 = 0, _g = 768;
		while(_g1 < _g) {
			var x = _g1++;
			var _g3 = 0, _g2 = 768;
			while(_g3 < _g2) {
				var y = _g3++;
				var c = this.zmap.getPixel(x,y);
				if(c != 16646144) continue;
				this.zmap.floodFill(x,y,-16712192);
				var r = this.zmap.getColorBoundsRect(-1,-16712192,true);
				this.zmap.floodFill(x,y,0);
				if(r.width < 3 || r.height < 3) continue;
				var px = Std["int"](r.getLeft() + r.width / 2);
				var py = Std["int"](r.getTop() + r.height / 2);
				var seed = (py + sy) * 256 * 60491 + (px + sx) & 16777215 ^ this.seed;
				var rnd = new mt.Rand(0);
				rnd.initSeed(seed);
				var dx = (px + sx) / 50.0;
				var dy = (py + sy) / 50.0;
				var dist = Std["int"](Math.pow(1 + Math.sqrt(dx * dx + dy * dy),0.5) - 1);
				if(dist < 0) dist = 0;
				{
					var _g5 = 0, _g4 = 5 + ((rnd.seed = rnd.seed * 16807 % 2147483647) & 1073741823) % 30;
					while(_g5 < _g4) {
						var k = _g5++;
						var x1 = px, y1 = py;
						{
							var _g6 = 0;
							while(_g6 < 1000) {
								var k1 = _g6++;
								var dx1 = x1 - px;
								var dy1 = y1 - py;
								if(dx1 <= -256 || dx1 >= 256 || dy1 <= -256 || dy1 >= 256) break;
								this.zmap.setPixel32(x1,y1,-8355712);
								switch(((rnd.seed = rnd.seed * 16807 % 2147483647) & 1073741823) % 4) {
								case 0:{
									x1--;
								}break;
								case 1:{
									x1++;
								}break;
								case 2:{
									y1--;
								}break;
								case 3:{
									y1++;
								}break;
								}
							}
						}
					}
				}
				this.islands.add({ x : px, y : py, kind : ((rnd.seed = rnd.seed * 16807 % 2147483647) & 1073741823) % 65535, dist : dist});
			}
		}
	}
}
World.prototype.finish = function() {
	{ var $it0 = this.islands.iterator();
	while( $it0.hasNext() ) { var i = $it0.next();
	{
		var dist = i.dist;
		if(dist >= 25) dist = 15;
		else if(dist > 14) dist = 14;
		this.zmap.floodFill(i.x,i.y,i.kind + 1 | dist << 16 | -16777216);
	}
	}}
	var bytes = this.zmap.getVector(this.zmap.rect);
	kt.Mem.cur = bytes;
	{
		var _g = 0, _g1 = [3,3,4];
		while(_g < _g1.length) {
			var s = _g1[_g];
			++_g;
			this.smooth(s);
		}
	}
	while(this.smooth(2)) null;
	this.zmap.setVector(this.zmap.rect,bytes);
	{
		var _g1 = 0, _g = 768;
		while(_g1 < _g) {
			var x = _g1++;
			var _g3 = 0, _g2 = 768;
			while(_g3 < _g2) {
				var y = _g3++;
				var c = this.zmap.getPixel(x,y);
				if(c != 0) continue;
				this.zmap.floodFill(x,y,-16712192);
				var r = this.zmap.getColorBoundsRect(-1,-16712192,true);
				if(r.width > 5 && r.height > 5) this.zmap.floodFill(x,y,33554431);
				else {
					var xx = Std["int"](r.getLeft() == 0?r.getRight():r.getLeft() - 1);
					var yy = Std["int"](r.getTop() == 0?r.getBottom():r.getTop() - 1);
					this.zmap.floodFill(x,y,this.zmap.getPixel32(xx,yy));
				}
			}
		}
	}
	this.zmap.colorTransform(this.zmap.rect,new kt.ColorTransform(1,1,1,2,0,0,0,-200));
	var dist = this.zmap.clone();
	dist.colorTransform(dist.rect,new kt.ColorTransform(0,0,0,1,255,255,255));
	dist.innerGlowBlack(8);
	this.hmap.multiply(dist);
	dist.dispose();
}
World.prototype.smooth = function(k) {
	var found = false;
	{
		var _g1 = 1, _g = 767;
		while(_g1 < _g) {
			var x = _g1++;
			var _g3 = 1, _g2 = 767;
			while(_g3 < _g2) {
				var y = _g3++;
				var addr = x + y * 768 << 2;
				var cur = kt.Mem.cur[addr >> 2];
				var other = 0;
				var sum = 0;
				var col;
				{
					var _g4 = -1;
					while(_g4 < 2) {
						var dx = _g4++;
						var _g5 = -1;
						while(_g5 < 2) {
							var dy = _g5++;
							col = kt.Mem.cur[addr + (dx + dy * 768 << 2) >> 2];
							if(col == cur) sum++;
							else other = col;
						}
					}
				}
				if(sum < k) {
					kt.Mem.cur[addr >> 2] = other;
					found = true;
				}
			}
		}
	}
	return found;
}
World.prototype.__class__ = World;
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
if(typeof _Generator=='undefined') _Generator = {}
_Generator.Kind = { __ename__ : ["_Generator","Kind"], __constructs__ : ["KSoilTree","KAutumnTree","KHighTree","KClouds","KSphereTree","KLargeTree","KSnowSapin","KJungle","KCaverns","KField","KSwamp","KSoilPeaks","KPilarPlain","KFlowerPlain","KSavana","KDesert","KFlying"] }
_Generator.Kind.KSoilTree = ["KSoilTree",0];
_Generator.Kind.KSoilTree.toString = $estr;
_Generator.Kind.KSoilTree.__enum__ = _Generator.Kind;
_Generator.Kind.KAutumnTree = ["KAutumnTree",1];
_Generator.Kind.KAutumnTree.toString = $estr;
_Generator.Kind.KAutumnTree.__enum__ = _Generator.Kind;
_Generator.Kind.KHighTree = ["KHighTree",2];
_Generator.Kind.KHighTree.toString = $estr;
_Generator.Kind.KHighTree.__enum__ = _Generator.Kind;
_Generator.Kind.KClouds = ["KClouds",3];
_Generator.Kind.KClouds.toString = $estr;
_Generator.Kind.KClouds.__enum__ = _Generator.Kind;
_Generator.Kind.KSphereTree = ["KSphereTree",4];
_Generator.Kind.KSphereTree.toString = $estr;
_Generator.Kind.KSphereTree.__enum__ = _Generator.Kind;
_Generator.Kind.KLargeTree = ["KLargeTree",5];
_Generator.Kind.KLargeTree.toString = $estr;
_Generator.Kind.KLargeTree.__enum__ = _Generator.Kind;
_Generator.Kind.KSnowSapin = ["KSnowSapin",6];
_Generator.Kind.KSnowSapin.toString = $estr;
_Generator.Kind.KSnowSapin.__enum__ = _Generator.Kind;
_Generator.Kind.KJungle = ["KJungle",7];
_Generator.Kind.KJungle.toString = $estr;
_Generator.Kind.KJungle.__enum__ = _Generator.Kind;
_Generator.Kind.KCaverns = ["KCaverns",8];
_Generator.Kind.KCaverns.toString = $estr;
_Generator.Kind.KCaverns.__enum__ = _Generator.Kind;
_Generator.Kind.KField = ["KField",9];
_Generator.Kind.KField.toString = $estr;
_Generator.Kind.KField.__enum__ = _Generator.Kind;
_Generator.Kind.KSwamp = ["KSwamp",10];
_Generator.Kind.KSwamp.toString = $estr;
_Generator.Kind.KSwamp.__enum__ = _Generator.Kind;
_Generator.Kind.KSoilPeaks = ["KSoilPeaks",11];
_Generator.Kind.KSoilPeaks.toString = $estr;
_Generator.Kind.KSoilPeaks.__enum__ = _Generator.Kind;
_Generator.Kind.KPilarPlain = ["KPilarPlain",12];
_Generator.Kind.KPilarPlain.toString = $estr;
_Generator.Kind.KPilarPlain.__enum__ = _Generator.Kind;
_Generator.Kind.KFlowerPlain = ["KFlowerPlain",13];
_Generator.Kind.KFlowerPlain.toString = $estr;
_Generator.Kind.KFlowerPlain.__enum__ = _Generator.Kind;
_Generator.Kind.KSavana = ["KSavana",14];
_Generator.Kind.KSavana.toString = $estr;
_Generator.Kind.KSavana.__enum__ = _Generator.Kind;
_Generator.Kind.KDesert = ["KDesert",15];
_Generator.Kind.KDesert.toString = $estr;
_Generator.Kind.KDesert.__enum__ = _Generator.Kind;
_Generator.Kind.KFlying = ["KFlying",16];
_Generator.Kind.KFlying.toString = $estr;
_Generator.Kind.KFlying.__enum__ = _Generator.Kind;
_Generator.Tables = function(g) { if( g === $_ ) return; {
	var kinds = Lambda.array(Lambda.map(Type.getEnumConstructs(_Generator.Kind),function(k) {
		return Type.createEnum(_Generator.Kind,k);
	}));
	var nkind = kinds.length;
	this.soils = new Array();
	{
		var _g = 0;
		while(_g < nkind) {
			var i = _g++;
			this.soils[i] = BlockKind.BFixed[1];
		}
	}
	this.lavas = kt.Vec.zeros(nkind);
	this.heights = kt.Vec.zeros(nkind);
	{
		var _g = 0;
		while(_g < nkind) {
			var i = _g++;
			this.heights[i] = 1.0;
		}
	}
	var probas = new Array();
	{
		var _g = 0;
		while(_g < nkind) {
			var i = _g++;
			probas[i] = 100;
		}
	}
	this.details = new Array();
	{
		var _g = 0;
		while(_g < kinds.length) {
			var k = kinds[_g];
			++_g;
			var fname = k[0];
			var fun = Reflect.field(g,fname) == null?null:$closure(g,fname);
			this.details.push(fun);
		}
	}
	{
		var _g = 0;
		while(_g < kinds.length) {
			var k = kinds[_g];
			++_g;
			this.init(k,probas);
		}
	}
	this.kmap = new Array();
	if(kinds[KtGen.FORCE] == null) KtGen.FORCE = null;
	{
		var _g = 0;
		while(_g < 16) {
			var dist = _g++;
			var i = 1;
			var pmap = new Array();
			this.kmap.push(pmap);
			var sum = 0;
			{
				var _g1 = 0;
				while(_g1 < probas.length) {
					var p = probas[_g1];
					++_g1;
					if(dist == 15 || p >= (16 - dist) * 100 / 16) sum += p;
				}
			}
			{
				var _g2 = 0, _g1 = Std["int"](probas.length);
				while(_g2 < _g1) {
					var idx = _g2++;
					var p = probas[idx];
					if(dist < 15 && p < (16 - dist) * 100 / 16) continue;
					var k = kinds[idx];
					if(KtGen.FORCE != null) k = kinds[KtGen.FORCE];
					i += Math.ceil(p * 65535 / sum);
					while(pmap.length < i) pmap.push(k);
				}
			}
		}
	}
	var gems = [BlockKind.BAmethyste,BlockKind.BSaphir,BlockKind.BSaphir,BlockKind.BRubis,BlockKind.BRubis,BlockKind.BRubis,BlockKind.BEmeraude,BlockKind.BEmeraude,BlockKind.BEmeraude,BlockKind.BGold,BlockKind.BDolpart];
	var rnd = new mt.Rand(12345);
	this.gmap = new Array();
	{
		var _g = 0;
		while(_g < 1023) {
			var i = _g++;
			if(((rnd.seed = rnd.seed * 16807 % 2147483647) & 1073741823) % 7 != 0) this.gmap[i] = 0;
			else {
				var bid = gems[((rnd.seed = rnd.seed * 16807 % 2147483647) & 1073741823) % gems.length][1];
				var proba = 30 + ((rnd.seed = rnd.seed * 16807 % 2147483647) & 1073741823) % 200;
				this.gmap[i] = bid | proba << 8;
			}
		}
	}
}}
_Generator.Tables.__name__ = ["_Generator","Tables"];
_Generator.Tables.tset = function(t,k,v) {
	t[k[1]] = v;
}
_Generator.Tables.prototype.soils = null;
_Generator.Tables.prototype.heights = null;
_Generator.Tables.prototype.kmap = null;
_Generator.Tables.prototype.lavas = null;
_Generator.Tables.prototype.details = null;
_Generator.Tables.prototype.gmap = null;
_Generator.Tables.prototype.init = function(k,probas) {
	var me = this;
	var soil = function(v) {
		me.soils[k[1]] = v[1];
	}
	var lava = function(v) {
		me.lavas[k[1]] = v[1];
	}
	var height = function(v) {
		me.heights[k[1]] = v;
	}
	var proba = function(v) {
		probas[k[1]] = v;
	}
	var $e = k;
	switch( $e[1] ) {
	case 0:
	{
		soil(BlockKind.BSoilTree);
		height(0.4);
	}break;
	case 1:
	{
		soil(BlockKind.BAutumnTree);
		height(0.2);
	}break;
	case 2:
	{
		soil(BlockKind.BHighTree);
		height(0.15);
	}break;
	case 3:
	{
		soil(BlockKind.BClouds);
		lava(BlockKind.BWater);
		height(1.5);
		proba(20);
	}break;
	case 4:
	{
		soil(BlockKind.BSphereTree);
		height(0.55);
		proba(70);
	}break;
	case 5:
	{
		soil(BlockKind.BLargeTree);
		height(0.35);
	}break;
	case 6:
	{
		soil(BlockKind.BSnowSapin);
		proba(30);
	}break;
	case 7:
	{
		soil(BlockKind.BJungle);
		height(0.4);
		proba(60);
	}break;
	case 8:
	{
		soil(BlockKind.BCaverns);
		proba(10);
	}break;
	case 9:
	{
		soil(BlockKind.BField);
		height(0.3);
	}break;
	case 10:
	{
		soil(BlockKind.BSwamp);
		height(0.1);
	}break;
	case 11:
	{
		soil(BlockKind.BSoilPeaks);
		height(1.8);
		lava(BlockKind.BLava);
		proba(40);
	}break;
	case 12:
	{
		soil(BlockKind.BPilarPlain);
		height(0.33);
		proba(16);
	}break;
	case 13:
	{
		soil(BlockKind.BFlowerPlain);
		height(0.15);
		proba(90);
	}break;
	case 14:
	{
		soil(BlockKind.BSavana);
		height(0.15);
		proba(65);
	}break;
	case 15:
	{
		soil(BlockKind.BDesert);
		height(0.3);
		proba(35);
	}break;
	case 16:
	{
		soil(BlockKind.BFlying);
		proba(5);
		height(0.3);
	}break;
	}
}
_Generator.Tables.prototype.__class__ = _Generator.Tables;
_Generator.Cursor = function(p) { if( p === $_ ) return; {
	null;
}}
_Generator.Cursor.__name__ = ["_Generator","Cursor"];
_Generator.Cursor.prototype.r = null;
_Generator.Cursor.prototype.x = null;
_Generator.Cursor.prototype.y = null;
_Generator.Cursor.prototype.z = null;
_Generator.Cursor.prototype.d1 = null;
_Generator.Cursor.prototype.d2 = null;
_Generator.Cursor.prototype.d3 = null;
_Generator.Cursor.prototype.rand = function(k) {
	return this.r.random(k);
}
_Generator.Cursor.prototype.p = function(k) {
	return this.r.random(k) == 0;
}
_Generator.Cursor.prototype.__class__ = _Generator.Cursor;
Generator = function(universe) { if( universe === $_ ) return; {
	this.t = kt.Vec.alloc(8388608);
	this.tables = new _Generator.Tables(this);
	this.u = universe;
}}
Generator.__name__ = ["Generator"];
Generator.tget = function(t,k) {
	return t[k[1]];
}
Generator.prototype.t = null;
Generator.prototype.tables = null;
Generator.prototype.cur = null;
Generator.prototype.cx = null;
Generator.prototype.cy = null;
Generator.prototype.u = null;
Generator.prototype.addr = function(x,y,z) {
	return x | y << 8 | z << 16;
}
Generator.prototype.outside = function(x,y,z) {
	return (x | y | z << 1) >>> 8 != 0;
}
Generator.prototype.set = function(x,y,z,b) {
	if(z > 0 && !((x | y | z + 2 << 1) >>> 8 != 0)) this.t[x | y << 8 | z << 16] = b;
}
Generator.prototype.oset = function(x,y,z,b) {
	return z > 0 && !((x | y | z + 2 << 1) >>> 8 != 0)?(function($this) {
		var $r;
		var a = x | y << 8 | z << 16;
		$r = $this.t[a] == null?(function($this) {
			var $r;
			$this.t[a] = b;
			$r = true;
			return $r;
		}($this)):false;
		return $r;
	}(this)):false;
}
Generator.prototype.get = function(x,y,z) {
	return this.t[x | y << 8 | z << 16];
}
Generator.prototype.has = function(x,y,z) {
	return !((x | y | z << 1) >>> 8 != 0) && this.t[x | y << 8 | z << 16] != null;
}
Generator.prototype.generate = function(cx,cy) {
	var world = new World(1234567 + this.u * 11);
	world.generate(cx,cy);
	this.cx = cx;
	this.cy = cy;
	var hmap = kt.Vec.alloc(102400);
	var hpos = 0;
	var water = BlockKind.BWater[1] | 256;
	{
		var _g1 = -32, _g = 288;
		while(_g1 < _g) {
			var y = _g1++;
			var _g3 = -32, _g2 = 288;
			while(_g3 < _g2) {
				var x = _g3++;
				var seed = world.zmap.getPixel(x + 256,y + 256) & 1048575;
				if(seed == 0) {
					hmap[hpos++] = water;
					continue;
				}
				var kind = this.tables.kmap[seed >> 16][seed & 65535];
				var gem = this.tables.gmap[seed % this.tables.gmap.length];
				var soil = this.tables.soils[kind[1]];
				var height = Std["int"]((world.hmap.getPixel(x + 256,y + 256) & 255) * this.tables.heights[kind[1]] / 2);
				var recall = false;
				while(height >= 126) {
					height -= 126;
					height = 126 - height - 1;
					recall = true;
				}
				if(recall && height < 123) {
					var lava = this.tables.lavas[kind[1]];
					if(lava != 0) {
						soil = lava;
						height = 123 - height;
						height = Std["int"](height * 0.5);
						height = 123 - height;
					}
				}
				if(height < 1) height = 1;
				hmap[hpos++] = gem << 16 | height + 1 << 8 | soil;
			}
		}
	}
	var t = this.t;
	var blocks = Generator.BKINDS;
	var rgem = new mt.Rand(0);
	{
		var _g1 = 0, _g = 256;
		while(_g1 < _g) {
			var y = _g1++;
			hpos = (y + 32) * 320 + 32;
			{
				var _g3 = 0, _g2 = 256;
				while(_g3 < _g2) {
					var x = _g3++;
					var code = hmap[hpos++];
					var soil = blocks[code & 255];
					var gem = code >>> 16;
					var h = code >> 8 & 255;
					var a = x | y << 8 | 0;
					while(h-- > 0) {
						if(gem == 0 || h == 0) t[a] = soil;
						else {
							rgem.initSeed((cx + x & 1048575) + (cy + y & 1048575) * 256 * 11);
							if(((rgem.seed = rgem.seed * 16807 % 2147483647) & 1073741823) % (gem >> 8) == 0) t[a] = blocks[gem & 255];
							else t[a] = soil;
						}
						a += 65536;
					}
				}
			}
		}
	}
	var dmap = new kt.Bmp(320,320);
	dmap.perlinNoise(64,64,1,0,false,true,7,false,[new kt.Point(cx - 32,cy - 32)]);
	this.cur = new _Generator.Cursor();
	this.cur.r = new mt.Rand(0);
	hpos = 0;
	{
		var _g1 = -32, _g = 288;
		while(_g1 < _g) {
			var y = _g1++;
			var _g3 = -32, _g2 = 288;
			while(_g3 < _g2) {
				var x = _g3++;
				var hpos1 = hpos++;
				var seed = world.zmap.getPixel(x + 256,y + 256) & 1048575;
				if(seed == 0) continue;
				var kind = this.tables.kmap[seed >> 16][seed & 65535];
				var details = this.tables.details[kind[1]];
				if(details == null) continue;
				var d = dmap.getPixel(x + 32,y + 32);
				this.cur.d1 = (d & 255) - 65;
				this.cur.d2 = (d >> 8 & 255) - 65;
				this.cur.d3 = (d >> 16 & 255) - 65;
				if(this.cur.d1 < 0) this.cur.d1 = 0;
				else if(this.cur.d1 > 127) this.cur.d1 = 127;
				if(this.cur.d2 < 0) this.cur.d2 = 0;
				else if(this.cur.d2 > 127) this.cur.d2 = 127;
				if(this.cur.d3 < 0) this.cur.d3 = 0;
				else if(this.cur.d3 > 127) this.cur.d3 = 127;
				this.cur.x = x;
				this.cur.y = y;
				this.cur.z = hmap[hpos1] >> 8 & 255;
				this.cur.r.initSeed((cx + x & 1048575) + (cy + y & 1048575) * 256 * 11);
				details();
			}
		}
	}
	rgem.initSeed((cx & 1048575) + (cy & 1048575) * 256 * 11);
	var chests = 4 + ((rgem.seed = rgem.seed * 16807 % 2147483647) & 1073741823) % 3;
	var retry = 1000;
	while(retry > 0 && chests > 0) {
		var x = ((rgem.seed = rgem.seed * 16807 % 2147483647) & 1073741823) % 256;
		var y = ((rgem.seed = rgem.seed * 16807 % 2147483647) & 1073741823) % 256;
		var pos = x + 32 + (y + 32) * 320;
		var h = hmap[pos] >> 8 & 255;
		if(h > 1 && this.oset(x,y,h,BlockKind.BChest)) {
			retry = 1000;
			chests--;
		}
		else retry--;
	}
	if(chests > 0) {
		var mx = cx >> 8;
		var my = cy >> 8;
		if(Math.sqrt(mx * mx + my * my) < 20) chests = 0;
		else chests = 1;
	}
	while(chests > 0) {
		var x = ((rgem.seed = rgem.seed * 16807 % 2147483647) & 1073741823) % 248 + 4;
		var y = ((rgem.seed = rgem.seed * 16807 % 2147483647) & 1073741823) % 248 + 4;
		var pos = x + 32 + (y + 32) * 320;
		var h = hmap[pos] >> 8 & 255;
		if(h > 1) continue;
		chests -= 2 + ((rgem.seed = rgem.seed * 16807 % 2147483647) & 1073741823) % 2;
		{
			var _g = -2;
			while(_g < 4) {
				var dx = _g++;
				var _g1 = -2;
				while(_g1 < 4) {
					var dy = _g1++;
					var _g2 = 1;
					while(_g2 < 4) {
						var h1 = _g2++;
						var center = dx >= -1 && dx <= 2 && dy >= -1 && dy <= 2;
						this.set(x + dx,y + dy,h1,center?h1 == 3?BlockKind.BWater:BlockKind.BChest:BlockKind.BInvisible);
					}
				}
			}
		}
	}
	var dolparts = 2 + ((rgem.seed = rgem.seed * 16807 % 2147483647) & 1073741823) % 8;
	var retry1 = 10000;
	while(retry1 > 0 && dolparts > 0) {
		var x = ((rgem.seed = rgem.seed * 16807 % 2147483647) & 1073741823) % 254 + 1;
		var y = ((rgem.seed = rgem.seed * 16807 % 2147483647) & 1073741823) % 254 + 1;
		var pos = x + 32 + (y + 32) * 320;
		var h = hmap[pos] >> 8 & 255;
		if(h > 1 && this.oset(x,y,h,BlockKind.BDolpart)) {
			this.oset(x,y,h + 1,BlockKind.BDolpart);
			this.oset(x,y,h + 2,BlockKind.BDolpart);
			retry1 = 10000;
			dolparts--;
		}
		else retry1--;
	}
	{
		var _g1 = 0, _g = 256;
		while(_g1 < _g) {
			var x = _g1++;
			var _g3 = 0, _g2 = 256;
			while(_g3 < _g2) {
				var y = _g3++;
				t[x | y << 8 | 0] = BlockKind.BWater;
			}
		}
	}
	dmap.dispose();
	world.dispose();
	return t;
}
Generator.prototype.generateEmpty = function() {
	{
		var _g1 = 0, _g = 256;
		while(_g1 < _g) {
			var x = _g1++;
			var _g3 = 0, _g2 = 256;
			while(_g3 < _g2) {
				var y = _g3++;
				this.t[x | y << 8 | 0] = BlockKind.BWater;
			}
		}
	}
	return this.t;
}
Generator.prototype.grid = function(g) {
	return (this.cur.x + this.cx & 16777215) % g == 0 && (this.cur.y + this.cy & 16777215) % g == 1;
}
Generator.prototype.KSoilTree = function() {
	if(!this.grid(2) || !(this.cur.r.random(10) == 0)) return;
	this.genClassicTree(3,5,BlockKind.BSoilTree1,BlockKind.BSoilTree2);
}
Generator.prototype.KAutumnTree = function() {
	if((this.cur.d1 * this.cur.d2 & 7) == 0) this.set(this.cur.x,this.cur.y,this.cur.z - 1,BlockKind.BAutumnTree2);
	if(!this.grid(3) || !(this.cur.r.random(7) == 0)) return;
	this.genClassicTree(4,7,BlockKind.BAutumnTree1,BlockKind.BAutumnTree2);
}
Generator.prototype.KHighTree = function() {
	if((this.cur.x + this.cx + this.cur.y + this.cy & 7) != 0 || !(this.cur.r.random(3) == 0)) return;
	{
		var _g = -2;
		while(_g < 3) {
			var dx = _g++;
			var _g1 = -2;
			while(_g1 < 3) {
				var dy = _g1++;
				if(dx * dx + dy * dy < 8) if(this.has(this.cur.x + dx,this.cur.y + dy,this.cur.z - 1)) this.set(this.cur.x + dx,this.cur.y + dy,this.cur.z - 1,BlockKind.BHighTree3);
			}
		}
	}
	this.genRTree(10 + this.cur.r.random(7),BlockKind.BHighTree1,BlockKind.BHighTree2);
}
Generator.prototype.KClouds = function() {
	if((this.cur.x + this.cx + this.cur.y + this.cy & 7) != 0 || !(this.cur.r.random(40) == 0)) return;
	var z = this.cur.z + 12 + this.cur.r.random(10);
	var size = 3 + this.cur.r.random(4);
	var ray = size * size;
	if(z + size >= 125) z = 125 - size;
	{
		var _g1 = -size, _g = size + 1;
		while(_g1 < _g) {
			var dx = _g1++;
			var _g3 = -size, _g2 = size + 1;
			while(_g3 < _g2) {
				var dy = _g3++;
				var _g5 = -size, _g4 = size + 1;
				while(_g5 < _g4) {
					var dz = _g5++;
					var dist = dx * dx + dy * dy + dz * dz;
					if(dist < ray) {
						if(dist <= ray >> 1) this.oset(this.cur.x + dx,this.cur.y + dy,z + dz,BlockKind.BClouds1);
						else this.oset(this.cur.x + dx,this.cur.y + dy,z + dz,BlockKind.BClouds2);
					}
				}
			}
		}
	}
}
Generator.prototype.KSphereTree = function() {
	if((this.cur.x + this.cx + this.cur.y + this.cy & 7) != 0 || !(this.cur.r.random(10) == 0)) return;
	var size = 3 + this.cur.r.random(4);
	{
		var _g1 = -size, _g = size + 1;
		while(_g1 < _g) {
			var dx = _g1++;
			var _g3 = -size, _g2 = size + 1;
			while(_g3 < _g2) {
				var dy = _g3++;
				var _g5 = -size, _g4 = size + 1;
				while(_g5 < _g4) {
					var dz = _g5++;
					if(dx * dx + dy * dy + dz * dz < size * size) this.oset(this.cur.x + dx,this.cur.y + dy,this.cur.z + dz,BlockKind.BSphereTree1);
				}
			}
		}
	}
}
Generator.prototype.KLargeTree = function() {
	if((this.cur.x + this.cx + this.cur.y + this.cy & 7) != 0 || !(this.cur.r.random(80) == 0)) return;
	var size = 4;
	var ox = this.cur.x, oy = this.cur.y;
	{
		var _g1 = -size, _g = size + 1;
		while(_g1 < _g) {
			var dx = _g1++;
			var _g3 = -size, _g2 = size + 1;
			while(_g3 < _g2) {
				var dy = _g3++;
				if(dx * dx + dy * dy < size * size) {
					this.cur.x = ox + dx;
					this.cur.y = oy + dy;
					this.genRTree(8 + this.cur.r.random(15),BlockKind.BLargeTree1,BlockKind.BLargeTree2);
					var dz = 0;
					{
						var _g4 = 0;
						while(_g4 < 20) {
							var k = _g4++;
							this.oset(this.cur.x,this.cur.y,this.cur.z + dz - 1,BlockKind.BLargeTree1);
							if(this.cur.r.random(30) == 0 && dz > -3) dz--;
							if(this.cur.r.random(30) == 0 && dz < 1) dz++;
							if(this.cur.r.random(5) == 0) this.cur.x++;
							if(this.cur.r.random(5) == 0) this.cur.x--;
							if(this.cur.r.random(5) == 0) this.cur.y++;
							if(this.cur.r.random(5) == 0) this.cur.y--;
						}
					}
					dz += 8 + this.cur.r.random(15);
					if(this.has(this.cur.x,this.cur.y,this.cur.z + dz) && this.t[this.cur.x | this.cur.y << 8 | this.cur.z + dz << 16] == BlockKind.BLargeTree2) this.set(this.cur.x,this.cur.y,this.cur.z + dz,BlockKind.BFruit);
				}
			}
		}
	}
}
Generator.prototype.KSnowSapin = function() {
	if((this.cur.x + this.cx + this.cur.y + this.cy & 7) != 0 || !(this.cur.r.random(10) == 0)) return;
	this.set(this.cur.x,this.cur.y,this.cur.z++,BlockKind.BSnowSapin1);
	this.set(this.cur.x,this.cur.y,this.cur.z++,BlockKind.BSnowSapin1);
	var size = 2 + this.cur.r.random(3);
	var k = 0;
	while(size > 0) {
		{
			var _g1 = -size, _g = size + 1;
			while(_g1 < _g) {
				var dx = _g1++;
				var _g3 = -size, _g2 = size + 1;
				while(_g3 < _g2) {
					var dy = _g3++;
					if(dx * dx + dy * dy < size * size) this.set(this.cur.x + dx,this.cur.y + dy,this.cur.z,BlockKind.BSnowSapin2);
				}
			}
		}
		this.cur.z++;
		if(k > 0 && this.cur.r.random(4 - k) == 0) {
			k = 0;
			size--;
		}
		else k++;
	}
}
Generator.prototype.KJungle = function() {
	if((this.cur.x + this.cx + this.cur.y + this.cy & 7) != 0 || !(this.cur.r.random(2) == 0)) return;
	var x = this.cur.x, y = this.cur.y, z = this.cur.z;
	var b = (function($this) {
		var $r;
		switch($this.cur.r.random(9)) {
		case 0:case 1:{
			$r = BlockKind.BJungle1;
		}break;
		case 2:case 3:{
			$r = BlockKind.BJungle2;
		}break;
		default:{
			$r = BlockKind.BJungle3;
		}break;
		}
		return $r;
	}(this));
	{
		var _g1 = 0, _g = 5 + this.cur.r.random(50);
		while(_g1 < _g) {
			var i = _g1++;
			if(this.cur.r.random(3) == 0) z++;
			if(this.cur.r.random(30) == 0) z--;
			if(this.cur.r.random(5) == 0) x++;
			if(this.cur.r.random(5) == 0) x--;
			if(this.cur.r.random(5) == 0) y++;
			if(this.cur.r.random(5) == 0) y--;
			this.oset(x,y,z,b);
		}
	}
	{
		var _g = 0;
		while(_g < 50) {
			var i = _g++;
			if(this.cur.r.random(5) == 0) x++;
			if(this.cur.r.random(5) == 0) x--;
			if(this.cur.r.random(5) == 0) y++;
			if(this.cur.r.random(5) == 0) y--;
			this.oset(x,y,z,b);
		}
	}
	if(!(this.cur.r.random(10) == 0)) return;
	x = this.cur.x;
	y = this.cur.y;
	z = this.cur.z + 15;
	{
		var _g = 0;
		while(_g < 10) {
			var i = _g++;
			if(this.has(x,y,--z)) {
				var dx = 0, dy = 0;
				switch(this.cur.r.random(4)) {
				case 0:{
					dx = 1;
				}break;
				case 1:{
					dx = -1;
				}break;
				case 2:{
					dy = 1;
				}break;
				default:{
					dy = -1;
				}break;
				}
				this.set(x + dx,y + dy,z,BlockKind.BKoala);
				this.set(x - dx,y - dy,z,BlockKind.BKoala);
				x += dy;
				y += dx;
				if(z > 0 && !((x | y | z + 2 << 1) >>> 8 != 0)) this.t[x | y << 8 | z << 16] = BlockKind.BKoala;
				this.set(x,y,z + 1,BlockKind.BKoala);
				return;
			}
		}
	}
}
Generator.prototype.KCaverns = function() {
	if((this.cur.d1 + this.cur.d2 & 16) != 0) return;
	var z = this.cur.z >> 2;
	if(z == 0) {
		this.set(this.cur.x,this.cur.y,z++,BlockKind.BCaverns);
		this.set(this.cur.x,this.cur.y,z++,BlockKind.BCaverns);
		this.set(this.cur.x,this.cur.y,z++,BlockKind.BCaverns);
		this.set(this.cur.x,this.cur.y,z++,BlockKind.BCaverns1);
	}
	else {
		this.set(this.cur.x,this.cur.y,z++,BlockKind.BCaverns1);
		this.set(this.cur.x,this.cur.y,z++,null);
		this.set(this.cur.x,this.cur.y,z++,null);
		this.set(this.cur.x,this.cur.y,z++,null);
		if(this.has(this.cur.x,this.cur.y,z)) {
			this.set(this.cur.x,this.cur.y,z,BlockKind.BCaverns1);
			if((this.cur.x + this.cx + this.cur.y + this.cy & 7) != 0 || !(this.cur.r.random(10) == 0)) return;
			this.set(this.cur.x,this.cur.y,--z,BlockKind.BCaverns2);
			this.set(this.cur.x,this.cur.y,--z,BlockKind.BCaverns2);
			this.set(this.cur.x,this.cur.y,--z,BlockKind.BCaverns2);
		}
	}
}
Generator.prototype.KField = function() {
	if(this.cur.d1 > 115 || this.cur.d2 > 115) {
		if(this.cur.d1 > 120 || this.cur.d2 > 120) this.set(this.cur.x,this.cur.y,this.cur.z,BlockKind.BField1);
	}
	else if((this.cur.d1 * this.cur.d2 & 8) == 0) this.set(this.cur.x,this.cur.y,this.cur.z,BlockKind.BField2);
}
Generator.prototype.KSwamp = function() {
	if((this.cur.d1 + this.cur.d2 & 16) == 0) this.set(this.cur.x,this.cur.y,this.cur.z - 1,BlockKind.BSwamp3);
	if(this.cur.r.random(31) == 0) this.genRTree(3 + this.cur.r.random(4),BlockKind.BSwamp1,BlockKind.BSwamp2);
}
Generator.prototype.KSoilPeaks = function() {
	if((this.cur.d1 + this.cur.d2 & 8) == 0) this.set(this.cur.x,this.cur.y,this.cur.z,BlockKind.BSoilPeaks1);
}
Generator.prototype.KPilarPlain = function() {
	if((this.cur.d3 & 15) >= 12) this.set(this.cur.x,this.cur.y,this.cur.z - 1,BlockKind.BPilarPlain1);
	else if((this.cur.d3 & 15) <= 3 && this.cur.r.random(101) == 0) {
		var size = 9 + this.cur.r.random(9);
		{
			var _g = 0;
			while(_g < size) {
				var z = _g++;
				this.set(this.cur.x,this.cur.y,this.cur.z + z,BlockKind.BPilarPlain2);
				if((z & 1) == 1) {
					if(this.cur.r.random(5) == 0) this.set(this.cur.x + 1,this.cur.y,this.cur.z + z,BlockKind.BPilarPlain2);
					if(this.cur.r.random(5) == 0) this.set(this.cur.x - 1,this.cur.y,this.cur.z + z,BlockKind.BPilarPlain2);
					if(this.cur.r.random(5) == 0) this.set(this.cur.x,this.cur.y - 1,this.cur.z + z,BlockKind.BPilarPlain2);
					if(this.cur.r.random(5) == 0) this.set(this.cur.x,this.cur.y + 1,this.cur.z + z,BlockKind.BPilarPlain2);
				}
			}
		}
	}
}
Generator.prototype.KFlowerPlain = function() {
	if(this.cur.r.random(11) == 0) this.set(this.cur.x,this.cur.y,this.cur.z - 1,BlockKind.BFlowerPlain1);
	else if(this.cur.r.random(101) == 0) this.set(this.cur.x,this.cur.y,this.cur.z - 1,BlockKind.BFlowerPlain2);
	else if(this.cur.r.random(2001) == 0 && this.has(this.cur.x - 2,this.cur.y,this.cur.z - 1)) {
		{
			var _g = 0;
			while(_g < 5) {
				var z = _g++;
				this.set(this.cur.x,this.cur.y,this.cur.z + z,BlockKind.BFlowerPlain3);
				this.set(this.cur.x - 2,this.cur.y,this.cur.z + z,BlockKind.BFlowerPlain3);
			}
		}
		this.set(this.cur.x - 1,this.cur.y,this.cur.z + 4,BlockKind.BFlowerPlain3);
	}
}
Generator.prototype.KSavana = function() {
	if(!this.grid(5) || !(this.cur.r.random(11) == 0)) {
		if((this.cur.x + this.cx + this.cur.y + this.cy & 3) == 0 && this.cur.d1 % 20 == 1) this.set(this.cur.x,this.cur.y,this.cur.z,BlockKind.BSavana1);
		return;
	}
	var dx, dy;
	if(this.cur.r.random(2) == 0) {
		dx = -1;
		dy = 0;
	}
	else {
		dx = 0;
		dy = -1;
	}
	var x = this.cur.x, y = this.cur.y, z = this.cur.z;
	if(this.cur.r.random(3) == 0) {
		if(this.has(x + dx * 2,y + dy * 2,z - 1)) {
			if(z > 0 && !((x | y | z + 2 << 1) >>> 8 != 0)) this.t[x | y << 8 | z << 16] = BlockKind.BSavana2;
			this.set(x + dx * 2,y + dy * 2,z,BlockKind.BSavana2);
			this.set(x,y,z + 1,BlockKind.BSavana2);
			this.set(x + dx,y + dy,z + 1,BlockKind.BSavana2);
			this.set(x + dx * 2,y + dy * 2,z + 1,BlockKind.BSavana2);
			this.set(x,y,z + 2,BlockKind.BSavana2);
			this.set(x - dx,y - dy,z + 2,BlockKind.BSavana2);
		}
	}
	else if(this.cur.r.random(13) == 0) {
		if(this.has(x + dx * 2,y + dy * 2,z - 1) && this.has(x + dy,y + dx,z - 1) && this.has(x + dx * 2 + dy,y + dy * 2 + dx,z - 1)) {
			if(z > 0 && !((x | y | z + 2 << 1) >>> 8 != 0)) this.t[x | y << 8 | z << 16] = BlockKind.BSavana3;
			this.set(x + dy,y + dx,z,BlockKind.BSavana3);
			this.set(x + dx * 2,y + dy * 2,z,BlockKind.BSavana3);
			this.set(x + dx * 2 + dy,y + dy * 2 + dx,z,BlockKind.BSavana3);
			{
				var _g = 0;
				while(_g < 3) {
					var k = _g++;
					z++;
					{
						var _g1 = -1;
						while(_g1 < 4) {
							var mx = _g1++;
							var _g2 = -1;
							while(_g2 < 3) {
								var my = _g2++;
								this.set(x + mx * dx + my * dy,y + mx * dy + my * dx,z,BlockKind.BSavana3);
							}
						}
					}
				}
			}
			{
				var _g = 0;
				while(_g < 2) {
					var k = _g++;
					this.set(x + dx * 4,y + dy * 4,z,BlockKind.BSavana3);
					this.set(x + dx * 4 + dy,y + dy * 4 + dx,z,BlockKind.BSavana3);
					this.set(x + dx * 5,y + dy * 5,z,BlockKind.BSavana3);
					this.set(x + dx * 5 + dy,y + dy * 5 + dx,z,BlockKind.BSavana3);
					z--;
				}
			}
			this.set(x + dx * 5,y + dy * 5,z,BlockKind.BSavana3);
			this.set(x + dx * 5 + dy,y + dy * 5 + dx,z,BlockKind.BSavana3);
		}
	}
}
Generator.prototype.KDesert = function() {
	if((this.cur.x + this.cx + this.cur.y + this.cy & 7) != 0 || !(this.cur.r.random(19) == 0)) return;
	{
		var _g1 = 0, _g = 2 + this.cur.r.random(3);
		while(_g1 < _g) {
			var z = _g1++;
			this.set(this.cur.x,this.cur.y,this.cur.z++,BlockKind.BDesert1);
		}
	}
	this.cur.z--;
	if(this.cur.r.random(2) == 0) {
		{
			var _g = 0;
			while(_g < 2) {
				var z = _g++;
				this.set(this.cur.x - 1,this.cur.y,this.cur.z + z,BlockKind.BDesert1);
			}
		}
		if(this.cur.r.random(2) == 0) {
			var _g = 0;
			while(_g < 2) {
				var z = _g++;
				this.set(this.cur.x + 1,this.cur.y,this.cur.z + z,BlockKind.BDesert1);
			}
		}
	}
	else if(this.cur.r.random(2) == 0) {
		{
			var _g = 0;
			while(_g < 2) {
				var z = _g++;
				this.set(this.cur.x,this.cur.y - 1,this.cur.z + z,BlockKind.BDesert1);
			}
		}
		if(this.cur.r.random(2) == 0) {
			var _g = 0;
			while(_g < 2) {
				var z = _g++;
				this.set(this.cur.x,this.cur.y + 1,this.cur.z + z,BlockKind.BDesert1);
			}
		}
	}
}
Generator.prototype.KFlying = function() {
	var blocks = new Array();
	while(true) {
		var z = blocks.length + 1;
		if(!this.has(this.cur.x,this.cur.y,z)) break;
		blocks.push(this.t[this.cur.x | this.cur.y << 8 | z << 16]);
		this.set(this.cur.x,this.cur.y,z,null);
	}
	this.cur.z = 126 - (blocks.length * 3 >> 1);
	{
		var _g = 0;
		while(_g < blocks.length) {
			var b = blocks[_g];
			++_g;
			this.set(this.cur.x,this.cur.y,this.cur.z++,b);
		}
	}
	if((this.cur.x + this.cx + this.cur.y + this.cy & 7) != 0 || !(this.cur.r.random(17) == 0)) return;
	{
		var _g1 = 0, _g = 2 + this.cur.r.random(3);
		while(_g1 < _g) {
			var z = _g1++;
			this.set(this.cur.x,this.cur.y,this.cur.z++,BlockKind.BFlying1);
		}
	}
	this.cur.z--;
	{
		var _g = 1;
		while(_g < 3) {
			var d = _g++;
			this.set(this.cur.x + d,this.cur.y,this.cur.z,BlockKind.BFlying2);
			this.set(this.cur.x - d,this.cur.y,this.cur.z,BlockKind.BFlying2);
			this.set(this.cur.x,this.cur.y + d,this.cur.z,BlockKind.BFlying2);
			this.set(this.cur.x,this.cur.y - d,this.cur.z,BlockKind.BFlying2);
		}
	}
}
Generator.prototype.genClassicTree = function(size,size2,wood,leaves) {
	size += this.cur.r.random(size2);
	{
		var _g = 0;
		while(_g < size) {
			var k = _g++;
			this.set(this.cur.x,this.cur.y,this.cur.z++,wood);
		}
	}
	var l = size >> 1;
	var repeat = 4;
	while(l >= 0) {
		{
			var _g1 = -l, _g = l + 1;
			while(_g1 < _g) {
				var dx = _g1++;
				var _g3 = -l, _g2 = l + 1;
				while(_g3 < _g2) {
					var dy = _g3++;
					this.oset(this.cur.x + dx,this.cur.y + dy,this.cur.z,leaves);
				}
			}
		}
		this.cur.z++;
		if(repeat == 0 || this.cur.r.random(2) == 0) {
			repeat = 4;
			l--;
		}
		else repeat--;
	}
}
Generator.prototype.genRTree = function(size,tree,leaves) {
	if(size + this.cur.z >= 125) {
		var s2 = 125 - this.cur.z;
		if(s2 < Std["int"](size / 3)) return;
		size = s2;
	}
	if(this.cur.r.random(3) == 0) {
		var dz = 0;
		while(this.oset(this.cur.x + 1,this.cur.y,this.cur.z - dz,tree)) dz++;
	}
	if(this.cur.r.random(3) == 0) {
		var dz = 0;
		while(this.oset(this.cur.x - 1,this.cur.y,this.cur.z - dz,tree)) dz++;
	}
	if(this.cur.r.random(3) == 0) {
		var dz = 0;
		while(this.oset(this.cur.x,this.cur.y - 1,this.cur.z - dz,tree)) dz++;
	}
	if(this.cur.r.random(3) == 0) {
		var dz = 0;
		while(this.oset(this.cur.x,this.cur.y + 1,this.cur.z - dz,tree)) dz++;
	}
	{
		var _g = 0;
		while(_g < size) {
			var dz = _g++;
			this.set(this.cur.x,this.cur.y,this.cur.z + dz,tree);
		}
	}
	var dz = size - 1;
	{
		var _g = 0;
		while(_g < 10) {
			var i = _g++;
			var dx = 0, dy = 0;
			{
				var _g1 = 0;
				while(_g1 < 20) {
					var k = _g1++;
					this.oset(this.cur.x + dx,this.cur.y + dy,this.cur.z + dz,leaves);
					switch(this.cur.r.random(5)) {
					case 0:{
						dx++;
					}break;
					case 1:{
						dy++;
					}break;
					case 2:{
						dx--;
					}break;
					case 3:{
						dy--;
					}break;
					case 5:{
						if(this.cur.r.random(7) == 0) dz--;
						else if(this.cur.r.random(7) == 0) dz++;
					}break;
					}
				}
			}
		}
	}
}
Generator.prototype.__class__ = Generator;
kt.Bmp = function(w,h,transparent,fill) { if( w === $_ ) return; {
	if(fill == null) fill = -1;
	if(transparent == null) transparent = true;
	this.width = w;
	this.height = h;
	this.transparent = transparent;
	if(!transparent) fill |= -16777216;
	if(fill >>> 24 == 0) fill = 0;
	this.data = new Array();
	var n = w * h;
	{
		var _g = 0;
		while(_g < n) {
			var i = _g++;
			this.data.push(fill);
		}
	}
	this.rect = new kt.Rect(0,0,w,h);
}}
kt.Bmp.__name__ = ["kt","Bmp"];
kt.Bmp.clamp = function(v) {
	var i = Std["int"](v);
	return i < 0?0:i > 255?255:i;
}
kt.Bmp.boxH = function(a,w,h,r) {
	var o = new Array();
	var n = r * 2 + 1;
	{
		var _g = 0;
		while(_g < h) {
			var y = _g++;
			var base = y * w;
			var s = 0.0;
			{
				var _g2 = -r, _g1 = r + 1;
				while(_g2 < _g1) {
					var x = _g2++;
					if(x >= 0 && x < w) s += a[base + x];
				}
			}
			{
				var _g1 = 0;
				while(_g1 < w) {
					var x = _g1++;
					o[base + x] = s / n;
					var xo = x - r, xi = x + r + 1;
					if(xo >= 0) s -= a[base + xo];
					if(xi < w) s += a[base + xi];
				}
			}
		}
	}
	return o;
}
kt.Bmp.boxV = function(a,w,h,r) {
	var o = new Array();
	o.length = a.length;
	var n = r * 2 + 1;
	{
		var _g = 0;
		while(_g < w) {
			var x = _g++;
			var s = 0.0;
			{
				var _g2 = -r, _g1 = r + 1;
				while(_g2 < _g1) {
					var y = _g2++;
					if(y >= 0 && y < h) s += a[x + y * w];
				}
			}
			{
				var _g1 = 0;
				while(_g1 < h) {
					var y = _g1++;
					o[x + y * w] = s / n;
					var yo = y - r, yi = y + r + 1;
					if(yo >= 0) s -= a[x + yo * w];
					if(yi < h) s += a[x + yi * w];
				}
			}
		}
	}
	return o;
}
kt.Bmp.setupSeed = function(seed) {
	if(seed <= 0) seed = -kt.Bmp.fmod(seed,2147483647.0 - 1) + 1;
	if(seed > 2147483647.0 - 1) seed = 2147483647.0 - 1;
	return seed;
}
kt.Bmp.fmod = function(a,b) {
	return a - b * (a < 0?Math.ceil(a / b):Math.floor(a / b));
}
kt.Bmp.idiv = function(a,b) {
	return a < 0?Math.ceil(a / b):Math.floor(a / b);
}
kt.Bmp.random = function(seed) {
	var r = 16807.0 * (seed - 127773.0 * (seed < 0?Math.ceil(seed / 127773.0):Math.floor(seed / 127773.0))) - 2836.0 * (seed < 0?Math.ceil(seed / 127773.0):Math.floor(seed / 127773.0));
	if(r <= 0) r += 2147483647.0;
	return r;
}
kt.Bmp.scurve = function(t) {
	return t * t * (3. - 2. * t);
}
kt.Bmp.lerp = function(t,a,b) {
	return a + t * (b - a);
}
kt.Bmp.prototype.width = null;
kt.Bmp.prototype.height = null;
kt.Bmp.prototype.transparent = null;
kt.Bmp.prototype.data = null;
kt.Bmp.prototype.rect = null;
kt.Bmp.prototype.lastFill = null;
kt.Bmp.prototype.lastFillColor = null;
kt.Bmp.prototype.dispose = function() {
	this.data = null;
}
kt.Bmp.prototype.lock = function() {
	null;
}
kt.Bmp.prototype.unlock = function() {
	null;
}
kt.Bmp.prototype.clone = function() {
	var b = new kt.Bmp(this.width,this.height,this.transparent,0);
	b.data = this.data.copy();
	return b;
}
kt.Bmp.prototype.getPixel32 = function(x,y) {
	return x < 0 || y < 0 || x >= this.width || y >= this.height?0:this.data[x + y * this.width];
}
kt.Bmp.prototype.getPixel = function(x,y) {
	return (x < 0 || y < 0 || x >= this.width || y >= this.height?0:this.data[x + y * this.width]) & 16777215;
}
kt.Bmp.prototype.setPixel32 = function(x,y,c) {
	if(x >= 0 && y >= 0 && x < this.width && y < this.height) {
		if(!this.transparent) c |= -16777216;
		else if(c >>> 24 == 0) c = 0;
		this.data[x + y * this.width] = c;
	}
}
kt.Bmp.prototype.getVector = function(r) {
	return this.data.copy();
}
kt.Bmp.prototype.setVector = function(r,v) {
	var _g1 = 0, _g = this.data.length;
	while(_g1 < _g) {
		var i = _g1++;
		var c = v[i];
		if(!this.transparent) c |= -16777216;
		else if(c >>> 24 == 0) c = 0;
		this.data[i] = c;
	}
}
kt.Bmp.prototype.threshold = function(src,r,p,op,t,color,mask,copySource) {
	var tm = t & mask;
	{
		var _g1 = 0, _g = this.data.length;
		while(_g1 < _g) {
			var i = _g1++;
			if((src.data[i] & mask) > tm) this.data[i] = color;
		}
	}
	return 0;
}
kt.Bmp.prototype.floodFill = function(x,y,color) {
	if(!this.transparent) color |= -16777216;
	else if(color >>> 24 == 0) color = 0;
	var w = this.width, h = this.height, d = this.data;
	var target = d[x + y * w];
	var minX = x, maxX = x, minY = y, maxY = y;
	if(target != color) {
		var stack = [x + y * w];
		d[x + y * w] = color;
		while(stack.length > 0) {
			var a = stack.pop();
			var px = a % w, py = Std["int"](a / w);
			if(px < minX) minX = px;
			if(px > maxX) maxX = px;
			if(py < minY) minY = py;
			if(py > maxY) maxY = py;
			if(px > 0 && d[a - 1] == target) {
				d[a - 1] = color;
				stack.push(a - 1);
			}
			if(px < w - 1 && d[a + 1] == target) {
				d[a + 1] = color;
				stack.push(a + 1);
			}
			if(py > 0 && d[a - w] == target) {
				d[a - w] = color;
				stack.push(a - w);
			}
			if(py < h - 1 && d[a + w] == target) {
				d[a + w] = color;
				stack.push(a + w);
			}
		}
	}
	this.lastFill = new kt.Rect(minX,minY,maxX - minX + 1,maxY - minY + 1);
	this.lastFillColor = color;
}
kt.Bmp.prototype.getColorBoundsRect = function(mask,color,findColor) {
	if(this.lastFill != null && this.lastFillColor == color && mask == -1) return this.lastFill;
	var minX = this.width, minY = this.height, maxX = -1, maxY = -1;
	{
		var _g1 = 0, _g = this.height;
		while(_g1 < _g) {
			var y = _g1++;
			var _g3 = 0, _g2 = this.width;
			while(_g3 < _g2) {
				var x = _g3++;
				if((this.data[x + y * this.width] & mask) == (color & mask)) {
					if(x < minX) minX = x;
					if(x > maxX) maxX = x;
					if(y < minY) minY = y;
					if(y > maxY) maxY = y;
				}
			}
		}
	}
	return maxX < 0?new kt.Rect():new kt.Rect(minX,minY,maxX - minX + 1,maxY - minY + 1);
}
kt.Bmp.prototype.colorTransform = function(r,ct) {
	var _g1 = 0, _g = this.data.length;
	while(_g1 < _g) {
		var i = _g1++;
		var c = this.data[i];
		var a = kt.Bmp.clamp((c >>> 24) * ct.am + ct.ao);
		if(a == 0) {
			this.data[i] = 0;
			continue;
		}
		var rr = kt.Bmp.clamp((c >> 16 & 255) * ct.rm + ct.ro);
		var g = kt.Bmp.clamp((c >> 8 & 255) * ct.gm + ct.go);
		var b = kt.Bmp.clamp((c & 255) * ct.bm + ct.bo);
		this.data[i] = a << 24 | rr << 16 | g << 8 | b;
	}
}
kt.Bmp.prototype.innerGlowBlack = function(blur) {
	var w = this.width, h = this.height;
	var a = new Array();
	{
		var _g1 = 0, _g = this.data.length;
		while(_g1 < _g) {
			var i = _g1++;
			a.push((this.data[i] >>> 24) / 255.0);
		}
	}
	var r = blur >> 1;
	{
		var _g = 0;
		while(_g < 3) {
			var pass = _g++;
			a = kt.Bmp.boxH(a,w,h,r);
			a = kt.Bmp.boxV(a,w,h,r);
		}
	}
	{
		var _g1 = 0, _g = this.data.length;
		while(_g1 < _g) {
			var i = _g1++;
			var c = this.data[i];
			if(c >>> 24 == 0) continue;
			var m = a[i];
			if(m > 1) m = 1;
			var v = kt.Bmp.clamp(m * 255 + 0.5);
			this.data[i] = c & -16777216 | v << 16 | v << 8 | v;
		}
	}
}
kt.Bmp.prototype.multiply = function(src) {
	var _g1 = 0, _g = this.data.length;
	while(_g1 < _g) {
		var i = _g1++;
		var s = src.data[i];
		var sa = s >>> 24;
		if(sa == 0) continue;
		var c = this.data[i];
		var r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255;
		var r2 = Std["int"](r * (s >> 16 & 255) / 255), g2 = Std["int"](g * (s >> 8 & 255) / 255), b2 = Std["int"](b * (s & 255) / 255);
		r = Std["int"](r + (r2 - r) * sa / 255);
		g = Std["int"](g + (g2 - g) * sa / 255);
		b = Std["int"](b + (b2 - b) * sa / 255);
		this.data[i] = c & -16777216 | r << 16 | g << 8 | b;
	}
}
kt.Bmp.prototype.lattice = null;
kt.Bmp.prototype.grad = null;
kt.Bmp.prototype.initTurbulence = function(s) {
	var seed = kt.Bmp.setupSeed(s);
	this.lattice = [];
	this.grad = [];
	{
		var _g = 0;
		while(_g < 4) {
			var k = _g++;
			var g = [];
			{
				var _g1 = 0;
				while(_g1 < 256) {
					var i = _g1++;
					this.lattice[i] = i;
					{
						var _g2 = 0;
						while(_g2 < 2) {
							var j = _g2++;
							seed = kt.Bmp.random(seed);
							g[i * 2 + j] = (seed - 512 * (seed < 0?Math.ceil(seed / 512):Math.floor(seed / 512)) - 256) / 256;
						}
					}
					var n = Math.sqrt(g[i * 2] * g[i * 2] + g[i * 2 + 1] * g[i * 2 + 1]);
					g[i * 2] /= n;
					g[i * 2 + 1] /= n;
				}
			}
			this.grad.push(g);
		}
	}
	var i = 255;
	while(i >= 1) {
		var k = this.lattice[i];
		seed = kt.Bmp.random(seed);
		var j = Std["int"](seed - 256 * (seed < 0?Math.ceil(seed / 256):Math.floor(seed / 256)));
		this.lattice[i] = this.lattice[j];
		this.lattice[j] = k;
		i--;
	}
	{
		var _g1 = 0, _g = 258;
		while(_g1 < _g) {
			var i1 = _g1++;
			this.lattice[256 + i1] = this.lattice[i1];
			{
				var _g2 = 0;
				while(_g2 < 4) {
					var k = _g2++;
					this.grad[k][(256 + i1) * 2] = this.grad[k][i1 * 2];
					this.grad[k][(256 + i1) * 2 + 1] = this.grad[k][i1 * 2 + 1];
				}
			}
		}
	}
}
kt.Bmp.prototype.noise2 = function(ch,vx,vy) {
	var t = vx + 4096;
	var bx0 = Std["int"](t);
	var bx1 = bx0 + 1;
	var rx0 = t - bx0;
	var rx1 = rx0 - 1.0;
	t = vy + 4096;
	var by0 = Std["int"](t);
	var by1 = by0 + 1;
	var ry0 = t - by0;
	var ry1 = ry0 - 1.0;
	bx0 &= 255;
	bx1 &= 255;
	by0 &= 255;
	by1 &= 255;
	var i = this.lattice[bx0];
	var j = this.lattice[bx1];
	var b00 = this.lattice[i + by0];
	var b10 = this.lattice[j + by0];
	var b01 = this.lattice[i + by1];
	var b11 = this.lattice[j + by1];
	var sx = rx0 * rx0 * (3. - 2. * rx0);
	var sy = ry0 * ry0 * (3. - 2. * ry0);
	var g = this.grad[ch];
	var u = rx0 * g[b00 * 2] + ry0 * g[b00 * 2 + 1];
	var v = rx1 * g[b10 * 2] + ry0 * g[b10 * 2 + 1];
	var a = u + sx * (v - u);
	u = rx0 * g[b01 * 2] + ry1 * g[b01 * 2 + 1];
	v = rx1 * g[b11 * 2] + ry1 * g[b11 * 2 + 1];
	var b = u + sx * (v - u);
	return a + sy * (b - a);
}
kt.Bmp.prototype.turbulence = function(ch,px,py,fx,fy,octaves,fractal,offsets) {
	var sum = 0.0, ratio = 1.0;
	{
		var _g = 0;
		while(_g < octaves) {
			var o = _g++;
			var off = offsets[o];
			var ox = off == null?0.0:off.x, oy = off == null?0.0:off.y;
			var n = this.noise2(ch,(px + ox) * fx * ratio,(py + oy) * fy * ratio);
			sum += (fractal?n:Math.abs(n)) / ratio;
			ratio *= 2.0;
		}
	}
	return sum;
}
kt.Bmp.prototype.perlinNoise = function(bx,by,octaves,seed,stitch,fractal,channels,gray,offsets) {
	if(gray == null) gray = false;
	if(channels == null) channels = 7;
	if(offsets == null) offsets = [];
	this.initTurbulence(seed);
	var fx = bx == 0?0.0:1.0 / bx, fy = by == 0?0.0:1.0 / by;
	var p = 0;
	var noise = [0.0,0.0,0.0,0.0];
	{
		var _g1 = 0, _g = this.height;
		while(_g1 < _g) {
			var y = _g1++;
			var _g3 = 0, _g2 = this.width;
			while(_g3 < _g2) {
				var x = _g3++;
				if(gray) {
					var n = this.turbulence(0,x,y,fx,fy,octaves,fractal,offsets);
					noise[0] = noise[1] = noise[2] = n;
					noise[3] = (channels & 8) != 0?this.turbulence(1,x,y,fx,fy,octaves,fractal,offsets):1.0;
				}
				else {
					var ch = 0;
					{
						var _g4 = 0;
						while(_g4 < 4) {
							var c = _g4++;
							noise[c] = c == 3?1.0:-1.0;
							if((channels & 1 << c) != 0) {
								noise[c] = this.turbulence(ch,x,y,fx,fy,octaves,fractal,offsets);
								ch++;
							}
						}
					}
				}
				var col = [0,0,0,0];
				{
					var _g4 = 0;
					while(_g4 < 4) {
						var c = _g4++;
						var v = fractal?(noise[c] * 255.0 + 255.0 + 0.5) / 2.0:noise[c] * 255.0 + 0.5;
						var i = Std["int"](v);
						col[c] = i < 0?0:i > 255?255:i;
					}
				}
				if(!this.transparent) col[3] = 255;
				var c = col[3] << 24 | col[0] << 16 | col[1] << 8 | col[2];
				if(col[3] == 0) c = 0;
				this.data[p++] = c;
			}
		}
	}
}
kt.Bmp.prototype.__class__ = kt.Bmp;
KtGen = function() { }
KtGen.__name__ = ["KtGen"];
KtGen.generate = function(u,mx,my) {
	var g = new Generator(u);
	var t = g.generate(mx << 8,my << 8);
	var n = t.length;
	var out = new Uint8Array(n);
	{
		var _g = 0;
		while(_g < n) {
			var i = _g++;
			var b = t[i];
			if(b != null) out[i] = b[1] + 1;
		}
	}
	return out;
}
KtGen.kinds = function() {
	return Type.getEnumConstructs(BlockKind);
}
KtGen.main = function() {
	var g = (typeof self != 'undefined') ? self : window; g.KubeGen = { generate : KtGen.generate, kinds : KtGen.kinds }; g.KubeGenBmp = kt.Bmp;
}
KtGen.prototype.__class__ = KtGen;
$_ = {}
js.Boot.__res = {}
js.Boot.__init();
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
GameConst.VERSION = 1;
GameConst.XYBITS = 8;
GameConst.ZBITS = 7;
GameConst.ZONEBITS = 5;
GameConst.DOLBITS = 4;
GameConst.FBITS = 4;
GameConst.PREC = 16;
GameConst.POWER = 10000;
GameConst.BLOCK_POWER = 20;
GameConst.SAVE_DIST = 15;
GameConst.SWIM_MAX_DIST = 40.0;
GameConst.SWIM_SUIT_MULT = 3.0;
GameConst.FLAG_ADMIN = 1;
GameConst.FLAG_LAVA_P = 2;
GameConst.FLAG_SWIMSUIT = 4;
GameConst.FLAG_PHOTO = 8;
GameConst.FLAG_PHOTO_2X = 16;
GameConst.FLAG_PHOTO_4X = 32;
GameConst.FLAG_DIRECTION = 64;
World.SIZE = 256;
World.IMAX = 256;
World.TOT_SIZE = 768;
World.P0 = new kt.Point(0,0);
js.Lib.onerror = null;
Generator.X = 0;
Generator.Y = 8;
Generator.Z = 16;
Generator.XYSIZE = 256;
Generator.ZSIZE = 128;
Generator.ZMAX = 126;
Generator.DETSIZE = 32;
Generator.KINDS = Type.getEnumConstructs(_Generator.Kind);
Generator.BKINDS = Lambda.array(Lambda.map(Type.getEnumConstructs(BlockKind),function(c) {
	return Type.createEnum(BlockKind,c);
}));
kt.Bmp.RAND_M = 2147483647.0;
kt.Bmp.RAND_A = 16807.0;
kt.Bmp.RAND_Q = 127773.0;
kt.Bmp.RAND_R = 2836.0;
kt.Bmp.BSIZE = 256;
kt.Bmp.PERLIN_N = 4096;
KtGen.FORCE = null;
KtGen.main()