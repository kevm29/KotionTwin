$estr = function() { return js.Boot.__string_rec(this,''); }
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
if(typeof haxe=='undefined') haxe = {}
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
Generator = function(w,h,seed) { if( w === $_ ) return; {
	this.w = w;
	this.h = h;
	this.s = seed ^ 98495718 | 1;
	{
		var _g = 0;
		while(_g < 5) {
			var i = _g++;
			this.rnd(2);
		}
	}
}}
Generator.__name__ = ["Generator"];
Generator.prototype.w = null;
Generator.prototype.h = null;
Generator.prototype.s = null;
Generator.prototype.lv = null;
Generator.prototype.pts = null;
Generator.prototype.segs = null;
Generator.prototype.tiles = null;
Generator.prototype.rnd = function(n) {
	var x = this.s;
	x ^= x << 13;
	x ^= x >>> 17;
	x ^= x << 5;
	this.s = x;
	var v = x & 1073741823;
	return n <= 0?0:v % n;
}
Generator.prototype.noise = function(step) {
	var gw = Std["int"](this.w / step) + 2;
	var gh = Std["int"](this.h / step) + 2;
	var g = [];
	{
		var _g1 = 0, _g = gw * gh;
		while(_g1 < _g) {
			var i = _g1++;
			g.push(this.rnd(1001));
		}
	}
	var out = [];
	{
		var _g1 = 0, _g = this.h;
		while(_g1 < _g) {
			var y = _g1++;
			var _g3 = 0, _g2 = this.w;
			while(_g3 < _g2) {
				var x = _g3++;
				var gx = Std["int"](x / step), gy = Std["int"](y / step);
				var fx = x - gx * step, fy = y - gy * step;
				var a = g[gx + gy * gw], b = g[gx + 1 + gy * gw];
				var c = g[gx + (gy + 1) * gw], d = g[gx + 1 + (gy + 1) * gw];
				var top = a * (step - fx) + b * fx;
				var bot = c * (step - fx) + d * fx;
				out.push(Std["int"]((top * (step - fy) + bot * fy) / (step * step)));
			}
		}
	}
	return out;
}
Generator.prototype.generate = function(places) {
	var n1 = this.noise(5), n2 = this.noise(3), n3 = this.noise(4);
	this.lv = [];
	var cx = (this.w - 1) * 0.5, cy = (this.h - 1) * 0.5;
	{
		var _g1 = 0, _g = this.h;
		while(_g1 < _g) {
			var y = _g1++;
			var _g3 = 0, _g2 = this.w;
			while(_g3 < _g2) {
				var x = _g3++;
				var p = x + y * this.w;
				var dx = (x - cx) / (cx - 1.5), dy = (y - cy) / (cy - 1.5);
				var d = Std["int"](Math.sqrt(dx * dx + dy * dy) * 1000);
				var v = 1150 - d + Std["int"]((n1[p] - 500) * 0.55 + (n2[p] - 500) * 0.2);
				var l = 0;
				if(x >= 2 && y >= 2 && x < this.w - 2 && y < this.h - 2 && v > 400) {
					l = 1;
					if(v > 620 && n3[p] > 420) l = 2;
					if(l == 2 && v > 760 && n2[p] > 560) l = 3;
				}
				this.lv.push(l);
			}
		}
	}
	var cand = [];
	{
		var _g1 = 3, _g = this.h - 3;
		while(_g1 < _g) {
			var y = _g1++;
			var _g3 = 3, _g2 = this.w - 3;
			while(_g3 < _g2) {
				var x = _g3++;
				var ok = true;
				{
					var _g4 = 0, _g5 = [[0,0],[2,0],[-2,0],[0,2],[0,-2],[1,1],[-1,-1],[1,-1],[-1,1]];
					while(_g4 < _g5.length) {
						var d = _g5[_g4];
						++_g4;
						if(this.lv[x + d[0] + (y + d[1]) * this.w] == 0) {
							ok = false;
							break;
						}
					}
				}
				if(ok) cand.push(x + y * this.w);
			}
		}
	}
	if(cand.length < places.length * 2) return false;
	this.pts = [];
	var best = cand[0];
	{
		var _g = 0;
		while(_g < cand.length) {
			var c = cand[_g];
			++_g;
			if(Std["int"](c / this.w) > Std["int"](best / this.w) || Std["int"](c / this.w) == Std["int"](best / this.w) && this.rnd(2) == 0) best = c;
		}
	}
	var minDist = this.w < 20 || this.h < 20?3:4;
	{
		var _g = 0;
		while(_g < places.length) {
			var k = places[_g];
			++_g;
			var pos = -1;
			if(this.pts.length == 0) pos = best;
			else {
				var tries = 0;
				while(tries++ < 400) {
					var c = cand[this.rnd(cand.length)];
					var x = c % this.w, y = Std["int"](c / this.w);
					var ok = true;
					{
						var _g1 = 0, _g2 = this.pts;
						while(_g1 < _g2.length) {
							var p = _g2[_g1];
							++_g1;
							var d = (p.x > x?p.x - x:x - p.x) + (p.y > y?p.y - y:y - p.y);
							if(d < minDist || (p.x == x || p.y == y) && d < minDist + 2) {
								ok = false;
								break;
							}
						}
					}
					if(ok) {
						pos = c;
						break;
					}
				}
			}
			if(pos < 0) return false;
			this.pts.push({ x : pos % this.w, y : Std["int"](pos / this.w), k : k});
		}
	}
	this.segs = [];
	var inTree = [true];
	{
		var _g1 = 1, _g = this.pts.length;
		while(_g1 < _g) {
			var i = _g1++;
			inTree.push(false);
		}
	}
	var edges = [];
	{
		var _g1 = 1, _g = this.pts.length;
		while(_g1 < _g) {
			var step = _g1++;
			var bi = -1, bj = -1, bd = 100000;
			{
				var _g3 = 0, _g2 = this.pts.length;
				while(_g3 < _g2) {
					var i = _g3++;
					if(inTree[i]) {
						var _g5 = 0, _g4 = this.pts.length;
						while(_g5 < _g4) {
							var j = _g5++;
							if(!inTree[j]) {
								var d = this.dist(i,j);
								if(d < bd) {
									bd = d;
									bi = i;
									bj = j;
								}
							}
						}
					}
				}
			}
			inTree[bj] = true;
			edges.push([bi,bj]);
		}
	}
	var extra = Std["int"](this.pts.length / 4);
	{
		var _g = 0;
		while(_g < extra) {
			var e = _g++;
			var i = this.rnd(this.pts.length), j = this.rnd(this.pts.length);
			if(i == j || this.dist(i,j) > 16) continue;
			var dup = false;
			{
				var _g1 = 0;
				while(_g1 < edges.length) {
					var ed = edges[_g1];
					++_g1;
					if(ed[0] == i && ed[1] == j || ed[0] == j && ed[1] == i) dup = true;
				}
			}
			if(!dup) edges.push([i,j]);
		}
	}
	{
		var _g = 0;
		while(_g < edges.length) {
			var e = edges[_g];
			++_g;
			this.segs.push(e[0]);
			this.segs.push(e[1]);
			this.segs.push(0);
			var p1 = this.pts[e[0]], p2 = this.pts[e[1]];
			var x = p1.x, y = p1.y;
			while(x != p2.x || y != p2.y) {
				if(x < p2.x) x++;
				else if(x > p2.x) x--;
				else if(y < p2.y) y++;
				else y--;
				{
					var _g1 = 0, _g2 = [[0,0],[1,0],[-1,0],[0,1],[0,-1]];
					while(_g1 < _g2.length) {
						var d = _g2[_g1];
						++_g1;
						var p = x + d[0] + (y + d[1]) * this.w;
						if(this.lv[p] == 0) this.lv[p] = 1;
					}
				}
			}
		}
	}
	return true;
}
Generator.prototype.dist = function(i,j) {
	var a = this.pts[i], b = this.pts[j];
	return (a.x > b.x?a.x - b.x:b.x - a.x) + (a.y > b.y?a.y - b.y:b.y - a.y);
}
Generator.prototype.saveTo = function(i) {
	var b = haxe.io.Bytes.alloc(this.lv.length);
	{
		var _g1 = 0, _g = this.lv.length;
		while(_g1 < _g) {
			var p = _g1++;
			b.b[p] = this.lv[p] & 255;
		}
	}
	i.bmp = b;
	var sb = haxe.io.Bytes.alloc(this.segs.length);
	{
		var _g1 = 0, _g = this.segs.length;
		while(_g1 < _g) {
			var p = _g1++;
			sb.b[p] = this.segs[p] & 255;
		}
	}
	i.segs = sb;
	i.pts = this.pts;
}
Generator.prototype.__class__ = Generator;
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
Pos = function(x,y) { if( x === $_ ) return; {
	this.x = x;
	this.y = y;
}}
Pos.__name__ = ["Pos"];
Pos.prototype.x = null;
Pos.prototype.y = null;
Pos.prototype.__class__ = Pos;
PnjSkin = { __ename__ : ["PnjSkin"], __constructs__ : ["KOld","KMan","KWomen","KBoy","KGirl","KSpecial","KMonk","KDrune"] }
PnjSkin.KOld = ["KOld",0];
PnjSkin.KOld.toString = $estr;
PnjSkin.KOld.__enum__ = PnjSkin;
PnjSkin.KMan = ["KMan",1];
PnjSkin.KMan.toString = $estr;
PnjSkin.KMan.__enum__ = PnjSkin;
PnjSkin.KWomen = ["KWomen",2];
PnjSkin.KWomen.toString = $estr;
PnjSkin.KWomen.__enum__ = PnjSkin;
PnjSkin.KBoy = ["KBoy",3];
PnjSkin.KBoy.toString = $estr;
PnjSkin.KBoy.__enum__ = PnjSkin;
PnjSkin.KGirl = ["KGirl",4];
PnjSkin.KGirl.toString = $estr;
PnjSkin.KGirl.__enum__ = PnjSkin;
PnjSkin.KSpecial = ["KSpecial",5];
PnjSkin.KSpecial.toString = $estr;
PnjSkin.KSpecial.__enum__ = PnjSkin;
PnjSkin.KMonk = ["KMonk",6];
PnjSkin.KMonk.toString = $estr;
PnjSkin.KMonk.__enum__ = PnjSkin;
PnjSkin.KDrune = ["KDrune",7];
PnjSkin.KDrune.toString = $estr;
PnjSkin.KDrune.__enum__ = PnjSkin;
Script = { __ename__ : ["Script"], __constructs__ : ["SIsland","SHasObject","SPnj","SQuest"] }
Script.SIsland = function(i) { var $x = ["SIsland",0,i]; $x.__enum__ = Script; $x.toString = $estr; return $x; }
Script.SHasObject = function(o) { var $x = ["SHasObject",1,o]; $x.__enum__ = Script; $x.toString = $estr; return $x; }
Script.SPnj = function(p) { var $x = ["SPnj",2,p]; $x.__enum__ = Script; $x.toString = $estr; return $x; }
Script.SQuest = function(q) { var $x = ["SQuest",3,q]; $x.__enum__ = Script; $x.toString = $estr; return $x; }
WorldData = function() { }
WorldData.__name__ = ["WorldData"];
WorldData.prototype.__class__ = WorldData;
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
KtServer = function() { }
KtServer.__name__ = ["KtServer"];
KtServer.S = null;
KtServer.DB = null;
KtServer.seaCache = null;
KtServer.texts = null;
KtServer.db = function() {
	if(KtServer.DB == null) KtServer.DB = window.KtOdyData;
	return KtServer.DB;
}
KtServer.heroDb = function(type) {
	var a = KtServer.db().heroes;
	{
		var _g = 0;
		while(_g < a.length) {
			var h = a[_g];
			++_g;
			if(h.id == type) return h;
		}
	}
	return null;
}
KtServer.skillDb = function(id) {
	var a = KtServer.db().skills;
	{
		var _g = 0;
		while(_g < a.length) {
			var s = a[_g];
			++_g;
			if(s.id == id) return s;
		}
	}
	return null;
}
KtServer.monsterDb = function(id) {
	var a = KtServer.db().monsters;
	{
		var _g = 0;
		while(_g < a.length) {
			var m = a[_g];
			++_g;
			if(m.id == id) return m;
		}
	}
	return null;
}
KtServer.heroName = function(type) {
	return type;
}
KtServer.level = function(xp) {
	return Std["int"](Math.pow(xp,1 / 2));
}
KtServer.xpFor = function(lvl) {
	return lvl * lvl;
}
KtServer.gridMax = function(h) {
	return (6 + h.knowledge) * (6 + h.awakening);
}
KtServer.gridOf = function(h) {
	return h.grid == null?KtServer.gridMax(h):h.grid;
}
KtServer.esc = function(s) {
	return StringTools.htmlEscape(s);
}
KtServer.addLog = function(s) {
	KtServer.S.log.unshift(s);
	if(KtServer.S.log.length > 30) KtServer.S.log.pop();
}
KtServer.seaPos = function(s) {
	var row = Std["int"](s / KtServer.COLS);
	var col = s % KtServer.COLS;
	if(row % 2 == 1) col = KtServer.COLS - 1 - col;
	return { x : col * 12, y : row * 8};
}
KtServer.seaAt = function(cx,cy) {
	{
		var _g = 0;
		while(_g < 6) {
			var s = _g++;
			var p = KtServer.seaPos(s);
			if(cx >= p.x && cy >= p.y && cx < p.x + 12 && cy < p.y + 8) return s;
		}
	}
	return -1;
}
KtServer.islands = function(sea) {
	if(KtServer.seaCache == null) KtServer.seaCache = new IntHash();
	var c = KtServer.seaCache.get(sea);
	if(c != null) return c;
	var g = new Generator(1,1,KtServer.S.seed * 7 + sea * 1013 + 1);
	var out = [];
	var occ = [];
	{
		var _g1 = 0, _g = 96;
		while(_g1 < _g) {
			var i = _g1++;
			occ.push(false);
		}
	}
	var names = KtServer.ISLAND_NAMES[sea];
	var count = names.length;
	var tries = 0;
	while(out.length < count && tries < 3000) {
		tries++;
		var w = 1 + (g.rnd(10) < 4?1:0);
		var h = 1 + (g.rnd(10) < 4?1:0);
		if(out.length == 0) {
			w = 2;
			h = 2;
		}
		var x = 1 + g.rnd(12 - w - 1);
		var y = 1 + g.rnd(8 - h - 1);
		if(out.length == 0 && sea == 0) {
			x = 2;
			y = 2;
		}
		var ok = true;
		{
			var _g1 = -1, _g = w + 1;
			while(_g1 < _g) {
				var dx = _g1++;
				var _g3 = -1, _g2 = h + 1;
				while(_g3 < _g2) {
					var dy = _g3++;
					var xx = x + dx, yy = y + dy;
					if(xx >= 0 && yy >= 0 && xx < 12 && yy < 8 && occ[xx + yy * 12]) ok = false;
				}
			}
		}
		if(!ok) continue;
		{
			var _g = 0;
			while(_g < w) {
				var dx = _g++;
				var _g1 = 0;
				while(_g1 < h) {
					var dy = _g1++;
					occ[x + dx + (y + dy) * 12] = true;
				}
			}
		}
		var id = sea * 10 + out.length;
		out.push({ id : id, sea : sea, x : x, y : y, w : w, h : h, name : names[out.length], seed : g.rnd(16777216), tiles : [g.rnd(6),g.rnd(14),g.rnd(14)], kinds : null, gen : null, frag : false, last : false, order : out.length});
	}
	var fr = KtServer.FRAGS[sea];
	var sorted = out.copy();
	sorted.sort(function(a,b) {
		return b.x + b.y - (a.x + a.y);
	});
	{
		var _g = 0;
		while(_g < fr) {
			var i = _g++;
			sorted[i].frag = true;
		}
	}
	if(sea == 5) sorted[0].last = true;
	{
		var _g = 0;
		while(_g < out.length) {
			var i = out[_g];
			++_g;
			KtServer.buildIsland(i);
		}
	}
	KtServer.seaCache.set(sea,out);
	return out;
}
KtServer.buildIsland = function(i) {
	var g = new Generator(i.w * 16,i.h * 16,i.seed);
	var area = i.w * i.h;
	var n = (area == 1?6:5 + area * 2) + g.rnd(2);
	var kinds = [_PK.PPort];
	var others = [];
	var nm = Std["int"]((n - 1) * 0.45);
	{
		var _g = 0;
		while(_g < nm) {
			var k = _g++;
			others.push(_PK.PMonsters);
		}
	}
	others.push(_PK.PGold(g.rnd(3)));
	if(area > 1) others.push(_PK.PGold(g.rnd(3)));
	others.push(g.rnd(2) == 0?_PK.PInn:_PK.PFountain);
	if(g.rnd(3) == 0 || i.order == 1) others.push(_PK.PMerchant);
	if(g.rnd(4) == 0) others.push(_PK.PShrine);
	if(g.rnd(4) == 0) others.push(_PK.PLibrary);
	if(g.rnd(3) == 0 || i.sea == 0 && i.order < 3) others.push(_PK.PPnj("hero"));
	others.push(_PK.PRumor(g.rnd(1000)));
	if(g.rnd(2) == 0) others.push(_PK.PObject(g.rnd(2) == 0?"potion":"food"));
	while(others.length < n - 1 - (i.frag?1:0)) others.push(g.rnd(3) == 0?_PK.PEmpty:_PK.PMonsters);
	{
		var _g1 = 0, _g = others.length;
		while(_g1 < _g) {
			var k = _g1++;
			var j = g.rnd(others.length);
			var t = others[k];
			others[k] = others[j];
			others[j] = t;
		}
	}
	{
		var _g = 0;
		while(_g < others.length) {
			var o = others[_g];
			++_g;
			kinds.push(o);
		}
	}
	if(i.frag) kinds.push(_PK.PBoss(i.last?KtServer.FINAL_BOSS:KtServer.BOSSES[i.sea]));
	if(i.sea == 0 && i.order == 0) kinds[1] = _PK.PPnj("oracle");
	var tries = 0;
	while(!g.generate(kinds)) {
		tries++;
		if(tries > 30) {
			kinds.splice(kinds.length - 2,1);
			tries = 0;
		}
	}
	i.gen = g;
	i.kinds = kinds;
}
KtServer.getIsland = function(iid) {
	{
		var _g = 0, _g1 = KtServer.islands(Std["int"](iid / 10));
		while(_g < _g1.length) {
			var i = _g1[_g];
			++_g;
			if(i.id == iid) return i;
		}
	}
	return null;
}
KtServer.usedBits = function(iid) {
	var a = KtServer.S.used[iid];
	if(a == null) {
		a = [];
		KtServer.S.used[iid] = a;
	}
	return new Bits(a);
}
KtServer.isVisited = function(iid) {
	{
		var _g = 0, _g1 = KtServer.S.visited;
		while(_g < _g1.length) {
			var v = _g1[_g];
			++_g;
			if(v == iid) return true;
		}
	}
	return false;
}
KtServer.isCleared = function(i,pid,used) {
	if(pid == 0) return true;
	return used.get(pid);
}
KtServer.openSegs = function(i,used) {
	var b = new Bits();
	var segs = i.gen.segs;
	var n = Std["int"](segs.length / 3);
	{
		var _g = 0;
		while(_g < n) {
			var s = _g++;
			var a = segs[s * 3], c = segs[s * 3 + 1];
			if(KtServer.isCleared(i,a,used) || KtServer.isCleared(i,c,used)) b.set(s);
		}
	}
	return b;
}
KtServer.islandState = function(i) {
	if(!KtServer.isVisited(i.id)) return IslandState.SEFree;
	var used = KtServer.usedBits(i.id);
	{
		var _g1 = 1, _g = i.gen.pts.length;
		while(_g1 < _g) {
			var p = _g1++;
			if(!used.get(p)) return IslandState.SEExplored;
		}
	}
	return IslandState.SECompleted;
}
KtServer.mapIsland = function(i) {
	var mi = { x : i.x, y : i.y, w : i.w, h : i.h, e : KtServer.islandState(i), id : i.id, name : i.name, bmp : null, segs : null, pts : null, tiles : i.tiles, seed : i.seed};
	i.gen.saveTo(mi);
	return mi;
}
KtServer.mapSea = function(s) {
	var p = KtServer.seaPos(s);
	var l = new List();
	{
		var _g = 0, _g1 = KtServer.islands(s);
		while(_g < _g1.length) {
			var i = _g1[_g];
			++_g;
			l.add(KtServer.mapIsland(i));
		}
	}
	return { id : s, x : p.x, y : p.y, w : 12, h : 8, il : l, name : KtServer.SEA_NAMES[s]};
}
KtServer.current = function() {
	if(KtServer.S.cur == null) return null;
	var i = KtServer.getIsland(KtServer.S.cur.iid);
	var used = KtServer.usedBits(i.id);
	return { iid : i.id, pid : KtServer.S.cur.pid, segs : KtServer.openSegs(i,used), pts : used.copy(), e : KtServer.islandState(i)};
}
KtServer.target = function() {
	var best = null, bd = 1e9;
	var bx = KtServer.S.boat.x / 60, by = KtServer.S.boat.y / 60;
	var sp = KtServer.seaPos(KtServer.S.sea);
	{
		var _g = 0, _g1 = KtServer.islands(KtServer.S.sea);
		while(_g < _g1.length) {
			var i = _g1[_g];
			++_g;
			if(!i.frag || KtServer.islandState(i) == IslandState.SECompleted) continue;
			var used = KtServer.usedBits(i.id);
			if(used.get(i.kinds.length - 1)) continue;
			var cx = sp.x + i.x + i.w * 0.5, cy = sp.y + i.y + i.h * 0.5;
			var d = (cx - bx) * (cx - bx) + (cy - by) * (cy - by);
			if(d < bd) {
				bd = d;
				best = { x : Std["int"](cx * 2), y : Std["int"](cy * 2)};
			}
		}
	}
	return best;
}
KtServer.newGame = function(type,seed) {
	KtServer.seaCache = null;
	var p = KtServer.seaPos(0);
	KtServer.S = { v : 1, seed : seed, heroes : [], nextId : 1, gold : 30, food : 20, foodMax : 20, potions : 2, sea : 0, unlocked : 0, boat : { x : (p.x + 6) * 60, y : (p.y + 5) * 60, move : 0}, lastMove : 0, used : [], visited : [], frags : [0,0,0,0,0,0], cur : null, fight : null, pending : null, wind : 2, fights : 0, wins : 0, score : 0, won : false, log : []};
	KtServer.addHero(type,KtServer.START_XP);
	KtServer.addLog("Votre aventure commence en " + KtServer.SEA_NAMES[0] + ".");
}
KtServer.addHero = function(type,xp) {
	var h = { id : KtServer.S.nextId++, type : type, xp : xp, skills : [], knowledge : 0, awakening : 0, grid : null, specials : null, team : KtServer.teamCount() < KtServer.MAX_TEAM};
	KtServer.S.heroes.push(h);
	return h;
}
KtServer.teamCount = function() {
	var n = 0;
	{
		var _g = 0, _g1 = KtServer.S.heroes;
		while(_g < _g1.length) {
			var h = _g1[_g];
			++_g;
			if(h.team) n++;
		}
	}
	return n;
}
KtServer.team = function() {
	var a = [];
	{
		var _g = 0, _g1 = KtServer.S.heroes;
		while(_g < _g1.length) {
			var h = _g1[_g];
			++_g;
			if(h.team) a.push(h);
		}
	}
	return a;
}
KtServer.fighters = function() {
	var a = [];
	{
		var _g = 0, _g1 = KtServer.team();
		while(_g < _g1.length) {
			var h = _g1[_g];
			++_g;
			if(KtServer.gridOf(h) > 0) a.push(h);
		}
	}
	return a;
}
KtServer.load = function(s) {
	KtServer.seaCache = null;
	if(s == null || s == "") return false;
	var st = haxe.Unserializer.run(s);
	if(st == null || st.v != 1) return false;
	KtServer.S = st;
	if(KtServer.S.fight != null) {
		KtServer.S.fight = null;
	}
	return true;
}
KtServer.save = function() {
	return haxe.Serializer.run(KtServer.S);
}
KtServer.initTexts = function() {
	if(KtServer.texts != null) return KtServer.texts;
	KtServer.texts = new Hash();
	var t = ["t_potion","Potions de runes : cliquez pour en boire une (rend toutes ses runes à un héros).","t_food","Vivres : la navigation consomme des rations. Sans vivres, vos héros s'affaiblissent.","t_gold","Or : trouvé sur les îles et sur les monstres vaincus.","t_maps","Fragments de carte de cette mer : réunissez-les tous pour passer à la mer suivante.","t_compass","Fragments de carte supplémentaires.","loading","Chargement du combat…","saving","Enregistrement…","fight_heal","<span class='info'>Combat en cours. Vos runes s'épuisent ? <a href='#' data-act='runes'>Boire une potion de runes</a></span>","runes_turn","Attendez votre tour pour boire une potion.","runes_cancel","Impossible de boire une potion maintenant.","err_init_fight","Le combat n'a pas pu démarrer : ::e::","buy","Acheter","cancel","Annuler","confirm","Valider","yes","Oui","no","Non","img","img/"];
	var k = 0;
	while(k < t.length) {
		KtServer.texts.set(t[k],t[k + 1]);
		k += 2;
	}
	return KtServer.texts;
}
KtServer.init = function() {
	var sea = KtServer.mapSea(KtServer.S.sea);
	var cur = KtServer.current();
	KtServer.S.wind = Std.random(8);
	var init = { adm : false, boat : { x : KtServer.S.boat.x, y : KtServer.S.boat.y, speed : 1, move : KtServer.S.boat.move}, cli : "swf/game.swf", cur : cur, infos : KtServer.infos(), target : KtServer.target(), load : "kt", sea : sea, texts : KtServer.initTexts()};
	return haxe.Serializer.run(init);
}
KtServer.infos = function(popGold) {
	return { wind : KtServer.S.wind, tokens : KtServer.S.potions, potions : KtServer.S.potions, menuHtml : KtServer.menu(), mapMax : KtServer.FRAGS[KtServer.S.sea], map : KtServer.S.frags[KtServer.S.sea], gold : KtServer.S.gold, food : KtServer.S.food, foodMax : KtServer.S.foodMax, popGold : popGold};
}
KtServer.refresh = function(popGold) {
	return Result.RRefresh(KtServer.infos(popGold));
}
KtServer.action = function(s) {
	var a = haxe.Unserializer.run(s);
	var r = KtServer.doAction(a);
	return haxe.Serializer.run(r);
}
KtServer.doAction = function(a) {
	var $e = a;
	switch( $e[1] ) {
	case 1:
	var move = $e[4], y = $e[3], x = $e[2];
	{
		return Result.RMove(KtServer.moveBoat(x,y,move));
	}break;
	case 0:
	var move = $e[4], y = $e[3], x = $e[2];
	{
		return KtServer.changeSea(x,y,move);
	}break;
	case 3:
	var iid = $e[2];
	{
		var i = KtServer.getIsland(iid);
		KtServer.S.pending = "debark:" + iid;
		return Result.RMulti([KtServer.refresh(),Result.RRunAction("debark")]);
	}break;
	case 2:
	var iid = $e[5], move = $e[4], y = $e[3], x = $e[2];
	{
		KtServer.moveBoat(x,y,move);
		return KtServer.debark(iid);
	}break;
	case 4:
	var pl = $e[2];
	{
		return KtServer.movePlaces(pl);
	}break;
	case 5:
	var param = $e[3], act = $e[2];
	{
		return KtServer.placeAction(act,param);
	}break;
	case 6:
	var hid = $e[2];
	{
		return KtServer.usePotion(hid);
	}break;
	case 7:
	{
		return KtServer.refresh();
	}break;
	case 8:
	var fid = $e[2];
	{
		if(KtServer.S.fight == null || KtServer.S.fight.fid != fid || KtServer.S.potions <= 0) return Result.RMessage("potion","Vous n'avez plus de potion de runes.");
		KtServer.S.potions--;
		return Result.RMulti([Result.RHealGame(fid,KtServer.S.potions),KtServer.refresh()]);
	}break;
	case 9:
	var data = $e[3], fid = $e[2];
	{
		return KtServer.endFight(fid,data);
	}break;
	case 10:
	var msg = $e[3], fid = $e[2];
	{
		KtServer.S.fight = null;
		return KtServer.refresh();
	}break;
	}
}
KtServer.moveBoat = function(x,y,move) {
	KtServer.S.boat = { x : x, y : y, move : move};
	var rations = Std["int"](move / 2400) - Std["int"](KtServer.S.lastMove / 2400);
	if(move < KtServer.S.lastMove) rations = 0;
	KtServer.S.lastMove = move;
	var used = 0;
	{
		var _g = 0;
		while(_g < rations) {
			var k = _g++;
			if(KtServer.S.food > 0) {
				KtServer.S.food--;
				used++;
			}
			else KtServer.hunger();
		}
	}
	return { used : used, food : KtServer.S.food, max : KtServer.S.foodMax, dist : 0};
}
KtServer.hunger = function() {
	{
		var _g = 0, _g1 = KtServer.team();
		while(_g < _g1.length) {
			var h = _g1[_g];
			++_g;
			var g = KtServer.gridOf(h);
			var loss = Std["int"](KtServer.gridMax(h) / 10);
			if(g - loss < 1) loss = g - 1;
			if(loss > 0) h.grid = g - loss;
		}
	}
	KtServer.addLog("Plus de vivres : vos héros s'affaiblissent !");
}
KtServer.changeSea = function(x,y,move) {
	KtServer.moveBoat(x,y,move);
	var cx = Math.floor(x / 60), cy = Math.floor(y / 60);
	var s = KtServer.seaAt(cx,cy);
	if(s < 0 || s == KtServer.S.sea) return Result.RMulti([Result.RSea(null),Result.RMessage("sail","Au-delà s'étend la mer de Nuages infinie. Mieux vaut ne pas s'y perdre.")]);
	if(s > KtServer.S.unlocked) {
		var need = KtServer.FRAGS[KtServer.S.sea] - KtServer.S.frags[KtServer.S.sea];
		var txt = s == KtServer.S.sea + 1?"Le brouillard est trop épais pour s'aventurer en " + KtServer.SEA_NAMES[s] + ". Il vous manque encore " + need + " fragment" + (need > 1?"s":"") + " de carte de " + KtServer.SEA_NAMES[KtServer.S.sea] + ".":"Ces eaux vous sont encore inconnues.";
		return Result.RMulti([Result.RSea(null),Result.RMessage("hmap",txt)]);
	}
	KtServer.S.sea = s;
	KtServer.S.wind = Std.random(8);
	KtServer.addLog("Vous entrez en " + KtServer.SEA_NAMES[s] + ".");
	return Result.RMulti([Result.RSea(KtServer.mapSea(s)),KtServer.refresh()]);
}
KtServer.debark = function(iid) {
	var i = KtServer.getIsland(iid);
	if(i == null) return KtServer.refresh();
	KtServer.S.pending = null;
	var first = !KtServer.isVisited(iid);
	if(first) KtServer.S.visited.push(iid);
	KtServer.S.cur = { iid : iid, pid : 0};
	var r = [Result.RMap(KtServer.current()),KtServer.refresh()];
	if(first) {
		KtServer.addLog("Vous débarquez sur " + i.name + ".");
		if(i.sea == 0 && i.order == 0 && KtServer.S.wins == 0) r.push(Result.RDialog(KtServer.oracleIntro()));
	}
	return Result.RMulti(r);
}
KtServer.leave = function() {
	KtServer.S.cur = null;
	KtServer.S.pending = null;
	return Result.RMulti([Result.RMap(null),KtServer.refresh()]);
}
KtServer.curIsland = function() {
	return KtServer.S.cur == null?null:KtServer.getIsland(KtServer.S.cur.iid);
}
KtServer.movePlaces = function(pl) {
	var i = KtServer.curIsland();
	if(i == null) return KtServer.refresh();
	var used = KtServer.usedBits(i.id);
	var open = KtServer.openSegs(i,used);
	var pos = KtServer.S.cur.pid;
	{
		var _g = 0;
		while(_g < pl.length) {
			var p = pl[_g];
			++_g;
			if(!KtServer.linked(i,open,pos,p)) break;
			pos = p;
		}
	}
	KtServer.S.cur.pid = pos;
	KtServer.S.pending = null;
	return KtServer.arrive(i);
}
KtServer.linked = function(i,open,a,b) {
	if(a == b) return true;
	var segs = i.gen.segs;
	{
		var _g1 = 0, _g = Std["int"](segs.length / 3);
		while(_g1 < _g) {
			var s = _g1++;
			if(open.get(s) && (segs[s * 3] == a && segs[s * 3 + 1] == b || segs[s * 3] == b && segs[s * 3 + 1] == a)) return true;
		}
	}
	return false;
}
KtServer.arrive = function(i) {
	var pid = KtServer.S.cur.pid;
	var used = KtServer.usedBits(i.id);
	var k = i.kinds[pid];
	var r = [];
	var pop = null;
	if(!used.get(pid) && pid > 0) {
		var $e = k;
		switch( $e[1] ) {
		case 3:
		var n = $e[2];
		{
			var g = (n + 1) * (8 + 6 * i.sea) + Std.random(5);
			KtServer.S.gold += g;
			pop = g;
			used.set(pid);
			KtServer.addLog("Vous trouvez " + g + " pièces d'or.");
		}break;
		case 0:
		{
			used.set(pid);
		}break;
		case 2:
		var o = $e[2];
		{
			used.set(pid);
			if(o == "potion") {
				KtServer.S.potions++;
				r.push(Result.RMessage("potion","Vous trouvez une potion de runes !"));
			}
			else {
				KtServer.S.food = KtServer.S.foodMax;
				r.push(Result.RMessage("food","Vous trouvez une réserve de vivres : vos cales sont pleines."));
			}
		}break;
		case 5:
		var n = $e[2];
		{
			used.set(pid);
			r.push(Result.RDialog(KtServer.rumor(i,n)));
		}break;
		case 6:
		var p = $e[2];
		{
			if(p == "oracle") {
				used.set(pid);
				r.push(Result.RDialog(KtServer.oracleTalk()));
			}
			else {
				var rec = KtServer.recruit(i);
				used.set(pid);
				if(rec != null) r.push(rec);
			}
		}break;
		case 7:
		case 8:
		case 13:
		case 16:
		case 15:
		{
			if(k == _PK.PFountain || k == _PK.PShrine || k == _PK.PLibrary) null;
			else used.set(pid);
		}break;
		default:{
			null;
		}break;
		}
	}
	r.unshift(Result.RMap(KtServer.current()));
	r.push(KtServer.refresh(pop));
	return Result.RMulti(r);
}
KtServer.placeAction = function(act,param) {
	if(act == null && KtServer.S.pending != null) return KtServer.pendingAnswer(param);
	if(act == "debark") {
		if(KtServer.S.pending != null && KtServer.S.pending.substr(0,7) == "debark:") return KtServer.debark(Std.parseInt(KtServer.S.pending.substr(7)));
		return KtServer.refresh();
	}
	var i = KtServer.curIsland();
	if(i == null) return KtServer.refresh();
	var pid = KtServer.S.cur.pid;
	var used = KtServer.usedBits(i.id);
	var k = i.kinds[pid];
	switch(act) {
	case "leave":{
		return KtServer.leave();
	}break;
	case "fight":case "hunt":{
		return KtServer.startFight(i,pid);
	}break;
	case "inn":{
		var price = KtServer.innPrice();
		if(KtServer.S.gold < price) return Result.RMessage("gold","L'aubergiste vous regarde de travers : il faut " + price + " pièces d'or.");
		KtServer.S.gold -= price;
		KtServer.healAll(1.0);
		return Result.RMulti([Result.RHeal,Result.RMessage("sleep","Une bonne nuit à l'auberge : vos héros récupèrent toutes leurs runes."),KtServer.refresh()]);
	}break;
	case "rest":{
		if(KtServer.S.food >= 3) KtServer.S.food -= 3;
		else if(KtServer.fighters().length > 0) return Result.RMessage("food","Il faut 3 rations pour camper.");
		KtServer.healAll(0.35);
		return Result.RMulti([Result.RHeal,Result.RMessage("sleep","Vous campez au port : vos héros récupèrent un peu de leurs runes."),KtServer.refresh()]);
	}break;
	case "fountain":{
		if(used.get(pid)) return KtServer.refresh();
		used.set(pid);
		KtServer.healAll(0.6);
		return Result.RMulti([Result.RHeal,Result.RMessage("heal","L'eau de la fontaine est fraîche et revigorante."),Result.RMap(KtServer.current()),KtServer.refresh()]);
	}break;
	case "food":{
		var n = KtServer.S.foodMax - KtServer.S.food;
		var price = n * 2;
		if(n <= 0) return Result.RMessage("food","Vos cales sont déjà pleines.");
		if(KtServer.S.gold < price) {
			n = Std["int"](KtServer.S.gold / 2);
			price = n * 2;
		}
		if(n <= 0) return Result.RMessage("gold","Vous n'avez pas assez d'or.");
		KtServer.S.gold -= price;
		KtServer.S.food += n;
		return Result.RMulti([Result.RMessage("food","Vous achetez " + n + " rations pour " + price + " pièces d'or."),KtServer.refresh()]);
	}break;
	case "potion":{
		var price = KtServer.potionPrice();
		if(KtServer.S.gold < price) return Result.RMessage("gold","Une potion coûte " + price + " pièces d'or.");
		KtServer.S.gold -= price;
		KtServer.S.potions++;
		return Result.RMulti([Result.RMessage("potion","Vous achetez une potion de runes."),KtServer.refresh()]);
	}break;
	case "hold":{
		var price = 40 + 20 * KtServer.S.sea;
		if(KtServer.S.gold < price) return Result.RMessage("gold","Agrandir la cale coûte " + price + " pièces d'or.");
		KtServer.S.gold -= price;
		KtServer.S.foodMax += 5;
		return Result.RMulti([Result.RMessage("food","Votre cale peut maintenant contenir " + KtServer.S.foodMax + " rations."),KtServer.refresh()]);
	}break;
	case "shrine":case "library":{
		if(used.get(pid)) return KtServer.refresh();
		KtServer.S.pending = act + ":" + i.id + ":" + pid;
		var hl = [];
		{
			var _g = 0, _g1 = KtServer.S.heroes;
			while(_g < _g1.length) {
				var h = _g1[_g];
				++_g;
				if(act == "shrine" && h.awakening >= 15) continue;
				if(act == "library" && h.knowledge >= 12) continue;
				hl.push({ id : h.id, name : h.type, frame : h.type.toLowerCase()});
			}
		}
		if(hl.length == 0) return Result.RMessage(act,"Aucun de vos héros ne peut plus en profiter.");
		while(hl.length > 3) hl.pop();
		var txt = act == "shrine"?"Le sanctuaire éveille l'esprit d'un héros : sa grille gagne une ligne. Qui doit prier ?":"Les grimoires de la bibliothèque enrichissent la connaissance d'un héros : sa grille gagne une colonne. Qui doit étudier ?";
		return Result.RSelectHero(txt,hl,false);
	}break;
	}
	return KtServer.refresh();
}
KtServer.pendingAnswer = function(param) {
	var p = KtServer.S.pending.split(":");
	KtServer.S.pending = null;
	if(param == null || param == "no") return KtServer.refresh();
	if(p[0] == "shrine" || p[0] == "library") {
		var hid = Std.parseInt(param.substr(2));
		var h = null;
		{
			var _g = 0, _g1 = KtServer.S.heroes;
			while(_g < _g1.length) {
				var x = _g1[_g];
				++_g;
				if(x.id == hid) h = x;
			}
		}
		if(h == null) return KtServer.refresh();
		var iid = Std.parseInt(p[1]), pid = Std.parseInt(p[2]);
		KtServer.usedBits(iid).set(pid);
		if(p[0] == "shrine") h.awakening++;
		else h.knowledge++;
		h.grid = null;
		h.specials = null;
		KtServer.addLog(h.type + (p[0] == "shrine"?" gagne un point d'éveil.":" gagne un point de connaissance."));
		return Result.RMulti([Result.RMessage(p[0] == "shrine"?"shrine":"library",h.type + (p[0] == "shrine"?" sent son esprit s'éveiller : grille plus haute !":" a beaucoup appris : grille plus large !")),Result.RMap(KtServer.current()),KtServer.refresh()]);
	}
	return KtServer.refresh();
}
KtServer.innPrice = function() {
	return 10 + 8 * KtServer.S.sea;
}
KtServer.potionPrice = function() {
	return 25 + 10 * KtServer.S.sea;
}
KtServer.healAll = function(f) {
	var _g = 0, _g1 = KtServer.S.heroes;
	while(_g < _g1.length) {
		var h = _g1[_g];
		++_g;
		var m = KtServer.gridMax(h);
		var g = KtServer.gridOf(h) + Math.ceil(m * f);
		if(g >= m) {
			h.grid = null;
			h.specials = null;
		}
		else h.grid = g;
	}
}
KtServer.usePotion = function(hid) {
	if(KtServer.S.potions <= 0) return Result.RMessage("potion","Vous n'avez pas de potion de runes.");
	if(hid == null) {
		var hl = [];
		{
			var _g = 0, _g1 = KtServer.team();
			while(_g < _g1.length) {
				var h = _g1[_g];
				++_g;
				hl.push({ id : h.id, name : h.type, frame : h.type.toLowerCase()});
			}
		}
		return Result.RSelectHero("Quel héros doit boire la potion de runes ?",hl,true);
	}
	{
		var _g = 0, _g1 = KtServer.S.heroes;
		while(_g < _g1.length) {
			var h = _g1[_g];
			++_g;
			if(h.id == hid) {
				KtServer.S.potions--;
				h.grid = null;
				h.specials = null;
				return Result.RMulti([Result.RMessage("potion",h.type + " retrouve toutes ses runes."),KtServer.refresh()]);
			}
		}
	}
	return KtServer.refresh();
}
KtServer.oracleIntro = function() {
	return { id : "oracle", name : "L'Oracle", skin : PnjSkin.KSpecial[1], flags : [], texts : ["Bienvenue, voyageur. Les dieux de l'Olympe t'ont mené jusqu'à mon île, au milieu de la mer de Nuages.","Six mers s'étendent devant toi. Dans chacune, des fragments de carte sont gardés par de terribles créatures.","Réunis-les pour percer le brouillard qui mène à la mer suivante. Au bout du voyage, Chronatorgh t'attend.","Parcours les chemins de chaque île : combats les monstres pour ouvrir la route, ramasse l'or, et repose-toi à l'auberge."]};
}
KtServer.oracleTalk = function() {
	return { id : "oracle", name : "L'Oracle", skin : PnjSkin.KSpecial[1], flags : [], texts : ["Je te conseille de te rendre au plus vite sur l'île aux Épaves, les courants y ramènent souvent de nombreux trésors.","Et n'oublie pas : un héros sans runes ne peut plus combattre. Les potions de runes sont précieuses."]};
}
KtServer.rumor = function(i,n) {
	var skins = [PnjSkin.KOld,PnjSkin.KMan,PnjSkin.KWomen,PnjSkin.KBoy,PnjSkin.KGirl,PnjSkin.KMonk];
	var names = ["Un vieux pêcheur","Un marin","Une voyageuse","Un mousse","Une petite fille","Un moine"];
	var k = n % skins.length;
	return { id : "pnj" + i.id + "_" + n, name : names[k], skin : skins[k][1], flags : [], texts : [KtServer.RUMORS[n % KtServer.RUMORS.length]]};
}
KtServer.recruit = function(i) {
	var all = KtServer.db().heroes;
	var free = [];
	{
		var _g = 0;
		while(_g < all.length) {
			var h = all[_g];
			++_g;
			var have = false;
			{
				var _g1 = 0, _g2 = KtServer.S.heroes;
				while(_g1 < _g2.length) {
					var x = _g2[_g1];
					++_g1;
					if(x.type == h.id) have = true;
				}
			}
			if(!have) free.push(h.id);
		}
	}
	if(free.length == 0) return null;
	var type = free[(i.seed + i.id) % free.length];
	var xp = 0;
	{
		var _g = 0, _g1 = KtServer.S.heroes;
		while(_g < _g1.length) {
			var h = _g1[_g];
			++_g;
			if(h.xp > xp) xp = h.xp;
		}
	}
	var h = KtServer.addHero(type,Std["int"](Math.max(KtServer.START_XP,xp * 0.8)));
	KtServer.addLog(type + " rejoint votre équipage.");
	var txt = h.team?"Il rejoint immédiatement votre équipe de combat.":"Votre équipe de combat est complète (3 héros) : vous pourrez l'y placer depuis la liste des héros.";
	return Result.RDialog({ id : type.toLowerCase(), name : type, skin : PnjSkin.KSpecial[1], flags : [], texts : ["Un capitaine ! Enfin ! Je m'appelle " + type + " et je cherchais un navire pour quitter cette île.","Je me joins à vous. " + txt]});
}
KtServer.difficulty = function(i,pid) {
	var p = i.gen.pts[pid], port = i.gen.pts[0];
	var d = (p.x > port.x?p.x - port.x:port.x - p.x) + (p.y > port.y?p.y - port.y:port.y - p.y);
	return 1 + i.sea * 4 + Std["int"](i.order * 0.6) + Std["int"](d / 10);
}
KtServer.pickMonsters = function(dif,seed) {
	var g = new Generator(1,1,seed);
	var all = KtServer.db().monsters;
	var pool = [];
	var cap = Std["int"](Math.max(10,dif * 7));
	{
		var _g = 0;
		while(_g < all.length) {
			var m = all[_g];
			++_g;
			var l = m.lvl;
			if(l >= 100) continue;
			var isBoss = false;
			{
				var _g1 = 0, _g2 = KtServer.BOSSES;
				while(_g1 < _g2.length) {
					var b = _g2[_g1];
					++_g1;
					if(b == m.id) isBoss = true;
				}
			}
			if(isBoss) continue;
			if(l <= cap) pool.push(m);
		}
	}
	var budget = dif * 10;
	var out = [];
	var tries = 0;
	while(budget > 0 && out.length < 6 && tries++ < 200) {
		var m = pool[g.rnd(pool.length)];
		var l = m.lvl;
		if(budget - l < -5) continue;
		out.push(m.id);
		budget -= l;
	}
	if(out.length == 0) out.push("BLOB");
	return out;
}
KtServer.startFight = function(i,pid) {
	var used = KtServer.usedBits(i.id);
	var k = i.kinds[pid];
	var boss = null;
	var $e = k;
	switch( $e[1] ) {
	case 1:
	{
		if(used.get(pid)) return KtServer.refresh();
	}break;
	case 14:
	var m = $e[2];
	{
		if(used.get(pid)) return KtServer.refresh();
		boss = m;
	}break;
	default:{
		return KtServer.refresh();
	}break;
	}
	var f = KtServer.fighters();
	if(f.length == 0) return Result.RMessage("death","Tous vos héros sont épuisés. Reposez-vous à l'auberge, au port, ou buvez une potion de runes.");
	var dif = KtServer.difficulty(i,pid);
	var mons = KtServer.pickMonsters(boss == null?dif:Std["int"](dif * 0.5),i.seed + pid * 31 + KtServer.S.fights);
	if(boss != null) {
		if(boss == KtServer.FINAL_BOSS) mons = [];
		mons.push(boss);
	}
	KtServer.S.fights++;
	KtServer.S.fight = { fid : KtServer.S.fights, iid : i.id, pid : pid, boss : boss != null, dif : dif + (boss != null?5:0), monsters : mons};
	var hs = [];
	{
		var _g = 0;
		while(_g < f.length) {
			var h = f[_g];
			++_g;
			hs.push({ type : h.type, id : h.id, name : null, skills : h.skills, knowledge : h.knowledge, awakening : h.awakening, grid : h.grid, specials : h.specials});
		}
	}
	var g = new Generator(1,1,i.seed + pid);
	var spec = { heroes : hs, monsters : mons, tuto : false, loc : { wid : (i.sea * 2 + g.rnd(3)) % 14, bg : g.rnd(5), mood : g.rnd(5), colorSet : g.rnd(5), seed : g.rnd(10000)}};
	return Result.RMulti([Result.RFight(KtServer.S.fight.fid,haxe.Serializer.run(spec)),KtServer.refresh()]);
}
KtServer.endFight = function(fid,data) {
	var f = KtServer.S.fight;
	if(f == null || f.fid != fid) return Result.RMulti([Result.RMap(KtServer.current()),KtServer.refresh()]);
	KtServer.S.fight = null;
	var gc = null;
	try {
		gc = haxe.Unserializer.run(data);
	}
	catch( $e0 ) {
		{
			var e = $e0;
			gc = null;
		}
	}
	var win = false;
	var st = null;
	if(gc != null) {
		win = gc._w == true || gc.w == true;
		st = gc._st != null?gc._st:gc.st;
	}
	if(st != null) {
		var _g = 0;
		while(_g < st.length) {
			var o = st[_g];
			++_g;
			var hid = o._id != null?o._id:o.id;
			var g = o._g != null?o._g:o.g;
			{
				var _g1 = 0, _g2 = KtServer.S.heroes;
				while(_g1 < _g2.length) {
					var h = _g2[_g1];
					++_g1;
					if(h.id == hid) {
						h.grid = g;
						var sp = o._s != null?o._s:o.s;
						var a = [];
						if(sp != null) {
							var _g3 = 0;
							while(_g3 < sp.length) {
								var x = sp[_g3];
								++_g3;
								a.push(Std.string(x));
							}
						}
						h.specials = a;
					}
				}
			}
		}
	}
	var i = KtServer.getIsland(f.iid);
	var r = [];
	if(win) {
		KtServer.S.wins++;
		KtServer.usedBits(i.id).set(f.pid);
		var t = KtServer.team();
		var xp = Math.ceil(f.dif / Math.max(1,t.length)) + (f.boss?f.dif:0);
		var gold = f.dif * 2 + Std.random(f.dif + 1);
		KtServer.S.gold += gold;
		KtServer.S.score += f.dif * 10;
		var ups = [];
		{
			var _g = 0;
			while(_g < t.length) {
				var h = t[_g];
				++_g;
				var old = KtServer.level(h.xp);
				h.xp += xp;
				if(KtServer.level(h.xp) > old) ups.push(h.type + " passe au niveau " + KtServer.level(h.xp));
			}
		}
		KtServer.addLog("Victoire ! +" + xp + " XP, +" + gold + " or.");
		var msg = "Victoire ! Chaque héros gagne " + xp + " points d'expérience et vous ramassez " + gold + " pièces d'or.";
		if(ups.length > 0) msg += "<br/>" + ups.join(", ") + " : de nouvelles compétences sont disponibles !";
		r.push(Result.RMessage("fight",msg));
		if(f.boss) {
			if(i.last) {
				KtServer.S.won = true;
				KtServer.S.score += 5000;
				r.push(Result.RWin(KtServer.winInfos()));
			}
			else {
				KtServer.S.frags[i.sea]++;
				KtServer.S.score += 500;
				var need = KtServer.FRAGS[i.sea] - KtServer.S.frags[i.sea];
				var txt = "Le gardien est vaincu ! Vous récupérez un fragment de carte de " + KtServer.SEA_NAMES[i.sea] + ".";
				if(need > 0) txt += " Encore " + need + " à trouver.";
				else {
					if(KtServer.S.unlocked < i.sea + 1) KtServer.S.unlocked = i.sea + 1;
					txt += " La carte est complète : la route vers " + KtServer.SEA_NAMES[i.sea + 1] + " est ouverte !";
				}
				KtServer.addLog(txt);
				r.push(Result.RMessage("map",txt));
			}
		}
	}
	else {
		KtServer.addLog("Défaite face aux monstres.");
		r.push(Result.RMessage("death","Vos héros battent en retraite… Reposez-vous avant de retenter votre chance."));
	}
	r.unshift(Result.RMap(KtServer.current()));
	r.push(KtServer.refresh());
	return Result.RMulti(r);
}
KtServer.winInfos = function() {
	var heroes = [];
	{
		var _g = 0, _g1 = KtServer.S.heroes;
		while(_g < _g1.length) {
			var h = _g1[_g];
			++_g;
			heroes.push({ id : h.type.toLowerCase(), name : h.type, level : KtServer.level(h.xp)});
		}
	}
	return { texts : ["Chronatorgh est vaincu ! Le temps reprend son cours sur la mer de Nuages.","Votre équipage","Niveau","Votre voyage","Remerciements","Jeu original|Motion Twin (Muxxu, 2011)","Version solo|KotionTwin","Merci d'avoir joué !","Votre score : " + KtServer.S.score,"Vous pouvez continuer à explorer|ou recommencer une nouvelle aventure","Odyssey","Cliquez pour continuer"], pnjs : [{ id : "oracle", name : "L'Oracle", skin : PnjSkin.KSpecial[1]}], heroes : heroes, stats : [KtServer.S.fights + " combats, " + KtServer.S.wins + " victoires",KtServer.S.visited.length + " îles visitées"]};
}
KtServer.btn = function(act,icon,label,extra) {
	return "<a href='#' class='act' data-act='" + act + "'><img src='img/icons/icon_" + icon + ".png' alt=''/> " + label + (extra == null?"":" <small>" + extra + "</small>") + "</a>";
}
KtServer.menu = function() {
	if(KtServer.S.fight != null) return "";
	if(KtServer.S.cur == null) {
		if(KtServer.S.pending != null && KtServer.S.pending.substr(0,7) == "debark:") {
			var i = KtServer.getIsland(Std.parseInt(KtServer.S.pending.substr(7)));
			return "<h3>" + KtServer.esc(i.name) + "</h3>" + KtServer.btn("debark","debark","Débarquer") + KtServer.btn("cancel","cancel","Reprendre la mer");
		}
		return "<h3>" + KtServer.esc(KtServer.SEA_NAMES[KtServer.S.sea]) + "</h3><p class='info'>Cliquez sur la mer pour naviguer, sur une île pour y accoster.</p>" + (KtServer.S.potions > 0?KtServer.btn("potion","potion","Boire une potion de runes"):"");
	}
	var i = KtServer.curIsland();
	var pid = KtServer.S.cur.pid;
	var used = KtServer.usedBits(i.id);
	var k = i.kinds[pid];
	var h = "<h3>" + KtServer.esc(i.name) + " — " + KtServer.placeName(k) + "</h3>";
	var $e = k;
	switch( $e[1] ) {
	case 4:
	{
		h += KtServer.btn("do_leave","sail","Reprendre la mer");
		h += KtServer.btn("do_rest","sleep","Camper au port","3 rations, rend un peu de runes");
		h += KtServer.btn("do_food","food","Acheter des vivres","2 or la ration");
	}break;
	case 1:
	{
		if(used.get(pid)) h += "<p class='info'>Les monstres ont été vaincus.</p>";
		else h += "<p class='info'>Des monstres bloquent le passage. Niveau de danger : " + KtServer.difficulty(i,pid) + ".</p>" + KtServer.btn("do_fight","fight","Combattre");
	}break;
	case 14:
	var m = $e[2];
	{
		var md = KtServer.monsterDb(m);
		if(used.get(pid)) h += "<p class='info'>Le gardien a été vaincu.</p>";
		else h += "<p class='info'>" + KtServer.esc(md == null?m:md.name) + " garde un fragment de carte !</p>" + KtServer.btn("do_fight","fight","Affronter le gardien");
	}break;
	case 7:
	{
		h += KtServer.btn("do_inn","sleep","Dormir à l'auberge",KtServer.innPrice() + " or, rend toutes les runes");
		h += KtServer.btn("do_food","food","Acheter des vivres","2 or la ration");
	}break;
	case 8:
	{
		if(used.get(pid)) h += "<p class='info'>La fontaine est tarie.</p>";
		else h += KtServer.btn("do_fountain","heal","Boire à la fontaine","rend des runes à tous");
	}break;
	case 13:
	{
		h += KtServer.btn("do_potion","potion","Acheter une potion de runes",KtServer.potionPrice() + " or");
		h += KtServer.btn("do_food","food","Acheter des vivres","2 or la ration");
		h += KtServer.btn("do_hold","sail","Agrandir la cale",40 + 20 * KtServer.S.sea + " or, +5 rations");
	}break;
	case 16:
	{
		if(used.get(pid)) h += "<p class='info'>Le sanctuaire est silencieux.</p>";
		else h += KtServer.btn("do_shrine","shrine","Prier au sanctuaire","+1 éveil pour un héros");
	}break;
	case 15:
	{
		if(used.get(pid)) h += "<p class='info'>Vous avez lu tous les grimoires.</p>";
		else h += KtServer.btn("do_library","library","Étudier les grimoires","+1 connaissance pour un héros");
	}break;
	default:{
		h += "<p class='info'>Cliquez sur un lieu relié par un chemin pour vous y rendre.</p>";
	}break;
	}
	if(KtServer.S.potions > 0) h += KtServer.btn("potion","potion","Boire une potion de runes");
	return h;
}
KtServer.placeName = function(k) {
	return (function($this) {
		var $r;
		var $e = k;
		switch( $e[1] ) {
		case 4:
		{
			$r = "Port";
		}break;
		case 1:
		{
			$r = "Monstres";
		}break;
		case 14:
		{
			$r = "Gardien";
		}break;
		case 3:
		{
			$r = "Trésor";
		}break;
		case 7:
		{
			$r = "Auberge";
		}break;
		case 8:
		{
			$r = "Fontaine";
		}break;
		case 13:
		{
			$r = "Marchand";
		}break;
		case 16:
		{
			$r = "Sanctuaire";
		}break;
		case 15:
		{
			$r = "Bibliothèque";
		}break;
		case 6:
		{
			$r = "Habitant";
		}break;
		case 5:
		{
			$r = "Voyageur";
		}break;
		case 2:
		{
			$r = "Objet";
		}break;
		default:{
			$r = "Chemin";
		}break;
		}
		return $r;
	}(this));
}
KtServer.state = function() {
	var hs = [];
	{
		var _g = 0, _g1 = KtServer.S.heroes;
		while(_g < _g1.length) {
			var h = _g1[_g];
			++_g;
			var d = KtServer.heroDb(h.type);
			var lvl = KtServer.level(h.xp);
			var spent = 0;
			{
				var _g2 = 0, _g3 = h.skills;
				while(_g2 < _g3.length) {
					var s = _g3[_g2];
					++_g2;
					var sd = KtServer.skillDb(s);
					if(sd != null) spent += sd.price;
				}
			}
			var sks = [];
			var list = d == null?[]:d.skills;
			{
				var _g2 = 0;
				while(_g2 < list.length) {
					var s = list[_g2];
					++_g2;
					var sd = KtServer.skillDb(s);
					var have = false;
					{
						var _g3 = 0, _g4 = h.skills;
						while(_g3 < _g4.length) {
							var x = _g4[_g3];
							++_g3;
							if(x == s) have = true;
						}
					}
					sks.push({ id : s, name : sd == null?s:sd.name, desc : sd == null?"":sd.desc, price : sd == null?1:sd.price, have : have});
				}
			}
			hs.push({ id : h.id, type : h.type, xp : h.xp, level : lvl, xpCur : h.xp - KtServer.xpFor(lvl), xpNext : KtServer.xpFor(lvl + 1) - KtServer.xpFor(lvl), points : lvl - spent, skills : sks, knowledge : h.knowledge, awakening : h.awakening, grid : KtServer.gridOf(h), gridMax : KtServer.gridMax(h), team : h.team});
		}
	}
	return { heroes : hs, gold : KtServer.S.gold, food : KtServer.S.food, foodMax : KtServer.S.foodMax, potions : KtServer.S.potions, sea : KtServer.S.sea, seaName : KtServer.SEA_NAMES[KtServer.S.sea], frags : KtServer.S.frags, fragsMax : KtServer.FRAGS, unlocked : KtServer.S.unlocked, fights : KtServer.S.fights, wins : KtServer.S.wins, score : KtServer.S.score, won : KtServer.S.won, log : KtServer.S.log, fighting : KtServer.S.fight != null, onIsland : KtServer.S.cur != null};
}
KtServer.learn = function(hid,skill) {
	{
		var _g = 0, _g1 = KtServer.S.heroes;
		while(_g < _g1.length) {
			var h = _g1[_g];
			++_g;
			if(h.id == hid) {
				if(KtServer.S.fight != null) return "Impossible pendant un combat.";
				{
					var _g2 = 0, _g3 = h.skills;
					while(_g2 < _g3.length) {
						var x = _g3[_g2];
						++_g2;
						if(x == skill) return "Compétence déjà apprise.";
					}
				}
				var d = KtServer.heroDb(h.type);
				var ok = false;
				var list = d.skills;
				{
					var _g2 = 0;
					while(_g2 < list.length) {
						var s = list[_g2];
						++_g2;
						if(s == skill) ok = true;
					}
				}
				if(!ok) return "Compétence inconnue.";
				var spent = 0;
				{
					var _g2 = 0, _g3 = h.skills;
					while(_g2 < _g3.length) {
						var s = _g3[_g2];
						++_g2;
						spent += KtServer.skillDb(s).price;
					}
				}
				if(KtServer.level(h.xp) - spent < KtServer.skillDb(skill).price) return "Pas assez de points de compétence.";
				h.skills.push(skill);
				h.grid = null;
				h.specials = null;
				KtServer.addLog(h.type + " apprend « " + KtServer.skillDb(skill).name + " ».");
				return null;
			}
		}
	}
	return "Héros introuvable.";
}
KtServer.setTeam = function(hid,on) {
	if(KtServer.S.fight != null) return "Impossible pendant un combat.";
	{
		var _g = 0, _g1 = KtServer.S.heroes;
		while(_g < _g1.length) {
			var h = _g1[_g];
			++_g;
			if(h.id == hid) {
				if(on && !h.team && KtServer.teamCount() >= KtServer.MAX_TEAM) return "L'équipe de combat compte déjà 3 héros.";
				if(!on && h.team && KtServer.teamCount() <= 1) return "Il faut au moins un héros dans l'équipe.";
				h.team = on;
				return null;
			}
		}
	}
	return "Héros introuvable.";
}
KtServer.main = function() {
	var api = { newGame : $closure(KtServer,"newGame"), load : $closure(KtServer,"load"), save : $closure(KtServer,"save"), init : $closure(KtServer,"init"), action : $closure(KtServer,"action"), state : $closure(KtServer,"state"), learn : $closure(KtServer,"learn"), setTeam : $closure(KtServer,"setTeam"), level : $closure(KtServer,"level")};
	window.KtOdy = api;
}
KtServer.prototype.__class__ = KtServer;
Bits = function(a) { if( a === $_ ) return; {
	this.a = a == null?[]:a;
}}
Bits.__name__ = ["Bits"];
Bits.prototype.a = null;
Bits.prototype.get = function(i) {
	var k = i >> 5;
	if(k >= this.a.length) return false;
	return (this.a[k] >> (i & 31) & 1) != 0;
}
Bits.prototype.set = function(i,b) {
	if(b == null) b = true;
	var k = i >> 5;
	while(this.a.length <= k) this.a.push(0);
	if(b) this.a[k] |= 1 << (i & 31);
	else this.a[k] &= ~(1 << (i & 31));
}
Bits.prototype.count = function() {
	var n = 0;
	{
		var _g = 0, _g1 = this.a;
		while(_g < _g1.length) {
			var v = _g1[_g];
			++_g;
			var x = v;
			{
				var _g2 = 0;
				while(_g2 < 32) {
					var i = _g2++;
					if((x >> i & 1) != 0) n++;
				}
			}
		}
	}
	return n;
}
Bits.prototype.copy = function() {
	return new Bits(this.a.copy());
}
Bits.prototype.__class__ = Bits;
Const = function() { }
Const.__name__ = ["Const"];
Const.BP = function(x) {
	return Math.floor(x / 60);
}
Const.MAP_REQ = function(mapMax) {
	return mapMax;
}
Const.calculateDist = function(dx,dy,wind) {
	var d = Math.sqrt(dx * dx + dy * dy);
	if(d == 0) return 0;
	var wa = (wind + 4) * Math.PI / 4;
	var c = (dx * Math.cos(wa) + dy * Math.sin(wa)) / d;
	return Math.ceil(d * 10 * (1 - c * 0.3));
}
Const.prototype.__class__ = Const;
IslandState = { __ename__ : ["IslandState"], __constructs__ : ["SEFree","SEExplored","SECompleted"] }
IslandState.SEFree = ["SEFree",0];
IslandState.SEFree.toString = $estr;
IslandState.SEFree.__enum__ = IslandState;
IslandState.SEExplored = ["SEExplored",1];
IslandState.SEExplored.toString = $estr;
IslandState.SEExplored.__enum__ = IslandState;
IslandState.SECompleted = ["SECompleted",2];
IslandState.SECompleted.toString = $estr;
IslandState.SECompleted.__enum__ = IslandState;
_PK = { __ename__ : ["_PK"], __constructs__ : ["PEmpty","PMonsters","PObject","PGold","PPort","PRumor","PPnj","PInn","PFountain","PTest","PRuins","PDistill","PDirection","PMerchant","PBoss","PLibrary","PShrine","PGod","PUpFood"] }
_PK.PEmpty = ["PEmpty",0];
_PK.PEmpty.toString = $estr;
_PK.PEmpty.__enum__ = _PK;
_PK.PMonsters = ["PMonsters",1];
_PK.PMonsters.toString = $estr;
_PK.PMonsters.__enum__ = _PK;
_PK.PObject = function(o) { var $x = ["PObject",2,o]; $x.__enum__ = _PK; $x.toString = $estr; return $x; }
_PK.PGold = function(n) { var $x = ["PGold",3,n]; $x.__enum__ = _PK; $x.toString = $estr; return $x; }
_PK.PPort = ["PPort",4];
_PK.PPort.toString = $estr;
_PK.PPort.__enum__ = _PK;
_PK.PRumor = function(r) { var $x = ["PRumor",5,r]; $x.__enum__ = _PK; $x.toString = $estr; return $x; }
_PK.PPnj = function(p) { var $x = ["PPnj",6,p]; $x.__enum__ = _PK; $x.toString = $estr; return $x; }
_PK.PInn = ["PInn",7];
_PK.PInn.toString = $estr;
_PK.PInn.__enum__ = _PK;
_PK.PFountain = ["PFountain",8];
_PK.PFountain.toString = $estr;
_PK.PFountain.__enum__ = _PK;
_PK.PTest = ["PTest",9];
_PK.PTest.toString = $estr;
_PK.PTest.__enum__ = _PK;
_PK.PRuins = ["PRuins",10];
_PK.PRuins.toString = $estr;
_PK.PRuins.__enum__ = _PK;
_PK.PDistill = ["PDistill",11];
_PK.PDistill.toString = $estr;
_PK.PDistill.__enum__ = _PK;
_PK.PDirection = ["PDirection",12];
_PK.PDirection.toString = $estr;
_PK.PDirection.__enum__ = _PK;
_PK.PMerchant = ["PMerchant",13];
_PK.PMerchant.toString = $estr;
_PK.PMerchant.__enum__ = _PK;
_PK.PBoss = function(m) { var $x = ["PBoss",14,m]; $x.__enum__ = _PK; $x.toString = $estr; return $x; }
_PK.PLibrary = ["PLibrary",15];
_PK.PLibrary.toString = $estr;
_PK.PLibrary.__enum__ = _PK;
_PK.PShrine = ["PShrine",16];
_PK.PShrine.toString = $estr;
_PK.PShrine.__enum__ = _PK;
_PK.PGod = function(g) { var $x = ["PGod",17,g]; $x.__enum__ = _PK; $x.toString = $estr; return $x; }
_PK.PUpFood = ["PUpFood",18];
_PK.PUpFood.toString = $estr;
_PK.PUpFood.__enum__ = _PK;
DialogFlag = { __ename__ : ["DialogFlag"], __constructs__ : ["FPassive","FSell","FChooseObject","FNext"] }
DialogFlag.FPassive = ["FPassive",0];
DialogFlag.FPassive.toString = $estr;
DialogFlag.FPassive.__enum__ = DialogFlag;
DialogFlag.FSell = function(obj,price) { var $x = ["FSell",1,obj,price]; $x.__enum__ = DialogFlag; $x.toString = $estr; return $x; }
DialogFlag.FChooseObject = function(inv) { var $x = ["FChooseObject",2,inv]; $x.__enum__ = DialogFlag; $x.toString = $estr; return $x; }
DialogFlag.FNext = function(r) { var $x = ["FNext",3,r]; $x.__enum__ = DialogFlag; $x.toString = $estr; return $x; }
Act = { __ename__ : ["Act"], __constructs__ : ["ALoad","AMoveTo","ASelectIsland","ARequestDebark","AMoveToPlaces","AAction","AUsePotion","AReloadActions","AHealRunes","AEndFight","ALogError"] }
Act.ALoad = function(x,y,move) { var $x = ["ALoad",0,x,y,move]; $x.__enum__ = Act; $x.toString = $estr; return $x; }
Act.AMoveTo = function(x,y,move) { var $x = ["AMoveTo",1,x,y,move]; $x.__enum__ = Act; $x.toString = $estr; return $x; }
Act.ASelectIsland = function(x,y,move,iid) { var $x = ["ASelectIsland",2,x,y,move,iid]; $x.__enum__ = Act; $x.toString = $estr; return $x; }
Act.ARequestDebark = function(iid) { var $x = ["ARequestDebark",3,iid]; $x.__enum__ = Act; $x.toString = $estr; return $x; }
Act.AMoveToPlaces = function(pl) { var $x = ["AMoveToPlaces",4,pl]; $x.__enum__ = Act; $x.toString = $estr; return $x; }
Act.AAction = function(act,param) { var $x = ["AAction",5,act,param]; $x.__enum__ = Act; $x.toString = $estr; return $x; }
Act.AUsePotion = function(hid) { var $x = ["AUsePotion",6,hid]; $x.__enum__ = Act; $x.toString = $estr; return $x; }
Act.AReloadActions = ["AReloadActions",7];
Act.AReloadActions.toString = $estr;
Act.AReloadActions.__enum__ = Act;
Act.AHealRunes = function(fid) { var $x = ["AHealRunes",8,fid]; $x.__enum__ = Act; $x.toString = $estr; return $x; }
Act.AEndFight = function(fid,data) { var $x = ["AEndFight",9,fid,data]; $x.__enum__ = Act; $x.toString = $estr; return $x; }
Act.ALogError = function(fid,msg) { var $x = ["ALogError",10,fid,msg]; $x.__enum__ = Act; $x.toString = $estr; return $x; }
Result = { __ename__ : ["Result"], __constructs__ : ["RNothing","RGoto","RDialog","RMessage","RQuestion","RSelectHero","RRefresh","RMulti","RRunAction","RRemovePoint","RAddPoints","RWin","RMap","RSea","RMove","RFight","RHeal","RHealGame"] }
Result.RNothing = ["RNothing",0];
Result.RNothing.toString = $estr;
Result.RNothing.__enum__ = Result;
Result.RGoto = function(url) { var $x = ["RGoto",1,url]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RDialog = function(d) { var $x = ["RDialog",2,d]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RMessage = function(icon,text,url) { var $x = ["RMessage",3,icon,text,url]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RQuestion = function(icon,act,text) { var $x = ["RQuestion",4,icon,act,text]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RSelectHero = function(text,hl,potion) { var $x = ["RSelectHero",5,text,hl,potion]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RRefresh = function(infos) { var $x = ["RRefresh",6,infos]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RMulti = function(r) { var $x = ["RMulti",7,r]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RRunAction = function(act) { var $x = ["RRunAction",8,act]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RRemovePoint = function(x,y,k) { var $x = ["RRemovePoint",9,x,y,k]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RAddPoints = function(pl) { var $x = ["RAddPoints",10,pl]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RWin = function(w) { var $x = ["RWin",11,w]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RMap = function(cur) { var $x = ["RMap",12,cur]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RSea = function(s) { var $x = ["RSea",13,s]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RMove = function(r) { var $x = ["RMove",14,r]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RFight = function(fid,data) { var $x = ["RFight",15,fid,data]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
Result.RHeal = ["RHeal",16];
Result.RHeal.toString = $estr;
Result.RHeal.__enum__ = Result;
Result.RHealGame = function(fid,tokens) { var $x = ["RHealGame",17,fid,tokens]; $x.__enum__ = Result; $x.toString = $estr; return $x; }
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
$_ = {}
js.Boot.__res = {}
js.Boot.__init();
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
haxe.Unserializer.DEFAULT_RESOLVER = Type;
haxe.Unserializer.BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789%:";
haxe.Unserializer.CODES = null;
js.Lib.onerror = null;
haxe.Serializer.USE_CACHE = false;
haxe.Serializer.USE_ENUM_INDEX = false;
haxe.Serializer.BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789%:";
KtServer.SEAS = 6;
KtServer.SW = 12;
KtServer.SH = 8;
KtServer.COLS = 3;
KtServer.START_XP = 12;
KtServer.MAX_TEAM = 3;
KtServer.SEA_NAMES = ["Mer du Destin","Mer des Brumes","Mer d'Hypérion","Mer des Tritons","Mer de Tartan","Mer de Chronos"];
KtServer.ISLAND_NAMES = [["Île de l'Oracle","Île Rékiphie","Îlot de Minakton","Île aux Épaves","Île des Galupins","Îlot Pétrel"],["Île Brumeuse","Îlot de Kalyx","Île des Ronces","Île Sargasse","Îlot du Phare","Île Mélanthe"],["Île d'Hypérion","Îlot Ardent","Île des Statues","Île Dorée","Îlot de Sélos","Île Cendrée"],["Île de Tristan","Îlot des Coraux","Île des Algues","Île Nacrée","Îlot de Thétis","Île Écumante"],["Île de Tartan","Îlot du Cyclope","Île Fumante","Île des Forges","Îlot Noir","Île des Titans"],["Île de Chronos","Îlot du Sablier","Île Oubliée","Île des Âges","Îlot d'Éon","Île Ultime"]];
KtServer.BOSSES = ["BIG_SNAKE","HYPERION_EMISSARY","TRISTAN","MINOTAUR","TARTAR_CYCLOP","KEVINATHAN"];
KtServer.FINAL_BOSS = "CHRONOS";
KtServer.FRAGS = [3,3,3,3,3,1];
KtServer.RUMORS = ["On raconte que la boussole indique toujours l'île où dort le prochain fragment de carte.","Les sanctuaires éveillent l'esprit des héros. Plus de lignes dans la grille, plus de puissance !","Un marchand ambulant vend des potions de runes à prix d'or. Elles valent bien leur prix.","Le vent souffle dans une direction différente chaque jour : naviguer contre lui consomme plus de vivres.","Les bibliothèques renferment des grimoires qui élargissent la grille d'un héros.","Certains héros errent sur les îles, en quête d'un capitaine. Peut-être accepteront-ils de vous suivre ?","Le seigneur cobra garde jalousement un fragment de carte de la mer du Destin.","Chronatorgh, maître du temps, attend les aventuriers au bout de la sixième mer.","Les monstres des mers lointaines sont bien plus coriaces : renforcez votre équipage avant de partir."];
Const.ISIZE = 16;
Const.BSIZE = 60;
Const.DIST_PREC = 10;
Const.FOOD_DIST = 2400;
KtServer.main()