import Protocol;
import Quest;

// Gabarits templo du site (mini/*.mtt) absents de l'archive : refaits ici, en HTML simple,
// avec les données que leur passait Solver.template().
class KtTpl {
	static inline function money(n:Dynamic) {
		return "<strong>" + n + "</strong> {money}";
	}

	static function list(l:Dynamic) : Array<Dynamic> {
		if (l == null) return [];
		if (Std.is(l, Array)) return l;
		return Lambda.array(l);
	}

	public static function render(file:String, data:Dynamic, hotel:_Hotel, solver:Solver):String {
		var d : Dynamic = data;
		var h = new StringBuf();
		switch(file) {
			case "mini/quest.mtt" :
				var q : _Quest = d.q;
				h.add("<div class='quest'><div class='qhead'>Mission en cours <span class='qcount'>" + d.done + " / " + d.total + "</span></div>");
				h.add("<p class='qdesc'>" + q._desc + "</p><ul class='qgoals'>");
				for (o in list(d.todoList))
					h.add("<li class='todo'>" + o.name + (o.total > 1 ? " (" + o.done + "/" + o.total + ")" : "") + "</li>");
				for (o in list(d.doneList))
					h.add("<li class='done'>" + o.name + "</li>");
				h.add("</ul>");
				var qman : QuestManager = untyped solver.qman;
				var rw = qman == null ? "" : qman.getRewardText(hotel);
				if (rw != "")
					h.add("<div class='qreward'>Récompense : " + StringTools.replace(StringTools.replace(rw, " . ", ""), "\n", ", ") + "</div>");
				h.add("</div>");

			case "mini/research.mtt" :
				h.add("<h2>Point de recherche !</h2><p>Vous avez obtenu votre premier <strong>point de recherche</strong>. ");
				h.add("Dépensez-le dans l'onglet <strong>Recherche</strong> (à côté de l'hôtel) pour débloquer une spécialité.</p>");

			case "mini/clientInfos.mtt" :
				var c : _Client = d.client;
				h.add("<h2>" + c._name + "</h2>");
				if (c._job != null) h.add("<p class='ambiant'>" + c._job + "</p>");
				h.add("<p>Satisfaction : <strong>" + d.happyness + " / 10</strong></p>");
				h.add("<p>" + d.mrule + "</p>");
				h.add("<p>Départ prévu : " + d.leaveText + ".</p>");
				h.add("<p>Rapportera cette nuit : " + money(d.gain) + ".</p>");
				if (d.servMin != null) h.add("<p>Demande de service en attente : encore <strong>" + d.servMin + " min</strong>.</p>");
				if (d.nextServ != null) h.add("<p>Prochaine demande de service vers <strong>" + d.nextServ + "</strong>.</p>");

			case "mini/week.mtt" :
				h.add("<h2>Fin de semaine (" + d.date1 + " – " + d.date2 + ")</h2>");
				if (!d.active)
					h.add("<p>Votre hôtel n'a pas eu d'activité cette semaine : <strong>pas de taxe</strong> à payer.</p>");
				else if (d.success)
					h.add("<p>Le Consortium a prélevé la taxe hebdomadaire de " + money(d.tax) + ". Votre hôtel passe au <strong>niveau supérieur</strong> !</p>");
				else
					h.add("<p class='bad'>Vous n'aviez pas les " + money(d.tax) + " de la taxe hebdomadaire : votre hôtel reste au niveau " + d.level + ".</p>");
				if (d.help > 0)
					h.add("<p>Le Consortium vous accorde une aide de " + money(d.help) + " pour repartir.</p>");
				h.add("<p>Caisse : " + money(d.before) + " → " + money(d.after) + "</p>");

			case "mini/levelUp.mtt" :
				h.add("<h2>Niveau " + d.level + " !</h2><p>Votre hôtel gagne <strong>" + d.fame + "</strong> {fame} de prestige.</p>");
				var rooms = list(d.unlockedRooms);
				if (rooms.length > 0) {
					h.add("<p>Nouvelles pièces disponibles :</p><ul>");
					for (r in rooms) h.add("<li><strong>" + r._name + "</strong></li>");
					h.add("</ul>");
				}

			case "mini/welcomeBack.mtt" :
				h.add("<h2>Bon retour !</h2><p>Pendant votre longue absence, le personnel a tout remis en état et le Consortium vous offre " + money(d.money) + " pour relancer l'hôtel.</p>");

			case "mini/midnight.mtt" :
				h.add("<h2>Nuit du " + d.date1 + " au " + d.date2 + "</h2><table class='night'>");
				for (r in list(d.results))
					h.add("<tr><td>" + r.name + "</td><td>" + r.happyness + " / 10</td><td class='" + (r.gain >= 0 ? "good" : "bad") + "'>" + (r.gain > 0 ? "+" : "") + r.gain + " {money}</td></tr>");
				h.add("</table><p>Total : <strong>" + (d.gain > 0 ? "+" : "") + d.gain + "</strong> {money}</p>");

			default :
				h.add("<p>" + file + "</p>");
		}
		return h.toString();
	}
}
