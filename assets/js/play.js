import { loadCatalog, STATUS, PLAN, styleOf, coverSrc, store, el, fmtScore, fmtDate, pseudoError } from './data.js';
import { submitOnline, onlineBoards, onlineEnabled } from './online.js';
import { shelf, gameUrl, collectionUrl, sortGames, renderPlayerChip } from './ui.js';
import { createGameAudio } from './game-audio.js';

// Version de Ruffle épinglée (voir README) ; un dossier vendor/ruffle local est utilisé s'il existe.
const RUFFLE_CDN = 'https://cdn.jsdelivr.net/npm/@ruffle-rs/ruffle@0.7.1/ruffle.js';
const RUFFLE_LOCAL = 'vendor/ruffle/ruffle.js';
const $ = id => document.getElementById(id);
const isTouch = matchMedia('(pointer: coarse)').matches;

function loadScript(src) {
  return new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => { s.remove(); ko(new Error('échec du chargement de ' + src)); };
    document.head.append(s);
  });
}
async function ensureRuffle(e) {
  if (window.RufflePlayer?.newest) return;
  // Un jeu peut demander sa propre version de Ruffle (ex. Ruffle corrigé pour Stage3D, voir vendor-ruffle/).
  if (e?.ruffle) { await loadScript(e.ruffle); return; }
  try { await loadScript(RUFFLE_LOCAL); } catch { await loadScript(RUFFLE_CDN); }
}

/*
 * Format de g.entry (rempli par les threads de restauration) :
 *  { "type": "ruffle", "swf": "games/<id>/loader.swf", "width": 300, "height": 320,
 *    "flashvars": { "swf": "game.swf" }, "base": "games/<id>/", "bgcolor": "#ffffff",
 *    "config": { ... options Ruffle supplémentaires ... },
 *    "ruffle": "chemin/vers/ruffle.js" (facultatif : version de Ruffle propre à ce jeu),
 *    "modes": [ { "id": "classique", "label": "Classique", "desc": "…" },
 *               { "id": "bombe", "label": "Bulle bombe", "desc": "…", "flashvars": { "mode": "bombe" } } ]
 *      (facultatif : modes de jeu ajoutés par KotionTwin, choisis sur l'écran de lancement ;
 *       les flashvars du mode s'ajoutent à celles de l'entrée, le premier mode est celui par défaut),
 *    "replay": true (facultatif : le jeu accepte la FlashVar seed et signale sa graine par ktSeed ;
 *       la page affiche la graine, permet d'en saisir une et l'enregistre avec chaque score) }
 *  { "type": "html", "url": "games/<id>/index.html", "width": 800, "height": 600 }
 */
async function mountRuffle(stage, e) {
  await ensureRuffle(e);
  window.RufflePlayer.config = {
    autoplay: 'on', unmuteOverlay: 'hidden', splashScreen: false, letterbox: 'on',
    warnOnUnsupportedContent: false, showSwfDownload: false, contextMenu: 'rightClickOnly',
    ...(e.config || {}),
  };
  const player = window.RufflePlayer.newest().createPlayer();
  player.setAttribute('tabindex', '0');
  player.setAttribute('aria-label', 'Jeu Flash');
  stage.replaceChildren(player);
  await player.ruffle().load({
    url: e.swf,
    base: e.base,
    parameters: e.flashvars || {},
    backgroundColor: e.bgcolor || null,
    allowScriptAccess: true,
  });
  return player;
}

// ?partie=CODE (invitation à une partie en ligne, ex. Hordes) est transmis au jeu
function htmlUrl(e) {
  const partie = new URLSearchParams(location.search).get('partie');
  return partie ? e.url + (e.url.includes('?') ? '&' : '?') + 'partie=' + encodeURIComponent(partie) : e.url;
}
function mountHtml(stage, e) {
  const f = el('iframe', { src: htmlUrl(e), title: 'Jeu', allow: 'autoplay; fullscreen; gamepad' });
  stage.replaceChildren(f);
  return f;
}

