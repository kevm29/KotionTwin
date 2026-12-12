/* Plein écran des jeux HTML (pages dans l'iframe de play.html).
 *
 * Quand le joueur passe le lecteur de play.html en plein écran, l'iframe occupe tout l'écran si l'entrée
 * du jeu a « fill: true » (data/games.json). Ce script, chargé par la page du jeu, le détecte et :
 *  - met la classe kt-plein sur <html> et envoie l'évènement « kt-plein » (detail : { plein, zoom }) ;
 *  - si la balise <script> a data-largeur (largeur de la page d'origine, en px) et data-hauteur
 *    (hauteur à faire tenir à l'écran), agrandit la page avec CSS zoom pour remplir l'écran.
 *    Les lecteurs Ruffle sont « dézoomés » et étirés à la taille de leur cadre : ils dessinent ainsi
 *    à la vraie résolution de l'écran et les clics tombent au bon endroit (Firefox et Chromium).
 *
 * window.KTPlein = { plein, zoom, actif() } ; KTPlein.zoom sert à convertir les coordonnées de souris
 * (clientX, pageX) en px CSS de la page : x / KTPlein.zoom.
 */
(function () {
	var me = document.currentScript;
	var DW = me && +me.dataset.largeur || 0, DH = me && +me.dataset.hauteur || 0;
	var html = document.documentElement;
	var KT = window.KTPlein = { plein: false, zoom: 1, actif: actif };

	var css = document.createElement('style');
	css.textContent =
		'html.kt-plein-zoom ruffle-player, html.kt-plein-zoom ruffle-object, html.kt-plein-zoom ruffle-embed {' +
		' zoom: var(--kt-dezoom, 1) !important; width: 100% !important; height: 100% !important; }';
	(document.head || html).appendChild(css);

	// plein écran du site (lecteur de play.html, vrai ou « pseudo » sur iPhone) ou de la page elle-même
	function actif() {
		if (document.fullscreenElement) return true;
		try {
			var f = window.frameElement, pd = window.parent !== window && window.parent.document;
			if (!f || !pd) return false;
			var fe = pd.fullscreenElement;
			return !!(fe && fe.contains(f)) || !!f.closest('.pseudo-full');
		} catch (e) { return false; } // page d'une autre origine
	}

	var last = '';
	function maj() {
		var plein = actif(), z = 1;
		if (plein && DW) {
			z = Math.min(innerWidth / DW, DH ? innerHeight / DH : Infinity);
			z = Math.max(1, Math.round(z * 100) / 100);
		}
		var cle = plein + ':' + z;
		if (cle === last) return;
		last = cle;
		KT.plein = plein; KT.zoom = z;
		html.classList.toggle('kt-plein', plein);
		html.classList.toggle('kt-plein-zoom', z !== 1);
		html.style.zoom = z !== 1 ? String(z) : '';
		html.style.setProperty('--kt-dezoom', String(1 / z));
		window.dispatchEvent(new CustomEvent('kt-plein', { detail: { plein: plein, zoom: z } }));
	}

	addEventListener('resize', maj);
	document.addEventListener('fullscreenchange', maj);
	try { if (window.parent !== window) window.parent.document.addEventListener('fullscreenchange', function () { setTimeout(maj, 50); }); } catch (e) { /* autre origine */ }
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', maj); else maj();
})();
