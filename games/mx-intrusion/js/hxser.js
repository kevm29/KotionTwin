// Sérialisation Haxe 2 minimale (format haxe.Serializer / haxe.Unserializer).
var HxSer = (function(){
  function List(a){ this.items = a || []; }
  function Hash(o){ this.h = o || {}; }
  function Enum(e, c, args){ this.e = e; this.c = c; this.args = args || []; }
  function str(s){ var e = encodeURIComponent(s); return 'y' + e.length + ':' + e; }
  function ser(v){
    if (v === null || v === undefined) return 'n';
    if (v === true) return 't'; if (v === false) return 'f';
    if (typeof v === 'number') {
      if (v === 0) return 'z';
      if ((v | 0) === v) return 'i' + v;
      if (isNaN(v)) return 'k'; if (v === Infinity) return 'p'; if (v === -Infinity) return 'm';
      return 'd' + v;
    }
    if (typeof v === 'string') return str(v);
    if (v instanceof List) return 'l' + v.items.map(ser).join('') + 'h';
    if (v instanceof Hash) { var r = 'b'; for (var k in v.h) r += str(k) + ser(v.h[k]); return r + 'h'; }
    if (v instanceof Enum) return 'w' + str(v.e) + str(v.c) + ':' + v.args.length + v.args.map(ser).join('');
    if (Array.isArray(v)) return 'a' + v.map(ser).join('') + 'h';
    var r = 'o'; for (var k in v) r += str(k) + ser(v[k]); return r + 'g';
  }
  function unser(s){
    var p = 0;
    function readInt(){ var st = p; if (s[p] === '-') p++; while (p < s.length && /[0-9]/.test(s[p])) p++; return parseInt(s.substring(st, p), 10); }
    function readFloat(){ var st = p; while (p < s.length && /[0-9eE.+\-]/.test(s[p])) p++; return parseFloat(s.substring(st, p)); }
    var cache = [], scache = [];
    function rd(){
      var c = s[p++];
      switch (c) {
        case 'n': return null; case 't': return true; case 'f': return false; case 'z': return 0;
        case 'i': return readInt(); case 'd': return readFloat();
        case 'k': return NaN; case 'm': return -Infinity; case 'p': return Infinity;
        case 'y': { var len = readInt(); p++; var v = decodeURIComponent(s.substr(p, len).replace(/\+/g,' ')); p += len; scache.push(v); return v; }
        case 'R': return scache[readInt()];
        case 'r': return cache[readInt()];
        case 'a': { var a = []; cache.push(a); while (true) { var ch = s[p]; if (ch === 'h') { p++; break; } if (ch === 'u') { p++; var n = readInt(); for (var i=0;i<n;i++) a.push(null); } else a.push(rd()); } return a; }
        case 'o': { var o = {}; cache.push(o); while (s[p] !== 'g') { var k = rd(); o[k] = rd(); } p++; return o; }
        case 'l': { var l = new List(); cache.push(l); while (s[p] !== 'h') l.items.push(rd()); p++; return l; }
        case 'b': { var h = new Hash(); cache.push(h); while (s[p] !== 'h') { var k = rd(); h.h[k] = rd(); } p++; return h; }
        case 'w': { var e = rd(), k = rd(); p++; var n = readInt(), args = []; for (var i=0;i<n;i++) args.push(rd()); var en = new Enum(e,k,args); cache.push(en); return en; }
        case 'j': { var e = rd(); p++; var idx = readInt(); p++; var n = readInt(), args = []; for (var i=0;i<n;i++) args.push(rd()); var en = new Enum(e,idx,args); cache.push(en); return en; }
        case 'x': throw rd();
        default: throw 'HxSer: code inconnu ' + c + ' à ' + (p-1);
      }
    }
    return rd();
  }
  return { List: List, Hash: Hash, Enum: Enum, serialize: ser, unserialize: unser };
})();
