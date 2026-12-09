// KotionTwin : génération des missions d'Intrusion côté page (même code que le SWF : com/MissionGen.hx).
import MissionGen;

class IntrusionGen {
	static var texts : data.TextXml;
	static var fsNames : data.TextXml;
	static var names : data.TextXml;

	static function init(adult:Bool) {
		fsNames = new data.TextXml(0, haxe.Resource.getString("xml_fsNames_fr"), "xml_fsNames", adult);
		fsNames.fl_underscoreRep = true;
		texts = new data.TextXml(0, haxe.Resource.getString("xml_texts_fr"), "xml_texts", adult);
		texts.fl_autoCaps = true;
		names = new data.TextXml(0, haxe.Resource.getString("xml_names_fr"), "xml_names", adult);
		names.fl_autoCaps = true;
		texts.registerOtherXml(names);
		fsNames.registerOtherXml(names);
	}

	static function setSeed(s:Int) {
		for( t in [fsNames, texts, names] ) {
			var r = new mt.Rand(0);
			r.initSeed(s);
			t.rseed = r;
		}
	}

	// Renvoie { ser : MissionData sérialisée pour le SWF, + champs lisibles }
	static function generate(gl:Int, seed:Int, adult:Bool) : Dynamic {
		init(adult);
		setSeed(seed);
		var mg = new MissionGen(texts, fsNames, names);
		var m = mg.generate(gl, seed);
		return {
			ser : haxe.Serializer.run(m),
			seed : m._seed, corp : m._corp, color : m._color, short : m._short, details : m._details,
			prime : m._prime, bonus : m._bonus, xp : m._xp, gl : m._gl,
			type : Type.enumConstructor(m._type), tutorial : MissionGen.isTutorial(m),
			time : MissionGen.getTime(m, false),
		};
	}

	static function main() {
		var o : Dynamic = {
			generate : generate,
			getGameLevel : MissionGen.getGameLevel,
			getXp : MissionGen.getXp,
			getPrime : MissionGen.getPrime,
			getMaxTries : MissionGen.getMaxTries,
			getPrimeByLevel : function(gl) { return MissionGen.getPrimeByLevel(gl); },
		};
		untyped js.Lib.window.KtIntrusionGen = o;
	}
}
