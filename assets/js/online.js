// Classement en ligne partagé entre tous les joueurs (Supabase, API REST, sans bibliothèque).
// Désactivé tant que data/online.json ne contient pas l'URL du projet et la clé publique « anon ».
let cfgPromise;
function config() {
  cfgPromise ||= fetch('data/online.json', { cache: 'no-cache' })
    .then(r => (r.ok ? r.json() : {}))
    .then(c => (c.supabaseUrl && c.anonKey ? { url: c.supabaseUrl.replace(/\/+$/, ''), key: c.anonKey } : null))
    .catch(() => null);
  return cfgPromise;
}
// Les anciennes clés « anon » sont des JWT et se passent aussi en Authorization ;
// les nouvelles clés sb_publishable_… ne vont que dans l'en-tête apikey.
const headers = c => ({ apikey: c.key, ...(c.key.startsWith('eyJ') ? { Authorization: `Bearer ${c.key}` } : {}), 'Content-Type': 'application/json' });

export async function onlineEnabled() { return !!(await config()); }

// Colonne « seed » (graine de la partie, docs/CLASSEMENT-EN-LIGNE.md) : facultative. Tant
// qu'elle n'existe pas dans la table, les scores s'envoient et se lisent sans graine.
let seedColumn = true;
const missingSeed = async r => r.status === 400 && /seed/i.test(await r.clone().text().catch(() => ''));

export async function submitOnline(game, pseudo, score, seed) {
  const c = await config();
  if (!c || !pseudo || !Number.isFinite(score) || score < 0) return false;
  const send = withSeed => fetch(`${c.url}/rest/v1/scores`, {
    method: 'POST',
    headers: { ...headers(c), Prefer: 'return=minimal' },
    body: JSON.stringify({ game, pseudo, score: Math.floor(score), ...(withSeed ? { seed } : {}) }),
    keepalive: true, // le score part aussi quand on quitte la page
  });
  const useSeed = seedColumn && Number.isInteger(seed) && seed > 0;
  let r = await send(useSeed);
  if (useSeed && !r.ok && await missingSeed(r)) { seedColumn = false; r = await send(false); }
  return r.ok;
}

// Classements d'un jeu en une seule requête :
//  - best : meilleur score de chaque joueur (un pseudo n'apparaît qu'une fois) ;
//  - all  : meilleures parties tous joueurs confondus (un pseudo peut revenir plusieurs fois).
export async function onlineBoards(game, limit = 10) {
  const c = await config();
  if (!c) return null;
  const get = withSeed => fetch(`${c.url}/rest/v1/scores?${new URLSearchParams({
    game: `eq.${game}`, select: 'pseudo,score,created_at' + (withSeed ? ',seed' : ''), order: 'score.desc', limit: '200' })}`, { headers: headers(c) });
  let r = await get(seedColumn);
  if (seedColumn && !r.ok && await missingSeed(r)) { seedColumn = false; r = await get(false); }
  if (!r.ok) throw new Error(`classement indisponible (${r.status})`);
  const rows = await r.json();
  const seen = new Set(), best = [];
  for (const row of rows) {
    const k = row.pseudo.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k); best.push(row);
    if (best.length >= limit) break;
  }
  return { best, all: rows.slice(0, limit) };
}
