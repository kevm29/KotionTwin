// Kingdom (Muxxu, 2009) — interface du site recréée autour des SWF d'origine
// (puzzle.swf, mapview.swf, battle.swf). Le moteur (engine.js) remplace le serveur,
// les seigneurs rivaux sont joués par l'ordinateur (ai.js).
import { mount } from '../../../platforms/flash8/kt-host.js';
import { serialize, unserialize } from './hxser.js';
import * as E from './engine.js';
import { aiTick, playerMoved } from './ai.js';
import { RES, RES_INFO, PEOPLE, PEOPLE_PEND, UNITS, U, TITLES, titleOf, BUILDINGS, BUILD_ORDER } from './data.js';

const SAVE_KEY = 'kotiontwin:kingdom';
const KEY = 'K';               // clé Codec en mode « FAKE »
const MIN = 60000;
const { P, LD, UN, GN, BT, esc } = E;
const $ = sel => document.querySelector(sel);
const main = () => $('#mxcontent');

// ------------------------------------------------------------------ sauvegarde
function save() {
  const S = E.state();
  if (!S) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S, (k, v) => (k === 'camp' ? undefined : v))); } catch { /* quota ou navigation privée */ }
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && s.v === E.SAVE_VERSION && s.places) return s;
  } catch { /* sauvegarde illisible */ }
  return null;
}

// heure du monde : l'heure réelle (+ le temps avancé par l'ancien bouton « 100 tours », gardé pour ne pas reculer)
const worldNow = () => Date.now() + ((E.state() && E.state().skew) || 0);
// remplit la réserve de tours du joueur SANS avancer l'horloge du monde : avant, le bouton faisait passer
// ~16 heures d'un coup et les généraux traversaient la carte en un instant (« téléportés »).
// Les seigneurs IA ne jouent leurs coups que lorsque le joueur joue les siens.
function skipToFullTurns() {
  const S = E.state(), u = S && E.player();
  if (!u || u.city == null) return;
  E.advance(worldNow(), aiTick);
  const c = P(u.city), p = c.puzzle;
  E.updateActions(c);
  if (p.actions >= E.MAX_ACTIONS) { flash(`Vous avez déjà ${E.MAX_ACTIONS} tours en attente.`); return; }
  const n = E.MAX_ACTIONS - p.actions;
  p.actions = E.MAX_ACTIONS;
  p.lastUpdate = S.time;
  save();
  flash(`Vous avez maintenant <b>${p.actions}</b> tours en attente (+${n}). Le temps du monde n'a pas bougé.`);
}

// ------------------------------------------------------------------ petits outils d'affichage
const img = (src, cls = '', extra = '') => `<img src="img/${src}" alt=""${cls ? ` class="${cls}"` : ''}${extra}>`;
const tipAttr = (title, body) => ` data-tip="${esc(`<h1>${title}</h1>${body || ''}`)}"`;
const resIcon = r => img(`small/res_${r}.gif`);
const unitSmall = i => img(UNITS[i].id === 'chev' ? 'icons/unit_chev.png' : `small/unit_${UNITS[i].id}.gif`, '', ' width="16" height="16"');
const sres = (r, n, need = false) => `<div class="sres">${resIcon(r)} <span class="number ${need ? 'need' : ''}">${n}</span></div>`;
const years = age => 20 + Math.floor(age / 48);
const title = u => (u ? titleOf(u.maxTerritory).name : '');
const lordLink = id => { const u = LD(id); if (!u) return '<i>un seigneur oublié</i>'; return `<a href="#gestion/${u.id}">${esc(title(u) + ' ' + u.name)}</a>`; };
const lordShort = id => { const u = LD(id); return u ? `<a href="#gestion/${u.id}">${esc(u.name)}</a>` : '<i>?</i>'; };
const placeLink = id => { const c = P(id); return c ? `<a href="#carte/c=${c.id}">${esc(c.name)}</a>` : '?'; };
const months = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const pad = n => String(n).padStart(2, '0');
function dateLog(t) { const d = new Date(t); return `Le ${pad(d.getDate())} ${months[d.getMonth()]} à ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; }
function duration(ms) {
  const m = Math.max(0, Math.round(ms / MIN));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h} h ${pad(m % 60)}`;
  return `${Math.floor(h / 24)} j ${h % 24} h`;
}
function box(n, h2cls, titleTxt, body, extraCls = '') {
  return `<div class="box${n} ${extraCls}"><div class="box${n}bottom"><div class="box${n}bg"><h2 class="${h2cls}">${titleTxt}</h2>${body}<div class="clear"></div></div></div></div>`;
}
function unitItems(un, opts = {}) {
  const n = un ? un.n : UNITS.map(() => 0);
  return `<ul class="items">${UNITS.map((d, i) => `<li><div class="item ${n[i] ? '' : 'disable'}"${tipAttr(d.name, d.desc + `<div class="infos">Vie : ${d.life}</div>`)}>${img(`icons/unit_${d.id}.png`)}<span class="number">${n[i]}</span></div></li>`).filter((_, i) => opts.all || n[i] || i < 1).join('')}</ul>`;
}
function actionLi(icon, label, act, tip = '', disabled = false) {
  return `<li${tip ? tipAttr(label, tip) : ''}><div ${disabled ? 'class="disable"' : `data-act="${esc(act)}"`}>${img('icons/' + icon)} <span>${label}</span></div></li>`;
}

// ------------------------------------------------------------------ textes des historiques
const BNAME = id => (BUILDINGS[id] ? BUILDINGS[id].name : id);
const PNAME = f => { const p = PEOPLE.find(x => x.f === f) || PEOPLE_PEND; return p.name; };
function cityLogText(e) {
  const a = e.a;
  switch (e.k) {
    case 'produce': return `Votre ville a produit ${sres(a[0], a[1])}`;
    case 'lost': return `Vos entrepôts sont pleins : ${sres(a[0], a[1])} ont été perdus`;
    case 'consume': return `Vos habitants ont mangé <div class="sres"><span class="n">${a[0]}</span> ${resIcon('food')}</div>` + (a[1] > 0 ? ` et vos soldats ont reçu leur solde ${sres('gold', a[1])}` : '');
    case 'buildProgress': return `L'avancement de votre construction a progressé de <b>${a[0]}</b> ${img('small/icon_hammer.gif')}`;
    case 'buildWasted': return `Les ouvriers n'ont pas pu travailler car aucun bâtiment n'est en construction en ce moment ${img('icons/l_cantbuild.png')}`;
    case 'startBuild': return `Vous avez lancé la construction du bâtiment <b>${BNAME(a[0])}</b>` + (BUILDINGS[a[0]].unit ? '' : ` (niveau ${a[1]})`);
    case 'terminate': return BUILDINGS[a[0]].unit ? `Vos ouvriers ont terminé la construction d'une <b>${BNAME(a[0])}</b>` : `Vous avez terminé la construction du bâtiment <b>${BNAME(a[0])}</b>` + (a[1] > 1 ? ` (niveau ${a[1]})` : '');
    case 'cancelBuild': return `La construction du bâtiment <b>${BNAME(a[0])}</b> a été abandonnée`;
    case 'newPeople': return `Un nouveau citoyen ${img('icons/people_pend.gif')} a rejoint votre ville`;
    case 'recruit': return `Un citoyen a appris le métier <b>${PNAME(a[0])}</b>`;
    case 'starve': return `Un <b>${PNAME(a[0])}</b> est mort de faim`;
    case 'newSoldiers': return `<b>${a[0]}</b> ${a[0] > 1 ? 'soldats ont rejoint' : 'soldat a rejoint'} votre armée ${unitSmall(0)}`;
    case 'noCasern': return "Vous n'avez pas encore construit de caserne";
    case 'noRecruit': return 'Votre suzerain vous interdit de recruter des soldats';
    case 'moreActions': return `Vous pouvez rejouer <b>${a[0]}</b> tour${a[0] > 1 ? 's' : ''} ${img('small/res_rec.gif')}`;
    case 'desert': return a[0] ? `${img('icons/l_deficit.png')} <b>${a[0]}</b> soldat${a[0] > 1 ? 's ont' : ' a'} déserté faute de solde` : `${img('icons/l_deficit.png')} Vos soldats se plaignent de ne pas être payés`;
    case 'deficit': return `${img('icons/l_deficit.png')} Votre trésor est vide : il manque ${sres('gold', a[0])}`;
    case 'gather': return `Le général <b>${esc(a[0])}</b> a rapporté ${sres(a[2], a[3])} de ${placeLink(a[1])}` + (a[4] ? ` (${a[4]} reversés en taxe)` : '');
    case 'convert': return `Vous avez transformé ${sres(a[0], a[1])} en ${sres(a[2], a[3])}`;
    case 'gridReset': return 'Aucun échange possible : la grille a été renouvelée';
    case 'gridNew': return 'Vous avez demandé une nouvelle grille';
    default: return esc(e.k);
  }
}
function userLogText(e) {
  const a = e.a;
  switch (e.k) {
    case 'welcome': return `${img('icons/l_new.png')} Vous avez pris le contrôle de ${placeLink(a[0])}. Que votre règne soit long et prospère !`;
    case 'attack': return `${img('icons/l_battle.png')} Le général <b>${esc(a[2])}</b> attaque ${placeLink(a[1])}` + (a[3] != null ? `, qui appartient au ${lordLink(a[3])}` : '') + ` — <a href="#bataille/${a[0]}">voir la bataille</a>`;
    case 'attacked': return `${img('icons/l_attackcap.png')} Le général <b>${esc(a[2])}</b> du ${lordLink(a[3])} attaque ${placeLink(a[1])} ! — <a href="#bataille/${a[0]}">voir la bataille</a>`;
    case 'battleReport': return `${img(a[2] ? 'icons/l_battlewon.png' : 'icons/l_battlelost.png')} Bataille de ${placeLink(a[1])} : <b>${a[2] ? 'victoire' : 'défaite'}</b> — <a href="#bataille/${a[0]}">rapport</a>`;
    case 'generalReput': return `${img(a[1] > 0 ? 'icons/l_repup.png' : 'icons/l_repdown.png')} La réputation du général <b>${esc(a[0])}</b> a ${a[1] > 0 ? 'augmenté' : 'baissé'} de <b>${Math.abs(a[1])}</b>`;
    case 'health': return `${img(a[0] >= 2 ? 'icons/l_verybadhp.png' : 'icons/l_badhp.png')} Votre santé se dégrade${a[0] >= 2 ? ' dangereusement' : ''}… Pensez à boire une potion.`;
    case 'kingDefeat': return `${img('icons/l_down.png')} Votre suzerain ${lordLink(a[1])} a été vaincu`;
    case 'lostDeficit': return `${img('icons/l_deficit.png')} La crise financière vous a fait perdre le contrôle de ${placeLink(a[0])}`;
    case 'lostGeneral': return `${img('icons/l_death.png')} Le général <b>${esc(a[2])}</b> est tombé à ${placeLink(a[1])}`;
    case 'lostKingdom': return `${img('icons/l_destroy.png')} Votre royaume a été conquis par le ${lordLink(a[0])} : vous êtes désormais son vassal`;
    case 'abandonPlace': return `${img('icons/l_down.png')} Vous avez abandonné ${placeLink(a[0])}` + (a[1] ? ` : ${a[1]} unité${a[1] > 1 ? 's' : ''} de la garnison ${a[1] > 1 ? 'ont été perdues' : 'a été perdue'}` : '');
    case 'freed': return `${img('icons/l_revolt.png')} Le ${lordLink(a[0])} a renoncé à sa suzeraineté : vous êtes libre`;
    case 'lostPlace': return `${img('icons/l_down.png')} Vous avez perdu ${placeLink(a[0])}` + (a[1] != null ? ` au profit du ${lordLink(a[1])}` : '');
    case 'winPlace': return `${img('icons/l_conquest.png')} Vous avez pris le contrôle de ${placeLink(a[0])}`;
    case 'promote': return `${img('icons/l_up.png')} Suite à vos nombreuses conquêtes, vous avez été proclamé <b>${TITLES.find(t => t.id === a[0])?.name}</b> !`;
    case 'provoke': return `${img('icons/a_provo.png')} Le général <b>${esc(a[2])}</b> a provoqué ${a[3]} ${a[3] > 1 ? 'généraux' : 'général'} ennemi${a[3] > 1 ? 's' : ''} à ${placeLink(a[1])} — <a href="#bataille/${a[0]}">voir la bataille</a>`;
    case 'provokeGarrison': return `${img('icons/a_provo.png')} Votre garnison de ${placeLink(a[1])} a provoqué ${a[2]} ${a[2] > 1 ? 'généraux' : 'général'} — <a href="#bataille/${a[0]}">voir la bataille</a>`;
    case 'provoked': return `${img('icons/a_provo.png')} Le général <b>${esc(a[3])}</b> a été provoqué par <b>${esc(a[2])}</b> du ${lordLink(a[4])} à ${placeLink(a[1])} — <a href="#bataille/${a[0]}">voir la bataille</a>`;
    case 'revolt': return `${img('icons/l_revolt.png')} ${lordLink(a[0])} s'est révolté contre vous à ${placeLink(a[1])}`;
    case 'startRevolt': return `${img('icons/l_revolt.png')} Vous vous révoltez contre ${lordLink(a[0])} — <a href="#bataille/${a[2]}">voir la bataille</a>`;
    case 'taxCollected': return `${img('icons/l_gottax.png')} Vous avez collecté ${sres('gold', a[1])} de taxes auprès de ${lordLink(a[0])}`;
    case 'rightsLost': return `${img('icons/a_enemy.png')} Le ${lordLink(a[0])} vous a attaqué : il a perdu les droits que vous lui accordiez`;
    case 'crossed': return `${img('icons/a_movegen.png')} Le général <b>${esc(a[2])}</b> du ${lordLink(a[1])} a traversé ${placeLink(a[0])} : ` + ({ empty: 'cette terre n\'a ni garnison ni général fortifié', right: 'vous lui accordez le droit de passage', wall: 'votre capitale n\'a pas de Mur' })[a[3]];
    case 'rights': return `${img(a[1] || a[2] ? 'icons/a_friend.png' : 'icons/a_enemy.png')} Le ${lordLink(a[0])} ` + (a[1] || a[2] ? `vous accorde ${[a[1] && 'le droit de passage', a[2] && 'le droit de récolte'].filter(Boolean).join(' et ')}` : 'vous retire ses droits de passage et de récolte');
    case 'vassalDie': return `${img('icons/l_death.png')} Votre vassal ${lordLink(a[0])} est mort`;
    default: return esc(e.k);
  }
}
function mapLogText(e) {
  const a = e.a;
  const T = id => TITLES.find(t => t.id === id)?.name || '';
  switch (e.k) {
    case 'newUser': return `${img('icons/l_new.png')} Un jeune chevalier du nom de ${lordShort(a[0])} a pris le contrôle de ${placeLink(a[1])}.`;
    case 'newPlace': return `${resIcon(a[1])} On a découvert ${RES_INFO[a[1]].placePre}<b>${RES_INFO[a[1]].place}</b> du côté de ${placeLink(a[0])} !`;
    case 'promote': return `${img('icons/l_up.png')} Suite à ses nombreuses conquêtes, ${lordShort(a[0])} a été proclamé <b>${T(a[1])}</b>`;
    case 'battleWon': return `${img('icons/l_conquest.png')} Le général <b>${esc(a[2] || '?')}</b> sous les ordres du ${lordLink(a[0])} a conquis ${placeLink(a[1])}.`;
    case 'controlNoFight': return `${img('icons/l_conquest.png')} ${a[2] ? `Le général <b>${esc(a[2])}</b> sous les ordres du ` : 'Le '}${lordLink(a[0])} a capturé ${placeLink(a[1])} sans aucune résistance`;
    case 'kingDied': return `${img('icons/l_death.png')} Le ${esc(T(a[0]))} ${lordShort(a[1])} s'est éteint à ${placeLink(a[2])} à l'âge de ${years(a[3])} ans`;
    case 'kingdomDestroy': return `${img('icons/l_destroy.png')} Suite à la conquête de ${placeLink(a[2])} par le ${lordLink(a[0])}, le royaume du ${lordLink(a[1])} a été détruit`;
    case 'revolt': return `${img('icons/l_revolt.png')} ${lordShort(a[0])} s'est révolté contre son suzerain ${lordLink(a[1])}`;
    case 'revoltStopped': return `${img('icons/l_revoltrefus.png')} Le ${lordLink(a[0])} a mis fin à la révolte de ${placeLink(a[1])}`;
    default: return esc(e.k);
  }
}
function logBlock(titleTxt, list, fn, max = 60) {
  let last = null;
  const items = (list || []).slice(0, max).map(e => {
    const turn = last !== null && e.t !== last;
    last = e.t;
    return `<li${turn ? ' class="turn"' : ''}><span class="datelog">${dateLog(e.t)}</span> - ${fn(e)}</li>`;
  });
  return `<div class="log"><h3>${titleTxt}</h3><div class="teml"><ul>${items.join('') || '<li>Rien pour le moment.</li>'}</ul></div></div>`;
}

