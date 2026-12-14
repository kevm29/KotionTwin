// Sérialisation Haxe 2 (haxe.Serializer / haxe.Unserializer) minimale (copie de games/mx-fever/js/hxser.js,
// avec en plus les listes haxe.List : objet { list: [...] } <-> 'l…h').
// Énumérations : { e: 'NomEnum', i: index, a: [arguments] } (USE_ENUM_INDEX).
export function unserialize(str) {
  let p = 0; const scache = [], cache = [];
  const readInt = () => {
    let s = p; if (str[p] === '-') p++;
    while (p < str.length && str[p] >= '0' && str[p] <= '9') p++;
    return parseInt(str.slice(s, p), 10);
  };
  const readFloat = () => {
    let s = p; while (p < str.length && /[0-9eE.+\-]/.test(str[p])) p++;
    return parseFloat(str.slice(s, p));
  };
  function run() {
    const c = str[p++];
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
      case 'y': { const len = readInt(); p++; const s = decodeURIComponent(str.substr(p, len)); p += len; scache.push(s); return s; }
      case 's': { const len = readInt(); p++; p += len; return null; } // haxe.io.Bytes : ignorés
      case 'R': return scache[readInt()];
      case 'r': return cache[readInt()];
      case 'o': { const o = {}; cache.push(o); readFields(o); return o; }
      case 'a': {
        const a = []; cache.push(a);
        for (;;) {
          const ch = str[p];
          if (ch === 'h') { p++; break; }
          if (ch === 'u') { p++; const n = readInt(); for (let k = 0; k < n; k++) a.push(null); }
          else a.push(run());
        }
        return a;
      }
      case 'l': {
        const a = []; cache.push({ list: a });
        while (str[p] !== 'h') a.push(run());
        p++;
        return { list: a };
      }
      case 'j': {
        const name = run(); p++; const i = readInt(); p++; const n = readInt();
        const e = { e: name, i, a: [] }; cache.push(e);
        for (let k = 0; k < n; k++) e.a.push(run());
        return e;
      }
      case 'w': {
        const name = run(); const tag = run(); const n = readInt(); p++;
        const e = { e: name, tag, a: [] }; for (let k = 0; k < n; k++) e.a.push(run());
        return e;
      }
      default: throw new Error('hxser: format inconnu ' + c + ' à ' + (p - 1));
    }
  }
  function readFields(o) {
    for (;;) {
      if (str[p] === 'g') { p++; return; }
      const k = run(); o[k] = run();
    }
  }
  return run();
}

export function serialize(v) {
  const out = []; const scache = new Map();
  const str = s => {
    if (scache.has(s)) { out.push('R' + scache.get(s)); return; }
    scache.set(s, scache.size);
    const e = encodeURIComponent(s); out.push('y' + e.length + ':' + e);
  };
  function run(v) {
    if (v === null || v === undefined) return out.push('n');
    switch (typeof v) {
      case 'boolean': return out.push(v ? 't' : 'f');
      case 'number':
        if (Number.isInteger(v) && Math.abs(v) < 2 ** 31) return out.push(v === 0 ? 'z' : 'i' + v);
        if (Number.isNaN(v)) return out.push('k');
        if (v === Infinity) return out.push('p');
        if (v === -Infinity) return out.push('m');
        return out.push('d' + v);
      case 'string': return str(v);
    }
    if (Array.isArray(v)) {
      out.push('a'); let nulls = 0;
      for (const x of v) {
        if (x == null) { nulls++; continue; }
        if (nulls) { out.push(nulls === 1 ? 'n' : 'u' + nulls); nulls = 0; }
        run(x);
      }
      if (nulls) out.push(nulls === 1 ? 'n' : 'u' + nulls);
      return out.push('h');
    }
    if (Array.isArray(v.list)) { out.push('l'); v.list.forEach(run); return out.push('h'); }
    if ('e' in v && 'i' in v && Array.isArray(v.a)) {
      out.push('j'); str(v.e); out.push(':' + v.i + ':' + v.a.length); v.a.forEach(run); return;
    }
    out.push('o');
    for (const [k, x] of Object.entries(v)) { str(k); run(x); }
    out.push('g');
  }
  run(v);
  return out.join('');
}

export const en = (e, i, ...a) => ({ e, i, a });
export const list = a => ({ list: a });
