// Équilibrage des petites villes (js/petiteville.js) : mesure et réglage par simulation, avec l'IA « stratège ».
//   node src/hordes/petite-ville.js mesure [parties]      → tableau jours moyens / max pour 3, 4, 5 habitants (+ 40)
//   node src/hordes/petite-ville.js leviers [parties]     → effet de chaque levier (on l'enlève un par un)
//   node src/hordes/petite-ville.js regle [parties]       → cherche le coefficient d'attaque qui donne la durée d'une ville de 40
// Variables : TAILLES=3,4,5 ; MODES=rne,re,pande ; PV='{"base":{...}}' (réglages de départ) ; COMPAGNONS=1 (habitants = 2 × joueurs).
global.window = global;
const G = '../../games/hordes/';
['data.js', 'data-ville.js', 'js/engine.js', 'js/ville.js', 'js/modes.js', 'js/social.js', 'js/perso-textes.js', 'js/perso.js',
  'desert-data.js', 'js/desert.js', 'js/chantiers.js', 'js/fiche.js', 'js/petiteville.js', 'js/ia.js'].forEach(f => require(G + f));
const H = window.Hordes, PV = H.petiteVille.params;
const cmd = process.argv[2] || 'mesure', N = +process.argv[3] || 200;
const TAILLES = (process.env.TAILLES || '3,4,5').split(',').map(Number);
const MODES = (process.env.MODES || 'rne,re,pande').split(',');
const COMP = !!process.env.COMPAGNONS;
const clone = o => JSON.parse(JSON.stringify(o));
const BASE = clone(PV);
function setPV(o) {
  Object.keys(PV).forEach(k => delete PV[k]);
  Object.assign(PV, clone(BASE));
  Object.keys(o || {}).forEach(k => { PV[k] = Object.assign({}, PV[k] || {}, o[k]); });
}
if (process.env.IA) { const o = JSON.parse(process.env.IA); Object.keys(o).forEach(k => { H.iaParams[k] = Object.assign(H.iaParams[k] || {}, o[k]); }); }
if (process.env.PV) { const o = JSON.parse(process.env.PV); setPV(o); Object.assign(BASE, clone(PV)); }

// une partie : l'IA joue tous les habitants (vous compris) ; on mesure le jour de votre mort, comme src/hordes/sim.js
function play(hab, mode, seed) {
  const s = H.newGame({ pseudo: 'Test', job: 'basic', seed, mode, ia: 'stratege', habitants: hab < 40 ? hab : undefined });
  if (COMP && hab < 40) s.citizens.forEach((c, i) => { if (i % 2 === 0) { c.comp = true; c.zeal = (c.zeal || 1) * COMP_EFF; } });
  let guard = 0;
  while (guard++ < 80 && !s.over && s.me.alive) { H.ia.playMe(s); H.act(s, 'endDay'); }
  return s.day;
}
const COMP_EFF = +process.env.COMP_EFF || 0.7; // un compagnon à consignes travaille moins qu'un joueur
function stats(hab, mode, n) {
  const d = [];
  for (let g = 0; g < n; g++) d.push(play(COMP ? hab * 2 : hab, mode, 1000 + g));
  d.sort((a, b) => a - b);
  const m = d.reduce((a, x) => a + x, 0) / d.length;
  return { mean: m, max: d[d.length - 1], q1: d[Math.floor(d.length / 4)], med: d[Math.floor(d.length / 2)], q3: d[Math.floor(d.length * 3 / 4)], min: d[0] };
}
const fmt = r => `${r.mean.toFixed(1).padStart(4)} (${r.q1}-${r.q3}, max ${r.max})`;
const REF = { rne: 17.6, re: 14.1, pande: 11.8 }; // ville de 40, 200 parties (PR 46)