// Modes de jeu (g.entry.modes) : le dernier choisi est retenu pour chaque jeu sur cet appareil.
const modeKey = g => 'kotiontwin:mode:' + g.id;
function currentMode(g) {
  const modes = g.entry?.modes;
  if (!modes?.length) return null;
  let id = null;
  try { id = localStorage.getItem(modeKey(g)); } catch { /* stockage indisponible */ }
  return modes.find(m => m.id === id) || modes[0];
}
function setMode(g, id) { try { localStorage.setItem(modeKey(g), id); } catch { /* stockage indisponible */ } }
// Classement propre à chaque mode : le premier mode (jeu d'origine) garde l'identifiant du jeu,
// les autres ont le leur, « <id>--<mode> » (compatible avec la contrainte [a-z0-9-] de Supabase).
function boardId(g) {
  const m = currentMode(g);
  return m && m !== g.entry.modes[0] ? `${g.id}--${m.id}` : g.id;
}
// Entrée effective : les flashvars du mode choisi s'ajoutent à celles du jeu.
function withMode(g) {
  const m = currentMode(g);
  if (!m?.flashvars) return g.entry;
  return { ...g.entry, flashvars: { ...(g.entry.flashvars || {}), ...m.flashvars } };
}
function modePicker(g) {
  const modes = g.entry?.modes;
  if (!modes?.length) return null;
  const desc = el('p', { class: 'small mode-desc', id: 'mode-desc' });
  const btns = modes.map(m => el('button', { class: 'mode-btn', type: 'button', role: 'radio', 'data-id': m.id }, m.label));
  const sync = () => {
    const cur = currentMode(g);
    for (const b of btns) { const on = b.dataset.id === cur.id; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }
    desc.textContent = cur.desc || '';
  };
  btns.forEach((b, i) => {
    b.addEventListener('click', () => { setMode(g, b.dataset.id); sync(); onModeChange(g); });
    b.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const n = btns[(i + d + btns.length) % btns.length];
      setMode(g, n.dataset.id); sync(); onModeChange(g); n.focus();
    });
  });
  sync();
  return el('div', { class: 'mode-pick' },
    el('div', { class: 'mode-row', role: 'radiogroup', 'aria-label': 'Mode de jeu', 'aria-describedby': 'mode-desc' }, ...btns), desc);
}

// Adapte le lecteur à la place disponible en gardant les proportions d'origine.
let currentNode, setPad;
let gameAudio; // sons ajoutés par KotionTwin (g.entry.sounds), gardés d'une partie à l'autre
let ctl; // listeners du lecteur courant (remplacés à chaque « Recommencer »)
function fitter(node, e, sig) {
  const w = e.width || 800, h = e.height || 600;
  const wrap = $('stage-wrap');
  const fit = () => {
    const full = document.fullscreenElement === wrap || wrap.classList.contains('pseudo-full');
    // jeux HTML qui savent remplir l'écran (entry.fill) : toute la largeur et toute la hauteur
    if (full && e.fill) {
      node.style.width = innerWidth + 'px';
      node.style.height = innerHeight + 'px';
      return;
    }
    const availW = full ? innerWidth : wrap.clientWidth;
    const availH = full ? innerHeight : Math.max(240, innerHeight * (isTouch ? 0.62 : 0.78));
    const maxScale = full ? Infinity : (e.scale || 2);
    const s = Math.max(0.3, Math.min(availW / w, availH / h, maxScale));
    node.style.width = Math.floor(w * s) + 'px';
    node.style.height = Math.floor(h * s) + 'px';
  };
  fit();
  addEventListener('resize', fit, sig);
  document.addEventListener('fullscreenchange', fit, sig);
  return fit;
}

function toast(msg) {
  const t = $('toast');
  t.textContent = msg; t.hidden = false; t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { t.classList.remove('show'); setTimeout(() => { t.hidden = true; }, 300); }, 3200);
}

