/* Sérialisation au format haxe.Serializer (Haxe 2) des données passées au client de combat Flash.
 * Objets : { k: v } ; tableaux ; chaînes ; entiers ; booléens ; null ; octets via { __bytes: [..] }. */
(function (root) {
'use strict';
var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789%:';

function bytes(v) {
	var i = 0, max = v.length - 2, s = '';
	while (i < max) {
		var b1 = v[i++], b2 = v[i++], b3 = v[i++];
		s += B64.charAt(b1 >> 2) + B64.charAt(((b1 << 4) | (b2 >> 4)) & 63) + B64.charAt(((b2 << 2) | (b3 >> 6)) & 63) + B64.charAt(b3 & 63);
	}
	if (i === max) {
		var c1 = v[i++], c2 = v[i++];
		s += B64.charAt(c1 >> 2) + B64.charAt(((c1 << 4) | (c2 >> 4)) & 63) + B64.charAt((c2 << 2) & 63);
	} else if (i === max + 1) {
		var d1 = v[i++];
		s += B64.charAt(d1 >> 2) + B64.charAt((d1 << 4) & 63);
	}
	return 's' + s.length + ':' + s;
}

function ser(v) {
	if (v === null || v === undefined) return 'n';
	if (v === true) return 't';
	if (v === false) return 'f';
	if (typeof v === 'number') {
		if (v === (v | 0)) return v === 0 ? 'z' : 'i' + v;
		return 'd' + v;
	}
	if (typeof v === 'string') { var e = encodeURIComponent(v); return 'y' + e.length + ':' + e; }
	if (Array.isArray(v)) return 'a' + v.map(ser).join('') + 'h';
	if (v.__bytes) return bytes(v.__bytes);
	var out = 'o';
	for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) out += ser(k) + ser(v[k]);
	return out + 'g';
}

var api = { serialize: ser };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.HxSerial = api;
})(typeof window !== 'undefined' ? window : this);
