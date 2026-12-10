// Kingdom (Muxxu) : générateur de carte, portage JavaScript de src/data/MapGenerator.hx et
// src/data/Delaunay.hx (archive WebGamesArchives, Muxxu/Kingdom), et du codec mt.BitCodec
// (relu dans mapview.swf) qui sert à passer la carte au SWF d'origine.

// Liste chaînée qui se comporte comme haxe.List : on peut retirer l'élément courant
// pendant un parcours sans perturber l'itération.
class HList {
  constructor() { this.h = null; this.q = null; this.length = 0; }
  add(x) { const n = { item: x, next: null }; if (this.h) this.q.next = n; else this.h = n; this.q = n; this.length++; }
  push(x) { const n = { item: x, next: this.h }; this.h = n; if (!this.q) this.q = n; this.length++; }
  first() { return this.h ? this.h.item : null; }
  remove(v) {
    let prev = null, l = this.h;
    while (l) {
      if (l.item === v) {
        if (prev) prev.next = l.next; else this.h = l.next;
        if (this.q === l) this.q = prev;
        this.length--;
        return true;
      }
      prev = l; l = l.next;
    }
    return false;
  }
  *[Symbol.iterator]() { let l = this.h; while (l) { const x = l.item; l = l.next; yield x; } }
  toArray() { return [...this]; }
}

class Place {
  constructor(id, x, y) { this.id = id; this.x = x; this.y = y; this.links = new HList(); this.city = false; this.group = null; this.tag = 0; }
  dist(p) { const dx = p.x - this.x, dy = p.y - this.y; return dx * dx + dy * dy; }
}

function inCircle(p, p1, p2, p3) {
  if (p1.y === p2.y && p2.y === p3.y) return false;
  let m1, m2, mx1, mx2, my1, my2, xc, yc;
  if (p2.y === p1.y) {
    m2 = -(p3.x - p2.x) / (p3.y - p2.y); mx2 = (p2.x + p3.x) * 0.5; my2 = (p2.y + p3.y) * 0.5;
    xc = (p2.x + p1.x) * 0.5; yc = m2 * (xc - mx2) + my2;
  } else if (p3.y === p2.y) {
    m1 = -(p2.x - p1.x) / (p2.y - p1.y); mx1 = (p1.x + p2.x) * 0.5; my1 = (p1.y + p2.y) * 0.5;
    xc = (p3.x + p2.x) >> 1; yc = m1 * (xc - mx1) + my1;
  } else {
    m1 = -(p2.x - p1.x) / (p2.y - p1.y); m2 = -(p3.x - p2.x) / (p3.y - p2.y);
    mx1 = (p1.x + p2.x) * 0.5; mx2 = (p2.x + p3.x) * 0.5; my1 = (p1.y + p2.y) * 0.5; my2 = (p2.y + p3.y) * 0.5;
    xc = (m1 * mx1 - m2 * mx2 + my2 - my1) / (m1 - m2); yc = m1 * (xc - mx1) + my1;
  }
  let dx = p2.x - xc, dy = p2.y - yc;
  const rsqr = dx * dx + dy * dy;
  dx = p.x - xc; dy = p.y - yc;
  return dx * dx + dy * dy <= rsqr;
}

function delaunay(pl) {
  const nv = pl.length;
  let xmin = pl[0].x, ymin = pl[0].y, xmax = xmin, ymax = ymin;
  pl.forEach((p, i) => { p.id = i; xmin = Math.min(xmin, p.x); ymin = Math.min(ymin, p.y); xmax = Math.max(xmax, p.x); ymax = Math.max(ymax, p.y); });
  const dmax = Math.max(xmax - xmin, ymax - ymin);
  const xmid = (xmin + xmax + 1) >> 1, ymid = (ymin + ymax + 1) >> 1;
  const s1 = { x: xmid - 2 * dmax, y: ymid - dmax, id: nv }, s2 = { x: xmid, y: ymid + 2 * dmax, id: nv + 1 }, s3 = { x: xmid + 2 * dmax, y: ymid - dmax, id: nv + 2 };
  const tris = new HList();
  tris.add({ p1: s1, p2: s2, p3: s3 });
  for (let i = 0; i < nv; i++) {
    const cur = pl[i];
    const edges = [];
    for (const t of tris)
      if (inCircle(cur, t.p1, t.p2, t.p3)) {
        edges.push({ p1: t.p1, p2: t.p2 }, { p1: t.p2, p2: t.p3 }, { p1: t.p3, p2: t.p1 });
        tris.remove(t);
      }
    let j = edges.length - 2;
    while (j >= 0) {
      let k = edges.length - 1;
      while (k >= j + 1) {
        const e1 = edges[j], e2 = edges[k];
        if ((e1.p1 === e2.p1 && e1.p2 === e2.p2) || (e1.p1 === e2.p2 && e1.p2 === e2.p1)) {
          edges.splice(k, 1); edges.splice(j, 1); k -= 2; continue;
        }
        k--;
      }
      j--;
    }
    for (const e of edges) tris.add({ p1: e.p1, p2: e.p2, p3: cur });
  }
  for (const t of tris) if (t.p1.id >= nv || t.p2.id >= nv || t.p3.id >= nv) tris.remove(t);
  return tris;
}