// ---------------------------------------------------------------------------
// API de scores exposée aux jeux.
//  - Flash (Ruffle) : ExternalInterface.call("KotionTwin.submitScore", score) ou "ktSubmitScore".
//    ExternalInterface.call("ktGetBest") renvoie le record local (ou null).
//  - HTML5 (iframe) : parent.postMessage({ type: "kotiontwin:score", score: 1234 }, "*").
//  - Tout autre code de la page : window.KotionTwin.submitScore(1234).
function installScoreApi(g) {
  const submit = (score, extra) => {
    const id = boardId(g);
    const more = extra && typeof extra === 'object' ? { ...extra } : {};
    if (g.entry?.replay && seed) more.seed = seed; // graine de la partie, pour la rejouer depuis le classement
    const r = store.addScore(id, score, more);
    if (!r) return false;
    renderScores(g);
    submitOnline(id, store.pseudo, r.entry.score, r.entry.seed).then(ok => { if (ok) renderOnline(g); }).catch(() => {});
    if (r.rank === 1 && store.scores(id).length > 1) toast(`Nouveau record : ${fmtScore(r.entry.score)} !`);
    else if (r.rank <= 10) toast(`Score enregistré : ${fmtScore(r.entry.score)} (n° ${r.rank})`);
    return true;
  };
  const api = {
    gameId: g.id,
    submitScore: submit,
    getBest: () => store.best(boardId(g))?.score ?? null,
    getScores: () => store.scores(boardId(g)).map(s => s.score),
    getPlayer: () => store.pseudo,
  };
  window.KotionTwin = api;
  window.ktSubmitScore = submit;
  window.ktGetBest = api.getBest;
  window.ktGetPlayer = api.getPlayer;
  // Jeux sans fin de partie (Alphabounce…) : la page du jeu signale sa progression avec
  // « kotiontwin:progress » ; elle est enregistrée comme score quand on quitte la page ou relance.
  let pending = null;
  api.flushProgress = () => { if (pending) { const p = pending; pending = null; submit(p.score, p.extra); } };
  addEventListener('message', ev => {
    const d = ev.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'kotiontwin:score') submit(d.score, d.extra);
    if (d.type === 'kotiontwin:progress' && Number.isFinite(+d.score) && (!pending || +d.score >= pending.score)) pending = { score: +d.score, extra: d.extra };
  });
  addEventListener('pagehide', api.flushProgress);
}

// Titres des blocs de scores : avec plusieurs modes, ils indiquent le mode affiché.
function scoreTitles(g) {
  const m = currentMode(g);
  const suffix = m ? ` · ${m.label}` : '';
  $('scores-title').textContent = 'Meilleurs scores' + suffix;
  $('online-title').textContent = 'Classement en ligne' + suffix;
}
function onModeChange(g) {
  scoreTitles(g);
  renderScores(g);
  if (g.status === 'jouable') renderOnline(g);
}

function renderScores(g) {
  const list = store.scores(boardId(g));
  $('scores').replaceChildren(...list.map((s, i) => scoreRow(g, s, i, null, s.name || 'Anonyme', s.date)));
  $('scores-empty').hidden = list.length > 0;
}

// Un score avec sa graine : survol = la graine, ▶ = jouer la même partie, 🔗 = copier son lien.
function scoreRow(g, s, i, me, name, date) {
  const n = g.entry?.replay ? parseSeed(s.seed) : 0;
  const li = el('li', { class: [me && name.toLowerCase() === me ? 'me' : '', n ? 'has-seed' : ''].join(' ').trim() || null },
    el('span', { class: 'rank' }, i === 0 ? '🏆' : `${i + 1}.`),
    el('span', { class: 'who' }, el('b', {}, fmtScore(s.score)), el('span', { class: 'pname' }, name)),
    el('span', { class: 'muted small' }, fmtDate(date)));
  if (n) {
    li.title = `Graine ${n} : ▶ pour jouer la même partie`;
    li.append(el('span', { class: 'seed-acts' },
      el('span', { class: 'seed-num small' }, `🌱 ${n}`),
      el('button', { class: 'seed-act', type: 'button', title: 'Jouer cette partie', 'aria-label': `Jouer la partie de ${name} (graine ${n})`, onclick: () => playSeed(g, n) }, '▶'),
      el('button', { class: 'seed-act', type: 'button', title: 'Copier le lien de cette partie', 'aria-label': `Copier le lien de la partie de ${name} (graine ${n})`, onclick: () => copySeedLink(g, n) }, '🔗')));
  }
  return li;
}

// Onglets « Mes scores » / « Tous les joueurs » du bloc des meilleurs scores.
function bindScoreTabs() {
  const tabs = [$('tab-mine'), $('tab-all')];
  const select = (t, focus) => {
    for (const b of tabs) {
      const on = b === t;
      b.setAttribute('aria-selected', on); b.setAttribute('aria-pressed', on); b.tabIndex = on ? 0 : -1;
      $(b.getAttribute('aria-controls')).hidden = !on;
    }
    if (focus) t.focus();
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => select(b));
    b.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); select(tabs[(i + 1) % 2], true); }
    });
  });
}

