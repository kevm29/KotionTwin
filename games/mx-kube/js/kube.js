// Kube (Muxxu, Motion Twin 2010) : version HTML5 pour KotionTwin.
// Le monde est produit par le générateur d'origine (Generator.hx + World.hx compilés en JavaScript, gen.js).
// Le reste reprend le client Flash d'origine (Muxxu/Kube/client/src) : déplacements et collisions (Kube.doMove),
// règles pour ramasser et poser les kubes (Kube.click), téléporteurs, ressorts, nage, lave, tutoriel (Tuto.hx),
// ombrage et brouillard du moteur de rendu (Render.hx), couleurs de la mini-carte (Interface.initMapColors).
// Le serveur Muxxu n'étant pas dans l'archive, l'inventaire, l'énergie, les coffres, les dolmens et la sauvegarde
// sont gérés ici, dans le navigateur (localStorage).
(function () {
	'use strict';

	// ---------------------------------------------------------------- constantes
	var XY = 256, ZS = 128;
	var POWER = 10000, BLOCK_POWER = 20, REGEN_MS = 3000;
	var IMAX = 99, SWIM_MAX = 40, FPS = 32;
	var VIEW_W = 400, VIEW_H = 300, FOV = 60 * Math.PI / 180, DEF_AZ = -0.15;
	var RADIUS = 96;
	var SAVE_KEY = 'kotiontwin:kube', PATCH_KEY = 'kotiontwin:kube:patches';

	var KINDS = ['BFixed', 'BWater', 'BSoilTree', 'BSoilTree1', 'BSoilTree2', 'BAutumnTree', 'BAutumnTree1', 'BAutumnTree2',
		'BHighTree', 'BHighTree1', 'BHighTree2', 'BHighTree3', 'BClouds', 'BClouds1', 'BClouds2', 'BSphereTree', 'BSphereTree1',
		'BLargeTree', 'BLargeTree1', 'BLargeTree2', 'BSnowSapin', 'BSnowSapin1', 'BSnowSapin2', 'BJungle', 'BJungle1', 'BJungle2',
		'BJungle3', 'BCaverns', 'BCaverns1', 'BCaverns2', 'BField', 'BField1', 'BField2', 'BSwamp', 'BSwamp1', 'BSwamp2', 'BSwamp3',
		'BSoilPeaks', 'BSoilPeaks1', 'BPilarPlain', 'BPilarPlain1', 'BPilarPlain2', 'BFlowerPlain', 'BFlowerPlain1', 'BFlowerPlain2',
		'BFlowerPlain3', 'BSavana', 'BSavana1', 'BSavana2', 'BSavana3', 'BDesert', 'BDesert1', 'BFruit', 'BLava', 'BDolpart', 'BDolmen',
		'BFlying', 'BFlying1', 'BFlying2', 'BKoala', 'BInvisible', 'BAmethyste', 'BEmeraude', 'BRubis', 'BSaphir', 'BFog', 'BShade',
		'BLight', 'BGold', 'BMessage', 'BTeleport', 'BJump', 'BChest', 'BMulticol', 'BMTwin', 'BCrate', 'BNoel'];
	var NAMES = ['Béton', 'Eau', 'Terre Brune', 'Bois Bouleau', 'Feuilles Bouleau', "Terre d'Automne", "Bois d'Automne",
		"Feuilles d'Automne", 'Terre Sombre', 'Bois Sombre', 'Feuilles Sombres', 'Herbes Sombres', 'Terre Bleue', 'Coeur de Nuage',
		'Nuage', 'Bois Clair', 'Feuilles Roses', 'Racines', 'Bois Géant', 'Feuilles Géantes', 'Terre-Neige', 'Bois de Sapin',
		'Feuilles-Neige', 'Jungle', 'Lianes Sombres', 'Lianes Claires', 'Lianes Pourries', 'Mur', 'Roc', 'Pilier', 'Prairie',
		'Herbes Claires', 'Herbes', 'Marais', 'Bois Marais', 'Feuilles Marais', 'Boue', 'Roche Froide', 'Roche Volcanique', 'Cendres',
		'Grès', 'Totem Antique', 'Pâturages', 'Fleur Blanche', 'Fleur Rose', 'Stonehenge', 'Savane', 'Arbuste Sec', 'Zèbre',
		'Eléphant', 'Sable', 'Cactus', 'Gland', 'Lave', 'Sombre', 'Dolmen', 'Meka', 'Métal', 'Acier', 'Koala', 'Invisible',
		'Améthyste', 'Emeraude', 'Rubis', 'Saphir', 'Brouillard', 'Ombre', 'Lumière', 'Or', 'Forum', 'Téléport', 'Ressort', 'Coffre',
		'Rubix', 'MotionTwin', 'Caisse', 'Kube de Noël'];
	var B = {};
	KINDS.forEach(function (n, i) { B[n.slice(1)] = i + 1; });
	var NB = KINDS.length + 1;

	var TXT = {
		cannot_act: "Vous n'avez plus d'énergie. Elle se recharge toute seule (une action toutes les 3 secondes).",
		inv_full: 'Vous avez atteint le maximum de kubes de ce type que vous pouvez transporter.',
		inv_empty: "Vous n'avez plus d'exemplaire de ce kube dans votre inventaire.",
		cant_put_on_water: "Impossible de poser un kube directement sur l'eau : accrochez-le à un autre kube.",
		cant_teleport: "Aucun téléporteur libre n'est aligné avec celui-ci.",
		fixed_block: 'Impossible de poser un kube au-dessus du béton.',
		put_fixed_block: 'Le béton doit être posé contre un autre bloc de béton.',
		take_fixed_block: 'Le béton ne peut pas être ramassé.',
		loading: 'Chargement du Monde...',
		tuto_move: '<b>Bienvenue dans Kube !</b><br>Avancez avec les flèches <b>Haut</b> et <b>Bas</b> (ou Z/S, W/S).',
		tuto_turn: 'Tournez sur vous-même avec les flèches <b>Gauche</b> et <b>Droite</b> (ou Q/D, A/D).',
		tuto_jump: 'Avancez contre un kube pour grimper dessus, ou sautez avec <b>Espace</b>. Sautez plusieurs fois.',
		tuto_take: 'Visez un kube proche avec la souris et <b>cliquez</b> pour le ramasser. Ramassez-en quelques-uns.',
		tuto_select: "Vos kubes sont rangés dans l'inventaire à gauche. <b>Cliquez</b> sur l'un d'eux pour le sélectionner.",
		tuto_put: '<b>Cliquez</b> dans le décor pour poser le kube sélectionné. Posez-en quelques-uns.',
		tuto_unselect: 'Cliquez sur la <b>main</b> en haut à gauche (ou Échap) pour revenir en mode ramassage.',
		tuto_cost: "Chaque kube pris ou posé coûte un peu d'<b>énergie</b> (jauge en haut à droite). Elle se recharge avec le temps. La touche <b>U</b> annule le dernier kube.",
		tuto_look: 'Maintenez le <b>clic</b> et déplacez la souris pour regarder en haut, en bas et autour de vous.',
		tuto_water: "Allez jusqu'à l'eau la plus proche.",
		tuto_swim: 'Vous nagez ! Attention : au-delà d\'une certaine distance, vous vous noyez (la jauge devient bleue).',
		tuto_water_out: 'Revenez sur la terre ferme.',
		tuto_zone: 'Le monde est découpé en zones de 32 × 32 kubes, numérotées sous la mini-carte. Changez de zone.',
		tuto_kubes: 'Certains kubes sont rares : pierres précieuses, or, morceaux de dolmen... Possédez 4 sortes de kubes différentes.',
		tuto_dolmen: 'Cherchez un <b>dolmen</b> (grosses pierres dressées) et cliquez dessus.',
		tuto_explore: 'Le monde est immense : partez explorer à plus de 10 zones du centre du monde !',
		tuto_end: 'Fin du tutoriel. Bonne exploration !',
		tuto_energy: "Vous n'avez plus d'énergie : attendez qu'elle se recharge."
	};

	// ---------------------------------------------------------------- utilitaires
	var $ = function (id) { return document.getElementById(id); };
	function loadImage(src) {
		return new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = ko; i.src = src; });
	}
	function b64(u8) {
		var s = '';
		for (var i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
		return btoa(s);
	}
	function unb64(s) {
		var d = atob(s), u = new Uint8Array(d.length);
		for (var i = 0; i < d.length; i++) u[i] = d.charCodeAt(i);
		return u;
	}

	// ---------------------------------------------------------------- propriétés des kubes
	var P = []; // P[b] = { tile, shade:[x,y,up,down], shadow:[...], mode, see, soil, color }
	function initBlocks(atlasImg) {
		var c = document.createElement('canvas');
		c.width = atlasImg.width; c.height = atlasImg.height;
		var g = c.getContext('2d');
		g.drawImage(atlasImg, 0, 0);
		var px = g.getImageData(0, 0, c.width, c.height).data;
		function tileInfo(t) {
			var tx = (t % 24) * 16, ty = Math.floor(t / 24) * 16, r = 0, gg = 0, bb = 0, n = 0, transp = false, empty = true;
			for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) {
				var p = ((ty + y) * c.width + tx + x) * 4;
				if (px[p + 3] < 255) transp = true;
				if (px[p + 3] > 0) { empty = false; r += px[p]; gg += px[p + 1]; bb += px[p + 2]; n++; }
			}
			return { transp: transp, empty: empty, col: n ? [r / n, gg / n, bb / n] : [0, 0, 0] };
		}
		var soil = ['Fixed', 'SoilTree', 'AutumnTree', 'HighTree', 'Clouds', 'SphereTree', 'LargeTree', 'SnowSapin', 'Jungle', 'Caverns',
			'Field', 'Swamp', 'SoilPeaks', 'SoilPeaks1', 'PilarPlain', 'PilarPlain1', 'FlowerPlain', 'Savana', 'Desert', 'Lava'];
		var special = { Amethyste: 10, Emeraude: 11, Rubis: 12, Saphir: 13, Fog: 14, Shade: 15, Light: 16, Invisible: 20, Water: 1, Lava: 2 };
		P = [null];
		for (var i = 1; i < NB; i++) {
			var name = KINDS[i - 1].slice(1), tile = (i - 1) * 3;
			var lr = tileInfo(tile), up = tileInfo(tile + 1), dn = tileInfo(tile + 2);
			var p = {
				tile: tile, name: name,
				shade: [0.8, 0.68, 1.0, 0.5], shadow: [0.7, 0.7, 0.7, 0.5],
				mode: special[name] || 0,
				soil: soil.indexOf(name) >= 0,
				color: (up.empty ? lr : up).col
			};
			p.see = p.mode >= 10 || lr.transp || up.transp || dn.transp;
			P.push(p);
		}
		// Level.setup()
		[B.Clouds1, B.Clouds2].forEach(function (b) { P[b].shade = [1, 1, 1, 1]; P[b].shadow = [1, 1, 1, 1]; });
		P[B.Water].shade = [1, 1, 1, 1];
		P[B.Gold].shade = [0.95, 0.95, 0.95, 0.95];
		[B.Fog, B.Shade, B.Light].forEach(function (b) {
			var up = b === B.Shade ? 0.6 : 1.0;
			P[b].shade = P[b].shadow = [0.7, 0.5, up, 0.3];
		});
		[B.Amethyste, B.Emeraude, B.Rubis, B.Saphir].forEach(function (b) {
			P[b].shadow = [0.75, 0.55, 0.95, 0.45];
			P[b].shade = [0.8, 0.6, 1.0, 0.5];
		});
	}

	// ---------------------------------------------------------------- sauvegarde
	var S = null;			// état sauvegardé
	var patches = new Map();	// clé de région -> Map(adresse -> kube)
	var saveTimer = null;

	function newSave() {
		return { v: 1, seed: 1 + Math.floor(Math.random() * 10000), x: null, y: null, z: null, a: 0, pow: POWER,
			time: Date.now(), inv: {}, order: [], tuto: 0, dol: [], taken: 0, put: 0, safe: null };
	}
	function loadSave(fresh) {
		S = null;
		if (!fresh) try { S = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { S = null; }
		if (!S || S.v !== 1) { S = newSave(); fresh = true; }
		patches = new Map();
		if (!fresh) try {
			var pj = JSON.parse(localStorage.getItem(PATCH_KEY) || '{}');
			Object.keys(pj).forEach(function (k) {
				var u = unb64(pj[k]), dv = new DataView(u.buffer), m = new Map();
				for (var i = 0; i + 3 < u.length; i += 4) { var v = dv.getUint32(i, true); m.set(v >>> 8, v & 0xFF); }
				patches.set(k, m);
			});
		} catch (e) { console.warn('[Kube] modifications illisibles', e); }
		// énergie regagnée pendant l'absence
		var gain = Math.floor((Date.now() - S.time) / REGEN_MS) * BLOCK_POWER;
		S.pow = Math.min(POWER, S.pow + Math.max(0, gain));
		S.time = Date.now();
		if (fresh) saveNow();
	}
	function saveSoon() {
		if (saveTimer) return;
		saveTimer = setTimeout(saveNow, 800);
	}
	function saveNow() {
		saveTimer = null;
		if (!S) return;
		if (player) {
			S.x = player.px; S.y = player.py; S.z = player.pz; S.a = player.angle;
			S.pow = power; S.time = Date.now();
		}
		try {
			localStorage.setItem(SAVE_KEY, JSON.stringify(S));
			var pj = {};
			patches.forEach(function (m, k) {
				var u = new Uint8Array(m.size * 4), dv = new DataView(u.buffer), i = 0;
				m.forEach(function (b, a) { dv.setUint32(i, ((a << 8) | b) >>> 0, true); i += 4; });
				pj[k] = b64(u);
			});
			localStorage.setItem(PATCH_KEY, JSON.stringify(pj));
		} catch (e) { console.warn('[Kube] sauvegarde impossible', e); }
	}

	// ---------------------------------------------------------------- monde
	var chunks = new Map();		// "mx,my" -> { data: Uint8Array, top: Uint8Array (kube visible), topz: Uint8Array }
	var pendingGen = new Set();
	var worker = null;
	function ck(mx, my) { return mx + ',' + my; }
	function get(x, y, z) {
		if (z < 0 || z >= ZS) return 0;
		var c = chunks.get(ck(x >> 8, y >> 8));
		if (!c) return -1;
		return c.data[(x & 255) | ((y & 255) << 8) | (z << 16)];
	}
	function has(x, y, z) { return get(x, y, z) !== 0; }
	function kind(x, y, z) { var b = get(x, y, z); return b > 0 ? b : 0; }

	function computeTop(c, x, y) {
		var d = c.data, a = x | (y << 8), z = ZS - 1;
		while (z > 0) {
			var b = d[a | (z << 16)];
			if (b !== 0 && b !== B.Invisible) break;
			z--;
		}
		c.top[a] = d[a | (z << 16)];
		c.topz[a] = z;
	}

	function requestChunk(mx, my) {
		var k = ck(mx, my);
		if (chunks.has(k) || pendingGen.has(k)) return;
		pendingGen.add(k);
		worker.postMessage({ seed: S.seed, mx: mx, my: my });
	}
	function onChunk(m) {
		var k = ck(m.mx, m.my);
		pendingGen.delete(k);
		if (m.seed !== S.seed) return;
		var c = { data: m.data, top: new Uint8Array(XY * XY), topz: new Uint8Array(XY * XY), mx: m.mx, my: m.my };
		var pm = patches.get(k);
		if (pm) pm.forEach(function (b, a) { c.data[a] = b; });
		for (var y = 0; y < XY; y++) for (var x = 0; x < XY; x++) computeTop(c, x, y);
		chunks.set(k, c);
		console.log('[Kube] région ' + k + ' générée en ' + m.ms + ' ms');
		// sections de cette région et des bords voisins à (re)construire
		for (var sy = -1; sy <= 16; sy++) for (var sx = -1; sx <= 16; sx++) markDirty((m.mx << 4) + sx, (m.my << 4) + sy);
		mapDirty = true;
		if (!ready) checkReady();
	}
	function wantedChunks(x, y) {
		var r = RADIUS + 24, res = [];
		for (var my = (Math.floor(y) - r) >> 8; my <= (Math.floor(y) + r) >> 8; my++)
			for (var mx = (Math.floor(x) - r) >> 8; mx <= (Math.floor(x) + r) >> 8; mx++) res.push([mx, my]);
		return res;
	}
	function updateChunks() {
		var w = wantedChunks(player.px, player.py), keep = new Set();
		w.sort(function (a, b) {
			var ca = Math.hypot((a[0] << 8) + 128 - player.px, (a[1] << 8) + 128 - player.py);
			var cb = Math.hypot((b[0] << 8) + 128 - player.px, (b[1] << 8) + 128 - player.py);
			return ca - cb;
		});
		w.forEach(function (c) { keep.add(ck(c[0], c[1])); requestChunk(c[0], c[1]); });
		// on garde aussi les régions voisines, on oublie les autres
		if (chunks.size > 9) chunks.forEach(function (c, k) {
			if (keep.has(k)) return;
			if (Math.abs((c.mx << 8) + 128 - player.px) > 400 || Math.abs((c.my << 8) + 128 - player.py) > 400) chunks.delete(k);
		});
	}

	function setBlock(x, y, z, b) {
		var k = ck(x >> 8, y >> 8), c = chunks.get(k);
		if (!c) return;
		var a = (x & 255) | ((y & 255) << 8) | (z << 16);
		c.data[a] = b;
		var pm = patches.get(k);
		if (!pm) { pm = new Map(); patches.set(k, pm); }
		pm.set(a, b);
		computeTop(c, x & 255, y & 255);
		var sx = x >> 4, sy = y >> 4;
		markDirty(sx, sy, true);
		if ((x & 15) === 0) markDirty(sx - 1, sy, true);
		if ((x & 15) === 15) markDirty(sx + 1, sy, true);
		if ((y & 15) === 0) markDirty(sx, sy - 1, true);
		if ((y & 15) === 15) markDirty(sx, sy + 1, true);
		mapPoints.push([x, y]);
		saveSoon();
	}

	// ---------------------------------------------------------------- WebGL
	var gl, prog, skyProg, atlasTex, U = {}, SU = {};
	var sections = new Map();	// "sx,sy" -> { vao, buf, ibuf, n: [opaque, special], dirty }
	var dirtyUrgent = [];
	var selMesh = null;

	var VS = '#version 300 es\n' +
		'in vec3 aPos; in vec3 aTex; in vec2 aInfo;\n' +
		'uniform mat4 uMVP; uniform vec3 uEye;\n' +
		'out vec3 vTex; out float vShade; out float vMode; out vec3 vRel;\n' +
		'void main(){ gl_Position = uMVP * vec4(aPos, 1.0); vTex = aTex; vShade = aInfo.x; vMode = aInfo.y; vRel = aPos - uEye; }';
	var SKYFN = 'uniform vec3 uSky0; uniform vec3 uSky1; uniform float uSkyOff; uniform float uViewH;\n' +
		'vec3 sky(){ float t = ((uViewH - gl_FragCoord.y) / uViewH + 1.0 - uSkyOff) * 0.5; float r = 100.0 / 255.0;\n' +
		' return t < r ? mix(uSky0, uSky1, t / r) : mix(uSky1, vec3(1.0), clamp((t - r) / (1.0 - r), 0.0, 1.0)); }\n';
	var FS = '#version 300 es\nprecision highp float;\n' +
		'in vec3 vTex; in float vShade; in float vMode; in vec3 vRel;\n' +
		'uniform sampler2D uAtlas; uniform float uTime; uniform float uHi;\n' + SKYFN +
		'out vec4 o;\n' +
		'void main(){\n' +
		' float fog = min(1.0, dot(vRel, vRel) / (32.0 * 255.0));\n' +
		' vec3 s = sky();\n' +
		' if (vMode > 19.5) { o = vec4(s, 1.0); return; }\n' +
		' vec2 tx = clamp(floor(vTex.yz * 16.0), 0.0, 15.0);\n' +
		' if (vMode > 0.5 && vMode < 2.5) { float sp = vMode < 1.5 ? 48.0 : 28.0; tx.y = mod(tx.y + mod(floor(sp * uTime / 16.0), 16.0), 16.0); }\n' +
		' int ti = int(vTex.x + 0.5); ivec2 base = ivec2(ti % 24, ti / 24) * 16;\n' +
		' vec4 t = texelFetch(uAtlas, base + ivec2(tx), 0);\n' +
		' if (vMode < 9.5) {\n' +
		'  if (t.a < 0.99) discard;\n' +
		'  vec3 c = min(t.rgb * (vShade + uHi), vec3(1.0));\n' +
		'  o = vec4(mix(c, s, fog), 1.0);\n' +
		' } else {\n' +
		'  vec3 tint; float f; float sh = vShade; int m = int(vMode + 0.5);\n' +
		'  if (m == 10) { tint = vec3(100.0, 40.0, 125.0) / 255.0 * sh; f = 1.0; }\n' +
		'  else if (m == 11) { tint = vec3(10.0, 150.0, 70.0) / 255.0 * sh; f = min(1.0, 1.0 + (sh * 256.0 - 276.0) / 256.0); }\n' +
		'  else if (m == 12) { tint = vec3(110.0, 5.0, 40.0) / 255.0 * sh; f = 1.0; }\n' +
		'  else if (m == 13) { tint = vec3(0.0, 56.0, 214.0) / 255.0 * sh; f = 1.0; }\n' +
		'  else if (m == 14) { tint = s * 0.39; f = 0.61; }\n' +
		'  else if (m == 15) { tint = vec3(0.0); f = min(1.0, 1.0 + (sh * 256.0 - 290.0) / 256.0); }\n' +
		'  else { tint = vec3(0.45) * sh; f = 1.0; }\n' +
		'  o = vec4(tint * (1.0 - fog), mix(f, 1.0, fog));\n' +
		' }\n' +
		'}';
	var SKY_VS = '#version 300 es\nin vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }';
	var SKY_FS = '#version 300 es\nprecision highp float;\n' + SKYFN + 'out vec4 o; void main(){ o = vec4(sky(), 1.0); }';

	function compile(vs, fs) {
		function sh(t, s) {
			var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
			if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
			return o;
		}
		var p = gl.createProgram();
		gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
		gl.bindAttribLocation(p, 0, 'aPos'); gl.bindAttribLocation(p, 1, 'aTex'); gl.bindAttribLocation(p, 2, 'aInfo');
		gl.linkProgram(p);
		if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
		return p;
	}
	function uniforms(p, names, out) { names.forEach(function (n) { out[n] = gl.getUniformLocation(p, n); }); }

	var skyVao;
	function initGL(canvas, atlasImg) {
		gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: false });
		if (!gl) throw new Error('WebGL 2 indisponible');
		prog = compile(VS, FS);
		uniforms(prog, ['uMVP', 'uEye', 'uAtlas', 'uTime', 'uHi', 'uSky0', 'uSky1', 'uSkyOff', 'uViewH'], U);
		skyProg = compile(SKY_VS, SKY_FS);
		uniforms(skyProg, ['uSky0', 'uSky1', 'uSkyOff', 'uViewH'], SU);
		atlasTex = gl.createTexture();
		gl.bindTexture(gl.TEXTURE_2D, atlasTex);
		gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasImg);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
		skyVao = gl.createVertexArray();
		gl.bindVertexArray(skyVao);
		var b = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, b);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		gl.enableVertexAttribArray(0);
		gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
		gl.bindVertexArray(null);
	}

	// Faces : 0 = -x, 1 = +x, 2 = -y, 3 = +y, 4 = -z, 5 = +z.
	// Repère GL = (x, z, y) du monde : le monde de Kube est « indirect » vu avec z vers le haut.
	var FACE = [
		{ d: [-1, 0, 0], v: [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], sh: 0 },
		{ d: [1, 0, 0], v: [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], sh: 0 },
		{ d: [0, -1, 0], v: [[0, 0, 0], [0, 0, 1], [1, 0, 1], [1, 0, 0]], sh: 1 },
		{ d: [0, 1, 0], v: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], sh: 1 },
		{ d: [0, 0, -1], v: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], sh: 3 },
		{ d: [0, 0, 1], v: [[0, 0, 1], [0, 1, 1], [1, 1, 1], [1, 0, 1]], sh: 2 }
	];
	function faceUV(f, c) {
		// coordonnées de texture d'origine (Render.getT) : côtés x -> (y, z), côtés y -> (x, z), dessus/dessous -> (x, y)
		if (f < 2) return [c[1], c[2]];
		if (f < 4) return [c[0], c[2]];
		return [c[0], c[1]];
	}

	function Builder() { this.v = []; this.i = []; this.n = 0; }
	Builder.prototype.face = function (x, y, z, f, p, shade, mode) {
		var F = FACE[f], tile = p.tile + (f === 5 ? 1 : f === 4 ? 2 : 0), v = this.v;
		for (var k = 0; k < 4; k++) {
			var c = F.v[k], uv = faceUV(f, c);
			v.push(x + c[0], z + c[2], y + c[1], tile, uv[0] * 0.9999 + 0.00005, uv[1] * 0.9999 + 0.00005, shade, mode);
		}
		var n = this.n;
		this.i.push(n, n + 1, n + 2, n, n + 2, n + 3);
		this.n += 4;
	};

	function markDirty(sx, sy, urgent) {
		var k = sx + ',' + sy, s = sections.get(k);
		if (s) s.dirty = true;
		if (urgent) dirtyUrgent.push([sx, sy]);
	}

	function buildSection(sx, sy) {
		var k = sx + ',' + sy;
		var c = chunks.get(ck(sx >> 4, sy >> 4));
		if (!c) return false;
		var opaque = new Builder(), special = new Builder();
		var x0 = sx << 4, y0 = sy << 4;
		var d = c.data, lx0 = x0 & 255, ly0 = y0 & 255;
		var shadowCol = new Uint8Array(ZS);
		for (var ly = 0; ly < 16; ly++) for (var lx = 0; lx < 16; lx++) {
			var a0 = (lx0 + lx) | ((ly0 + ly) << 8);
			// ombre de Level.updateShade : sous le premier trou, les kubes sont plus sombres
			var z = ZS - 1, state = 0;
			for (; z >= 0; z--) {
				var bb = d[a0 | (z << 16)];
				if (state === 0) { if (bb) state = 1; shadowCol[z] = 0; }
				else if (state === 1) { if (!bb) state = 2; shadowCol[z] = 0; }
				else shadowCol[z] = 1;
			}
			var top = c.topz[a0] + 2;
			if (top > ZS) top = ZS;
			for (z = 0; z < top; z++) {
				var b = d[a0 | (z << 16)];
				if (!b) continue;
				var p = P[b];
				var x = x0 + lx, y = y0 + ly;
				var sh = shadowCol[z] ? p.shadow : p.shade;
				var builder = p.mode >= 10 && p.mode < 20 ? special : opaque;
				for (var f = 0; f < 6; f++) {
					var F = FACE[f], nz = z + F.d[2];
					if (nz < 0) continue;
					var nb;
					if (nz >= ZS) nb = 0;
					else {
						var nx = lx + F.d[0], ny = ly + F.d[1];
						if (nx >= 0 && nx < 16 && ny >= 0 && ny < 16) nb = d[((lx0 + nx) | ((ly0 + ny) << 8)) | (nz << 16)];
						else nb = get(x + F.d[0], y + F.d[1], nz);
					}
					if (nb < 0) continue;
					if (nb !== 0 && (nb === b || !P[nb].see)) continue;
					builder.face(x, y, z, f, p, sh[F.sh], p.mode);
				}
			}
		}
		var s = sections.get(k);
		if (!s) {
			s = { vao: gl.createVertexArray(), buf: gl.createBuffer(), ibuf: gl.createBuffer(), sx: sx, sy: sy };
			sections.set(k, s);
		}
		s.dirty = false;
		var verts = new Float32Array(opaque.v.concat(special.v));
		var idx = new Uint32Array(opaque.i.length + special.i.length);
		idx.set(opaque.i, 0);
		for (var i = 0; i < special.i.length; i++) idx[opaque.i.length + i] = special.i[i] + opaque.n;
		s.n = [opaque.i.length, special.i.length];
		gl.bindVertexArray(s.vao);
		gl.bindBuffer(gl.ARRAY_BUFFER, s.buf);
		gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
		gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.ibuf);
		gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
		gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
		gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
		gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
		gl.bindVertexArray(null);
		return true;
	}
	function freeSection(s) {
		gl.deleteVertexArray(s.vao); gl.deleteBuffer(s.buf); gl.deleteBuffer(s.ibuf);
	}

	function updateSections(budgetMs) {
		var t0 = performance.now();
		while (dirtyUrgent.length) { var u = dirtyUrgent.shift(); if (chunks.has(ck(u[0] >> 4, u[1] >> 4))) buildSection(u[0], u[1]); }
		var cx = Math.floor(player.px) >> 4, cy = Math.floor(player.py) >> 4, R = (RADIUS >> 4) + 1;
		var todo = [];
		for (var sy = cy - R; sy <= cy + R; sy++) for (var sx = cx - R; sx <= cx + R; sx++) {
			var dx = (sx << 4) + 8 - player.px, dy = (sy << 4) + 8 - player.py, dd = dx * dx + dy * dy;
			if (dd > (RADIUS + 12) * (RADIUS + 12)) continue;
			var s = sections.get(sx + ',' + sy);
			if (s && !s.dirty) continue;
			if (!chunks.has(ck(sx >> 4, sy >> 4))) continue;
			todo.push([dd, sx, sy]);
		}
		todo.sort(function (a, b) { return a[0] - b[0]; });
		for (var i = 0; i < todo.length; i++) {
			buildSection(todo[i][1], todo[i][2]);
			if (performance.now() - t0 > budgetMs) break;
		}
		// sections trop lointaines : libérées
		sections.forEach(function (s, k) {
			var dx = (s.sx << 4) + 8 - player.px, dy = (s.sy << 4) + 8 - player.py;
			if (dx * dx + dy * dy > (RADIUS + 64) * (RADIUS + 64)) { freeSection(s); sections.delete(k); }
		});
		return todo.length;
	}

	// ---------------------------------------------------------------- matrices
	function perspective(fovy, aspect, near, far) {
		var f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
		return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
	}
	function lookAt(e, c, up) {
		var z0 = e[0] - c[0], z1 = e[1] - c[1], z2 = e[2] - c[2], l = Math.hypot(z0, z1, z2);
		z0 /= l; z1 /= l; z2 /= l;
		var x0 = up[1] * z2 - up[2] * z1, x1 = up[2] * z0 - up[0] * z2, x2 = up[0] * z1 - up[1] * z0;
		l = Math.hypot(x0, x1, x2); x0 /= l; x1 /= l; x2 /= l;
		var y0 = z1 * x2 - z2 * x1, y1 = z2 * x0 - z0 * x2, y2 = z0 * x1 - z1 * x0;
		return [x0, y0, z0, 0, x1, y1, z1, 0, x2, y2, z2, 0,
			-(x0 * e[0] + x1 * e[1] + x2 * e[2]), -(y0 * e[0] + y1 * e[1] + y2 * e[2]), -(z0 * e[0] + z1 * e[1] + z2 * e[2]), 1];
	}
	function mul(a, b) {
		var o = new Array(16);
		for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) {
			var s = 0;
			for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k];
			o[i * 4 + j] = s;
		}
		return o;
	}

	// ---------------------------------------------------------------- joueur (Kube.hx)
	var player = null, power = POWER, build = 0, select = null, lastBlock = null, fadeFX = null, lock = true, ready = false;
	var keys = {}, toggled = {}, mouse = { x: -1, y: -1, inView: false }, drag = null;
	var mapDirty = true, mapPoints = [];
	var messages = { text: '', until: 0, cls: '' };
	var tuto = null;

	function newPlayer() {
		return { px: 0.5, py: 0.5, pz: 64, angle: 0, angleZ: DEF_AZ, gravity: 0, swimming: false, swimDistance: 0, viewZ: 1.5,
			walking: false, pushPower: 0, standing: -1, recalAngleZ: false, teleported: false };
	}

	function warning(t) { messages = { text: t, until: performance.now() + 5000, cls: 'warning' }; infos('<div class="warning">' + t + '</div>'); }
	function notice(t) { messages = { text: t, until: performance.now() + 5000, cls: 'notice' }; infos('<div class="notice">' + t + '</div>'); }
	function infos(h) { var el = $('infos'); if (el) el.innerHTML = h; }

	function startGameOver(reason) {
		if (fadeFX) return;
		fadeFX = { t: 0, speed: 1, dz: 0.2, col: reason === 'lava' ? [255, 0, 0] : [0, 0, 255], done: function () {
			lock = true;
			setTimeout(function () { respawn(reason); }, 1000);
		} };
	}
	function respawn(reason) {
		warning(reason === 'lava' ? 'Brûlé par la lave ! Retour au dernier endroit sûr.' : 'Noyé ! Retour au dernier endroit sûr.');
		var s = S.safe || { x: player.px, y: player.py, z: 64 };
		player.px = s.x; player.py = s.y; player.pz = s.z + 0.01;
		player.gravity = 0; player.swimming = false; player.swimDistance = 0; player.viewZ = 1.5;
		recallZ();
		lock = false;
		saveSoon();
	}
	function recallZ() {
		var ix = Math.floor(player.px), iy = Math.floor(player.py), h = Math.floor(player.pz);
		if (h < 0) h = 1;
		while (h < ZS && has(ix, iy, h)) h++;
		while (h > 1 && !has(ix, iy, h - 1)) h--;
		player.pz = h;
	}
	function maxSwim() { return SWIM_MAX; }

	function doTeleport(x, y, z) {
		var found = [], p = player;
		for (var d = 1; d < 32 * 3; d++) {
			if (kind(x + d, y, z) === B.Teleport) found.push({ x: d, y: 0, z: 0, a: 0 });
			if (kind(x - d, y, z) === B.Teleport) found.push({ x: -d, y: 0, z: 0, a: 0 });
			if (kind(x, y + d, z) === B.Teleport) found.push({ x: 0, y: d, z: 0, a: 0 });
			if (kind(x, y - d, z) === B.Teleport) found.push({ x: 0, y: -d, z: 0, a: 0 });
			if (kind(x, y, z - d) === B.Teleport) found.push({ x: 0, y: 0, z: -d, a: 0 });
			if (kind(x, y, z + d) === B.Teleport) found.push({ x: 0, y: 0, z: d, a: 0 });
		}
		found = found.filter(function (f) { return !(has(x + f.x, y + f.y, z + f.z + 1) || has(x + f.x, y + f.y, z + f.z + 2)); });
		if (!found.length) { warning(TXT.cant_teleport); return; }
		p.angle %= Math.PI * 2;
		if (p.angle < -Math.PI) p.angle += Math.PI * 2;
		if (p.angle > Math.PI) p.angle -= Math.PI * 2;
		found.forEach(function (f) {
			if (f.z !== 0) { f.a = Math.PI * 2 + Math.abs(f.z); return; }
			var a = (Math.atan2(f.y, f.x) - p.angle) % (Math.PI * 2);
			if (a < -Math.PI) a += Math.PI * 2;
			if (a > Math.PI) a -= Math.PI * 2;
			f.a = Math.abs(a);
		});
		found.sort(function (f1, f2) { return f1.a === f2.a ? (f1.x * f1.x + f1.y * f1.y) - (f2.x * f2.x + f2.y * f2.y) : (f1.a > f2.a ? 1 : -1); });
		var t = found[0];
		fadeFX = { t: 0, speed: 6, dz: 1, col: [128, 128, 128], done: function () {
			p.px = t.x + x + 0.5; p.py = t.y + y + 0.5; p.pz = t.z + z + 0.01; p.teleported = true;
		} };
	}

	function doMove(dt, speed, strafe) {
		var p = player;
		p.pz -= p.gravity * dt;
		var a = p.angle;
		if (speed !== 0 || strafe !== 0) {
			var s = Math.sqrt(speed * speed + strafe * strafe);
			a += Math.atan2(strafe / s, speed / s);
			speed = s;
			lastBlock = null;
		}
		var foots = [0, Math.PI * 2 / 3, -Math.PI * 2 / 3].map(function (da) {
			return { ix: Math.floor(p.px + Math.cos(a + da) * 0.1), iy: Math.floor(p.py + Math.sin(a + da) * 0.1) };
		});
		var f, i;
		// tête
		if (p.gravity < 0) {
			if (p.pz > ZS - 1.5) { p.pz = ZS - 1.5; p.gravity = -p.gravity; }
			else {
				var iz = Math.floor(p.pz + 1.5), found = false;
				for (i = 0; i < 3; i++) if (has(foots[i].ix, foots[i].iy, iz)) { found = true; break; }
				if (found) { p.pz = iz - 1.5; p.gravity = -p.gravity; }
			}
		}
		// pieds
		var col = false;
		for (i = 0; i < 3; i++) if (has(foots[i].ix, foots[i].iy, Math.floor(p.pz - 0.01))) { col = true; break; }
		if (!col) {
			p.standing = -1;
			p.gravity += 0.03 * dt;
			if (p.gravity > 0.9) p.gravity = 0.9;
		} else {
			var h = Math.floor(p.pz);
			while (true) {
				var fnd = false;
				for (i = 0; i < 3; i++) if (has(foots[i].ix, foots[i].iy, h)) { fnd = true; break; }
				if (!fnd) break;
				h++;
			}
			p.pz = h;
			var feet = kind(Math.floor(p.px), Math.floor(p.py), h - 1);
			if (feet) p.swimming = feet === B.Water;
			if (!p.swimming) p.swimDistance = 0;
			if (feet !== p.standing) {
				p.standing = feet;
				if (feet === B.Teleport) doTeleport(Math.floor(p.px), Math.floor(p.py), h - 1);
			}
			p.gravity = 0;
			if ((toggled.Space || toggled.ControlLeft || toggled.ControlRight || p.pushPower > 1.4) && power > 0 && !fadeFX) {
				if (p.swimDistance < maxSwim()) p.gravity = p.swimming ? -0.35 : -0.27;
				p.pushPower = 0;
			}
			if (feet === B.Lava) startGameOver('lava');
			if (feet === B.Jump && p.gravity >= 0) p.gravity = -0.7;
		}
		// déplacement
		var dist = speed * dt, ox = p.px, oy = p.py;
		p.px += dist * Math.cos(a);
		p.py += dist * Math.sin(a);
		if (p.swimming) {
			p.swimDistance += dist;
			if (p.swimDistance > maxSwim()) {
				p.swimDistance = maxSwim();
				if (p.gravity === 0) startGameOver('water');
			}
		}
		if (dist === 0) dist = 0.01;
		var old = p.pushPower;
		var dzs = p.swimming ? [0, 0.5, 0.9] : (p.walking ? [-0.2, 0, 0.5, 1, 1.3] : [0, 0.5, 1, 1.3]);
		for (var di = 0; di < dzs.length; di++) {
			var dz = dzs[di], iz2 = Math.floor(p.pz + dz);
			var recal = 20;
			while (--recal > 0) {
				var r = false;
				for (var k = 0; k < 16; k++) {
					var a2 = a + ((k & 1) * 2 - 0.99) * (k >> 1) * Math.PI / 8;
					var px2 = p.px + Math.cos(a2) * 0.45, py2 = p.py + Math.sin(a2) * 0.45;
					if (has(Math.floor(px2), Math.floor(py2), iz2) === (dz < 0)) continue;
					p.px -= Math.cos(a2) * dist / 20;
					p.py -= Math.sin(a2) * dist / 20;
					p.pushPower += dist / 20;
					r = true;
				}
				if (!r) break;
			}
		}
		ox -= p.px; oy -= p.py;
		dist = Math.sqrt(ox * ox + oy * oy);
		if (p.walking || p.pushPower === old || dist > speed * dt * 0.5) p.pushPower = 0;
	}

	// ---------------------------------------------------------------- inventaire et actions
	function invCount(b) { var c = S.inv[b]; return c == null ? null : c; }
	function updateInventory(b, n) {
		var c = S.inv[b];
		if (c == null) { S.inv[b] = c = 0; S.order.push(b); }
		if (n < 0 && c <= 0) return false;
		if (n > 0 && c >= IMAX) return false;
		S.inv[b] = c + n;
		invDirty = true;
		return true;
	}
	function inventoryCount(distinct) {
		var n = 0;
		Object.keys(S.inv).forEach(function (k) { n += distinct ? 1 : S.inv[k]; });
		return n;
	}

	function hasBlockAround(x, y, z) {
		if (z < ZS - 1 && kind(x, y, z + 1)) return true;
		if (z > 1 && kind(x, y, z - 1)) return true;
		for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
			if (dx === 0 && dy === 0) continue;
			if (kind(x + dx, y + dy, z)) return true;
		}
		return false;
	}

	function click() {
		if (lock || !select) return;
		if (power <= 0) { warning(TXT.cannot_act); return; }
		var s = select, x = s.x, y = s.y, z = s.z;
		if (!build) {
			if (tuto) tuto.touchKube(s.b);
			if (s.b === B.Dolmen) { activeKube(x, y, z, s.b); return; }
			if (s.b === B.Message) { notice('Les messages des autres joueurs ne sont plus disponibles.'); return; }
		}
		var bridge = z === 1;
		if (build) {
			if (bridge && !hasBlockAround(x, y, z)) { warning(TXT.cant_put_on_water); return; }
			if (build !== B.Fixed)
				for (var dy = 0; dy < 2; dy++) {
					var zz = z - (dy + 1);
					if (zz > 0 && kind(x, y, zz) === B.Fixed) { warning(TXT.fixed_block); return; }
				}
		}
		if (!build) {
			if (s.b === B.Lava) { startGameOver('lava'); return; }
			if (s.b === B.Fixed) { warning(TXT.take_fixed_block); return; }
			if (s.b === B.Chest) { activeKube(x, y, z, s.b); return; }
			if (!updateInventory(s.b, 1)) { warning(TXT.inv_full); return; }
		} else {
			if (build === B.Fixed && kind(x - 1, y, z) !== B.Fixed && kind(x + 1, y, z) !== B.Fixed && kind(x, y - 1, z) !== B.Fixed &&
				kind(x, y + 1, z) !== B.Fixed && kind(x, y, z - 1) !== B.Fixed && kind(x, y, z + 1) !== B.Fixed) {
				warning(TXT.put_fixed_block); return;
			}
			if (!updateInventory(build, -1)) { warning(TXT.inv_empty); return; }
		}
		power -= BLOCK_POWER;
		var old = kind(x, y, z);
		setBlock(x, y, z, build);
		if (old) S.taken++;
		if (build) S.put++;
		lastBlock = { x: x, y: y, z: z, old: old, build: build };
		select = null;
		stats();
	}

	function cancelLastBlock() {
		var l = lastBlock;
		if (!l) return;
		lastBlock = null;
		setBlock(l.x, l.y, l.z, l.old);
		if (l.build) updateInventory(l.build, 1);
		if (l.old) updateInventory(l.old, -1);
		power = Math.min(POWER, power + BLOCK_POWER);
		if (l.old) S.taken--;
		if (l.build) S.put--;
		stats();
	}

	function activeKube(x, y, z, b) {
		if (b === B.Dolmen) {
			var id = (x >> 2) + '_' + (y >> 2);
			if (S.dol.indexOf(id) < 0) {
				S.dol.push(id);
				var n = S.dol.length;
				notice('Dolmen découvert ! (' + n + ' dolmen' + (n > 1 ? 's' : '') + ' trouvé' + (n > 1 ? 's' : '') + ')');
				saveSoon();
			} else notice('Vous avez déjà découvert ce dolmen.');
			stats();
		} else if (b === B.Chest) {
			var gift = [B.Amethyste, B.Emeraude, B.Rubis, B.Saphir, B.Gold, B.Light, B.Shade, B.Fog, B.Teleport, B.Jump, B.Multicol, B.Crate, B.MTwin];
			var got = [];
			for (var i = 0; i < 3; i++) {
				var g = gift[Math.floor(Math.random() * gift.length)];
				if (updateInventory(g, 1)) got.push(NAMES[g - 1]);
			}
			setBlock(x, y, z, 0);
			notice(got.length ? 'Le coffre contenait : ' + got.join(', ') + ' !' : 'Le coffre est vide.');
		}
	}

	function stats() {
		var el = $('stats');
		if (el) el.textContent = 'Kubes ramassés : ' + S.taken + ' · posés : ' + S.put + ' · dolmens découverts : ' + S.dol.length;
	}

	// ---------------------------------------------------------------- sélection (Render.pick)
	function eyePos() {
		var p = player;
		var ez = p.pz + p.viewZ;
		if (ez >= ZS) { p.viewZ = ZS - (p.pz + 0.001); ez = p.pz + p.viewZ; }
		return [p.px - Math.cos(p.angle) * 0.44, p.py - Math.sin(p.angle) * 0.44, ez];
	}
	function viewDir(nx, ny) {
		// nx, ny dans [-1, 1] ; même projection que le rendu
		var p = player, pitch = Math.atan(p.angleZ), ca = Math.cos(p.angle), sa = Math.sin(p.angle);
		var cp = Math.cos(pitch), sp = Math.sin(pitch);
		var f = [ca * cp, sa * cp, sp], r = [-sa, ca, 0], u = [-ca * sp, -sa * sp, cp];
		var ty = Math.tan(VFOV / 2), tx = ty * VIEW_W / VIEW_H;
		return [f[0] + r[0] * nx * tx + u[0] * ny * ty, f[1] + r[1] * nx * tx + u[1] * ny * ty, f[2] + r[2] * nx * tx + u[2] * ny * ty];
	}
	var VFOV = 2 * Math.atan(Math.tan(FOV / 2) * VIEW_H / VIEW_W);

	function pick(empty) {
		if (!mouse.inView || drag && drag.active) return null;
		var e = eyePos(), d = viewDir(mouse.x / VIEW_W * 2 - 1, 1 - mouse.y / VIEW_H * 2);
		var l = Math.hypot(d[0], d[1], d[2]);
		d = [d[0] / l, d[1] / l, d[2] / l];
		var x = Math.floor(e[0]), y = Math.floor(e[1]), z = Math.floor(e[2]);
		var sx = d[0] > 0 ? 1 : -1, sy = d[1] > 0 ? 1 : -1, sz = d[2] > 0 ? 1 : -1;
		var tdx = Math.abs(1 / d[0]), tdy = Math.abs(1 / d[1]), tdz = Math.abs(1 / d[2]);
		var tx = (d[0] > 0 ? x + 1 - e[0] : e[0] - x) * tdx, ty = (d[1] > 0 ? y + 1 - e[1] : e[1] - y) * tdy, tz = (d[2] > 0 ? z + 1 - e[2] : e[2] - z) * tdz;
		var ox = null, oy, oz, t = 0;
		while (t < 9) {
			if (z < 0 || z >= ZS) break;
			var b = get(x, y, z);
			if (b < 0) break;
			if (b > 0) {
				if (empty) return ox === null ? null : { x: ox, y: oy, z: oz, b: 0 };
				return { x: x, y: y, z: z, b: b };
			}
			ox = x; oy = y; oz = z;
			if (tx < ty && tx < tz) { x += sx; t = tx; tx += tdx; }
			else if (ty < tz) { y += sy; t = ty; ty += tdy; }
			else { z += sz; t = tz; tz += tdz; }
		}
		return null;
	}

	// ---------------------------------------------------------------- couleur du ciel (Kube.updateBgColor)
	var skyTurb = null, skyCache = { lx: null, ly: null, col: [0.5, 0.5, 0.8] };
	function skyColor() {
		var lx = Math.floor(player.px) >> 2, ly = Math.floor(player.py) >> 2;
		if (lx === skyCache.lx && ly === skyCache.ly) return skyCache.col;
		skyCache.lx = lx; skyCache.ly = ly;
		// BitmapData(1,1).perlinNoise(512, 512, 4, 156, false, true, 7, false, [p,p,p,p]) avec p = (lx << 2, ly << 2)
		if (!skyTurb) { skyTurb = new window.KubeGenBmp(1, 1, true, 0); }
		var pt = { x: lx << 2, y: ly << 2 };
		skyTurb.perlinNoise(512, 512, 4, 156, false, true, 7, false, [pt, pt, pt, pt]);
		var c = skyTurb.data[0];
		skyCache.col = [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
		return skyCache.col;
	}

	// ---------------------------------------------------------------- rendu
	var frameCount = 0, fpsShow = false, fpsVal = 0;
	function render(time) {
		var p = player, e = eyePos(), pitch = Math.atan(p.angleZ);
		var w = gl.canvas.width, h = gl.canvas.height;
		gl.viewport(0, 0, w, h);
		gl.depthMask(true);
		gl.clear(gl.DEPTH_BUFFER_BIT);
		var col = skyColor(), col2 = [col[0] / 2, col[1] / 2, col[2] / 2];
		var dy = p.angleZ / (Math.PI / 2);
		if (dy < 0) dy = 0;
		gl.disable(gl.DEPTH_TEST);
		gl.useProgram(skyProg);
		gl.uniform3fv(SU.uSky0, col2); gl.uniform3fv(SU.uSky1, col); gl.uniform1f(SU.uSkyOff, dy); gl.uniform1f(SU.uViewH, h);
		gl.bindVertexArray(skyVao);
		gl.drawArrays(gl.TRIANGLES, 0, 3);

		var dir = [Math.cos(p.angle) * Math.cos(pitch), Math.sin(pitch), Math.sin(p.angle) * Math.cos(pitch)];
		var eye = [e[0], e[2], e[1]];
		var view = lookAt(eye, [eye[0] + dir[0], eye[1] + dir[1], eye[2] + dir[2]], [0, 1, 0]);
		var proj = perspective(VFOV, w / h, 0.05, 400);
		var mvp = mul(proj, view);
		gl.enable(gl.DEPTH_TEST);
		gl.depthFunc(gl.LEQUAL);
		gl.enable(gl.CULL_FACE);
		gl.cullFace(gl.BACK);
		gl.frontFace(gl.CCW);
		gl.useProgram(prog);
		gl.uniformMatrix4fv(U.uMVP, false, mvp);
		gl.uniform3fv(U.uEye, eye);
		gl.uniform1i(U.uAtlas, 0);
		gl.uniform1f(U.uTime, time / 1000);
		gl.uniform1f(U.uHi, 0);
		gl.uniform3fv(U.uSky0, col2); gl.uniform3fv(U.uSky1, col); gl.uniform1f(U.uSkyOff, dy); gl.uniform1f(U.uViewH, h);
		gl.activeTexture(gl.TEXTURE0);
		gl.bindTexture(gl.TEXTURE_2D, atlasTex);
		var list = [];
		sections.forEach(function (s) {
			var dx = (s.sx << 4) + 8 - e[0], dy2 = (s.sy << 4) + 8 - e[1];
			var dd = dx * dx + dy2 * dy2;
			if (dd > (RADIUS + 12) * (RADIUS + 12)) return;
			// derrière la caméra ?
			var l = Math.sqrt(dd);
			if (l > 24 && (dx * Math.cos(p.angle) + dy2 * Math.sin(p.angle)) / l < -0.6) return;
			list.push([dd, s]);
		});
		list.sort(function (a, b) { return a[0] - b[0]; });
		gl.disable(gl.BLEND);
		gl.depthMask(true);
		list.forEach(function (it) {
			var s = it[1];
			if (!s.n[0]) return;
			gl.bindVertexArray(s.vao);
			gl.drawElements(gl.TRIANGLES, s.n[0], gl.UNSIGNED_INT, 0);
		});
		// sélection : kube éclairé (bselect, +128 d'ombrage)
		if (select) drawSelection();
		// kubes spéciaux (pierres précieuses, brouillard, ombre, lumière) : transparents, du plus loin au plus proche
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.SRC_ALPHA);
		gl.depthMask(false);
		gl.disable(gl.CULL_FACE);
		for (var i = list.length - 1; i >= 0; i--) {
			var s = list[i][1];
			if (!s.n[1]) continue;
			gl.bindVertexArray(s.vao);
			gl.drawElements(gl.TRIANGLES, s.n[1], gl.UNSIGNED_INT, s.n[0] * 4);
		}
		gl.depthMask(true);
		gl.disable(gl.BLEND);
		gl.bindVertexArray(null);
	}

	var selBuf = null, selVao = null, selKey = '';
	function drawSelection() {
		var s = select, b = build || s.b, k = s.x + ',' + s.y + ',' + s.z + ',' + b;
		if (!selVao) { selVao = gl.createVertexArray(); selBuf = gl.createBuffer(); }
		if (k !== selKey) {
			selKey = k;
			var bl = new Builder(), p = P[b], e = 0.002;
			for (var f = 0; f < 6; f++) bl.face(s.x, s.y, s.z, f, p, p.shade[FACE[f].sh], p.mode >= 10 ? 0 : p.mode);
			// léger agrandissement pour passer devant le kube visé
			for (var i = 0; i < bl.v.length; i += 8) {
				bl.v[i] = (bl.v[i] - s.x - 0.5) * (1 + e) + s.x + 0.5;
				bl.v[i + 1] = (bl.v[i + 1] - s.z - 0.5) * (1 + e) + s.z + 0.5;
				bl.v[i + 2] = (bl.v[i + 2] - s.y - 0.5) * (1 + e) + s.y + 0.5;
			}
			var tri = [];
			for (var q = 0; q < bl.i.length; q++) { var vi = bl.i[q] * 8; for (var c = 0; c < 8; c++) tri.push(bl.v[vi + c]); }
			gl.bindVertexArray(selVao);
			gl.bindBuffer(gl.ARRAY_BUFFER, selBuf);
			gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tri), gl.DYNAMIC_DRAW);
			gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
			gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
			gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
		}
		gl.bindVertexArray(selVao);
		gl.uniform1f(U.uHi, 0.5);
		gl.drawArrays(gl.TRIANGLES, 0, 36);
		gl.uniform1f(U.uHi, 0);
	}

	// ---------------------------------------------------------------- interface 2D (inventaire, mini-carte, énergie)
	// Disposition de l'écran, en unités logiques (les px de l'interface d'origine, 812 × 320) :
	// normale = cadre d'origine, vue 3D de 400 × 300 entre l'inventaire et le panneau droit ;
	// plein écran = la vue 3D occupe tout l'écran, inventaire et panneau droit posés par-dessus.
	var LW = 812, LH = 320, VX = 206, VY = 10, RX = 616, FULL = false, UIS = 2;
	var ui, uctx, IMG = {}, invDirty = true, invScroll = 0, invRects = [], cubeCache = {}, tip = null;
	var PAGE = 16;
	function cubeImage(b) {
		if (cubeCache[b]) return cubeCache[b];
		var c = document.createElement('canvas');
		c.width = 80; c.height = 90;
		var g = c.getContext('2d'), p = P[b], at = IMG.atlas;
		g.imageSmoothingEnabled = b === B.Invisible || b === B.Teleport;
		g.scale(2, 2);
		function tile(t) { return [(t % 24) * 16, Math.floor(t / 24) * 16]; }
		function face(t, o, ux, uy, sh) {
			var tt = tile(t);
			g.save();
			g.setTransform(2 * ux[0] / 16, 2 * ux[1] / 16, 2 * uy[0] / 16, 2 * uy[1] / 16, 2 * o[0], 2 * o[1]);
			g.drawImage(at, tt[0], tt[1], 16, 16, 0, 0, 16, 16);
			if (sh < 1) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(0,0,0,' + (1 - sh) + ')'; g.fillRect(0, 0, 16, 16); }
			g.restore();
		}
		var A = [0.5, 10.5], Bp = [40.5, 10.5], C = [20.5, 20.5], D = [20.5, 0.5], E = [0.5, 32.9], F = [20.5, 42.9], G = [40.5, 32.9];
		function sub(u, v) { return [u[0] - v[0], u[1] - v[1]]; }
		// ombre portée
		g.fillStyle = '#4C536F';
		g.beginPath(); g.moveTo(A[0] + 1, A[1] + 1); g.lineTo(D[0] + 1, D[1] + 1); g.lineTo(Bp[0] + 1, Bp[1] + 1); g.lineTo(G[0] + 1, G[1] + 1);
		g.lineTo(F[0] + 1, F[1] + 1); g.lineTo(E[0] + 1, E[1] + 1); g.closePath(); g.fill();
		// dessus : (0,0)=D, (1,0)=B, (0,1)=A ; côté gauche : (0,0)=E, (1,0)=F, (0,1)=A ; côté droit : (0,0)=G, (1,0)=F, (0,1)=B
		face(p.tile + 1, D, sub(Bp, D), sub(A, D), p.shade[2]);
		face(p.tile, E, sub(F, E), sub(A, E), p.shade[0]);
		face(p.tile, G, sub(F, G), sub(Bp, G), p.shade[1]);
		cubeCache[b] = c;
		return c;
	}

	function drawUI(now) {
		var g = uctx;
		g.setTransform(UIS, 0, 0, UIS, 0, 0);
		g.imageSmoothingEnabled = false;
		g.clearRect(0, 0, LW, LH);
		// panneau gauche : inventaire
		g.drawImage(IMG.inv, 0, 0);
		g.save();
		if (!build) { g.shadowColor = '#fff'; g.shadowBlur = 8; }
		g.drawImage(IMG.pick, 4, 4, 46, 45);
		g.restore();
		invRects = [{ x: 4, y: 4, w: 46, h: 45, b: 0 }];
		var order = S.order;
		if (invScroll > 0 && invScroll >= order.length) invScroll = Math.max(0, invScroll - PAGE);
		for (var i = invScroll; i < Math.min(order.length, invScroll + PAGE); i++) {
			var b = order[i], k = i - invScroll;
			var x = 14 + (k % 4) * 44, y = 19 + (Math.floor(k / 4) + 1) * 49;
			g.save();
			if (build === b) { g.shadowColor = '#fff'; g.shadowBlur = 8; }
			else { g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 2; }
			g.drawImage(cubeImage(b), x, y, 40, 45);
			g.restore();
			var n = S.inv[b];
			g.font = 'bold 10px Verdana, sans-serif';
			g.textAlign = 'left';
			g.lineWidth = 3; g.strokeStyle = '#1d2236'; g.strokeText(String(n), x + 4, y + 42);
			g.fillStyle = n === 0 ? '#808080' : (n >= IMAX ? '#ff4040' : '#ffffff');
			g.fillText(String(n), x + 4, y + 42);
			invRects.push({ x: x, y: y, w: 40, h: 45, b: b });
		}
		if (invScroll > 0) invRects.push({ x: 6, y: 272, w: 90, h: 40, scroll: -1 });
		if (order.length - invScroll > PAGE) invRects.push({ x: 100, y: 272, w: 90, h: 40, scroll: 1 });
		g.globalAlpha = invScroll > 0 ? 1 : 0.35;
		g.globalAlpha = 1;
		// cadre de la vue
		if (!FULL) g.drawImage(IMG.frame, 196, 0, 420, 320);
		if (fadeFX) {
			var t = fadeFX.t, cc = fadeFX.col;
			g.fillStyle = 'rgba(' + cc[0] + ',' + cc[1] + ',' + cc[2] + ',' + (t * 0.75) + ')';
			g.fillRect(VX, VY, VIEW_W, VIEW_H);
		}
		if (!ready) {
			g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(VX, VY, VIEW_W, VIEW_H);
			g.font = 'bold 14px Verdana, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff';
			g.fillText(TXT.loading, VX + VIEW_W / 2, VY + VIEW_H / 2 + 5);
		}
		if (fpsShow) { g.font = '10px monospace'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(fpsVal + ' i/s', FULL ? 202 : VX + 6, VY + 14); }
		// panneau droit : mini-carte et énergie
		drawMap(g);
		g.drawImage(IMG.right, RX, 0, 196, 320);
		var p = player, f = p.swimming ? 1 - p.swimDistance / maxSwim() : power / POWER;
		if (f < 0) f = 0;
		var bx = RX + 21, by = 24, bw = 154, bh = 16;
		g.fillStyle = p.swimming ? 'rgba(20,40,160,0.85)' : 'rgba(30,35,60,0.85)';
		g.fillRect(bx + bw * f, by, bw * (1 - f), bh);
		if (p.swimming) { g.fillStyle = 'rgba(70,120,255,0.55)'; g.fillRect(bx, by, bw * f, bh); }
		// zone et message
		var zx = Math.floor(p.px) >> 5, zy = Math.floor(p.py) >> 5;
		g.textAlign = 'left';
		g.fillStyle = '#e9edf8';
		g.font = 'bold 11px Verdana, sans-serif';
		g.fillText('Zone [' + zx + '][' + zy + ']', RX + 22, 206);
		g.font = '10px Verdana, sans-serif';
		g.fillStyle = '#c7cfe6';
		g.fillText('Énergie : ' + Math.floor(power / BLOCK_POWER) + ' / ' + (POWER / BLOCK_POWER), RX + 22, 222);
		if (messages.text && now < messages.until) {
			g.fillStyle = messages.cls === 'warning' ? '#ffb9a8' : '#bfe6ff';
			wrap(g, messages.text, RX + 22, 240, 152, 12, 5);
		}
		// info-bulle
		if (tip) {
			g.font = 'bold 10px Verdana, sans-serif';
			var tw = g.measureText(tip.text).width + 10;
			g.fillStyle = 'rgba(25,30,50,0.92)'; g.fillRect(tip.x + 10, tip.y + 12, tw, 16);
			g.strokeStyle = '#8fa0d8'; g.lineWidth = 1; g.strokeRect(tip.x + 10.5, tip.y + 12.5, tw - 1, 15);
			g.fillStyle = '#fff'; g.fillText(tip.text, tip.x + 15, tip.y + 24);
		}
	}
	function wrap(g, text, x, y, w, lh, max) {
		var words = text.split(' '), line = '', n = 0;
		for (var i = 0; i < words.length; i++) {
			var t = line ? line + ' ' + words[i] : words[i];
			if (g.measureText(t).width > w && line) { g.fillText(line, x, y); y += lh; line = words[i]; if (++n >= max) return; }
			else line = t;
		}
		if (line) g.fillText(line, x, y);
	}

	// mini-carte (Minimap.hx) : 256 x 256 kubes autour du joueur, agrandie 3 fois, tournée selon le regard
	var mapCanvas = null, mapCtx = null, mapImg = null, mapCenter = null;
	function mapColor(b, z) {
		var p = P[b];
		if (!p) return [68, 82, 111];
		var c = p.color;
		if (!p.soil) return c;
		var k = 0.9 + 0.6 * (z >> 3) / 16;
		return [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)];
	}
	function redrawMap() {
		var cx = Math.floor(player.px), cy = Math.floor(player.py);
		mapCenter = [cx, cy];
		if (!mapCanvas) { mapCanvas = document.createElement('canvas'); mapCanvas.width = mapCanvas.height = 256; mapCtx = mapCanvas.getContext('2d'); mapImg = mapCtx.createImageData(256, 256); }
		var d = mapImg.data;
		for (var y = 0; y < 256; y++) for (var x = 0; x < 256; x++) {
			var ax = cx - 128 + x, ay = cy - 128 + y, c = chunks.get(ck(ax >> 8, ay >> 8)), col;
			if (!c) col = [68, 82, 111];
			else { var a = (ax & 255) | ((ay & 255) << 8); col = mapColor(c.top[a], c.topz[a]); }
			var o = (x + y * 256) * 4;
			d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
		}
		mapCtx.putImageData(mapImg, 0, 0);
		mapDirty = false;
		mapPoints = [];
	}
	function drawMap(g) {
		var p = player;
		if (!mapCenter || mapDirty || Math.abs(p.px - mapCenter[0]) > 16 || Math.abs(p.py - mapCenter[1]) > 16) redrawMap();
		else if (mapPoints.length) {
			mapPoints.forEach(function (pt) {
				var c = chunks.get(ck(pt[0] >> 8, pt[1] >> 8));
				if (!c) return;
				var a = (pt[0] & 255) | ((pt[1] & 255) << 8), col = mapColor(c.top[a], c.topz[a]);
				mapCtx.fillStyle = 'rgb(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ')';
				mapCtx.fillRect(pt[0] - mapCenter[0] + 128, pt[1] - mapCenter[1] + 128, 1, 1);
			});
			mapPoints = [];
		}
		var cxp = RX + 95, cyp = 117;
		g.save();
		g.beginPath(); g.arc(cxp, cyp, 64.5, 0, Math.PI * 2); g.clip();
		g.fillStyle = '#44526F'; g.fillRect(cxp - 70, cyp - 70, 140, 140);
		g.translate(cxp, cyp);
		var rot = -p.angle - Math.PI / 2;
		g.rotate(rot);
		g.scale(3, 3);
		g.translate(-(p.px - mapCenter[0] + 128), -(p.py - mapCenter[1] + 128));
		g.drawImage(mapCanvas, 0, 0);
		// limites des zones (32 x 32), en pointillés
		g.strokeStyle = 'rgba(255,255,255,0.85)';
		g.lineWidth = 0.5;
		g.setLineDash([2, 2]);
		var zx0 = ((Math.floor(p.px) >> 5) << 5) - mapCenter[0] + 128, zy0 = ((Math.floor(p.py) >> 5) << 5) - mapCenter[1] + 128;
		for (var i = -1; i <= 2; i++) {
			g.beginPath(); g.moveTo(zx0 + i * 32, zy0 - 40); g.lineTo(zx0 + i * 32, zy0 + 72); g.stroke();
			g.beginPath(); g.moveTo(zx0 - 40, zy0 + i * 32); g.lineTo(zx0 + 72, zy0 + i * 32); g.stroke();
		}
		g.restore();
		// joueur et nord
		g.strokeStyle = '#fff'; g.lineWidth = 1.5;
		g.beginPath(); g.moveTo(cxp - 4, cyp); g.lineTo(cxp + 4, cyp); g.moveTo(cxp, cyp - 4); g.lineTo(cxp, cyp + 4); g.stroke();
		var na = rot - Math.PI / 2;
		g.save();
		g.translate(cxp + Math.cos(na) * 64, cyp + Math.sin(na) * 64);
		g.rotate(na);
		g.fillStyle = '#dfe3f4'; g.strokeStyle = '#26304e'; g.lineWidth = 1;
		g.beginPath(); g.moveTo(7, 0); g.lineTo(-4, -6); g.lineTo(-4, 6); g.closePath(); g.fill(); g.stroke();
		g.restore();
	}

	// ---------------------------------------------------------------- tutoriel (Tuto.hx)
	function Tuto() {
		this.phase = S.tuto;
		this.cur = null;
		this.touchKube = function () {};
	}
	Tuto.prototype.next = function () {
		this.phase++;
		S.tuto = this.phase;
		saveSoon();
		this.touchKube = function () {};
	};
	Tuto.prototype.text = function (t) {
		if (this.cur === t) return false;
		var el = $('tuto');
		if (el) { el.hidden = false; el.innerHTML = t; }
		this.cur = t;
		return true;
	};
	Tuto.prototype.resetDist = function () { this.lx = player.px; this.ly = player.py; this.dist = 0; };
	Tuto.prototype.updateDist = function () {
		var dx = player.px - this.lx, dy = player.py - this.ly;
		this.dist += Math.sqrt(dx * dx + dy * dy);
		this.lx = player.px; this.ly = player.py;
		return this.dist;
	};
	Tuto.prototype.zone = function () { return { x: Math.floor(player.px) >> 5, y: Math.floor(player.py) >> 5 }; };
	Tuto.prototype.update = function () {
		var g = player, me = this, z;
		switch (this.phase) {
			case 0:
				if (this.text(TXT.tuto_move)) this.resetDist();
				if (this.updateDist() > 10) this.next();
				break;
			case 1:
				if (this.text(TXT.tuto_turn)) { this.angle = g.angle; this.dist = 0; }
				this.dist += Math.abs(this.angle - g.angle); this.angle = g.angle;
				if (this.dist > Math.PI) this.next();
				break;
			case 2:
				if (this.text(TXT.tuto_jump)) { this.flag = false; this.count = 0; }
				var f = g.gravity < 0;
				if (f !== this.flag) { this.flag = f; if (!f) this.count++; }
				if (this.count >= 4) this.next();
				break;
			case 3:
				if (this.text(TXT.tuto_take)) this.count = inventoryCount(false);
				var cur = inventoryCount(false);
				if (this.count >= 8 || cur - this.count >= 3) this.next();
				break;
			case 4:
				this.text(TXT.tuto_select);
				if (build) this.next();
				break;
			case 5:
				if (this.text(TXT.tuto_put)) this.count = inventoryCount(false);
				if (inventoryCount(false) === 0 || inventoryCount(false) - this.count <= -3) this.next();
				break;
			case 6:
				this.text(TXT.tuto_unselect);
				if (!build) this.next();
				break;
			case 7:
				if (this.text(TXT.tuto_cost)) this.resetDist();
				if (this.updateDist() > 0.5) this.next();
				break;
			case 8:
				if (this.text(TXT.tuto_look)) { this.angle = g.angle; this.angleZ = g.angleZ; this.dist = 0; }
				if (drag && drag.active) this.dist += Math.abs(this.angleZ - g.angleZ) + Math.abs(this.angle - g.angle);
				this.angle = g.angle; this.angleZ = g.angleZ;
				if (this.dist > Math.PI * 2) this.next();
				break;
			case 9:
				this.text(TXT.tuto_water);
				if (g.swimming) this.next();
				break;
			case 10:
				if (!g.swimming) { this.phase -= 2; this.next(); return; }
				if (this.text(TXT.tuto_swim)) this.resetDist();
				if (this.updateDist() > 5) this.next();
				break;
			case 11:
				this.text(TXT.tuto_water_out);
				if (g.gravity === 0 && !g.swimming) this.next();
				break;
			case 12:
				z = this.zone();
				if (this.text(TXT.tuto_zone)) { this.zx = z.x; this.zy = z.y; }
				if (z.x !== this.zx || z.y !== this.zy) this.next();
				break;
			case 13:
			case 14:
				// zones protégées des autres joueurs : sans objet en solo
				this.next();
				break;
			case 15:
				this.text(TXT.tuto_kubes);
				if (inventoryCount(true) >= 4) this.next();
				break;
			case 16:
				if (this.text(TXT.tuto_dolmen)) this.touchKube = function (k) { if (k === B.Dolmen) me.next(); };
				break;
			case 17:
				this.text(TXT.tuto_explore);
				z = this.zone();
				if (Math.abs(z.x) >= 10 || Math.abs(z.y) >= 10) this.next();
				break;
			default:
				if (this.cur === null) { tuto = null; var el = $('tuto'); if (el) el.hidden = true; return; }
				this.text(TXT.tuto_end);
		}
		if (power <= 0) { tuto = null; this.text(TXT.tuto_energy); }
	};

	// ---------------------------------------------------------------- boucle de jeu (Kube.update)
	var lastTime = 0, regenAcc = 0, safeAcc = 0, chunkAcc = 0;
	function isDown() { for (var i = 0; i < arguments.length; i++) if (keys[arguments[i]]) return true; return false; }

	function update(now) {
		var dtSec = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 1 / 40;
		lastTime = now;
		var tmod = dtSec * FPS, p = player;
		frameCount++;
		fpsVal = Math.round(fpsVal * 0.9 + 0.1 / Math.max(dtSec, 0.001));
		// énergie : une action regagnée toutes les 3 s
		regenAcc += dtSec * 1000;
		while (regenAcc >= REGEN_MS) { regenAcc -= REGEN_MS; if (power < POWER) power = Math.min(POWER, power + BLOCK_POWER); }
		chunkAcc += dtSec;
		if (chunkAcc > 0.5) { chunkAcc = 0; updateChunks(); }
		if (ready && !lock) {
			var speed = 0, move = false, strafe = 0;
			var dragging = drag && drag.active;
			if (isDown('ArrowRight', 'KeyD', 'Numpad6')) { if (dragging) strafe += 0.15; else p.angle += 0.04 * tmod; move = true; }
			if (isDown('ArrowLeft', 'KeyA', 'KeyQ', 'Numpad4')) { if (dragging) strafe -= 0.15; else p.angle -= 0.04 * tmod; move = true; }
			if (isDown('ArrowUp', 'KeyW', 'KeyZ', 'Numpad8')) { speed += 0.15; move = true; p.recalAngleZ = true; }
			else p.pushPower = 0;
			if (isDown('ArrowDown', 'KeyS', 'Numpad2')) { speed -= 0.15; move = true; p.recalAngleZ = true; }
			if (toggled.Escape || toggled.Tab) build = 0;
			if (toggled.KeyU && lastBlock) cancelLastBlock();
			if (toggled.KeyF) fpsShow = !fpsShow;
			p.walking = p.gravity === 0 && isDown('ShiftLeft', 'ShiftRight');
			if (p.swimming || p.walking) { speed *= 0.3; strafe *= 0.3; }
			if (power <= 0 && (speed !== 0 || strafe !== 0)) { warning(TXT.cannot_act); speed = strafe = 0; }
			if (fadeFX) {
				speed = strafe = 0;
				fadeFX.t += tmod * fadeFX.speed / 100;
				if (fadeFX.t > 1) { var done = fadeFX.done; fadeFX = null; done(); }
			}
			var k = Math.ceil(tmod * 10), dt = tmod / k;
			for (var i = 0; i < k; i++) doMove(dt, speed, strafe);
			// point de vue
			var targetZ = p.swimming ? (p.gravity < 0 ? 0.9 : 0.2) : 1.5;
			if (fadeFX) targetZ -= fadeFX.t * fadeFX.dz;
			if (p.viewZ !== targetZ) {
				var pp = Math.pow(p.viewZ < targetZ ? 0.8 : 0.9, tmod);
				p.viewZ = p.viewZ * pp + targetZ * (1 - pp);
				if (Math.abs(p.viewZ - targetZ) < 0.01) p.viewZ = targetZ;
			}
			if (p.recalAngleZ && p.angleZ !== DEF_AZ) {
				p.angleZ -= DEF_AZ;
				p.angleZ *= Math.pow(0.8, tmod);
				if (Math.abs(p.angleZ) < 0.0001) p.angleZ = 0;
				p.angleZ += DEF_AZ;
			}
			// position sûre (pour revenir après une noyade)
			safeAcc += dtSec;
			if (safeAcc > 1 && p.gravity === 0 && !p.swimming && !fadeFX && p.standing > 0 && p.standing !== B.Lava && p.standing !== B.Water) {
				safeAcc = 0;
				S.safe = { x: p.px, y: p.py, z: p.pz };
				saveSoon();
			}
			if (tuto) tuto.update();
			// sélection
			select = fadeFX ? null : pick(!!build);
			if (select) {
				var dx = p.px - select.x, dy = p.py - select.y, dz = p.pz - select.z;
				var ix = Math.floor(p.px), iy = Math.floor(p.py), iz = Math.floor(p.pz);
				if (Math.sqrt(dx * dx + dy * dy + dz * dz) > 6 || select.z === 0 || (select.x === ix && select.y === iy && (select.z === iz || select.z === iz + 1)))
					select = null;
			}
		}
		toggled = {};
		updateSections(ready ? 6 : 30);
		render(now);
		drawUI(now);
		requestAnimationFrame(update);
	}

	function checkReady() {
		if (!player) return;
		var need = wantedChunks(player.px, player.py);
		for (var i = 0; i < need.length; i++) if (!chunks.has(ck(need[i][0], need[i][1]))) return;
		if (S.x == null) findSpawn();
		else { player.px = S.x; player.py = S.y; player.pz = S.z; player.angle = S.a || 0; recallZ(); }
		ready = true;
		lock = false;
		tuto = new Tuto();
		if (tuto.phase > 17) { tuto = null; }
		saveSoon();
	}

	// Première partie : terre ferme la plus proche du centre du monde.
	function findSpawn() {
		var best = null;
		for (var r = 0; r < 200 && !best; r++)
			for (var dx = -r; dx <= r && !best; dx++)
				for (var dy = -r; dy <= r; dy++) {
					if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
					var x = dx, y = dy, c = chunks.get(ck(x >> 8, y >> 8));
					if (!c) continue;
					var a = (x & 255) | ((y & 255) << 8), t = c.top[a], z = c.topz[a];
					if (t && t !== B.Water && t !== B.Lava && z >= 1 && z < 60) { best = { x: x + 0.5, y: y + 0.5, z: z + 1 }; break; }
				}
		if (!best) best = { x: 0.5, y: 0.5, z: 2 };
		player.px = best.x; player.py = best.y; player.pz = best.z;
		recallZ();
		S.safe = { x: player.px, y: player.py, z: player.pz };
		if (!wantedChunks(player.px, player.py).every(function (c) { return chunks.has(ck(c[0], c[1])); })) { ready = false; }
	}

	// ---------------------------------------------------------------- entrées
	function logical(e) {
		var r = $('kin').getBoundingClientRect();
		return { x: (e.clientX - r.left) * LW / r.width, y: (e.clientY - r.top) * LH / r.height };
	}
	function inRect(m, r) { return m.x >= r.x && m.x < r.x + r.w && m.y >= r.y && m.y < r.y + r.h; }
	function onMove(e) {
		var m = logical(e);
		mouse.x = m.x - VX; mouse.y = m.y - VY;
		mouse.inView = mouse.x >= 0 && mouse.x < VIEW_W && mouse.y >= 0 && mouse.y < VIEW_H;
		tip = null;
		for (var i = 0; i < invRects.length; i++) {
			var r = invRects[i];
			if (inRect(m, r) && r.b) { tip = { x: m.x, y: m.y, text: NAMES[r.b - 1] }; break; }
		}
		if (drag) {
			var dx = m.x - drag.x, dy = m.y - drag.y;
			if (!drag.active) {
				drag.active = Math.sqrt(dx * dx + dy * dy) > 10;
				if (drag.active) drag.az = player.angleZ;
			}
			if (drag.active) {
				player.recalAngleZ = false;
				drag.x += dx;
				player.angle += dx / 100;
				drag.dy = (drag.dy || 0) + dy; drag.y = m.y;
				player.angleZ = drag.az - drag.dy / 100;
				var amax = Math.PI / 2.01;
				if (player.angleZ < -amax) player.angleZ = -amax; else if (player.angleZ > amax) player.angleZ = amax;
			}
		}
	}
	function onDown(e) {
		if (e.button !== 0) return;
		var m = logical(e);
		$('kube').focus();
		for (var i = 0; i < invRects.length; i++) {
			var r = invRects[i];
			if (!inRect(m, r)) continue;
			if (r.scroll) invScroll = Math.max(0, invScroll + r.scroll * PAGE);
			else build = r.b;
			e.preventDefault();
			return;
		}
		if (m.x >= VX && m.x < VX + VIEW_W && m.y >= VY && m.y < VY + VIEW_H) {
			drag = { x: m.x, y: m.y, active: false, dy: 0 };
			e.preventDefault();
		}
	}
	function onUp(e) {
		if (!drag) return;
		var old = drag;
		drag = null;
		if (old.active) return;
		click();
	}

	// ---------------------------------------------------------------- démarrage
	function start(fresh) {
		loadSave(fresh);
		power = S.pow;
		player = newPlayer();
		if (S.x != null) { player.px = S.x; player.py = S.y; player.pz = S.z; player.angle = S.a || 0; }
		chunks.clear();
		pendingGen.clear();
		sections.forEach(freeSection);
		sections.clear();
		ready = false; lock = true; build = 0; select = null; lastBlock = null; fadeFX = null; invScroll = 0; mapCenter = null;
		var el = $('tuto'); if (el) { el.hidden = true; el.innerHTML = ''; }
		infos('');
		stats();
		if (worker) worker.terminate();
		worker = new Worker('js/gen-worker.js');
		worker.onmessage = function (e) { onChunk(e.data); };
		worker.onerror = function (e) { console.error('[Kube] générateur', e.message); };
		if (S.x == null) {
			// le centre du monde : régions autour de (0, 0)
			[[-1, -1], [0, -1], [-1, 0], [0, 0]].forEach(function (c) { requestChunk(c[0], c[1]); });
			player.px = 0.5; player.py = 0.5;
		}
		updateChunks();
	}
	window.KubeGame = {
		newWorld: function () { saveNow(); localStorage.removeItem(SAVE_KEY); localStorage.removeItem(PATCH_KEY); start(true); },
		debug: function () { return { secs: Array.from(sections.values()).map(function (s) { return [s.sx, s.sy, s.n[0], s.n[1]]; }), player: player, power: power, S: S, chunks: chunks.size, sections: sections.size, ready: ready, select: select, fps: fpsVal }; }
	};

	function boot() {
		Promise.all([loadImage('img/kubes.png'), loadImage('img/inventaire.png'), loadImage('img/pioche.png'),
			loadImage('img/cadre.png'), loadImage('img/panneau-droit.png')]).then(function (im) {
			IMG.atlas = im[0]; IMG.inv = im[1]; IMG.pick = im[2]; IMG.frame = im[3]; IMG.right = im[4];
			initBlocks(IMG.atlas);
			var glc = $('view');
			glc.width = VIEW_W * 2; glc.height = VIEW_H * 2;
			initGL(glc, IMG.atlas);
			ui = $('ui');
			ui.width = 812 * 2; ui.height = 320 * 2;
			uctx = ui.getContext('2d');
			layout();
			addEventListener('resize', layout);
			addEventListener('kt-plein', layout);
			document.addEventListener('fullscreenchange', layout);
			if (window.ResizeObserver) new ResizeObserver(layout).observe($('kin'));
			var root = $('kube');
			root.addEventListener('mousemove', onMove);
			root.addEventListener('mousedown', onDown);
			window.addEventListener('mouseup', onUp);
			root.addEventListener('contextmenu', function (e) { e.preventDefault(); });
			window.addEventListener('keydown', function (e) {
				if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
				if (!keys[e.code]) toggled[e.code] = true;
				keys[e.code] = true;
				if (e.code === 'Enter' || e.code === 'Home') toggleFullScreen();
				if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault();
			});
			window.addEventListener('keyup', function (e) { keys[e.code] = false; });
			window.addEventListener('blur', function () { keys = {}; });
			window.addEventListener('beforeunload', saveNow);
			document.addEventListener('visibilitychange', function () { if (document.hidden) saveNow(); });
			start(false);
			requestAnimationFrame(update);
		}).catch(function (e) {
			console.error(e);
			$('kube').insertAdjacentHTML('beforeend', '<p class="err">Impossible de lancer Kube : ' + e.message + '</p>');
		});
	}
	// Plein écran (celui du site ou celui de Kube, touche Entrée) : la vue 3D prend toute la place.
	// Hauteur logique 560 : l'inventaire et le panneau droit (320 de haut) gardent une taille lisible.
	function layout() {
		var kube = $('kube');
		FULL = !!(window.KTPlein && window.KTPlein.plein) || document.fullscreenElement === kube;
		document.documentElement.classList.toggle('kube-plein', FULL);
		var glc = $('view');
		if (!FULL) {
			LW = 812; LH = 320; VX = 206; VY = 10; RX = 616; VIEW_W = 400; VIEW_H = 300; UIS = 2;
			if (glc.width !== 800 || glc.height !== 600) { glc.width = 800; glc.height = 600; }
			if (ui.width !== 1624 || ui.height !== 640) { ui.width = 1624; ui.height = 640; }
			return;
		}
		var r = $('kin').getBoundingClientRect();
		if (!r.width || !r.height) return;
		LH = 560; LW = Math.max(600, LH * r.width / r.height);
		VX = 0; VY = 0; VIEW_W = LW; VIEW_H = LH; RX = LW - 196;
		var dpr = Math.min(window.devicePixelRatio || 1, 2);
		// rendu 3D limité à ~ 2560 × 1440 pixels
		var k = Math.min(dpr, Math.sqrt(2560 * 1440 / (r.width * r.height)));
		var gw = Math.round(r.width * k), gh = Math.round(r.height * k);
		if (glc.width !== gw || glc.height !== gh) { glc.width = gw; glc.height = gh; }
		var uw = Math.round(r.width * dpr), uh = Math.round(r.height * dpr);
		if (ui.width !== uw || ui.height !== uh) { ui.width = uw; ui.height = uh; }
		UIS = uw / LW;
	}
	function toggleFullScreen() {
		var el = $('kube');
		if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen();
	}
	boot();
})();