// ------------------------------------------------------------------ bulles d'aide
const tipEl = document.createElement('div');
tipEl.className = 'tiptop';
tipEl.style.cssText = 'position:absolute;display:none;z-index:50;pointer-events:none';
document.addEventListener('DOMContentLoaded', () => document.body.append(tipEl));
document.addEventListener('mouseover', ev => {
  const t = ev.target.closest && ev.target.closest('[data-tip]');
  if (!t) { tipEl.style.display = 'none'; return; }
  tipEl.innerHTML = `<div class="tipbottom"><div class="tipbg">${t.dataset.tip}</div></div>`;
  tipEl.style.display = 'block';
});
document.addEventListener('mousemove', ev => {
  if (tipEl.style.display === 'none') return;
  const w = tipEl.offsetWidth;
  // page agrandie en plein écran (CSS zoom) : coordonnées de souris ramenées en px de la page
  const z = window.KTPlein?.zoom || 1, px = ev.pageX / z, py = ev.pageY / z;
  let x = px + 14;
  if (x + w > document.documentElement.clientWidth - 8) x = px - w - 14;
  tipEl.style.left = x + 'px';
  tipEl.style.top = (py + 16) + 'px';
});

// ------------------------------------------------------------------ messages
function flash(html, err = false) {
  const el = $('#notice');
  const d = document.createElement('div');
  d.className = err ? 'kt-msg err' : 'kt-msg';
  d.innerHTML = html;
  el.append(d);
  setTimeout(() => d.remove(), err ? 6000 : 8000);
}
function act(fn) {
  try { fn(); } catch (e) { flash(esc(e.message || String(e)), true); }
  showNotices();
  save();
  submitScore();
  refresh();
}
function showNotices() { for (const n of E.takeNotices()) flash(n); showLosses(); }
// alerte des terres perdues : reste affichée jusqu'à ce que le joueur la ferme
function lossText(a) {
  const by = a.by != null ? ` par le ${lordLink(a.by)}` : '';
  switch (a.why) {
    case 'capital': return `<b>Votre capitale ${placeLink(a.c)} a été conquise${by}</b> : vous êtes désormais son vassal` + (a.n ? ` et vous perdez ${a.n > 1 ? `vos ${a.n} terres` : 'votre terre'}. Les garnisons restées sur place rejoindront votre général s'il attaque.` : '.');
    case 'deficit': return `${placeLink(a.c)} : perdue à cause de la crise financière (or insuffisant).`;
    case 'battle': return `${placeLink(a.c)} : prise${by} après une bataille.`;
    default: return `${placeLink(a.c)} : prise${by} sans combat, ` + (a.gens && a.gens.length ? `car ${a.gens.length > 1 ? 'vos généraux' : 'votre général'} <b>${a.gens.map(esc).join(', ')}</b> ${a.gens.length > 1 ? "n'étaient pas fortifiés" : "n'était pas fortifié"}.` : 'car personne ne la défendait.');
  }
}
let lossShown = '';
function showLosses() {
  const list = E.lossAlerts();
  const key = list.map(a => a.t + ':' + a.c).join();
  if (key === lossShown) return;
  lossShown = key;
  let d = $('#kt-losses');
  if (!list.length) { if (d) d.remove(); return; }
  if (!d) { d = document.createElement('div'); d.id = 'kt-losses'; d.className = 'kt-msg err'; d.setAttribute('role', 'alert'); $('#notice').prepend(d); }
  const last = list.slice(-6).reverse();
  d.innerHTML = `<b>${list.length > 1 ? `Vous avez subi ${list.length} pertes` : 'Vous avez perdu du terrain'}</b><ul>${last.map(a => `<li>${lossText(a)}</li>`).join('')}</ul>`
    + (list.length > last.length ? `<p>Et ${list.length - last.length} de plus, voir le journal dans Gestion.</p>` : '')
    + '<a href="#" class="kt-btn small" data-act="lossclose">Fermer</a>';
}

// ------------------------------------------------------------------ score KotionTwin
let lastScore = -1;
function submitScore() {
  const u = E.state() && E.player();
  if (!u) return;
  const s = E.score(u);
  if (s === lastScore) return;
  lastScore = s;
  if (parent !== window) parent.postMessage({ type: 'kotiontwin:score', score: s }, '*');
}

// ------------------------------------------------------------------ navigation
let route = { page: 'capitale', arg: null };
let mounted = { key: null, player: null };
function parseHash() {
  const h = decodeURIComponent(location.hash.slice(1));
  const [page, ...rest] = h.split('/');
  return { page: page || 'capitale', arg: rest.join('/') || null };
}
window.addEventListener('hashchange', () => {
  const r = parseHash();
  if (r.page === 'move') { handleMove(r.arg); return; }
  if (r.page === 'camp') { history.replaceState(null, '', '#' + route.page + (route.arg ? '/' + route.arg : '')); return; }
  route = r;
  render();
  cadrerPleinEcran();
});
// plein écran : la page est agrandie (plein-ecran-jeu.js) ; on fait défiler jusqu'au menu pour que
// le bandeau du haut ne prenne pas la place du jeu (carte, grille, bataille)
function cadrerPleinEcran() {
  if (!window.KTPlein?.plein) return;
  document.querySelector('.mxmainmenu')?.scrollIntoView({ block: 'start' });
}
window.addEventListener('kt-plein', e => { if (e.detail.plein) cadrerPleinEcran(); else scrollTo(0, 0); });
function go(hash) { if (location.hash === '#' + hash) { route = parseHash(); render(); } else location.hash = hash; }

function setMenu() {
  for (const a of document.querySelectorAll('.mxmainmenu a[data-page]')) a.classList.toggle('active', a.dataset.page === route.page);
}

function render() {
  tipEl.style.display = 'none';
  const S = E.state();
  if (!S) { renderNew(); return; }
  if (S.over && !['pantheon', 'aide', 'mort', 'nouveau'].includes(route.page)) route = { page: 'mort', arg: null };
  setMenu();
  const pages = { gestion: renderGestion, carte: renderCarte, capitale: renderCapitale, bataille: renderBataille, aide: renderAide, pantheon: renderPantheon, mort: renderMort, nouveau: renderNew, options: renderOptions };
  (pages[route.page] || renderCapitale)();
}
// rafraîchissement périodique (sans recharger les SWF)
function refresh() {
  const S = E.state();
  if (!S) return;
  if (S.over && route.page !== 'mort' && route.page !== 'pantheon' && route.page !== 'aide' && route.page !== 'nouveau') { render(); return; }
  const ae = document.activeElement;
  if (ae && /^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName) && main().contains(ae)) { updateTopBar(); return; }
  if (route.page === 'capitale') renderCapitale(true);
  else if (route.page === 'carte') { renderCarteSide(true); drawOverview(); }
  else if (route.page === 'gestion') renderGestion(true);
  else if (route.page === 'bataille') renderBataille(Date.now() - battleMountedAt < 60000);
  updateTopBar();
}
function updateTopBar() {
  const S = E.state(), u = S && E.player();
  const el = $('#ktbar');
  if (!S || !u) { el.innerHTML = ''; return; }
  const sp = { 1: 'normale', 3: 'rapide', 10: 'très rapide' }[S.speed] || `×${S.speed}`;
  el.innerHTML = `Monde de <b>${esc(S.worldName)}</b> (vitesse ${sp}) — ${esc(title(u) + ' ' + u.name)} — score <b>${E.score(u)}</b>`;
}

// ------------------------------------------------------------------ montage des SWF
async function mountSwf(key, container, swf, flashvars, bgcolor) {
  mounted.key = key;
  const pl = await mount(container, { swf: 'swf/' + swf, flashvars, bgcolor, root: '../../' });
  if (mounted.key === key) mounted.player = pl;
  return pl;
}
const fakeData = obj => KEY + serialize(obj);

// bulles de survol de la carte (mapview.swf demande `_infUrl + "c=" / "g="` en haxe.Http)
function tipHtml(q) {
  const u = E.player();
  const approx = n => (n > 0 ? `environ ${Math.max(1, Math.round(n / 5) * 5)}` : 'aucune');
  if (q.has('g')) {
    const g = GN(+q.get('g'));
    if (!g) return '&nbsp;';
    const un = UN(g.units), n = E.ucount(un);
    const mine = g.uid === u.id;
    const st = g.moving ? `En route vers ${esc(P(g.to).name)}` : (un && un.bid != null ? 'En bataille' : (g.fortify ? 'Fortifié' : "À l'arrêt"));
    return `<p>${esc(title(LD(g.uid)) + ' ' + (LD(g.uid)?.name || ''))}</p><p>${st}</p><p>Unités : <b>${mine ? n : approx(n)}</b> — réputation ${g.reputation}</p>`;
  }
  const c = P(+q.get('c'));
  if (!c) return '&nbsp;';
  const owner = E.ownerOf(c);
  const l = [];
  if (c.isCity && c.user != null) {
    l.push(`Capitale de ${esc(title(LD(c.user)) + ' ' + LD(c.user).name)}`);
    if (c.king != null) l.push(`Vassal de ${esc(LD(c.king)?.name || '?')}`);
    l.push(`Population : <b>${E.peopleCount(c)}</b>`);
  } else if (c.isCity) l.push(c.king != null ? `Cité contrôlée par ${esc(LD(c.king)?.name || '?')}` : 'Cité barbare (libre)');
  else l.push(owner != null ? `Territoire de ${esc(LD(owner)?.name || '?')}` : 'Territoire barbare');
  if (!c.isCity && c.placeRes) l.push(`${RES_INFO[c.placeRes].place}`);
  const n = E.ucount(c.user != null ? UN(c.defense) : null) + E.ucount(UN(c.garnison));
  const visible = owner === u.id || (owner != null && (E.isKingOf(u.id, owner) || E.isKingOf(owner, u.id)));
  l.push(`Défense : <b>${visible ? n : approx(n)}</b> unité${n > 1 ? 's' : ''}`);
  if (E.battleAt(c)) l.push('<b>Bataille en cours !</b>');
  return l.map(x => `<p>${x}</p>`).join('');
}