async function renderOnline(g) {
  if (!(await onlineEnabled())) return;
  const panel = $('online-panel'), msg = $('online-msg'), omsg = $('scores-others-msg');
  panel.hidden = false;
  $('scores-tabs').hidden = false;
  try {
    const id = boardId(g);
    const { best, all } = await onlineBoards(id, 10);
    if (id !== boardId(g)) return; // le mode a changé pendant le chargement
    const me = store.pseudo.toLowerCase();
    $('online').replaceChildren(...best.map((s, i) => scoreRow(g, s, i, me, s.pseudo, s.created_at)));
    $('scores-others').replaceChildren(...all.map((s, i) => scoreRow(g, s, i, me, s.pseudo, s.created_at)));
    const none = 'Personne n\'a encore de score en ligne : à toi de jouer !';
    msg.textContent = best.length ? 'Meilleur score de chaque joueur, tous appareils confondus.' : none;
    omsg.textContent = all.length ? 'Les 10 meilleures parties, tous joueurs confondus.' : none;
  } catch (e) {
    $('online').replaceChildren(); $('scores-others').replaceChildren();
    msg.textContent = omsg.textContent = 'Classement en ligne momentanément indisponible.';
  }
}

// ---------------------------------------------------------------------------
// Manette tactile : envoie de vrais événements clavier au lecteur.
function bindPad(getTarget) {
  const pad = $('pad');
  const send = (type, btn) => {
    const key = btn.dataset.key;
    const code = btn.dataset.code || key;
    const init = { key, code, bubbles: true, cancelable: true, composed: true };
    const t = getTarget();
    t?.dispatchEvent(new KeyboardEvent(type, init));
    if (t !== document) document.dispatchEvent(new KeyboardEvent(type, init));
  };
  for (const b of pad.querySelectorAll('button')) {
    b.tabIndex = -1;
    const down = ev => { ev.preventDefault(); b.classList.add('on'); send('keydown', b); };
    const up = ev => { ev.preventDefault(); if (!b.classList.contains('on')) return; b.classList.remove('on'); send('keyup', b); };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('pointerleave', up);
    b.addEventListener('contextmenu', ev => ev.preventDefault());
  }
  const btn = $('padbtn');
  const set = on => { pad.hidden = !on; btn.setAttribute('aria-pressed', String(on)); };
  btn.addEventListener('click', () => set(pad.hidden));
  return set;
}

const usesKeyboard = g => /clavier|fl[eè]ches|espace|touche|entr[ée]e|\bzqsd\b/i.test(g.controls || '');

