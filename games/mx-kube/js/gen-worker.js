// Kube (KotionTwin) : génération des régions du monde dans un Worker.
// gen.js = Generator.hx et World.hx d'origine (client Flash de Kube) compilés en JavaScript avec Haxe 2.07.
self.window = self; self.document = {}; self.navigator = self.navigator || { userAgent: '' };
importScripts('gen.js');
self.onmessage = function (e) {
	var m = e.data;
	var t0 = Date.now();
	var data = self.KubeGen.generate(m.seed, m.mx, m.my);
	self.postMessage({ mx: m.mx, my: m.my, seed: m.seed, data: data, ms: Date.now() - t0 }, [data.buffer]);
};
