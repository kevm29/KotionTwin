/* Teacher Story — sérialisation Haxe 2 (haxe.Serializer / haxe.Unserializer) pour parler au client Flash.
 * Représentations JavaScript :
 *   énumération   { e: 'NomNatif', i: index, a: [arguments] }   (les noms des constructeurs sont obfusqués : on
 *                 envoie toujours l'index, le client accepte le format « j »)
 *   haxe.List     { list: [...] }
 *   IntHash       { ihash: { clé: valeur } }      Hash : { hash: { clé: valeur } }
 *   Date          objet Date JavaScript (format « v » en heure locale)
 *   instance      { cls: 'NomDeClasse', f: { champ: valeur } }   (lecture seule, pour l'état du jeu)
 */
(function (root) {
'use strict';

function pad(n) { return (n < 10 ? '0' : '') + n; }
function dateStr(d) {
	return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
		pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
}
function strDate(s) {
	var k = s.split(' '), y = k[0].split('-'), t = (k[1] || '0:0:0').split(':');
	return new Date(+y[0], +y[1] - 1, +y[2], +t[0], +t[1], +t[2]);
}

function unserialize(str) {
	var p = 0, scache = [], cache = [];
	function readInt() {
		var s = p; if (str[p] === '-') p++;
		while (p < str.length && str[p] >= '0' && str[p] <= '9') p++;
		return parseInt(str.slice(s, p), 10);
	}
	function readFloat() {
		var s = p; while (p < str.length && /[0-9eE.+\-]/.test(str[p])) p++;
		return parseFloat(str.slice(s, p));
	}
	function readFields(o) {
		for (;;) {
			if (p >= str.length) throw new Error('hxser : fin inattendue');
			if (str[p] === 'g') { p++; return; }
			var k = run(); o[k] = run();
		}
	}
	function run() {
		var c = str[p++], o, a, n, k, name;
		switch (c) {
		case 'n': return null;
		case 't': return true;
		case 'f': return false;
		case 'z': return 0;
		case 'i': return readInt();
		case 'd': return readFloat();
		case 'k': return NaN;
		case 'm': return -Infinity;
		case 'p': return Infinity;
		case 'y':
			n = readInt(); p++;
			var s = decodeURIComponent(str.substr(p, n)); p += n; scache.push(s); return s;
		case 'R': return scache[readInt()];
		case 'r': return cache[readInt()];
		case 'o': o = {}; cache.push(o); readFields(o); return o;
		case 'a':
			a = []; cache.push(a);
			for (;;) {
				var ch = str[p];
				if (ch === 'h') { p++; break; }
				if (ch === 'u') { p++; n = readInt(); for (k = 0; k < n; k++) a.push(null); }
				else a.push(run());
			}
			return a;
		case 'l':
			a = []; o = { list: a }; cache.push(o);
			while (str[p] !== 'h') a.push(run());
			p++; return o;
		case 'q':
			o = { ihash: {} }; cache.push(o);
			while (str[p] === ':') { p++; k = readInt(); o.ihash[k] = run(); }
			p++; return o;
		case 'b':
			o = { hash: {} }; cache.push(o);
			while (str[p] !== 'h') { k = run(); o.hash[k] = run(); }
			p++; return o;
		case 'v':
			o = strDate(str.substr(p, 19)); p += 19; cache.push(o); return o;
		case 'c':
			name = run(); o = { cls: name, f: {} }; cache.push(o); readFields(o.f); return o;
		case 'j':
			name = run(); p++; k = readInt(); p++; n = readInt();
			o = { e: name, i: k, a: [] }; cache.push(o);
			for (var j = 0; j < n; j++) o.a.push(run());
			return o;
		case 'w':
			name = run(); var tag = run(); p++; n = readInt();
			o = { e: name, tag: tag, a: [] }; cache.push(o);
			for (var j2 = 0; j2 < n; j2++) o.a.push(run());
			return o;
		case 'x': throw run();
		case 's': // haxe.io.Bytes (inutilisé ici) : on saute
			n = readInt(); p++; p += n; return null;
		default: throw new Error('hxser : format inconnu « ' + c + ' » à ' + (p - 1));
		}
	}
	return run();
}

function serialize(v) {
	var out = [], scache = new Map();
	function str(s) {
		if (scache.has(s)) { out.push('R' + scache.get(s)); return; }
		scache.set(s, scache.size);
		var e = encodeURIComponent(s); out.push('y' + e.length + ':' + e);
	}
	function run(v) {
		if (v === null || v === undefined) { out.push('n'); return; }
		switch (typeof v) {
		case 'boolean': out.push(v ? 't' : 'f'); return;
		case 'number':
			if (Number.isInteger(v) && Math.abs(v) < 2147483648) { out.push(v === 0 ? 'z' : 'i' + v); return; }
			if (Number.isNaN(v)) { out.push('k'); return; }
			if (v === Infinity) { out.push('p'); return; }
			if (v === -Infinity) { out.push('m'); return; }
			out.push('d' + v); return;
		case 'string': str(v); return;
		}
		if (v instanceof Date) { out.push('v' + dateStr(v)); return; }
		if (Array.isArray(v)) {
			out.push('a'); var nulls = 0;
			for (var i = 0; i < v.length; i++) {
				var x = v[i];
				if (x == null) { nulls++; continue; }
				if (nulls) { out.push(nulls === 1 ? 'n' : 'u' + nulls); nulls = 0; }
				run(x);
			}
			if (nulls) out.push(nulls === 1 ? 'n' : 'u' + nulls);
			out.push('h'); return;
		}
		if (Array.isArray(v.list)) { out.push('l'); v.list.forEach(run); out.push('h'); return; }
		if (v.ihash) {
			out.push('q');
			Object.keys(v.ihash).forEach(function (k) { out.push(':' + k); run(v.ihash[k]); });
			out.push('h'); return;
		}
		if (v.hash) {
			out.push('b');
			Object.keys(v.hash).forEach(function (k) { str(k); run(v.hash[k]); });
			out.push('h'); return;
		}
		if (typeof v.e === 'string' && typeof v.i === 'number') {
			out.push('j'); str(v.e); out.push(':' + v.i + ':' + (v.a ? v.a.length : 0));
			(v.a || []).forEach(run); return;
		}
		out.push('o');
		Object.keys(v).forEach(function (k) { str(k); run(v[k]); });
		out.push('g');
	}
	run(v);
	return out.join('');
}

function en(e, i) { return { e: e, i: i, a: Array.prototype.slice.call(arguments, 2) }; }
function list(a) { return { list: a }; }

root.KtHx = { serialize: serialize, unserialize: unserialize, en: en, list: list, dateStr: dateStr };
})(typeof window !== 'undefined' ? window : globalThis);