// ---------------------------------------------------------------------------
let launchSeed0 = 0; // graine venue du lien (?seed=)
function launchScreen(stage, g, onStart) {
  const st = styleOf(g.collection);
  const hint = el('p', { class: 'small' }, isTouch && usesKeyboard(g) ? 'Ce jeu se joue au clavier : une manette tactile est proposée.' : 'Le son démarre avec la partie.');
  const box = el('div', { class: 'launch-in' },
    el('img', { class: 'launch-cover' + (g.coverPixel ? ' pixel' : ''), src: coverSrc(g), alt: `Vignette de ${g.title}` }));
  stage.replaceChildren(el('div', { class: 'launch', style: `--hue:${st.hue};--deep:${st.deep}` },
    el('img', { class: 'launch-bg', src: coverSrc(g), alt: '' }), box));

  const picker = modePicker(g);
  // Graine facultative (jeux avec entry.replay), préremplie par le lien ?seed=
  let seedBox = null;
  if (g.entry?.replay) {
    const inp = el('input', { id: 'launch-seed', type: 'text', inputmode: 'numeric', maxlength: '10', autocomplete: 'off', placeholder: 'au hasard', 'aria-describedby': 'launch-seed-err', value: launchSeed0 ? String(launchSeed0) : '' });
    const er = el('p', { class: 'error', id: 'launch-seed-err', role: 'alert', hidden: true }, 'La graine est un nombre entre 1 et 2147483646.');
    seedBox = el('div', { class: 'launch-seed' },
      el('label', { for: 'launch-seed' }, '🌱 Graine'), inp, er,
      el('p', { class: 'small' }, 'Facultatif : la même graine redonne la même partie.'));
  }
  // Lancement : graine saisie (ou nouvelle si vide), refus si elle est invalide.
  const go = () => {
    const inp = $('launch-seed');
    if (inp && inp.value.trim()) {
      const n = parseSeed(inp.value);
      $('launch-seed-err').hidden = !!n; inp.setAttribute('aria-invalid', String(!n));
      if (!n) { inp.focus(); return false; }
      onStart(n); return true;
    }
    onStart(); return true;
  };
  const ready = () => {
    const btn = el('button', { class: 'launch-btn', type: 'button' }, el('span', { 'aria-hidden': 'true' }, '▶'), ' Lancer la partie');
    btn.addEventListener('click', () => { if (go()) btn.disabled = true; });
    seedBox?.querySelector('input').addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); go(); } });
    box.replaceChildren(box.firstChild, ...(picker ? [picker] : []), ...(seedBox ? [seedBox] : []), btn,
      el('p', { class: 'small launch-player' }, 'Joueur : ', el('b', {}, store.pseudo), ' · ', el('a', { href: `settings.html?retour=${encodeURIComponent(location.pathname.split('/').pop() + location.search)}` }, 'changer')),
      hint);
    btn.focus({ preventScroll: true });
  };
  if (store.pseudo) { ready(); return; }

  // Pas de pseudo : on le demande ici même, il est obligatoire pour jouer (il accompagne les scores).
  const input = el('input', { id: 'launch-pseudo', type: 'text', maxlength: '16', autocomplete: 'nickname', required: true, placeholder: 'Ton pseudo', 'aria-describedby': 'launch-err' });
  const err = el('p', { class: 'error', id: 'launch-err', role: 'alert', hidden: true });
  const form = el('form', { class: 'launch-form', novalidate: true },
    el('label', { for: 'launch-pseudo' }, 'Choisis un pseudo pour jouer'),
    el('div', { class: 'pseudo-row' }, input, el('button', { class: 'launch-btn small', type: 'submit' }, el('span', { 'aria-hidden': 'true' }, '▶'), ' Jouer')),
    err,
    el('p', { class: 'small' }, 'Il s\'affiche avec tes scores et se modifie dans les ', el('a', { href: 'settings.html' }, 'Paramètres'), '.'));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const msg = pseudoError(input.value);
    err.hidden = !msg; err.textContent = msg || '';
    input.setAttribute('aria-invalid', String(!!msg));
    if (msg) { input.focus(); return; }
    store.pseudo = input.value;
    renderPlayerChip();
    go(); // le clic sur « Jouer » compte comme geste utilisateur : le son peut démarrer
  });
  box.replaceChildren(box.firstChild, ...(picker ? [picker] : []), ...(seedBox ? [seedBox] : []), form);
  input.focus({ preventScroll: true });
}

function notYet(stage, g) {
  const st = styleOf(g.collection);
  stage.replaceChildren(el('div', { class: 'notyet', style: `--hue:${st.hue};--deep:${st.deep}` },
    el('img', { class: 'notyet-cover' + (g.coverPixel ? ' pixel' : ''), src: coverSrc(g), alt: `Vignette de ${g.title}` }),
    el('div', {},
      el('span', { class: 'badge big ' + g.status }, STATUS[g.status] || 'À restaurer'),
      el('h2', {}, g.status === 'en-cours' ? 'Restauration en cours' : 'Pas encore jouable'),
      el('p', {}, g.status === 'en-cours'
        ? 'Ce jeu est en cours de restauration : il sera jouable dès qu\'il aura passé toutes les vérifications (images, sons, partie complète).'
        : 'Ce jeu fait partie de l\'archive mais n\'a pas encore été restauré.'),
      el('p', { class: 'muted' }, 'Méthode prévue : ', PLAN[g.plan] || g.plan, '.'),
      el('a', { class: 'btn ghost', href: collectionUrl(g.collection) }, 'Voir les autres jeux ', g.collectionName ? `de ${g.collectionName}` : ''))));
}