// faux serveur : grille de production (LoadVars → fetch) et bulles de la carte (haxe.Http → fetch)
const realFetch = window.fetch.bind(window);
const textResp = t => new Response(t, { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
window.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : (input && input.url) || String(input);
  if (!url.includes('kt-kingdom/')) return realFetch(input, init);
  const q = new URLSearchParams(url.split('?')[1] || '');
  if (url.includes('kt-kingdom/puzzle')) {
    let body = init?.body ?? '';
    if (!body && typeof Request !== 'undefined' && input instanceof Request) body = await input.clone().text();
    else if (typeof body !== 'string') body = await new Response(body).text();
    const d = new URLSearchParams(body).get('__d') || q.get('__d') || '';
    let cmd;
    try { cmd = unserialize(d.slice(KEY.length)); } catch { cmd = null; }
    const u = E.player();
    const c = u && P(u.city);
    if (!cmd || !c) return textResp(fakeData({ _fill: [], _res: [], _url: 'javascript:ktKingdom.reload()' }));
    E.advance(worldNow(), aiTick);
    const swaps0 = c.puzzle.swaps;
    const ans = E.puzzleAction(c, cmd);
    if (c.puzzle.swaps !== swaps0) playerMoved(1); // un coup joué = un coup pour chaque seigneur IA
    if (!ans._fill.length) ans._url = 'javascript:ktKingdom.reload()';
    showNotices();
    save();
    submitScore();
    if (route.page === 'capitale') renderCapitale(true, true);
    return textResp(fakeData(ans));
  }
  if (url.includes('kt-kingdom/tip')) { try { return textResp(tipHtml(q)); } catch (e) { console.warn('Kingdom : bulle', e); return textResp('&nbsp;'); } }
  return textResp('');
};
window.ktKingdom = {
  reload() { if (route.page === 'capitale') renderCapitale(); else render(); },
};
window.wrongSwaps = () => flash("Cet échange ne forme aucun alignement de 3 cases identiques : essayez d'échanger deux cases voisines pour aligner trois symboles.");
// appels de mapview.swf
window.js = {
  App: {
    reload(_id, url) {
      const q = new URLSearchParams(String(url).split('?')[1] || '');
      if (q.has('g')) { mapSel = { g: +q.get('g') }; }
      else if (q.has('c')) {
        const cid = +q.get('c');
        if (movePick != null) { moveTo(movePick, cid); return; }
        mapSel = { c: cid };
      }
      history.replaceState(null, '', '#carte/' + (mapSel.g != null ? 'g=' + mapSel.g : 'c=' + mapSel.c));
      route = parseHash();
      renderCarteSide();
    },
  },
  King: {
    showPanel(x, y, t, html) {
      const el = $('#maptip');
      if (!el) return;
      el.innerHTML = `<div class="tipbottom"><div class="tipbg"><h1>${t}</h1>${html || ''}</div></div>`;
      el.style.display = 'block';
      el.style.left = (25 + Math.min(330, Math.max(0, x + 12))) + 'px';
      el.style.top = (28 + Math.min(300, Math.max(0, y + 12))) + 'px';
    },
    hidePanel() { const el = $('#maptip'); if (el) el.style.display = 'none'; },
  },
};

// ------------------------------------------------------------------ écran de création
function renderNew() {
  setMenu();
  const S = E.state();
  main().innerHTML = `
  <div class="choose kt-new">
    <h1 class="kt-h1">Fonder un royaume</h1>
    <p>Bienvenue dans <b>Kingdom</b> ! Vous êtes un jeune chevalier à la tête d'une petite cité. Faites-la prospérer grâce à la grille de production,
    recrutez des soldats, confiez-les à vos généraux et partez à la conquête des terres voisines. Plus votre royaume s'agrandit, plus votre titre
    est prestigieux : de <b>Chevalier</b> jusqu'à <b>Empereur</b>.</p>
    <p>Dans cette version, vous jouez seul : les seigneurs rivaux sont joués par l'ordinateur, et le monde continue d'avancer en temps réel
    (même quand la page est fermée). La partie est enregistrée dans votre navigateur.</p>
    ${S && !S.over ? '<p class="warn"><b>Attention :</b> fonder un nouveau royaume efface votre partie en cours.</p>' : ''}
    <form id="newform" class="kt-form">
      <label>Votre nom <input class="inputtext" name="name" maxlength="20" value="${esc((S && E.player()?.name) || '')}" placeholder="Arthur" required></label>
      <label>Vitesse du monde <select name="speed">
        <option value="1">Normale : 1 tour toutes les 30 minutes (comme sur Muxxu)</option>
        <option value="3" selected>Rapide : 1 tour toutes les 10 minutes</option>
        <option value="10">Très rapide : 1 tour toutes les 3 minutes</option></select></label>
      <label>Taille de la carte <select name="size"><option value="petit">Petite</option><option value="moyen" selected>Moyenne</option><option value="grand">Grande</option></select></label>
      <label>Seigneurs rivaux <select name="rivals">${[2, 3, 4, 5, 6, 8].map(n => `<option${n === 4 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Difficulté <select name="difficulty"><option value="1">Facile : rivaux moins belliqueux et pacifiques au début</option><option value="2" selected>Normale</option><option value="3">Difficile : rivaux agressifs, souvent en guerre contre vous</option></select></label>
      <button class="kt-btn" type="submit">Fonder mon royaume</button>
    </form>
  </div>`;
  $('#newform').onsubmit = ev => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const old = E.state();
    E.newWorld({ name: String(f.get('name')).trim().slice(0, 20) || 'Arthur', speed: +f.get('speed'), size: f.get('size'), rivals: +f.get('rivals'), difficulty: +f.get('difficulty'), time: Date.now(), pantheon: old ? old.pantheon : [] });
    save();
    lastScore = -1;
    submitScore();
    go('capitale');
  };
}
function renderOptions() {
  const S = E.state();
  main().innerHTML = `<div class="kt-page"><h1 class="kt-h1">Options de la partie</h1>
    <p>Monde de <b>${esc(S.worldName)}</b>, créé ${dateLog(S.created).replace('Le ', 'le ')}. Vitesse ×${S.speed}, ${Object.values(S.lords).filter(l => l.ai && l.city != null).length} seigneurs rivaux en vie.</p>
    <ul class="actions actionsbig">
      ${actionLi('a_run.png', 'Abdiquer (fin de règne)', 'abandon', 'Votre seigneur se retire : il entre au Panthéon et vous pourrez reprendre une cité libre du même monde.')}
      ${actionLi('a_map.png', 'Fonder un nouveau monde', 'newworld', 'Efface la partie en cours (le Panthéon est conservé).')}
    </ul><div class="clear"></div></div>`;
}

// ------------------------------------------------------------------ CAPITALE
let chooseBuilding = false;
let showUpgrade = false;
function renderCapitale(soft = false, skipPuzzle = false) {
  const u = E.player();
  const c = P(u.city);
  E.updateActions(c);
  const spent = E.calculateSpent(c);
  const resBar = `<ul class="resources rescity">${RES.map(r => {
    const max = E.maxStock(c, r);
    return `<li><div class="res"${tipAttr(RES_INFO[r].name, `<div class="infos max">max : ${max}</div> ${RES_INFO[r].desc}`)}><div class="resp"><span class="n ${c.res[r] >= max ? 'maxed' : ''} ${r === 'food' && c.res.food < spent.food * 3 ? 'need' : ''}">${c.res[r]}</span></div>${img('icons/res_' + r + '.png')}</div></li>`;
  }).join('')}</ul>`;
  const def = UN(c.defense);
  const units = def && E.ucount(def) ? unitItems(def) : '<p class="nothing">Aucun soldat en défense actuellement</p>';
  const gar = UN(c.garnison);
  const garTxt = gar && E.ucount(gar) ? `<p>Garnison de votre suzerain ${lordLink(gar.uid)} : <b>${E.ucount(gar)}</b> unités</p>` : '';
  // actions
  const acts = [];
  const cb = E.currentBuild(c);
  if (!cb) acts.push(actionLi('a_build.png', 'Construire', 'choose', 'Choisir un bâtiment à construire.'));
  else acts.push(actionLi('a_nobuild.png', 'Annuler la construction', 'cancelbuild', 'Les ressources dépensées ne sont pas rendues.'));
  if (E.soldierUpgrades(c).length) acts.push(actionLi('a_sold.png', 'Améliorer des soldats', 'upgrade', 'Transformer des soldats en unités spécialisées.'));
  const gcost = E.recruitGeneralCost(c);
  if (gcost != null) acts.push(actionLi('a_gen.png', `Recruter un général (${gcost} or)`, 'recruitgen', 'Un général peut emmener des troupes sur la carte pour conquérir de nouveaux territoires.'));
  for (const cv of E.resourceConverts(c)) acts.push(actionLi('a_resconvert.png', `${BNAME(cv.b)} : ${cv.n} ${RES_INFO[cv.r].name.toLowerCase()} → ${cv.n2} ${RES_INFO[cv.r2].name.toLowerCase()}`, 'convert:' + cv.b, 'Convertir une fois (Maj+clic : dix fois).'));
  const potion = E.potionPrice(u);
  if (potion != null) acts.push(actionLi('a_potion.png', `Boire une potion (${potion} or)`, 'potion', 'Rétablit un peu votre santé.'));
  if (E.canRevolt(u)) acts.push(actionLi('l_revolt.png', 'Se révolter', 'revolt', 'Vos troupes en défense sont plus nombreuses que la garnison de votre suzerain : chassez-la !'));
  const actionsBox = box(1, 'h2d', 'Actions', `<div class="contactions"><ul class="actions">${acts.join('')}</ul><div class="clear"></div></div>`);
  let buildBox;
  if (chooseBuilding && !cb) {
    const list = BUILD_ORDER.map(bid => {
      const b = BUILDINGS[bid];
      const st = E.buildStatus(c, bid);
      if (st.max || st.hide) return '';
      const lvl = b.unit ? 0 : E.buildingLevel(c, bid);
      const cost = st.cost || {};
      return `<li class="block_buildings ${st.ok ? '' : 'disable'}" data-act="build:${bid}"${st.ok ? '' : tipAttr(b.name, esc(st.why))}>
        ${lvl > 0 ? img(`level${lvl + 1}.png`, 'level') : ''}${img(`icons/b_${bid}.png`, 'building')}
        <img src="img/help.gif" class="help"${tipAttr(b.name, `<p>${lvl > 0 && b.up ? b.up : b.desc}</p>${st.ok ? '' : `<div class="require">${esc(st.why)}</div>`}`)}>
        <h1>${b.name}</h1><div class="needact">${st.turns} ${img('small/icon_hammer.gif')}</div>
        <ul class="ires">${Object.entries(cost).map(([r, n]) => `<li>${sres(r, n, c.res[r] < n)}</li>`).join('')}</ul></li>`;
    }).join('');
    buildBox = box(1, 'h2d', 'Construire un bâtiment', `<ul class="buildings">${list}</ul><p><a href="#" data-act="unchoose">Retour</a></p>`);
  } else {
    let cur = '';
    if (cb) cur = `<p class="kt-building">${img(`icons/b_${cb.id}.png`, '', ' width="40"')} Construction en cours : <b>${cb.b.name}</b>${cb.b.unit ? '' : ` niveau ${cb.level}`} — ${cb.progress} / ${cb.max} ${img('small/icon_hammer.gif')}</p>`;
    const blist = Object.entries(c.buildings).filter(([, l]) => l > 0).map(([bid, l]) => `<li${tipAttr(BNAME(bid) + ' niveau ' + l, BUILDINGS[bid].desc)}><h3>${BNAME(bid)}</h3>${img(`icons/b_${bid}.png`, 'building')}${l > 1 ? img(`level${l}.png`, 'level') : ''}</li>`).join('');
    buildBox = box(1, 'h2d', 'Bâtiments', cur + (blist ? `<ul class="listbuildings">${blist}</ul>` : (E.peopleCount(c) && c.people.workers ? '<p class="nothing">Cliquez sur « Construire » pour bâtir votre Palais</p>' : '<p class="nothing">Recrutez un ouvrier pour pouvoir construire votre Palais</p>')));
  }
  let upBox = '';
  if (showUpgrade) {
    const ups = E.soldierUpgrades(c);
    upBox = box(1, 'h2d', 'Améliorer des soldats', `<ul class="kt-up">${ups.map(up => {
      const i = U[up.u];
      return `<li>${img('icons/unit_' + up.u + '.png')} <b>${UNITS[i].name}</b> : 1 soldat + ${up.n} ${RES_INFO[up.r].name.toLowerCase()}${up.r2 ? ' + ' + up.n + ' ' + RES_INFO[up.r2].name.toLowerCase() : ''}
        <input class="inputsmall" type="number" min="1" value="1" id="up-${up.u}"> <a href="#" class="kt-btn small" data-act="doupgrade:${up.u}">Améliorer</a></li>`;
    }).join('')}</ul><p><a href="#" data-act="unupgrade">Fermer</a></p>`);
  }
  // population
  const pp = c.people;
  const pop = PEOPLE.map(p => {
    const can = pp.pending > 0 && !(p.f === 'recruiters' && E.buildingLevel(c, 'casern') < 2);
    return `<li>${can ? `<a href="#" class="addpeople" data-act="people:${p.f}" title="Former un ${p.name.toLowerCase()}"></a>` : ''}<div class="item ${pp[p.f] || can ? '' : 'disable'}"${tipAttr(p.names, p.desc)}>${img('icons/people_' + p.id + '.gif')}<span class="number">${pp[p.f]}</span></div></li>`;
  }).join('') + (pp.pending ? `<li><div class="item"${tipAttr(PEOPLE_PEND.names, PEOPLE_PEND.desc)}>${img('icons/people_pend.gif')}<span class="number">${pp.pending}</span></div></li>` : '');
  const popBox = box(2, 'h2e cut', 'Population', `<ul class="items">${pop}</ul>${pp.pending ? '<p class="kt-hint">Choisissez un métier pour vos nouveaux citoyens avec les boutons +.</p>' : ''}`);
  const p = c.puzzle;
  const next = p.actions >= E.MAX_ACTIONS ? null : p.lastUpdate + E.actionMinutes() * MIN - E.now();
  const turns = `<span id="counter"${tipAttr('Tours', `Un nouveau tour toutes les ${E.actionMinutes()} minutes, jusqu'à ${E.MAX_ACTIONS} tours en réserve.`)}>${p.actions}</span> tours en attente${next != null ? ` <span class="timer">(+1 dans ${duration(next)})</span>` : ''} :`;
  const balance = `<p class="kt-balance"${tipAttr('Bilan par tour', `Consommation de nourriture : ${spent.food}<br>Solde des soldats : ${spent.unitGold} (dont ${spent.freeUnits} unités gratuites)<br>Commerce : ${-spent.tradeGold}<br>Taxes reversées : ${spent.taxesGold}`)}>
    Par tour : ${resIcon('food')} −${spent.food} &nbsp; ${resIcon('gold')} ${spent.gold > 0 ? '−' + spent.gold : '+' + (-spent.gold)}</p>`;

  if (soft && $('#cap-left')) {
    $('#cap-res').innerHTML = resBar;
    $('#cap-left').innerHTML = box(1, 'h2a', 'Unités', units + garTxt, 'unitsgar') + actionsBox + upBox + buildBox;
    $('#cap-pop').innerHTML = popBox + balance;
    $('#turns').innerHTML = turns;
    $('#cap-log').innerHTML = logBlock('Historique de votre Capitale', c.log, cityLogText);
    restoreDrafts();
    return;
  }
  main().innerHTML = `<div id="cap-res">${resBar}</div>
  <h1 class="city">${esc(c.name)}</h1>
  <div class="h1"><div class="h1mid"><div class="h1bottom"><table class="city"><tbody><tr>
    <td id="cap-left">${box(1, 'h2a', 'Unités', units + garTxt, 'unitsgar') + actionsBox + upBox + buildBox}</td>
    <td class="right"><div id="cap-pop">${popBox + balance}</div>
      <div class="puzzle"><div class="infos" id="turns">${turns}</div>
      <div class="puzzleframe"><div class="puzzleswf"><div id="swf_puzzle" class="swf" style="width:288px;height:288px"></div></div></div></div>
    </td></tr></tbody></table></div></div></div>
  <div id="cap-log">${logBlock('Historique de votre Capitale', c.log, cityLogText)}</div>`;
  restoreDrafts();
  if (!skipPuzzle) mountPuzzle(c);
}
function mountPuzzle(c) {
  const p = c.puzzle;
  const data = { _s: p.swaps, _t: p.t, _url: 'kt-kingdom/puzzle', _act: p.actions, _reload: 'ktKingdom.reload()' };
  mountSwf('puzzle', $('#swf_puzzle'), 'puzzle.swf', { data: fakeData(data), k: KEY }, '#FBEDBF');
}

// ------------------------------------------------------------------ CARTE
let mapSel = null;      // { c } ou { g }
let movePick = null;    // général en attente d'une destination
let mapCenter = null;   // centre de la vue détaillée (unités de carte) quand on garde la position
function renderCarte(keepCenter = null) {
  const S = E.state();
  const r = route.arg || '';
  if (r.startsWith('c=')) mapSel = { c: +r.slice(2) };
  else if (r.startsWith('g=')) mapSel = { g: +r.slice(2) };
  else if (!mapSel) mapSel = { c: E.player().city };
  let selPlace = mapSel.c != null ? mapSel.c : (GN(mapSel.g) ? GN(mapSel.g).from : E.player().city);
  if (P(selPlace) == null) selPlace = E.player().city;
  const gens = E.generalsOf(E.player().id);
  main().innerHTML = `<table class="maptable"><tbody><tr>
    <td class="frame"><div class="map_frame"><h1>Carte du Monde de ${esc(S.worldName)}</h1>
      <div id="maptip" class="tiptop" style="position:absolute;display:none;z-index:6;pointer-events:none;max-width:220px"></div>
      <div id="swf_mapview" class="swf transparent" style="width:500px;height:400px"></div>
      <canvas id="ov_map" width="500" height="400"></canvas>
      <div class="kt-zoom"><a href="#" data-act="zoomin" title="Zoomer (molette vers le haut)">+</a><a href="#" data-act="zoomout" title="Dézoomer (molette vers le bas)">−</a><span id="zoomlbl"></span></div>
    </div></td>
    <td class="right"><div class="box3"><div class="box3bottom"><div class="box3bg">
      <h2 class="h2f">Raccourci carte</h2>
      <ul class="minigenerals">${gens.map(g => `<li><a href="#carte/g=${g.id}"><span>${esc(g.name)}</span></a></li>`).join('') || '<li><i>Aucun général</i></li>'}</ul>
      <div class="strategy"><a href="#carte/c=${E.player().city}">Ma capitale</a></div>
      <div id="content"></div>
    </div></div></div></td></tr></tbody></table>
    <div id="map-log"></div>`;
  sideHtml = null;
  renderCarteSide();
  const mapData = E.mapViewData(selPlace);
  const center = keepCenter || { x: mapData._x, y: mapData._y };
  mapData._x = Math.round(center.x); mapData._y = Math.round(center.y);
  mapCenter = { x: mapData._x, y: mapData._y };
  if (!keepCenter) ov.cx = center.x, ov.cy = center.y;
  initOverview();
  mapShown = mapSnapshot();
  mapRefresh = null;
  mountSwf('map', $('#swf_mapview'), 'mapview.swf', { data: S.mapStr, cities: E.citiesParam(), infos: fakeData(mapData), k: KEY }, '#F5DEAA').then(pl => {
    if (movePick != null) enableMoveInSwf(movePick, true);
  });
}
// remonte la carte (nouvelles positions des généraux) sans perdre l'endroit regardé
function remountMap() {
  if (route.page !== 'carte') return;
  const c = mapZoom > 0 ? (mapCenter || null) : (swfCenter() || mapCenter);
  renderCarte(c);
}
// mapview.swf dessine la carte une seule fois, au chargement : sans recharger, un général arrivé restait
// affiché en chemin. À chaque battement, on compare ce qu'il montre au monde ; si la partie visible a
// changé, une nouvelle carte se charge, invisible, par-dessus l'ancienne et la remplace une fois prête.
let mapShown = null;     // état du monde dessiné par le SWF affiché
let mapRefresh = null;   // rechargement discret en cours (objet témoin)
let mapRefreshFailed = 0;
const MAP_CALM = 2 * MIN; // recharger fige la page un court instant : le reste attend au moins 2 minutes
const MAP_DRIFT = 1.5;   // écart de position (unités de carte, 8 pixels) à partir duquel on redessine
function mapSnapshot() {
  const S = E.state();
  const gens = new Map();
  for (const g of Object.values(S.generals)) {
    const un = UN(g.units);
    const st = g.moving ? `m${g.from}>${g.to}` : (un && un.bid != null ? `b${g.from}` : `${g.fortify ? 'f' : 'w'}${g.from}`);
    gens.set(g.id, { st, uid: g.uid, ...E.generalPos(g) });
  }
  return { at: Date.now(), gens, places: S.places.map(c => `${E.ownerOf(c) ?? '-'}/${c.placeRes || ''}`) };
}
// vrai tout de suite pour un départ, une arrivée ou une bataille du joueur ; au plus toutes les
// MAP_CALM pour ce qui bouge autour (progression des trajets, rivaux, territoires)
function mapStale(center) {
  if (!mapShown) return false;
  const now = mapSnapshot(), old = mapShown, me = E.player().id;
  const seen = p => Math.abs(p.x - center.x) < 36 && Math.abs(p.y - center.y) < 30;
  for (const [id, g] of now.gens) if (g.uid === me && old.gens.get(id)?.st !== g.st) return true;
  if (now.at - old.at < MAP_CALM) return false;
  for (const [id, g] of now.gens) {
    const o = old.gens.get(id);
    if (!o) { if (seen(g)) return true; continue; }
    if (o.st !== g.st) { if (seen(g) || seen(o)) return true; }
    else if (Math.hypot(o.x - g.x, o.y - g.y) >= MAP_DRIFT && (seen(g) || seen(o))) return true;
  }
  for (const [id, o] of old.gens) if (!now.gens.has(id) && seen(o)) return true;
  return now.places.some((v, i) => v !== old.places[i] && seen(E.state().places[i]));
}
async function refreshMapSwf() {
  // en vue d'ensemble, le canvas est déjà à jour ; le SWF le sera au retour en vue détaillée
  if (route.page !== 'carte' || mapZoom > 0 || mapRefresh || document.hidden || Date.now() - mapRefreshFailed < 60000) return;
  const box = $('#swf_mapview'), old = mounted.key === 'map' ? mounted.player : null;
  if (!box || !old || !box.contains(old)) return;
  let center = swfCenter();
  if (!center || !mapStale(center)) return;
  // api._getMap arrondit à 2 unités : si la vue n'a pas bougé, on garde le centre exact
  if (mapCenter && Math.abs(mapCenter.x - center.x) < 2 && Math.abs(mapCenter.y - center.y) < 2) center = mapCenter;
  const token = mapRefresh = {};
  const shown = mapSnapshot();
  const data = E.mapViewData();
  data._x = center.x; data._y = center.y;
  const layer = document.createElement('div');
  layer.style.cssText = 'position:absolute;inset:0;opacity:0;pointer-events:none';
  box.style.position = 'relative';
  box.append(layer);
  const valid = () => mapRefresh === token && box.isConnected;
  try {
    const pl = await mount(layer, { swf: 'swf/mapview.swf', flashvars: { data: E.state().mapStr, cities: E.citiesParam(), infos: fakeData(data), k: KEY }, bgcolor: '#F5DEAA', root: '../../' });
    // prête quand le SWF répond à ses appels (il les déclare après avoir tout dessiné)
    for (let i = 0; valid() && !swfCenter(pl); i++) {
      if (i > 200) throw new Error('mapview.swf ne répond pas');
      await new Promise(r => setTimeout(r, 100));
    }
    if (!valid()) { layer.remove(); return; }
    const c = swfCenter();   // la vue a pu bouger pendant le chargement
    mounted.player = pl;
    mapShown = shown;
    if (c && (Math.abs(c.x - center.x) > 1 || Math.abs(c.y - center.y) > 1)) setSwfCenter(c.x, c.y);
    else mapCenter = center;
    if (movePick != null) enableMoveInSwf(movePick, true);
    await new Promise(r => setTimeout(r, 150));   // le temps d'afficher la première image
    if (!valid()) { layer.remove(); return; }
    js.King.hidePanel();
    layer.style.opacity = ''; layer.style.pointerEvents = '';
    for (const e of [...box.children]) if (e !== layer) e.remove();
  } catch {
    layer.remove();
    mapRefreshFailed = Date.now();
  } finally {
    if (mapRefresh === token) mapRefresh = null;
  }
}
let sideHtml = null;
function renderCarteSide(soft = false) {
  const el = $('#content');
  if (!el) return;
  let html = '';
  if (mapSel && mapSel.g != null && GN(mapSel.g)) html = generalPanel(GN(mapSel.g));
  else if (mapSel && mapSel.c != null && P(mapSel.c)) html = placePanel(P(mapSel.c));
  if (soft && el.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
  // rien n'a changé : on ne touche pas au panneau (saisies, survol, sélection de texte)
  if (html !== sideHtml) { el.innerHTML = html; sideHtml = html; restoreDrafts(el); }
  const ml = $('#map-log');
  if (ml) {
    const lh = logBlock(`Historique du Monde de ${esc(E.state().worldName)}`, E.state().mapLog, mapLogText, 40);
    if (ml.dataset.h !== lh) { ml.innerHTML = lh; ml.dataset.h = lh; }
  }
}

// ------------------------------------------------------------------ saisies en cours
// Le rafraîchissement toutes les 5 s reconstruit les panneaux : les valeurs tapées dans les champs
// (unités à transférer, soldats à améliorer) sont gardées ici et remises après chaque reconstruction.
const drafts = new Map();
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t && t.tagName === 'INPUT' && t.id && /^(tr|up)-/.test(t.id)) drafts.set(t.id, t.value);
});
function restoreDrafts(root = document) {
  for (const [id, v] of drafts) {
    const el = document.getElementById(id);
    if (el && root.contains(el) && el.value !== v) el.value = v;
  }
}
function clearDrafts(prefix) { for (const k of [...drafts.keys()]) if (k.startsWith(prefix)) drafts.delete(k); }

// provoquer les généraux étrangers d'une de nos terres avec sa garnison (only : un seul général)
function garrisonProvoke(c, only = null) {
  const u = E.player();
  const all = E.garrisonTargets(c, u.id), targets = only ? all.filter(g => g === only) : all;
  if (!targets.length) return '';
  const n = E.garrisonOf(c, u.id).reduce((s, un) => s + E.ucount(un), 0);
  if (!n) return `<p><i>Laissez une garnison ici pour pouvoir provoquer ${targets.length > 1 ? 'ces généraux' : 'ce général'} sans général à vous.</i></p>`;
  const tip = `Votre garnison (${n} unité${n > 1 ? 's' : ''}) l'affronte. Si elle perd, ce lieu reste à vous mais sans défense.`;
  const acts = targets.map(g => actionLi('a_provo.png', `Provoquer ${esc(g.name)}`, `provokegar:${c.id}:${g.id}`, tip));
  if (targets.length > 1) acts.push(actionLi('a_provo.png', 'Les provoquer tous', `provokegar:${c.id}:0`, tip));
  return `<ul class="actions actionsbig">${acts.join('')}</ul><div class="clear"></div>`;
}
function generalPanel(g) {
  const u = E.player();
  const mine = g.uid === u.id;
  const un = UN(g.units);
  const c = P(g.from);
  let where;
  if (g.moving) {
    const eta = E.generalETA(g);
    where = `En route de ${placeLink(g.from)} vers ${placeLink(g.to)}${g.nextMoves.length ? ` puis ${g.nextMoves.length} étape${g.nextMoves.length > 1 ? 's' : ''}` : ''}${eta ? ` — arrivée dans ${duration(eta - E.now())}` : ''}`;
  } else if (un && un.bid != null) where = `En pleine bataille à ${placeLink(g.from)} — <a href="#bataille/${un.bid}">voir la bataille</a>`;
  else if (g.fortify) where = `Fortifié à ${placeLink(g.from)}`;
  else where = `Actuellement à l'arrêt à ${placeLink(g.from)}`;
  let h = `<h2 class="h2g">Général <a href="#carte/g=${g.id}">${esc(g.name)}</a></h2>
    <ul class="infos"><li>Réputation : <strong>${g.reputation}</strong> ${img('icons/l_rep.png')}</li>
    <li>Aux ordres du ${lordLink(g.uid)}</li><li>${where}</li></ul>`;
  if (mine) {
    const acts = [];
    if (movePick === g.id) acts.push(actionLi('a_cancelgen.png', 'Annuler le déplacement', 'movecancel:' + g.id, 'Cliquez sur un lieu de la carte pour choisir la destination.'));
    else if (!(un && un.bid != null)) acts.push(actionLi('a_movegen.png', 'Déplacer le Général', 'move:' + g.id, 'Puis cliquez sur la destination sur la carte.'));
    if (g.moving) acts.push(actionLi('a_cancelgen.png', 'Faire demi-tour', 'uturn:' + g.id));
    if (E.canAttack(g) && !(un && un.bid != null)) acts.push(actionLi('a_battle.png', c.isCity && c.user != null ? 'Attaquer la ville' : 'Attaquer ce lieu', 'attack:' + g.id, 'Lance une bataille contre les défenseurs du lieu.'));
    if (E.canDefend(g) && un.bid == null) acts.push(actionLi('a_battle.png', 'Rejoindre la défense', 'defend:' + g.id));
    if (E.canProvoke(g)) acts.push(actionLi('a_provo.png', 'Provoquer les ennemis', 'provoke:' + g.id, 'Attaque les généraux ennemis présents sur votre lieu.'));
    if (E.canTransfer(g)) acts.push(actionLi('a_transfer.png', 'Transférer des Unités', 'transferui:' + g.id));
    if (E.canFortify(g)) acts.push(actionLi(g.fortify ? 'a_noforti.png' : 'a_forti.png', g.fortify ? 'Quitter la fortification' : 'Fortifier', 'fortify:' + g.id, 'Un général fortifié défend le lieu où il se trouve.'));
    if (E.canRecolt(g)) acts.push(actionLi('a_res.png', 'Récolter les ressources', 'recolt:' + g.id, 'Rapporte les ressources du lieu à votre capitale (20% de taxe si le lieu ne vous appartient pas).'));
    if (un && un.bid != null) acts.push(actionLi('a_run.png', 'Fuir la bataille', 'flee:' + g.id, 'Les unités blessées sont perdues.'));
    h += `<h3 class="h3b">Actions</h3><ul class="actions actionsbig">${acts.join('')}</ul><div class="clear"></div>`;
    if (transferUI === g.id) h += transferPanel(g);
  } else if (!g.moving) h += garrisonProvoke(c, g);
  h += `<h3>Troupes</h3>${mine || E.isKingOf(u.id, g.uid) ? unitItems(un, { all: true }) : `<p>${E.ucount(un) > 0 ? 'Environ ' + Math.max(1, Math.round(E.ucount(un) / 5) * 5) + ' unités' : 'Aucune unité'}</p>`}<div class="clear"></div>`;
  return h;
}
let transferUI = null;
function transferPanel(g) {
  const c = P(g.from);
  const other = c.user === g.uid ? UN(c.defense) : UN(c.garnison);
  const gu = UN(g.units);
  const rows = UNITS.map((d, i) => {
    const a = gu.n[i], b = other ? other.n[i] : 0;
    if (!a && !b) return '';
    return `<tr><td>${img('icons/unit_' + d.id + '.png', '', ' width="24"')} ${d.names}</td><td>${a}</td><td><input class="inputsmall" type="number" min="${-a}" max="${b}" value="${b}" data-i="${i}" id="tr-${g.id}-${i}"></td><td>${b}</td></tr>`;
  }).join('');
  return `<div class="kt-transfer"><p>Indiquez combien d'unités le général <b>prend</b> (nombre négatif pour en laisser à ${c.user === g.uid ? 'la défense de la ville' : 'la garnison du lieu'}).</p>
    <table class="verybasic"><tr><th>Unité</th><th>Général</th><th>Prendre</th><th>${c.user === g.uid ? 'Défense' : 'Garnison'}</th></tr>${rows || '<tr><td colspan="4">Aucune unité</td></tr>'}</table>
    <a href="#" class="kt-btn small" data-act="transfer:${g.id}">Valider</a> <a href="#" data-act="transferclose">Fermer</a></div>`;
}
function placePanel(c) {
  const u = E.player();
  const owner = E.ownerOf(c);
  let h = `<h2 class="h2g">${c.isCity ? img('icons/capitale.gif') + ' ' : ''}${esc(c.name)}</h2><ul class="infos">`;
  if (c.isCity && c.user != null) {
    h += `<li>Capitale de ${lordLink(c.user)}</li>`;
    if (c.king != null) h += `<li>Vassal du ${lordLink(c.king)}</li>`;
    h += `<li>Population : <b>${E.peopleCount(c)}</b></li>`;
    if (c.user === u.id) h += `<li><a href="#capitale">Aller à la capitale</a></li>`;
  } else if (c.isCity) h += `<li>Cité ${c.king != null ? `contrôlée par le ${lordLink(c.king)}` : 'barbare (libre)'}</li>`;
  else h += `<li>${c.king != null ? `Territoire du ${lordLink(c.king)}` : 'Territoire Barbare'}</li>`;
  if (!c.isCity && c.placeRes) h += `<li>${resIcon(c.placeRes)} ${RES_INFO[c.placeRes].place} (encore ${c.placeValue})</li>`;
  const stock = RES.filter(r => c.res[r] > 0 && !c.isCity);
  if (stock.length) h += `<li>À récolter : ${stock.map(r => sres(r, c.res[r])).join(' ')}</li>`;
  if (!c.isCity && c.king === u.id) h += `<li>Commerce : <b>${c.trade >= 0 ? '+' : ''}${c.trade}</b> or/tour${c.isConnected ? '' : ' (non relié à la capitale)'}</li>`;
  const b = E.battleAt(c);
  if (b) h += `<li>${img('icons/l_battle.png')} <a href="#bataille/${b.id}">Bataille en cours !</a></li>`;
  h += '</ul>';
  const def = c.user != null ? UN(c.defense) : null, gar = UN(c.garnison);
  const visible = owner === u.id || (owner != null && (E.isKingOf(u.id, owner) || E.isKingOf(owner, u.id)));
  const nDef = E.ucount(def), nGar = E.ucount(gar);
  if (nDef || nGar) {
    h += `<h3>Défense</h3>`;
    if (visible) { if (nDef) h += unitItems(def); if (nGar) h += `<p>Garnison${gar.uid != null ? ` du ${lordLink(gar.uid)}` : ' barbare'} :</p>` + unitItems(gar); }
    else h += `<p>${img('icons/gdef.gif')} Environ <b>${Math.max(1, Math.round((nDef + nGar) / 5) * 5)}</b> unités</p>`;
  }
  const here = Object.values(E.state().generals).filter(g => g.from === c.id && !g.moving);
  if (here.length) h += `<h3>Généraux présents</h3><ul class="infos">${here.map(g => `<li><a href="#carte/g=${g.id}">${esc(g.name)}</a> (${lordLink(g.uid)})${g.fortify ? ' — fortifié' : ''}</li>`).join('')}</ul>`;
  h += garrisonProvoke(c);
  if (E.canAbandonPlace(c)) h += `<ul class="actions actionsbig">${actionLi('l_down.png', c.isCity && c.user != null ? 'Libérer ce vassal' : 'Abandonner cette terre', 'abandonplace:' + c.id, 'Le lieu redevient barbare' + (c.isCity && c.user != null ? ' (votre vassal retrouve sa liberté)' : '') + '. Les unités de la garnison sont perdues.')}</ul><div class="clear"></div>`;
  // raccourcis pour mes généraux
  const mine = E.generalsOf(u.id).filter(g => !g.moving && g.from !== c.id && UN(g.units).bid == null && E.ucount(UN(g.units)) > 0);
  if (mine.length) h += `<h3>Envoyer un général</h3><ul class="actions actionsbig">${mine.map(g => actionLi('a_movegen.png', `${esc(g.name)} (${E.ucount(UN(g.units))} unités)`, `sendto:${g.id}:${c.id}`)).join('')}</ul><div class="clear"></div>`;
  return h;
}
function enableMoveInSwf(gid, on) {
  const pl = mounted.key === 'map' ? mounted.player : null;
  if (!pl || typeof pl.externalRemotingCall !== 'function') return false;
  try { pl.externalRemotingCall('cnx', 'api._enableMove', serialize([gid, on])); return true; } catch { return false; }
}
// chemin d'un général vers une destination (lieux à parcourir, au format de E.moveGeneral)
function pathTo(g, dest, hint = null) {
  const linked = (x, y) => !!P(x) && P(x).links.includes(y);
  const chain = arr => arr.every((id, i) => i === 0 || linked(arr[i - 1], id));
  if (!g.moving) {
    if (hint) {
      const h = hint[0] === g.from ? hint.slice(1) : hint;
      if (h.length && h[h.length - 1] === dest && linked(g.from, h[0]) && chain(h)) return h;
    }
    return E.findPath(g.from, dest);
  }
  // en route : on peut repartir de l'étape visée (g.to) ou faire demi-tour (g.from)
  if (hint && (hint[0] === g.from || hint[0] === g.to) && hint[hint.length - 1] === dest && chain(hint)) return hint;
  const viaTo = E.findPath(g.to, dest), viaFrom = E.findPath(g.from, dest);
  const len = (start, p) => { let d = 0, c = P(start); for (const id of p) { const q = P(id); d += Math.hypot(q.x - c.x, q.y - c.y); c = q; } return d; };
  const pos = E.generalPos(g);
  const dTo = viaTo && Math.hypot(P(g.to).x - pos.x, P(g.to).y - pos.y) + len(g.to, viaTo);
  const dFrom = viaFrom && Math.hypot(P(g.from).x - pos.x, P(g.from).y - pos.y) + len(g.from, viaFrom);
  if (viaFrom && (!viaTo || dFrom < dTo)) return [g.from, ...viaFrom];
  return viaTo ? [g.to, ...viaTo] : null;
}
function sendGeneral(g, dest, hint = null) {
  act(() => {
    if (dest === (g.moving ? g.to : g.from) && !g.moving) throw new Error(`Le général ${g.name} est déjà à ${P(dest).name}.`);
    const path = pathTo(g, dest, hint);
    if (!path) throw new Error('Aucun chemin vers ce lieu.');
    E.moveGeneral(g, path);
    flash(`Le général <b>${esc(g.name)}</b> se met en route vers ${esc(P(dest).name)}.`);
  });
}
function moveTo(gid, cid) {
  const g = GN(gid);
  movePick = null;
  enableMoveInSwf(gid, false);
  if (!g) return;
  sendGeneral(g, cid);
  mapSel = { g: gid };
  history.replaceState(null, '', '#carte/g=' + gid);
  remountMap();
}
// destination choisie dans mapview.swf : « <gid>/p=a:b;c=x ». Le SWF met dans c le point de départ
// du chemin (ou la destination si le chemin est vide) et dans p le reste, jusqu'à la destination.
function handleMove(arg) {
  const [gid, rest = ''] = String(arg).split('/');
  const g = GN(+gid);
  const m = /p=([\d:]*);c=(\d+)/.exec(rest);
  movePick = null;
  history.replaceState(null, '', '#carte/g=' + gid);
  route = parseHash();
  if (!g || !m) { render(); return; }
  const full = [+m[2], ...(m[1] ? m[1].split(':').filter(Boolean).map(Number) : [])];
  sendGeneral(g, full[full.length - 1], full);
  mapSel = { g: g.id };
  if ($('#swf_mapview')) remountMap(); else render();
}

// ------------------------------------------------------------------ CARTE : zoom et vue d'ensemble
// Niveau 0 : mapview.swf (8 pixels par unité de carte). Niveaux suivants : vue d'ensemble dessinée
// dans un canvas, de plus en plus large jusqu'au monde entier. On y sélectionne les lieux et on y
// choisit la destination des généraux comme dans le SWF.
const SWF_SCALE = 8, VIEW_W = 500, VIEW_H = 400;
let mapZoom = 0;
const ov = { cx: 0, cy: 0, hover: null, drag: null, terr: null, terrKey: null, cells: null };
function zoomLevels() {
  const m = E.state().map;
  const fit = Math.min(VIEW_W / m.width, VIEW_H / m.height);
  const l = [SWF_SCALE];
  for (const s of [5, 3.2, 2]) if (s > fit * 1.25) l.push(s);
  l.push(fit);
  return l;
}
const ovScale = () => zoomLevels()[Math.min(mapZoom, zoomLevels().length - 1)];
// centre de la vue de mapview.swf (api._getMap : noms de champs obfusqués du SWF d'origine)
function swfCenter(pl = mounted.key === 'map' ? mounted.player : null) {
  if (!pl || typeof pl.externalRemotingCall !== 'function') return null;
  try {
    const o = unserialize(pl.externalRemotingCall('cnx', 'api._getMap', serialize([])));
    const x = o['\u001d\u0001'], y = o['Z\u0001'];
    if (typeof x !== 'number' || typeof y !== 'number') return null;
    return { x: (x << 1) + 31, y: (y << 1) + 25 };
  } catch { return null; }
}
function setSwfCenter(x, y) {
  const pl = mounted.key === 'map' ? mounted.player : null;
  mapCenter = { x: Math.round(x) & ~1, y: Math.round(y) & ~1 };   // le SWF n'accepte que des positions paires
  if (!pl || typeof pl.externalRemotingCall !== 'function') return false;
  try { pl.externalRemotingCall('cnx', 'api._setMapPos', serialize([mapCenter.x >> 1, mapCenter.y >> 1])); return true; } catch { return false; }
}
function setZoom(z, ax = null, ay = null) {
  const levels = zoomLevels();
  z = Math.max(0, Math.min(levels.length - 1, z));
  if (z === mapZoom) return;
  // point fixe du zoom (sous la souris), en unités de carte
  if (mapZoom === 0) {
    const c = swfCenter() || mapCenter || { x: ov.cx, y: ov.cy };
    ov.cx = c.x; ov.cy = c.y;
  }
  const s0 = levels[mapZoom], s1 = levels[z];
  if (ax != null) {
    const px = ov.cx + (ax - VIEW_W / 2) / s0, py = ov.cy + (ay - VIEW_H / 2) / s0;
    ov.cx = px - (ax - VIEW_W / 2) / s1; ov.cy = py - (ay - VIEW_H / 2) / s1;
  }
  mapZoom = z;
  clampOverview();
  if (z === 0) setSwfCenter(ov.cx, ov.cy);
  showZoom();
  if (z === 0) refreshMapSwf();
}
function clampOverview() {
  const m = E.state().map, s = ovScale();
  const hw = VIEW_W / 2 / s, hh = VIEW_H / 2 / s;
  ov.cx = m.width <= hw * 2 ? m.width / 2 : Math.max(hw, Math.min(m.width - hw, ov.cx));
  ov.cy = m.height <= hh * 2 ? m.height / 2 : Math.max(hh, Math.min(m.height - hh, ov.cy));
}
function showZoom() {
  const cv = $('#ov_map'), sw = $('#swf_mapview');
  if (!cv || !sw) return;
  const on = mapZoom > 0;
  cv.style.display = on ? 'block' : 'none';
  sw.style.visibility = on ? 'hidden' : 'visible';
  const lv = zoomLevels();
  const lbl = $('#zoomlbl');
  if (lbl) lbl.textContent = mapZoom === 0 ? 'Vue détaillée' : (mapZoom === lv.length - 1 ? 'Monde entier' : `Zoom ${Math.round(ovScale() / SWF_SCALE * 100)} %`);
  for (const a of document.querySelectorAll('.kt-zoom a')) a.classList.toggle('off', a.dataset.act === 'zoomin' ? mapZoom === 0 : mapZoom === lv.length - 1);
  $('#maptip') && ($('#maptip').style.display = 'none');
  if (on) drawOverview();
}
function initOverview() {
  const cv = $('#ov_map');
  if (!cv) return;
  const wrap = cv.parentElement;
  const toCanvas = ev => { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * VIEW_W / r.width, y: (ev.clientY - r.top) * VIEW_H / r.height }; };
  // molette : sur la vue détaillée, dézoome ; sur la vue d'ensemble, zoome autour du curseur
  let lastWheel = 0;
  wrap.addEventListener('wheel', ev => {
    const r = cv.getBoundingClientRect();
    const sw = $('#swf_mapview').getBoundingClientRect();
    const box = mapZoom > 0 ? r : sw;
    if (ev.clientX < box.left || ev.clientX > box.right || ev.clientY < box.top || ev.clientY > box.bottom) return;
    ev.preventDefault(); ev.stopPropagation();
    if (Date.now() - lastWheel < 180 || !ev.deltaY) return;
    lastWheel = Date.now();
    const p = mapZoom > 0 ? toCanvas(ev) : { x: VIEW_W / 2, y: VIEW_H / 2 };
    setZoom(mapZoom + (ev.deltaY > 0 ? 1 : -1), p.x, p.y);
  }, { capture: true, passive: false });
  cv.addEventListener('pointerdown', ev => {
    const p = toCanvas(ev);
    ov.drag = { x: p.x, y: p.y, cx: ov.cx, cy: ov.cy, moved: false };
    cv.setPointerCapture(ev.pointerId);
  });
  cv.addEventListener('pointermove', ev => {
    const p = toCanvas(ev);
    if (ov.drag) {
      const dx = p.x - ov.drag.x, dy = p.y - ov.drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) ov.drag.moved = true;
      if (ov.drag.moved) {
        const s = ovScale();
        ov.cx = ov.drag.cx - dx / s; ov.cy = ov.drag.cy - dy / s;
        clampOverview(); cv.style.cursor = 'grabbing'; js.King.hidePanel(); drawOverview();
        return;
      }
    }
    const h = ovHit(p.x, p.y);
    const key = h ? h.kind + h.id : null;
    cv.style.cursor = h ? 'pointer' : 'grab';
    if (key === (ov.hover && ov.hover.kind + ov.hover.id)) return;
    ov.hover = h;
    drawOverview();
    if (!h) { js.King.hidePanel(); return; }
    if (h.kind === 'g') {
      const g = GN(h.id);
      js.King.showPanel(p.x, p.y, esc(g.name), tipHtml(new URLSearchParams('g=' + h.id)));
    } else {
      const c = P(h.id);
      const body = movePick != null && GN(movePick) ? `<p>${pathTo(GN(movePick), c.id) ? 'Déplacer le général ici.' : 'Aucun chemin vers ce lieu.'}</p>` : tipHtml(new URLSearchParams('c=' + h.id));
      js.King.showPanel(p.x, p.y, esc(c.name), body);
    }
  });
  cv.addEventListener('pointerleave', () => { if (!ov.drag) { ov.hover = null; js.King.hidePanel(); drawOverview(); } });
  cv.addEventListener('pointerup', ev => {
    const d = ov.drag; ov.drag = null; cv.style.cursor = 'grab';
    if (!d || d.moved) return;
    const p = toCanvas(ev);
    const h = ovHit(p.x, p.y);
    if (!h) return;
    js.King.hidePanel();
    if (h.kind === 'c' && movePick != null) { mapCenter = { x: ov.cx, y: ov.cy }; moveTo(movePick, h.id); return; }
    mapSel = h.kind === 'g' ? { g: h.id } : { c: h.id };
    history.replaceState(null, '', '#carte/' + (h.kind === 'g' ? 'g=' : 'c=') + h.id);
    route = parseHash();
    renderCarteSide();
    drawOverview();
  });
  cv.addEventListener('dblclick', ev => {
    const p = toCanvas(ev);
    setZoom(mapZoom - 1, p.x, p.y);
  });
  showZoom();
}
// objets sous le curseur : général d'abord, puis le lieu le plus proche
function ovHit(x, y) {
  const S = E.state(), s = ovScale();
  const toS = (mx, my) => ({ x: (mx - ov.cx) * s + VIEW_W / 2, y: (my - ov.cy) * s + VIEW_H / 2 });
  let best = null, bd = 1e9;
  for (const g of Object.values(S.generals)) {
    const pos = E.generalPos(g), q = toS(pos.x, pos.y);
    const d = Math.hypot(q.x - x, q.y - (y + 7));
    if (d < 8 && d < bd) { bd = d; best = { kind: 'g', id: g.id }; }
  }
  if (best) return best;
  const lim = Math.max(8, s * 3.5);
  for (const c of S.places) {
    const q = toS(c.x, c.y), d = Math.hypot(q.x - x, q.y - y);
    if (d < lim && d < bd) { bd = d; best = { kind: 'c', id: c.id }; }
  }
  return best;
}
// les vassaux gardent leur couleur propre ; ce bleu clair ne sert qu'à les entourer
const VASSAL_RGB = [40, 130, 230], isVassal = uid => E.isKingOf(E.player().id, uid);
function lordColor(uid, alpha = 1) {
  const u = E.player();
  if (uid == null) return `rgba(120,104,80,${alpha})`;
  if (uid === u.id) return `rgba(40,90,200,${alpha})`;
  const l = LD(uid);
  return `rgba(${l ? E.colorOf(l).css.join() : '120,104,80'},${alpha})`;
}
// fond : chaque point de la carte prend la couleur du propriétaire du lieu le plus proche
function territoryImage() {
  const S = E.state(), m = S.map;
  const key = S.places.map(c => { const o = E.ownerOf(c); return lordColor(o) + isVassal(o); }).join();
  if (ov.terr && ov.terrKey === key) return ov.terr;
  if (!ov.cells || ov.cells.key !== S.mapStr) {
    const near = new Int16Array(m.width * m.height).fill(-1);
    for (let y = 0; y < m.height; y++) for (let x = 0; x < m.width; x++) {
      let bi = -1, bd = 14 * 14;
      for (const c of S.places) { const dx = c.x - x, dy = c.y - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; bi = c.id; } }
      near[y * m.width + x] = bi;
    }
    ov.cells = { key: S.mapStr, near };
  }
  const cv = document.createElement('canvas');
  cv.width = m.width; cv.height = m.height;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(m.width, m.height);
  const colors = new Map();
  const tmp = document.createElement('canvas').getContext('2d');
  const rgb = uid => {
    if (colors.has(uid)) return colors.get(uid);
    tmp.fillStyle = lordColor(uid); const h = tmp.fillStyle; // #rrggbb
    const v = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    colors.set(uid, v); return v;
  };
  const near = ov.cells.near;
  const owners = S.places.map(c => E.ownerOf(c)), vassal = owners.map(isVassal);
  const at = i => (near[i] >= 0 ? owners[near[i]] : null);
  const edge = (i, o) => at(i - 1) !== o || at(i + 1) !== o || at(i - m.width) !== o || at(i + m.width) !== o;
  for (let i = 0; i < near.length; i++) {
    const id = near[i];
    if (id < 0) continue;
    const o = owners[id];
    if (o == null) continue;
    const border = vassal[id] && edge(i, o);
    const [r, g, b] = border ? VASSAL_RGB : rgb(o);
    img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = border ? 200 : 110;
  }
  ctx.putImageData(img, 0, 0);
  ov.terr = cv; ov.terrKey = key;
  return cv;
}
function drawOverview() {
  const cv = $('#ov_map');
  if (!cv || mapZoom === 0 || !E.state()) return;
  const S = E.state(), u = E.player(), s = ovScale();
  const ctx = cv.getContext('2d');
  const X = x => (x - ov.cx) * s + VIEW_W / 2, Y = y => (y - ov.cy) * s + VIEW_H / 2;
  ctx.fillStyle = '#EAD4A0'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#F3E2B6'; ctx.fillRect(X(0), Y(0), S.map.width * s, S.map.height * s);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(territoryImage(), X(0), Y(0), S.map.width * s, S.map.height * s);
  // routes
  ctx.strokeStyle = 'rgba(110,80,40,.45)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
  ctx.beginPath();
  for (const c of S.places) for (const l of c.links) if (l > c.id) { const d = P(l); ctx.moveTo(X(c.x), Y(c.y)); ctx.lineTo(X(d.x), Y(d.y)); }
  ctx.stroke(); ctx.setLineDash([]);
  // zone affichée par la vue détaillée
  if (mapCenter) {
    ctx.strokeStyle = 'rgba(90,60,20,.6)'; ctx.lineWidth = 1;
    ctx.strokeRect(X(mapCenter.x - 31), Y(mapCenter.y - 25), 63 * s, 50 * s);
  }
  // chemin prévu (mode déplacement, ou général sélectionné en route)
  const drawPath = (g, ids, color) => {
    const pos = E.generalPos(g);
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(pos.x), Y(pos.y));
    for (const id of ids) ctx.lineTo(X(P(id).x), Y(P(id).y));
    ctx.stroke();
  };
  const mg = movePick != null ? GN(movePick) : null;
  if (mg && ov.hover && ov.hover.kind === 'c') { const pth = pathTo(mg, ov.hover.id); if (pth) drawPath(mg, pth, 'rgba(255,255,255,.85)'); }
  for (const g of E.generalsOf(u.id)) if (g.moving) drawPath(g, [g.to, ...g.nextMoves], 'rgba(40,90,200,.45)');
  // lieux
  const sel = mapSel && mapSel.c != null ? mapSel.c : null;
  ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  for (const c of S.places) {
    const x = X(c.x), y = Y(c.y);
    if (x < -40 || y < -20 || x > VIEW_W + 40 || y > VIEW_H + 20) continue;
    const o = E.ownerOf(c);
    const r = c.isCity ? Math.max(3.5, s * 0.9) : Math.max(2, s * 0.45);
    ctx.fillStyle = lordColor(o);
    ctx.strokeStyle = '#3b2a10'; ctx.lineWidth = 1;
    ctx.beginPath();
    if (c.isCity) ctx.rect(x - r, y - r, r * 2, r * 2); else ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    if (c.isCity && c.user != null) { ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, Math.PI * 2); ctx.fill(); }
    if (c.placeRes && !c.isCity && s >= 3) { ctx.fillStyle = { horse: '#8b5a2b', metal: '#666', lin: '#5d9c3a' }[c.placeRes] || '#000'; ctx.fillRect(x + r, y - r - 3, 3, 3); }
    if (E.battleAt(c)) { ctx.strokeStyle = '#c00'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke(); }
    if (c.id === sel || (ov.hover && ov.hover.kind === 'c' && ov.hover.id === c.id)) {
      ctx.strokeStyle = c.id === sel ? '#fff' : 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2); ctx.stroke();
    }
    if (c.isCity && (s >= 3 || c.user != null)) {
      ctx.font = `${c.user === u.id ? 'bold ' : ''}10px Verdana, sans-serif`;
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(250,240,210,.9)'; ctx.strokeText(c.name, x, y - r - 2);
      ctx.fillStyle = '#3b2a10'; ctx.fillText(c.name, x, y - r - 2);
    }
  }
  // généraux : petits drapeaux
  const gsel = mapSel && mapSel.g != null ? mapSel.g : null;
  for (const g of Object.values(S.generals)) {
    const pos = E.generalPos(g), x = X(pos.x), y = Y(pos.y);
    if (x < -20 || y < -20 || x > VIEW_W + 20 || y > VIEW_H + 20) continue;
    const mine = g.uid === u.id;
    ctx.strokeStyle = '#2a1a05'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 14); ctx.stroke();
    ctx.fillStyle = lordColor(g.uid);
    ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + 9, y - 11); ctx.lineTo(x, y - 8); ctx.closePath(); ctx.fill();
    if (mine || isVassal(g.uid)) { ctx.strokeStyle = mine ? '#fff' : `rgb(${VASSAL_RGB})`; ctx.lineWidth = 1; ctx.stroke(); }
    if (g.id === gsel || g.id === movePick) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 7, 10, 0, Math.PI * 2); ctx.stroke(); }
    if (mine && s >= 3) {
      ctx.font = '9px Verdana, sans-serif'; ctx.textAlign = 'left';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(250,240,210,.9)'; ctx.strokeText(g.name, x + 10, y - 4);
      ctx.fillStyle = '#123a8a'; ctx.fillText(g.name, x + 10, y - 4);
      ctx.textAlign = 'center';
    }
  }
  if (mg) {
    const t = `Choisissez la destination du général ${mg.name}`;
    ctx.font = 'bold 12px Verdana, sans-serif';
    const w = ctx.measureText(t).width + 24;
    ctx.fillStyle = 'rgba(253,243,212,.95)'; ctx.strokeStyle = '#7a5a22'; ctx.lineWidth = 2;
    ctx.fillRect(VIEW_W / 2 - w / 2, 8, w, 24); ctx.strokeRect(VIEW_W / 2 - w / 2, 8, w, 24);
    ctx.fillStyle = '#3b2a10'; ctx.textBaseline = 'middle'; ctx.fillText(t, VIEW_W / 2, 20);
  }
}