if (cmd === 'mesure') {
  console.log('habitants  ' + MODES.map(m => m.padEnd(22)).join(''));
  if (!process.env.SANS40) console.log('40         ' + MODES.map(m => fmt(stats(40, m, N)).padEnd(22)).join(''));
  TAILLES.forEach(h => console.log(String(COMP ? h + '+' + h : h).padEnd(11) + MODES.map(m => fmt(stats(h, m, N)).padEnd(22)).join('')));
}

if (cmd === 'leviers') {
  // chaque ligne enlève un levier (valeur d'origine) au réglage courant
  const ORIG = {
    'attaque d\'origine (×0,6 de getDiff)': { attack: 0, attackMul: 0.6 },
    'chantiers : PA d\'origine': { cost: 0, costMul: 1 },
    'chantiers : ressources d\'origine': { res: 0, resMul: 1 },
    'puits d\'origine': { water: 0, waterMul: 1 },
    'banque de départ d\'origine': { bank: 0, bankMul: 1 },
    'expéditions d\'origine (rendement)': { yield: 1 },
    'objets rares d\'origine': { rare: 1 },
    'plancher de 15 maisons': { housesFloor: 15 },
    'tour de guet selon les habitants': { watchFull: false },
    'citoyens bloqués dans le désert': { stranded: true },
    'pas de remparts de fortune': { fort: false },
    'désert d\'origine (objets par case, repousse, sac)': { drop: 1, regen: 1, bag: 0 }
  };
  console.log('levier enlevé'.padEnd(42) + TAILLES.map(h => MODES.map(m => (h + ' ' + m).padEnd(8)).join('')).join(''));
  const line = (label, o) => {
    setPV(o);
    console.log(label.padEnd(42) + TAILLES.map(h => MODES.map(m => stats(h, m, N).mean.toFixed(1).padEnd(8)).join('')).join(''));
  };
  line('aucun (réglage complet)', {});
  Object.keys(ORIG).forEach(k => {
    const o = {}; o.all = ORIG[k];
    // le levier enlevé s'applique à toutes les tailles et tous les modes : on l'écrit dans base et on vide les surcharges
    const p = clone(BASE); p.base = Object.assign({}, p.base, ORIG[k]);
    ['rne', 're', 'pande'].forEach(m => { p[m] = Object.assign({}, p[m]); Object.keys(ORIG[k]).forEach(x => delete p[m][x]); });
    Object.keys(p.size || {}).forEach(h => Object.keys(p.size[h]).forEach(m => { Object.keys(ORIG[k]).forEach(x => delete p.size[h][m][x]); }));
    Object.keys(PV).forEach(x => delete PV[x]); Object.assign(PV, p);
    console.log(k.padEnd(42) + TAILLES.map(h => MODES.map(m => stats(h, m, N).mean.toFixed(1).padEnd(8)).join('')).join(''));
  });
}

if (cmd === 'regle') {
  // recherche par dichotomie du multiplicateur d'attaque (attackMul) qui donne la durée moyenne d'une ville de 40
  const out = {};
  TAILLES.forEach(h => {
    out[h] = {};
    MODES.forEach(m => {
      let lo = 0.2, hi = 8, best = null;
      for (let it = 0; it < 9; it++) {
        const mid = Math.sqrt(lo * hi);
        PV.size[h] = Object.assign({}, PV.size[h]); PV.size[h][m] = Object.assign({}, (BASE.size[h] || {})[m], { attackMul: +mid.toFixed(3) });
        const r = stats(h, m, N);
        if (!best || Math.abs(r.mean - REF[m]) < Math.abs(best.r.mean - REF[m])) best = { mul: +mid.toFixed(3), r };
        if (r.mean > REF[m]) lo = mid; else hi = mid;
      }
      PV.size[h][m].attackMul = best.mul;
      out[h][m] = { attackMul: best.mul };
      console.log(`${h} ${m.padEnd(5)} attackMul ${best.mul} → ${fmt(best.r)} (cible ${REF[m]})`);
    });
  });
  console.log(JSON.stringify(out));
}