// ---------------------------------------------------------------------------
// Graine de la partie (jeux avec entry.replay : FlashVar seed, loader KadoKado).
// La même graine dans le même mode redonne la même partie : elle s'affiche sous le jeu,
// se saisit pour jouer une partie précise, accompagne chaque score et se partage par lien
// (play.html?g=<id>&mode=<mode>&seed=<graine>).
let seed = 0; // graine de la partie en cours
let started = false; // une partie a été lancée (sinon l'écran de lancement est affiché)
const SEED_MAX = 2147483646;
function parseSeed(v) {
  const t = String(v ?? '').trim();
  if (!/^\d{1,10}$/.test(t)) return 0;
  const n = Number(t);
  return n >= 1 && n <= SEED_MAX ? n : 0;
}
const seedUrl = (g, n) => {
  const u = new URL(location.href);
  u.search = '';
  u.searchParams.set('g', g.id);
  const m = currentMode(g);
  if (m && m !== g.entry.modes[0]) u.searchParams.set('mode', m.id);
  u.searchParams.set('seed', String(n));
  return u.href;
};
async function copySeedLink(g, n) {
  const url = seedUrl(g, n);
  try {
    if (navigator.share && isTouch) await navigator.share({ title: `${g.title} · partie ${n}`, url });
    else { await navigator.clipboard.writeText(url); toast(`Lien de la partie ${n} copié`); }
  } catch { /* partage annulé ou presse-papiers refusé */ }
}
function showSeed() {
  const on = !!(started && seed);
  $('seed-btn').hidden = !on;
  if (!on) return;
  $('seed-btn').querySelector('.lbl').textContent = `Graine ${seed}`;
  $('seed-cur').textContent = String(seed);
}
function bindSeedPanel(g) {
  if (!g.entry?.replay) return;
  const btn = $('seed-btn'), panel = $('seed-panel'), input = $('seed-input'), err = $('seed-err');
  const toggle = on => { panel.hidden = !on; btn.setAttribute('aria-expanded', String(on)); if (on) input.focus({ preventScroll: true }); };
  btn.onclick = () => toggle(panel.hidden);
  $('seed-copy').onclick = () => copySeedLink(g, seed);
  $('seed-form').onsubmit = ev => {
    ev.preventDefault();
    const n = parseSeed(input.value);
    err.hidden = !!n; input.setAttribute('aria-invalid', String(!n));
    if (!n) { input.focus(); return; }
    input.value = ''; toggle(false);
    window.KotionTwin?.flushProgress?.();
    start(g, n);
  };
}
// Lance la partie d'une graine (bouton ▶ d'un score) dans le mode affiché.
function playSeed(g, n) {
  $('stage-wrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
  const launchSeed = $('launch-seed');
  if (!started && launchSeed && !store.pseudo) { // pseudo à choisir d'abord
    launchSeed.value = String(n);
    $('launch-pseudo')?.focus({ preventScroll: true });
    return;
  }
  window.KotionTwin?.flushProgress?.();
  start(g, n);
  toast(`Partie ${n} lancée`);
}

// want : rien = nouvelle graine, true = la même (« Même partie »), nombre = cette graine.
async function start(g, want) {
  const stage = $('stage');
  let e = withMode(g);
  // Le loader signale la graine de chaque partie (y compris après « Cliquez pour rejouer »
  // dans le jeu, qui en tire une nouvelle) par ktSeed(graine).
  if (e.replay) {
    seed = typeof want === 'number' && want > 0 ? want : want === true && seed ? seed : 1 + Math.floor(Math.random() * (SEED_MAX - 1));
    e = { ...e, flashvars: { ...(e.flashvars || {}), seed: String(seed) } };
    window.ktSeed = s => { const n = parseSeed(s); if (n) { seed = n; showSeed(); } };
  }
  started = true;
  ctl?.abort();
  ctl = new AbortController();
  const sig = { signal: ctl.signal };
  stage.replaceChildren(el('div', { class: 'loading' }, el('span', { class: 'spinner', 'aria-hidden': 'true' }), 'Chargement du jeu…'));
  let node;
  try {
    node = e.type === 'html' ? mountHtml(stage, e) : await mountRuffle(stage, e);
  } catch (err) {
    stage.replaceChildren(el('div', { class: 'notyet' }, el('div', {},
      el('h2', {}, 'Le jeu n\'a pas pu démarrer'), el('p', {}, String(err.message || err)),
      el('button', { class: 'btn primary', type: 'button', onclick: () => start(g) }, 'Réessayer'))));
    return;
  }
  store.markPlayed(g.id);
  if (e.replay) showSeed();
  const fit = fitter(node, e, sig);
  $('stage-bar').hidden = false;
  node.focus?.({ preventScroll: true });

  // Plein écran sur le conteneur (la manette tactile reste visible) ; repli CSS sur iOS.
  const wrap = $('stage-wrap');
  const toggleFs = async () => {
    if (document.fullscreenElement) { await document.exitFullscreen(); return; }
    if (wrap.classList.contains('pseudo-full')) { wrap.classList.remove('pseudo-full'); document.body.classList.remove('no-scroll'); fit(); return; }
    if (wrap.requestFullscreen) {
      try { await wrap.requestFullscreen({ navigationUI: 'hide' }); screen.orientation?.lock?.('landscape').catch(() => {}); return; } catch { /* repli */ }
    }
    wrap.classList.add('pseudo-full'); document.body.classList.add('no-scroll'); fit();
  };
  $('fs').onclick = toggleFs;
  document.addEventListener('fullscreenchange', () => {
    $('fs').querySelector('.lbl').textContent = document.fullscreenElement ? 'Quitter' : 'Plein écran';
  }, sig);

  // Sons ajoutés (jeux d'origine muets) : le loader appelle ktSnd(type, valeur) ; curseurs de volume.
  if (g.entry.sounds) {
    gameAudio ||= createGameAudio(g.id, g.entry.sounds);
    window.ktSnd = (kind, n) => gameAudio.play(kind, n);
    gameAudio.mute($('mute').getAttribute('aria-pressed') === 'true');
    $('volumes').hidden = false;
    $('vol-music-l').hidden = !gameAudio.hasMusic;
    for (const key of ['sfx', 'music']) {
      const r = $('vol-' + key);
      r.value = Math.round(gameAudio.get(key) * 100);
      r.oninput = () => gameAudio.set(key, r.value / 100);
    }
  }

  // Son : volume de Ruffle (les iframes HTML5 gèrent leur propre son).
  const mute = $('mute');
  if (e.type === 'html') mute.hidden = true;
  else mute.onclick = () => {
    const r = node.ruffle?.() ?? node;
    const on = mute.getAttribute('aria-pressed') !== 'true';
    try { r.volume = on ? 0 : 1; } catch { node.volume = on ? 0 : 1; }
    gameAudio?.mute(on);
    mute.setAttribute('aria-pressed', String(on));
    mute.querySelector('.ico').textContent = on ? '🔇' : '🔊';
    mute.querySelector('.lbl').textContent = on ? 'Muet' : 'Son';
  };

  $('restart').onclick = () => { window.KotionTwin?.flushProgress?.(); start(g); };
  $('replay-same').hidden = !e.replay;
  $('replay-same').onclick = () => { window.KotionTwin?.flushProgress?.(); start(g, true); };

  currentNode = node;
  setPad ||= bindPad(() => currentNode);
  $('padbtn').hidden = !isTouch && !usesKeyboard(g);
  if (isTouch && usesKeyboard(g) && store.padAuto) setPad(true);

  addEventListener('keydown', ev => {
    if (ev.target.closest?.('input, textarea, select')) return;
    if (ev.target === node || node.contains?.(ev.target)) return; // les touches vont au jeu
    if (ev.key === 'f' || ev.key === 'F') { ev.preventDefault(); toggleFs(); }
    if (ev.key === 'm' || ev.key === 'M') { ev.preventDefault(); mute.click(); }
    if (ev.key === 'Escape' && wrap.classList.contains('pseudo-full')) toggleFs();
  }, sig);
}

async function main() {
  const id = new URLSearchParams(location.search).get('g');
  const { collections, games } = await loadCatalog();
  const g = games.find(x => x.id === id);
  const stage = $('stage');
  if (!g) {
    $('title').textContent = 'Jeu introuvable';
    stage.replaceChildren(el('div', { class: 'notyet' }, el('div', {}, el('p', {}, 'Ce jeu n\'existe pas dans le catalogue.'), el('a', { class: 'btn primary', href: './' }, 'Retour au catalogue'))));
    document.querySelector('.cols').hidden = true;
    return;
  }
  const coll = collections[g.collection];
  g.collectionName = coll?.name;
  // Lien de partie partagée : ?mode=<mode>&seed=<graine>
  const qs = new URLSearchParams(location.search);
  if (g.entry?.modes?.some(m => m.id === qs.get('mode'))) setMode(g, qs.get('mode'));
  if (g.entry?.replay) launchSeed0 = parseSeed(qs.get('seed'));
  const st = styleOf(g.collection);
  document.body.style.setProperty('--hue', st.hue);
  document.body.style.setProperty('--deep', st.deep);
  document.title = `${g.title} · KotionTwin`;
  $('title').textContent = g.title;
  $('crumb').textContent = g.title;
  $('crumb-coll').textContent = coll?.name || 'Collection';
  $('crumb-coll').href = collectionUrl(g.collection);
  $('meta').replaceChildren(
    el('a', { href: collectionUrl(g.collection) }, coll?.name || g.collection),
    g.year ? ` · ${g.year}` : '',
    ' · ', el('span', { class: 'badge inline ' + g.status }, STATUS[g.status] || g.status));
  $('desc').textContent = g.description || coll?.about || '';
  if (g.controls) $('controls').replaceChildren(el('p', { class: 'controls' }, el('strong', {}, 'Commandes : '), g.controls));
  const src = `https://github.com/motion-twin/WebGamesArchives/tree/master/${g.source.split('/').map(encodeURIComponent).join('/')}`;
  $('srclink').href = src;
  const rows = [
    ['État', STATUS[g.status] || g.status],
    ['Technologie', g.tech],
    ['Restauration', PLAN[g.plan] || g.plan],
    ['Taille d\'origine', g.entry?.width ? `${g.entry.width} × ${g.entry.height} px` : null],
    ['Notes', g.notes],
    ['Sources', el('a', { href: src }, g.source)],
    ['Crédits', g.credits || 'Motion Twin'],
  ];
  $('tech').replaceChildren(...rows.filter(r => r[1]).flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]));

  // Favori et partage.
  const fav = $('fav');
  const syncFav = () => { const on = store.isFavorite(g.id); fav.setAttribute('aria-pressed', String(on)); fav.querySelector('.lbl').textContent = on ? 'Favori ✓' : 'Favori'; };
  fav.onclick = () => { store.toggleFavorite(g.id); syncFav(); };
  syncFav();
  $('share').onclick = async () => {
    const url = location.href;
    try {
      if (navigator.share && isTouch) await navigator.share({ title: `${g.title} · KotionTwin`, url });
      else { await navigator.clipboard.writeText(url); toast('Lien copié dans le presse-papiers'); }
    } catch { /* partage annulé */ }
  };

  // Scores.
  installScoreApi(g);
  bindScoreTabs();
  scoreTitles(g);
  renderScores(g);
  if (g.status !== 'jouable') $('scores-panel').hidden = true;
  else renderOnline(g);

  // Jeux voisins dans la collection.
  const siblings = sortGames(games.filter(x => x.collection === g.collection), 'title');
  const i = siblings.indexOf(g);
  const prev = siblings[(i - 1 + siblings.length) % siblings.length];
  const next = siblings[(i + 1) % siblings.length];
  if (siblings.length > 1) {
    $('pager').replaceChildren(
      el('a', { class: 'pager-link prev', href: gameUrl(prev), rel: 'prev' }, el('span', { class: 'muted small' }, '← Précédent'), el('b', {}, prev.title)),
      el('a', { class: 'pager-link next', href: gameUrl(next), rel: 'next' }, el('span', { class: 'muted small' }, 'Suivant →'), el('b', {}, next.title)));
  }
  const related = sortGames(siblings.filter(x => x !== g), 'status').slice(0, 12);
  const rel = shelf(`Dans la collection ${coll?.name || ''}`, related, { collections, showCollection: false },
    el('a', { class: 'more', href: collectionUrl(g.collection) }, 'Tout voir →'));
  if (rel) $('related').replaceChildren(rel);

  if (g.status === 'jouable' && g.entry) {
    if (isTouch && usesKeyboard(g)) {
      $('hint').hidden = false;
      $('hint').textContent = 'Astuce : tournez votre téléphone à l\'horizontale et passez en plein écran pour plus de confort.';
    }
    bindSeedPanel(g);
    launchScreen(stage, g, n => start(g, n));
  } else {
    notYet(stage, g);
  }
}
main().catch(err => {
  $('title').textContent = 'Erreur';
  $('stage').replaceChildren(el('div', { class: 'notyet' }, el('p', {}, String(err.message || err))));
});