// ------------------------------------------------------------------ GESTION
let gestTab = 'generaux';
// taxe versée par un vassal à chaque tour, ou la raison pour laquelle il ne verse rien
function vassalTax(v) {
  const sp = E.calculateSpent(P(v.city));
  if (sp.taxesGold > 0) return `+${sp.taxesGold} ${resIcon('gold')}`;
  const why = !P(v.city).isConnected ? 'sa capitale n\'est pas reliée à la vôtre'
    : (E.placesOf(v.id).some(p => !p.isCity) ? 'son commerce est nul ou négatif' : 'il ne possède aucune terre');
  return `0 <i>(${why})</i>`;
}
function renderGestion(soft = false) {
  if (soft && document.activeElement && document.activeElement.tagName === 'INPUT') return;
  const me = E.player();
  const target = route.arg && LD(+route.arg) && +route.arg !== me.id ? LD(+route.arg) : null;
  if (target) { renderLordSheet(target); return; }
  const u = me, c = P(u.city);
  const spent = E.calculateSpent(c);
  const t = titleOf(u.maxTerritory), ti = TITLES.indexOf(t), nextT = TITLES[ti + 1];
  const health = ['Excellente', 'Fragile', 'Mauvaise', 'Mourant'][Math.min(3, u.health)];
  const king = c.king;
  const tabs = { generaux: 'Généraux', vassaux: 'Vassaux', royaume: 'Royaume', diplomatie: 'Diplomatie', historique: 'Historique' };
  let body = '';
  if (gestTab === 'generaux') {
    const gens = E.generalsOf(u.id);
    const cost = E.recruitGeneralCost(c);
    body = gens.map(g => {
      const un = UN(g.units);
      let st = g.moving ? `En route vers ${placeLink(g.to)}` : (un.bid != null ? `<a href="#bataille/${un.bid}">En bataille</a> à ${placeLink(g.from)}` : (g.fortify ? `Fortifié à ${placeLink(g.from)}` : `À l'arrêt à ${placeLink(g.from)}`));
      return `<tr><td>${img('icons/gnr_mini.gif')} <a href="#carte/g=${g.id}">${esc(g.name)}</a></td><td>${g.reputation} ${img('icons/l_rep.png')}</td><td>${E.ucount(un)}</td><td>${st}</td></tr>`;
    }).join('');
    body = `<table class="verybasic kt-table"><tr><th>Général</th><th>Réputation</th><th>Unités</th><th>Situation</th></tr>${body || '<tr><td colspan="4">Vous n\'avez aucun général.</td></tr>'}</table>
      <p>${cost != null ? `<a href="#" class="kt-btn" data-act="recruitgen">Recruter un général (${cost} or)</a>` : `Construisez ou améliorez votre <b>Quartier Général</b> pour recruter ${gens.length ? 'un général de plus' : 'votre premier général'}.`}</p>
      <p class="kt-hint">Chaque général paie gratuitement autant d'unités que sa réputation ; les autres coûtent 1 or par tour.</p>`;
  } else if (gestTab === 'vassaux') {
    const vas = Object.values(E.state().lords).filter(v => v.city != null && E.isKingOf(u.id, v.id));
    body = vas.map(v => {
      const r = E.rel(u.id, v.id);
      return `<tr><td>${lordLink(v.id)}</td><td>${placeLink(v.city)}</td><td>${v.curTerritory}</td><td>${vassalTax(v)}</td><td>${r.pendingGold} ${resIcon('gold')} ${r.pendingGold > 0 ? `<a href="#" class="kt-btn small" data-act="tax:${v.id}">Collecter</a>` : ''}</td></tr>`;
    }).join('');
    body = `<table class="verybasic kt-table"><tr><th>Vassal</th><th>Capitale</th><th>Territoires</th><th>Taxe par tour</th><th>Taxes en attente</th></tr>${body || '<tr><td colspan="5">Aucun vassal. Conquérez la capitale d\'un seigneur pour en faire votre vassal : il vous versera 20% de son commerce.</td></tr>'}</table>
      <p class="kt-hint">Vous avez d'office le droit de passage et le droit de récolte chez vos vassaux. L'inverse n'est pas vrai : sans la case « Passage » de l'onglet Diplomatie, leurs généraux ne traversent pas vos terres gardées (il faut un <b>Mur</b> dans votre capitale). Laissez chez eux une garnison au moins égale à leur défense, sinon ils peuvent se révolter.</p>`;
  } else if (gestTab === 'royaume') {
    // lieux puis cités conquises (cités libres et capitales des vassaux) : elles comptent dans le territoire
    const places = E.placesOf(u.id).sort((a, b) => (a.isCity ? 1 : 0) - (b.isCity ? 1 : 0));
    body = places.map(p => {
      const gar = UN(p.garnison);
      const kind = p.isCity ? ` <i>(${p.user != null ? `capitale de votre vassal ${esc(LD(p.user)?.name || '?')}` : 'cité'})</i>` : '';
      const trade = p.isCity ? '—' : `${p.trade >= 0 ? '+' : ''}${p.trade} ${resIcon('gold')}`;
      return `<tr><td>${placeLink(p.id)}${p.placeRes ? ' ' + resIcon(p.placeRes) : ''}${kind}</td><td>${E.ucount(gar)}</td><td>${trade}</td><td>${p.isConnected ? 'oui' : '<b>non</b>'}</td><td>${E.canAbandonPlace(p) ? `<a href="#" class="kt-btn small" data-act="abandonplace:${p.id}">${p.isCity && p.user != null ? 'Libérer' : 'Abandonner'}</a>` : ''}</td></tr>`;
    }).join('');
    body = `<table class="verybasic kt-table"><tr><th>Lieu</th><th>Garnison</th><th>Commerce</th><th>Relié</th><th></th></tr>${body || '<tr><td colspan="5">Votre royaume se limite à votre capitale.</td></tr>'}</table>
      <p class="kt-hint">Un lieu rapporte de l'or s'il est relié à votre capitale par vos territoires. Sans garnison suffisante, les lieux éloignés finissent par coûter de l'or.</p>`;
  } else if (gestTab === 'diplomatie') {
    const lords = Object.values(E.state().lords).filter(l => l.city != null && l.id !== u.id);
    const chk = (l, f) => `<input type="checkbox" data-rel="${l.id}:${f}"${E.rel(u.id, l.id)[f] ? ' checked' : ''}>`;
    const got = l => {
      if (E.isKingOf(u.id, l.id)) return 'passage, récolte';
      const r = E.rel(l.id, u.id);
      return [(r.canCross || E.isKingOf(l.id, u.id)) && 'passage', r.canRecolt && 'récolte'].filter(Boolean).join(', ') || '—';
    };
    body = `<table class="verybasic kt-table diplo"><tr><th rowspan="2">Seigneur</th><th rowspan="2">Territoires</th><th colspan="2">Vous accordez</th><th rowspan="2">Il vous accorde</th><th rowspan="2">Allié</th><th rowspan="2">Ennemi</th></tr><tr><th>Passage</th><th>Récolte</th></tr>
      ${lords.map(l => `<tr><td>${lordLink(l.id)}${E.isKingOf(u.id, l.id) ? ' (vassal)' : ''}${E.isKingOf(l.id, u.id) ? ' (suzerain)' : ''}</td><td>${l.curTerritory}</td><td>${chk(l, 'canCross')}</td><td>${chk(l, 'canRecolt')}</td><td>${got(l)}</td><td>${chk(l, 'friendly')}</td><td>${chk(l, 'enemy')}</td></tr>`).join('')}</table>
      <p class="kt-hint">Un seigneur vous rend en quelques minutes les droits que vous lui accordez, sauf s'il est trop belliqueux ou en guerre contre vous. Toute attaque entre vous y met fin.<br>
      Un seigneur qui a votre droit de passage traverse vos terres gardées <b>malgré le Mur</b> ; sans ce droit, le Mur les arrête tous, vos vassaux compris. Il le perd s'il vous attaque.<br>
      Vos généraux attaquent dès leur arrivée les terres d'un <b>Ennemi</b>. Chez les autres, utilisez « Attaquer ce lieu ».</p>`;
  } else body = logBlock('Votre histoire', u.log, userLogText);
  main().innerHTML = `<div class="kt-page">
    <h1 class="kt-h1">${esc(t.name + ' ' + u.name)}</h1>
    <table class="kt-sheet"><tr><td>
      <ul class="infos">
        <li>${img('icons/capitale.gif')} Capitale : ${placeLink(u.city)}</li>
        ${king != null ? `<li>${img('icons/l_king.png')} Vassal du ${lordLink(king)} (20% de votre commerce lui revient)</li>` : ''}
        <li>Âge : <b>${years(u.age)} ans</b> — santé : <b>${health}</b>${E.potionPrice(u) != null ? ` <a href="#" data-act="potion">boire une potion (${E.potionPrice(u)} or)</a>` : ''}</li>
        <li>Territoires : <b>${u.curTerritory}</b> (record : ${u.maxTerritory})${nextT ? ` — titre de <b>${nextT.name}</b> à ${nextT.size} territoires` : ''}</li>
        <li>Plus grande armée : ${u.maxPower} — meilleure réputation de général : ${u.maxReputation}</li>
        <li>Score : <b>${E.score(u)}</b></li>
      </ul></td><td>
      <div class="kt-bilan"><h3>Bilan par tour</h3>
        <p>${resIcon('food')} Nourriture consommée : <b>${spent.food}</b></p>
        <p>${img('icons/gold_army.gif')} Solde de l'armée : <b>${spent.unitGold}</b> <small>(${spent.unitCount} unités, ${spent.freeUnits} gratuites)</small></p>
        <p>${img('icons/gold_kingdom.gif')} Commerce : <b>${spent.tradeGold >= 0 ? '+' : ''}${spent.tradeGold}</b>${spent.taxesGold ? ` (dont ${spent.taxesGold} de taxes)` : ''}</p>
        <p class="total">Total : <b>${-spent.gold >= 0 ? '+' : ''}${-spent.gold}</b> ${resIcon('gold')}</p></div>
    </td></tr></table>
    <ul class="tabs">${Object.entries(tabs).map(([k, v]) => `<li class="${gestTab === k ? 'active' : ''}"><div data-act="tab:${k}">${v}</div></li>`).join('')}</ul>
    <div class="kt-tabbody">${body}</div></div>`;
}
function renderLordSheet(l) {
  const u = E.player();
  main().innerHTML = `<div class="kt-page"><h1 class="kt-h1">${esc(title(l) + ' ' + l.name)}</h1><ul class="infos">
    ${l.city != null ? `<li>Capitale : ${placeLink(l.city)}</li><li>Territoires : <b>${l.curTerritory}</b> (record ${l.maxTerritory})</li><li>Âge : ${years(l.age)} ans</li>` : `<li>Ce seigneur n'est plus.</li>`}
    ${l.city != null && P(l.city).king != null ? `<li>Vassal du ${lordLink(P(l.city).king)}</li>` : ''}
    ${l.city != null && E.isKingOf(u.id, l.id) ? '<li><b>C\'est votre vassal.</b></li>' : ''}
    <li>Généraux : ${E.generalsOf(l.id).length}</li></ul>
    <p><a href="#gestion">Retour à votre fiche</a></p></div>`;
}

// ------------------------------------------------------------------ BATAILLE
function renderBataille(soft = false) {
  const b = BT(+route.arg);
  if (!b) { main().innerHTML = '<div class="kt-page"><h1 class="kt-h1">Bataille</h1><p>Cette bataille est terminée depuis longtemps et a été oubliée.</p></div>'; return; }
  const u = E.player();
  const c = P(b.cid);
  const camps = b.camps.map(cp => {
    const inf = b.ids[cp.id] || {};
    const st = E.campStats(b, cp);
    const total = st.reduce((s, x) => s + x.ok + x.hurt + x.fight, 0);
    const who = inf.g ? `Général <b>${esc(inf.g)}</b> (${inf.u != null ? lordLink(inf.u) : 'barbares'})` : (inf.u != null ? `Défense de ${lordLink(inf.u)}` : 'Barbares');
    const g = cp.gid != null ? GN(cp.gid) : null;
    const flee = g && g.uid === u.id && b.ended == null && UN(g.units) && UN(g.units).bid === b.id ? ` <a href="#" class="kt-btn small" data-act="flee:${g.id}">Fuir</a>` : '';
    return { def: cp.def, html: `<li>${who} : <b>${total}</b> unité${total > 1 ? 's' : ''} en vie${flee}</li>` };
  });
  const end = E.estimateBattleEnd(b);
  const status = b.ended != null ? `<p><b>Bataille terminée</b> ${dateLog(b.ended).toLowerCase()} : ${b.winDef ? 'les défenseurs ont tenu bon.' : 'les attaquants ont gagné.'}</p>` : `<p>Fin estimée dans <b>${end ? duration(end - E.now()) : '?'}</b>.</p>`;
  const side = `<h3>Attaquants</h3><ul class="infos">${camps.filter(x => !x.def).map(x => x.html).join('') || '<li>—</li>'}</ul>
    <h3>Défenseurs</h3><ul class="infos">${camps.filter(x => x.def).map(x => x.html).join('') || '<li>—</li>'}</ul>${status}`;
  if (soft && $('#battle-side')) { $('#battle-side').innerHTML = side; return; }
  main().innerHTML = `<table class="maptable"><tbody><tr>
    <td class="frame"><div class="map_frame"><h1>Bataille de ${esc(c.name)}</h1><div id="swf_battle" class="swf" style="width:500px;height:400px"></div></div></td>
    <td class="right"><div class="box3"><div class="box3bottom"><div class="box3bg"><h2 class="h2g">${placeLink(c.id)}</h2><div id="battle-side">${side}</div>
    <p><a href="#carte/c=${c.id}">Voir sur la carte</a></p></div></div></div></td></tr></tbody></table>`;
  mountSwf('battle', $('#swf_battle'), 'battle.swf', { data: fakeData(E.battleData(b)), k: KEY }, '#F5DEAA');
  battleShown = b.id;
  battleMountedAt = Date.now();
}
let battleShown = null, battleMountedAt = 0;

// ------------------------------------------------------------------ MORT, PANTHÉON, AIDE
function renderMort() {
  const S = E.state();
  const last = S.pantheon.filter(p => p.player).slice(-1)[0];
  const why = { age: 'Votre seigneur est mort de vieillesse.', decadent: 'Votre capitale, laissée à l\'abandon, est tombée en décadence.', abandon: 'Votre seigneur a abdiqué.', conquest: 'Votre royaume a été anéanti.' };
  main().innerHTML = `<div class="kt-page kt-death"><h1 class="kt-h1">Fin de règne</h1>
    <p>${img('artworkdeath.jpg', '', ' style="max-width:100%"')}</p>
    <p>${why[S.over?.reason] || 'Votre règne est terminé.'}</p>
    ${last ? `<p>${esc(last.name)}, ${titleOf(last.maxTerritory).name} de ${esc(last.city)}, entre au Panthéon avec un score de <b>${E.score(last)}</b>.</p>` : ''}
    <form id="respawn" class="kt-form"><label>Nouveau seigneur <input class="inputtext" name="name" maxlength="20" value="${esc(E.player()?.name || '')}"></label>
    <button class="kt-btn" type="submit">Reprendre une cité libre dans ce monde</button></form>
    <p><a href="#nouveau">Ou fonder un nouveau monde</a> — <a href="#pantheon">Voir le Panthéon</a></p></div>`;
  $('#respawn').onsubmit = ev => {
    ev.preventDefault();
    const name = String(new FormData(ev.target).get('name')).trim().slice(0, 20) || 'Arthur';
    try { E.respawnPlayer(name); save(); lastScore = -1; submitScore(); go('capitale'); } catch (e) { flash(esc(e.message), true); }
  };
}
function renderPantheon() {
  const S = E.state();
  const list = (S ? S.pantheon : []).slice().sort((a, b) => E.score(b) - E.score(a));
  main().innerHTML = `<div class="kt-page"><h1 class="kt-h1">Panthéon</h1>
    <p>Les seigneurs qui ont marqué l'histoire de vos mondes.</p>
    <table class="verybasic kt-table"><tr><th>Seigneur</th><th>Titre</th><th>Capitale</th><th>Âge</th><th>Puissance</th><th>Score</th></tr>
    ${list.map(p => `<tr${p.player ? ' class="kt-me"' : ''}><td>${esc(p.name)}${p.player ? ' (vous)' : ''}</td><td>${titleOf(p.maxTerritory).name}</td><td>${esc(p.city)}</td><td>${years(p.age)} ans</td><td>${p.maxPower}</td><td>${E.score(p)}</td></tr>`).join('') || '<tr><td colspan="6">Personne pour le moment.</td></tr>'}</table></div>`;
}
function renderAide() {
  const H = (t, b) => `<div class="helpblock"><h2 class="kt-h2">${t}</h2>${b}</div>`;
  main().innerHTML = `<div class="kt-page kt-help"><h1 class="kt-h1">Aide</h1>
  ${H('Le but du jeu', `<p>Vous êtes un seigneur qui débute avec une petite cité. Développez-la, levez une armée et conquérez les lieux voisins : plus votre royaume a compté de territoires à son apogée, plus votre titre est élevé (${TITLES.map(t => `${t.name} ${t.size}`).join(', ')}). Votre seigneur vieillit à chaque tour et finira par mourir : il entre alors au Panthéon.</p>`)}
  ${H('La capitale et la grille de production', `<p>Chaque tour, échangez deux cases voisines de la grille pour aligner au moins trois symboles identiques. Chaque alignement produit selon vos habitants : ${resIcon('food')} nourriture (paysans), ${resIcon('gold')} or (marchands), ${resIcon('wood')} bois (bûcherons), ${img('small/icon_hammer.gif')} construction (ouvriers), soldats (caserne et recruteurs), nouveaux citoyens, et tours bonus ${img('small/res_rec.gif')}. Les alignements de 4 ou 5 rapportent davantage.</p>
    <p>Un tour s'accumule toutes les 30 minutes divisées par la vitesse du monde, jusqu'à 100. À chaque tour, vos habitants mangent et vos soldats réclament leur solde. Sans nourriture, vos habitants meurent ; sans or, vos soldats désertent.</p>`)}
  ${H('Les bâtiments', `<p>Le Palais permet de faire évoluer les autres bâtiments ; ses niveaux supérieurs demandent un titre. Le Grenier et la Cabane augmentent vos réserves, la Ferme, le Marché et la Cabane rendent vos habitants plus productifs, la Caserne permet de recruter, le Quartier Général de recruter des généraux, le Mur protège votre capitale. Forge, Écurie, Archerie, Académie et Tour améliorent vos soldats grâce au métal, aux chevaux et au lin récoltés sur la carte. L'Atelier construit catapultes et balistes.</p>`)}
  ${H('La carte, les généraux et les batailles', `<p>Un général emmène des unités de votre capitale (« Transférer des unités ») et se déplace de lieu en lieu. Sur un lieu barbare ou ennemi, il peut attaquer : la bataille se déroule en temps réel par duels. Un lieu conquis rapporte de l'or s'il est relié à votre capitale ; laissez-y une garnison ou un général fortifié pour le protéger. Un général qui n'est pas fortifié ne défend pas le lieu où il se trouve : l'ennemi peut le prendre sans combat, même quand vous ne jouez pas. Après une conquête, votre général se fortifie tout seul ; quittez la fortification pour transférer des unités. Les lieux riches en ressources (mines, prairies, champs de lin) se récoltent avec un général.</p>
    <p>Prendre la capitale d'un autre seigneur en fait votre <b>vassal</b> : il vous reverse 20% de son commerce, et peut se révolter si sa défense dépasse votre garnison.</p>`)}
  ${H('Les seigneurs rivaux', `<p>Les autres seigneurs sont joués par l'ordinateur et suivent les mêmes règles que vous. Ils jouent un coup sur leur grille à chaque coup que vous jouez sur la vôtre, jamais plus. Leurs généraux explorent la carte, conquièrent les terres voisines, attaquent les barbares et partent en guerre contre les autres seigneurs, vous compris. En difficulté facile, ils vous laissent environ une journée de répit et vous choisissent rarement comme ennemi ; en difficile, le répit est court et vous êtes leur cible favorite.</p>`)}
  <p class="kt-hint">Kingdom est un jeu Motion Twin (Muxxu, 2009). Cette restauration utilise les animations Flash d'origine ; les règles ont été reprises du code source publié par Motion Twin.</p></div>`;
}