const DIST = x => x * x;
function segDistance(p, p1, p2) {
  const dx = p2.x - p1.x, dy = p2.y - p1.y;
  const r = ((p.x - p1.x) * dx + (p.y - p1.y) * dy) / (dx * dx + dy * dy);
  if (r < 0 || r > 1) return 1000000;
  const px = p.x - (p1.x + dx * r), py = p.y - (p1.y + dy * r);
  return px * px + py * py;
}

// rnd(n) : entier aléatoire dans [0, n[ (Std.random)
export function generate(width, height, rnd) {
  let places = new HList();
  for (let p = 0; p < Math.floor(width * height / 30); p++)
    places.push(new Place(0, rnd(width - 10) + 5, rnd(height - 10) + 5));
  for (const p1 of places)
    for (const p2 of places)
      if (p1 !== p2 && p1.dist(p2) < DIST(10)) { places.remove(p1); break; }
  const aplaces = places.toArray();
  for (const t of delaunay(aplaces.map(p => ({ x: p.x, y: p.y })))) {
    const p1 = aplaces[t.p1.id], p2 = aplaces[t.p2.id], p3 = aplaces[t.p3.id];
    p2.links.remove(p1); p3.links.remove(p2); p1.links.remove(p3);
    p1.links.add(p2); p2.links.add(p3); p3.links.add(p1);
  }
  for (const p of places)
    for (const l of p.links) {
      const dx = l.x - p.x, dy = l.y - p.y;
      if (dx * dx > DIST(30) || dy * dy > DIST(24)) p.links.remove(l);
    }
  for (const p of places)
    for (const l of p.links) { l.links.remove(p); l.links.add(p); }
  for (const p of places)
    for (const p1 of places) {
      if (p === p1) continue;
      for (const p2 of p1.links) {
        if (p === p2 || p1.id > p2.id) continue;
        if (segDistance(p, p1, p2) < DIST(8)) { p1.links.remove(p2); p2.links.remove(p1); }
      }
    }
  for (const p of places) {
    if (p.links.length <= 2) continue;
    for (const p2 of p.links) {
      if (p === p2 || p2.links.length <= 2) continue;
      if (p.dist(p2) > DIST(30) && rnd(4) > 0) {
        p.links.remove(p2); p2.links.remove(p);
        if (p.links.length <= 2) break;
      }
    }
  }
  for (const p of places)
    while (p.links.length > 4) {
      let found = null;
      for (const p2 of p.links) if (p2.links.length >= 2) { found = p2; break; }
      if (!found) found = p.links.first();
      found.links.remove(p); p.links.remove(found);
    }
  // groupes connexes : on ne garde que le plus grand
  const groups = [];
  const buildGroup = (p0, g) => {
    const stack = [p0];
    while (stack.length) {
      const p = stack.pop();
      if (p.group) continue;
      p.group = g; g.push(p);
      for (const l of p.links) if (!l.group) stack.push(l);
    }
  };
  for (const p of places) if (!p.group) { const g = []; groups.push(g); buildGroup(p, g); }
  groups.sort((a, b) => b.length - a.length);
  groups.shift();
  for (const g of groups) for (const p of g) places.remove(p);
  let id = 0;
  for (const p of places) {
    p.id = id++;
    if (p.links.length >= 3) {
      let ok = true;
      for (const n of p.links) {
        if (n.city) { ok = false; break; }
        for (const n2 of n.links) if (n2.city && rnd(4) !== 0) { ok = false; break; }
      }
      if (ok) p.city = true;
    }
  }
  return {
    width, height,
    places: places.toArray().map(p => ({ id: p.id, x: p.x, y: p.y, city: p.city, links: p.links.toArray().map(l => l.id) })),
  };
}

// --- mt.BitCodec (mode « crc rapide ») ---
const B64 = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_';
class BitWriter {
  constructor() { this.nbits = 0; this.bits = 0; this.crc = 0; this.out = ''; }
  write(n, v) {
    this.nbits += n;
    this.bits = (this.bits << n) | v;
    while (this.nbits >= 6) {
      this.nbits -= 6;
      const c = (this.bits >> this.nbits) & 63;
      this.crc ^= c; this.crc &= 0xFFFFFF; this.crc = Math.imul(this.crc, c + 1);
      this.out += B64[c];
    }
  }
  toString() { if (this.nbits > 0) this.write(6 - this.nbits, 0); return this.out; }
  crcStr() { const c = this.crc; return B64[c & 63] + B64[(c >> 6) & 63] + B64[(c >> 12) & 63] + B64[(c >> 18) & 63]; }
}
const nbits = v => { let n = 0; v--; while (v > 0) { n++; v >>= 1; } return n; };

export function serialize(map) {
  const c = new BitWriter();
  const xb = nbits(map.width), yb = nbits(map.height), ib = nbits(map.places.length);
  c.write(16, map.width); c.write(16, map.height); c.write(16, map.places.length);
  for (const p of map.places) { c.write(xb, p.x); c.write(yb, p.y); c.write(1, p.city ? 1 : 0); }
  for (const p of map.places) { c.write(2, p.links.length - 1); for (const l of p.links) c.write(ib, l); }
  const s = c.toString();
  return s + c.crcStr();
}
