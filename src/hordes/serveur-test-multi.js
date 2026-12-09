// Serveur de test du multijoueur Hordes, sans Supabase : node src/hordes/serveur-test-multi.js [port]
// Sert le site et imite les quelques appels Supabase du jeu (tables hordes_parties, hordes_actions, fonctions hordes_jouer
// et hordes_heure). Ouvrir ensuite, dans plusieurs fenêtres :
//   http://localhost:8787/games/hordes/index.html?supabase=http://localhost:8787
// Les parties sont gardées en mémoire (perdues à l'arrêt du serveur).
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), PORT = +process.argv[2] || 8787;
const parties = new Map(), actions = new Map();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.gif': 'image/gif', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.swf': 'application/x-shockwave-flash' };

function send(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' });
  res.end(body === undefined ? '' : JSON.stringify(body));
}
function readBody(req) { return new Promise(ok => { let b = ''; req.on('data', c => (b += c)); req.on('end', () => { try { ok(JSON.parse(b || '{}')); } catch (e) { ok({}); } }); }); }

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  if (req.method === 'OPTIONS') return send(res, 204);
  if (u.pathname === '/rest/v1/hordes_parties') {
    if (req.method === 'POST') {
      const b = await readBody(req);
      if (!/^[A-Z0-9]{4,8}$/.test(b.code || '') || parties.has(b.code)) return send(res, 409, { message: 'code déjà pris' });
      parties.set(b.code, { code: b.code, hote: b.hote, opts: b.opts }); actions.set(b.code, []);
      return send(res, 201);
    }
    const code = (u.searchParams.get('code') || '').replace(/^eq\./, '');
    return send(res, 200, parties.has(code) ? [parties.get(code)] : []);
  }
  if (u.pathname === '/rest/v1/hordes_actions') {
    const code = (u.searchParams.get('code') || '').replace(/^eq\./, ''), after = +(u.searchParams.get('seq') || 'gt.0').replace(/^gt\./, '');
    return send(res, 200, (actions.get(code) || []).filter(a => a.seq > after).slice(0, 1000));
  }
  if (u.pathname === '/rest/v1/rpc/hordes_heure') return send(res, 200, Date.now());
  if (u.pathname === '/rest/v1/rpc/hordes_jouer') {
    const b = await readBody(req), L = actions.get(b.p_code);
    if (!L) return send(res, 400, { message: 'partie inconnue' });
    const e = { seq: L.length + 1, joueur: String(b.p_joueur), nom: String(b.p_nom), args: b.p_args || [], ms: Date.now() };
    L.push(e);
    return send(res, 200, { seq: e.seq, ms: e.ms });
  }
  // fichiers du site
  let f = path.join(ROOT, decodeURIComponent(u.pathname));
  if (!f.startsWith(ROOT)) return send(res, 403);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); return res.end('introuvable'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(PORT, () => console.log('Serveur de test Hordes multijoueur : http://localhost:' + PORT + '/games/hordes/index.html?supabase=http://localhost:' + PORT));