// ------------------------------------------------------------------ clics
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-act]');
  if (!t) return;
  ev.preventDefault();
  const [cmd, a1, a2] = t.dataset.act.split(':');
  const u = E.player();
  const c = u && u.city != null ? P(u.city) : null;
  const g = a1 != null ? GN(+a1) : null;
  switch (cmd) {
    case 'skip100': act(skipToFullTurns); if (route.page === 'capitale') renderCapitale(); return;
    case 'regrid':
      if (!c) return;
      act(() => E.newGrid(c));
      flash('Nouvelle grille tirée.');
      // le puzzle.swf garde l'ancienne grille en mémoire : il faut le remonter
      if (route.page === 'capitale') renderCapitale(); else location.hash = '#capitale';
      return;
    case 'choose': chooseBuilding = true; refresh(); return;
    case 'unchoose': chooseBuilding = false; refresh(); return;
    case 'upgrade': showUpgrade = true; refresh(); return;
    case 'unupgrade': showUpgrade = false; refresh(); return;
    case 'build': chooseBuilding = false; act(() => E.startBuild(c, a1)); return;
    case 'cancelbuild': if (confirmBox('Abandonner la construction en cours ? Les ressources ne seront pas rendues.')) act(() => E.cancelBuild(c)); return;
    case 'people': act(() => E.assignPeople(c, a1)); return;
    case 'doupgrade': { const n = +($('#up-' + a1)?.value || 0); drafts.delete('up-' + a1); act(() => E.upgradeSoldiers(c, a1, n)); return; }
    case 'convert': act(() => E.convert(c, a1, ev.shiftKey ? 10 : 1)); return;
    case 'potion': act(() => E.drinkPotion(u)); return;
    case 'revolt': act(() => E.revolt(u)); return;
    case 'recruitgen': {
      const name = prompt('Nom de votre nouveau général :', '');
      if (name === null) return;
      act(() => { const ng = E.recruitGeneral(u, name); flash(`Le général <b>${esc(ng.name)}</b> attend vos ordres dans votre capitale. Transférez-lui des unités depuis la carte.`); });
      return;
    }
    case 'tab': gestTab = a1; renderGestion(); return;
    case 'tax': act(() => E.collectTaxes(u.id, +a1)); return;
    case 'abandon': if (confirmBox('Abdiquer ? Votre seigneur entrera au Panthéon.')) { act(() => E.abandon()); render(); } return;
    case 'abandonplace': {
      const pc = P(+a1);
      if (!pc) return;
      const n = E.ucount(UN(pc.garnison));
      const vassal = pc.isCity && pc.user != null;
      if (!confirmBox(`${vassal ? 'Libérer votre vassal' : 'Abandonner'} ${pc.name} ?` + (n ? ` La garnison (${n} unité${n > 1 ? 's' : ''}) sera perdue.` : ''))) return;
      act(() => { const lost = E.abandonPlace(pc); flash(`Vous avez abandonné <b>${esc(pc.name)}</b>` + (lost ? ` et perdu ${lost} unité${lost > 1 ? 's' : ''}.` : '.')); });
      if (route.page === 'carte') remountMap();
      return;
    }
    case 'newworld': go('nouveau'); return;
    case 'move':
      if (movePick != null && movePick !== +a1) enableMoveInSwf(movePick, false);
      movePick = +a1;
      if (!enableMoveInSwf(+a1, true) && mapZoom === 0) flash('Cliquez sur la destination sur la carte.');
      renderCarteSide();
      drawOverview();
      return;
    case 'movecancel': movePick = null; enableMoveInSwf(+a1, false); renderCarteSide(); drawOverview(); return;
    case 'zoomin': setZoom(mapZoom - 1); return;
    case 'zoomout': setZoom(mapZoom + 1); return;
    case 'sendto': moveTo(+a1, +a2); return;
    case 'uturn': act(() => E.cancelMove(g)); remountMap(); return;
    case 'attack': act(() => { const b = E.startAttack(g); if (b) go('bataille/' + b.id); else remountMap(); }); return;
    case 'defend': act(() => { const b = E.joinDefense(g); if (b) go('bataille/' + b.id); }); return;
    case 'provoke': act(() => { const b = E.provoke(g); if (b) go('bataille/' + b.id); }); return;
    case 'provokegar': {
      const pc = P(+a1);
      if (!pc) return;
      const n = E.garrisonOf(pc, E.player().id).reduce((s, un) => s + E.ucount(un), 0);
      if (!confirmBox(`Lancer la garnison de ${pc.name} (${n} unité${n > 1 ? 's' : ''}) dans la bataille ? Elle ne pourra pas fuir.`)) return;
      act(() => { const b = E.provokeWithGarrison(pc, E.player().id, +a2 || null); go('bataille/' + b.id); });
      return;
    }
    case 'lossclose': E.clearLossAlerts(); save(); showLosses(); return;
    case 'fortify': act(() => E.setFortify(g, !g.fortify)); remountMap(); return;
    case 'recolt': act(() => E.recolt(g)); return;
    case 'flee': if (confirmBox('Fuir la bataille ? Les unités blessées seront perdues.')) act(() => { const n = E.flee(g); flash(`Le général <b>${esc(g.name)}</b> a fui la bataille en perdant ${n} unité${n > 1 ? 's' : ''}.`); }); return;
    case 'transferui': transferUI = +a1; clearDrafts('tr-'); renderCarteSide(); return;
    case 'transferclose': transferUI = null; clearDrafts('tr-'); renderCarteSide(); return;
    case 'transfer': {
      const take = UNITS.map(() => 0), give = UNITS.map(() => 0);
      for (const inp of document.querySelectorAll('.kt-transfer input[data-i]')) { const v = +inp.value | 0; if (v > 0) take[+inp.dataset.i] = v; else if (v < 0) give[+inp.dataset.i] = -v; }
      act(() => { E.transfer(g, take, true); E.transfer(g, give, false); });
      transferUI = null;
      clearDrafts('tr-');
      remountMap();
      return;
    }
  }
});
document.addEventListener('change', ev => {
  const t = ev.target.closest('[data-rel]');
  if (!t) return;
  const [id, f] = t.dataset.rel.split(':');
  act(() => E.setRelation(+id, f, t.checked));
});
function confirmBox(msg) { try { return window.confirm(msg); } catch { return true; } }

