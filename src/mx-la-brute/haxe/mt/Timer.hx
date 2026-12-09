package mt;

class Timer {
	public static var wantedFPS = 40;
	public static var maxDeltaTime = 0.5;
	public static var oldTime : Float = flash.Lib.getTimer();
	public static var tmod_factor = 0.95;
	public static var calc_tmod : Float = 1;
	public static var tmod : Float = 1;
	public static var deltaT : Float = 1;
	public static function update() {
		var t : Float = flash.Lib.getTimer();
		deltaT = (t - oldTime) / 1000.0;
		oldTime = t;
		if( deltaT < maxDeltaTime )
			calc_tmod = calc_tmod * tmod_factor + (1 - tmod_factor) * deltaT * wantedFPS;
		else
			deltaT = 1 / wantedFPS;
		tmod = calc_tmod;
	}
	public static function fps() : Float { return wantedFPS / tmod; }
}