// ------------------------------------------------------------------ boucle temps réel
let lastSave = 0;
function tick() {
  const S = E.state();
  if (!S) return;
  const before = S.over;
  const bt = battleShown != null ? BT(battleShown) : null;
  const bEnded = bt ? bt.ended : undefined;
  E.advance(worldNow(), aiTick);
  if (E.player() && E.player().city != null) E.updatePower(E.player());
  showNotices();
  if (Date.now() - lastSave > 20000) { save(); lastSave = Date.now(); }
  submitScore();
  if (!before && S.over) { render(); return; }
  if (route.page === 'bataille' && bt && bEnded == null && bt.ended != null) renderBataille();
  else refresh();
  refreshMapSwf();
}

export function start() {
  const s = load();
  if (s) {
    E.setState(s);
    // rattrapage du temps écoulé depuis la dernière visite
    E.advance(worldNow(), aiTick);
    E.takeNotices();
    save();
  }
  // mapview.swf envoie la destination d'un général par getURL("#move/…", "_self"). Ruffle ajoute
  // alors un « ? » à l'adresse quand la page n'en a pas : le navigateur rechargeait toute la page
  // (retour à la capitale, déplacement perdu). Avec une requête déjà présente, seul le « # » change.
  if (!location.search) history.replaceState(null, '', location.pathname + '?jeu=kingdom' + location.hash);
  route = parseHash();
  if (route.page === 'move') {
    const gid = parseInt(route.arg, 10);
    history.replaceState(null, '', location.pathname + (Number.isFinite(gid) ? '#carte/g=' + gid : '#carte'));
    route = parseHash();
  }
  if (!s) route = { page: 'nouveau', arg: null };
  render();
  updateTopBar();
  showLosses(); // terres perdues pendant l'absence
  submitScore();
  setInterval(tick, 5000);
  window.addEventListener('beforeunload', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else tick(); });
}
