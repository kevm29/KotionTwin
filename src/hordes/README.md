# Hordes, portage solo

Hordes (Motion Twin, 2008) était un jeu serveur : 40 joueurs dans une ville, une attaque de zombies chaque nuit
à minuit. L'archive [WebGamesArchives/Hordes](https://github.com/motion-twin/WebGamesArchives/tree/main/Hordes)
contient la logique serveur (Haxe/neko, environ 27 000 lignes), les données XML et le tableur des chantiers,
mais **ni les gabarits HTML du site ni les icônes des objets**. Ce dossier documente le portage en JavaScript,
jouable seul dans le navigateur, avec 39 citoyens simulés.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `games/hordes/js/engine.js` | Moteur sans DOM : état JSON, actions, nuit, citoyens simulés. |
| `games/hordes/js/ui.js` | Interface (ville, Outre-Monde, banque, chantiers, maison, gazette), sauvegarde locale, score. |
| `games/hordes/js/fiche.js` | Fiche complète d'un objet (`Hordes.itemInfo` : rôle, puissance d'arme, combinaisons, effets, chantiers) et catégories des filtres de la banque (`Hordes.itemCats`, `Hordes.itemInCat`). Un objet piégé (`Fake`) se présente comme l'objet normal. Chargé juste avant `ui.js`. |
| `games/hordes/js/chantiers.js` | Chantiers de veille, Scanner, Carte améliorée (chargé juste avant `fiche.js`). |
| `games/hordes/js/registre.js` | Registre de la banque : prises et dépôts signés (banque et puits), résumé des nuits, vol à la banque non signé (`s.registre`), affiché sous la banque. |
| `games/hordes/js/modes.js` | Modes de jeu choisis au lancement : Région non éloignée, Région éloignée, Pandémonium. |
| `games/hordes/data.js` | Données générées (objets, listes de fouille, ruines, chantiers, attaques, textes d'origine). |
| `games/hordes/img/` | Icônes et fonds d'écran copiés depuis MyHordes (CC BY-NC-SA 4.0). |
| `tools/hordes_data.py` | Génère `data.js` et `img/` depuis l'archive et le dépôt MyHordes. |
| `src/hordes/sim.js` | Simulation sans interface pour équilibrer le moteur. |
| `games/hordes/js/ia.js` | IA « stratège » des citoyens simulés (référence d'équilibrage ; dans le jeu, seulement pour les petites villes). |
| `games/hordes/js/petiteville.js` | Petites villes de 3 à 10 habitants (préparation d'une ville de 3 à 5 joueurs) : toute l'économie mise à l'échelle. |
| `src/hordes/petite-ville.js` | Mesure et réglage des petites villes par simulation (`mesure`, `leviers`, `regle`). |
| `games/hordes/js/desert.js`, `js/desert-ui.js`, `desert.css` | Module du désert : camping, ruines explorables, héros, escorte, marqueurs (voir plus bas). |
| `games/hordes/desert-data.js`, `tools/hordes_desert_data.py` | Données du module du désert (constantes, textes, contenu des ruines) et décors MyHordes des ruines. |
| `games/hordes/js/attaque.js`, `attaque.css`, `swf/attack.swf` | Animation de l'attaque de minuit : film Flash d'origine joué par Ruffle avant la Gazette (voir plus bas, `tools/hordes_attack_swf.py`). |

## Ajouter un module (API d'extension)

Plusieurs chantiers avancent en parallèle : une règle nouvelle va dans son propre fichier `games/hordes/js/<module>.js`,
chargé dans `index.html` **entre** `engine.js` et `ui.js`. Le moteur et l'interface n'ont alors pas à être modifiés.

**Moteur**
- `Hordes.on(nom, fn)` branche une fonction. `fire` appelle toutes les fonctions et renvoie la dernière valeur non `undefined` ;
  `reduce` fait passer une valeur par chaque fonction `fn(valeur, s, …)` (renvoyer `undefined` la laisse inchangée).
- `fire` : `newGame(s)`, `beforeAction(s, action, args)` (renvoyer `Hordes._.no('…')` annule l'action),
  `afterAction(s, action, args, res)`, `useItem(s, { li, idx, list, it, d, outside })` (renvoyer un résultat remplace l'usage normal),
  `finishBuilding(s, b)`, `outsideNight(s, news)` (renvoyer `true` sauve le joueur resté dehors), `citizensDay(s, news)`,
  `nightStart(s, news, attackLog)`, `cityAttack(s, attackLog, { zombies, def, door })` (juste après les défenses de la ville,
  avant les veilleurs), `destroyBuilding(s, clé)` (chantier détruit en Pandémonium), `afterAttack(s, news, { zombies, def, deads })`,
  `newDay(s, news)`.
- Personnage par personnage (en multijoueur, appelés pour chaque joueur avec `s.me` = son personnage) : `newPlayer(s, opts, place)`
  à la création, `nightStartMe(s, news)` après `nightStart`, `newDayMe(s, news)` juste avant `newDay`. Ce qui touche `s.me`
  dans la nuit va dans ces crochets ; `nightStart`, `afterAttack` et `newDay` ne doivent toucher que la ville.
  `Hordes._.humans(s)`, `isHuman(s, c)`, `withMe(s, p, fn)` et `eachHuman(s, fn)` servent à parcourir les joueurs.
- `reduce` : `guardWeaponDef(def, s, clé)`, `watchQuality`, `maxPA`, `control`, `bagCapacity`, `chestCapacity`, `gatherChance`, `homeDef`, `buildingDef(def, s, clé)`,
  `cityDefense`, `buildCost(pa, s, b)`, `attackZombies(z, s, jour)`, `terrorChance`, `guardStatus(liste, s)`,
  `mapParams({ w, radius, buildings, buildMinLevel, fountainMinLevel, iter }, s)`, `minZombiesOnMap`, `overflowChance`,
  `exploreEmpty(probaEmpty, s)`, `guardInfo(info, s, citoyen)`, `citizensPA(pa, s, news)`, `repairRatio`,
  `searchTime(minutes, s)` (durée d'une fouille), `clockFrozen(arrêtée, s)` (horloge en temps réel, voir plus bas).
- `Hordes.mode(s)` renvoie le mode de la partie : `{ key: 'rne'|'re'|'pande', name, far, hardcore, big }`.
  Les dégâts d'un chantier sont dans `s.town.dmg[clé]` (vie max = PA du chantier, 250 pour le Réacteur).
- `Hordes.A` reçoit les nouvelles actions (appelées par `Hordes.act(s, 'nom', …)`) ; `Hordes._` donne les outils internes
  (aléatoire, banque, journal, `ok`/`no`, `killMe`, `T`…).

**Interface** : `Hordes.onUI(zone, fn)`, où `fn` renvoie du HTML (ou rien).
- Zones : `side`, `pills` (bandeau), `townMain`, `townBank`, `townBuild`, `buildRow`, `townHome`, `outside`, `screen` (remplace la vue),
  `start` (écran de départ, reçoit la sauvegarde ou `null`), `over` (écran de mort).
- `endWarn(s, warn)` modifie la liste des avertissements affichés avant « Attendre minuit ».
- `tabs` : `fn(s)` renvoie `{ id, label, render() }` ; un `id` existant remplace l'onglet, sinon il s'ajoute avant la Gazette.
- `itemMenu(s, it, where, idx, acts)` ajoute des actions d'objet ; `keys(s, e, run)` et `click(bouton, dataset, s, run)` renvoient
  `true` s'ils ont géré l'évènement. Un bouton `data-act="nom" data-args='[…]'` appelle directement `Hordes.act`.

## Tutoriel

« Lancer le tutoriel » (écran de départ, `js/tutoriel.js`) crée une ville d'entraînement en Région non éloignée, 24 h = 5 min,
avec un guide pas à pas pendant la première journée (puits, sac, banque, chantiers, maison, défense, portes, Outre-Monde,
fouille en fond, répit, ruines sans oxygène, retour, dépôt, boire, minuit, jeu en ligne). Les étapes sont dans `STEPS` :
`until(s)` valide une étape d'après l'état de la partie (on peut prendre de l'avance), sans `until` il y a un bouton « Suivant ».
L'horloge ne tourne que pendant les étapes marquées `clock` (crochet `clockFrozen`). L'état du guide est dans `s.tuto`,
la partie ne va jamais au classement (`s.scoreSent`) et la partie solo en cours est mise de côté puis rendue à la fin.

## Horloge en temps réel

Réglage au lancement de la partie (`js/horloge.js`, écran de départ) : **24 h de jeu = 5 minutes réelles** par défaut, ou 2, 3, 10, 20, 30, 60 min,
ou « Classique » (l'heure n'avance qu'avec les actions, comme avant). `Hordes.newGame({ jour: 5 })` range le réglage dans `s.horloge.jour`.

- **Une seule unité** : toutes les durées du moteur sont en minutes de jeu (`MOVE_TIME` 10, `KNOCK_TIME` 10, fouille
  `GatherTime` 120 ou `GatherTimeShort` 90 pour le fouineur, Portail à 23h40, retour des citoyens `c.back`, Piston verrou...).
  `Hordes.temps.realMs(s, minutes)` est la seule conversion vers le temps réel. À 5 min par jour : fouille 25 s, un pas 2 s.
- **Le temps passe** avec l'action `tick` (minutes de jeu écoulées), que `ui.js` appelle au fil des secondes réelles. L'horloge s'arrête quand
  l'onglet est caché, quand une fenêtre est ouverte (Gazette, confirmation), pendant l'animation de l'attaque et dans une ruine.
- **Action qui dure** (fouille, pas, coups à la porte) : `wait()` met le joueur en attente (`s.me.busy = { a, args, t0, until, label }`) ; l'action
  reprend quand l'horloge atteint `until` (`afterAction` n'est émis qu'à ce moment-là). Un pas ou des coups à la porte bloquent les autres actions
  jusqu'au bout. **La fouille tourne en fond**, comme à l'origine : on peut boire, manger, utiliser un objet ou se battre sur la case pendant
  qu'elle avance ; un pas (ou entrer dans une ruine, se cacher) l'arrête, comme `cancel` (le temps passé est perdu).
- **Répit sans minuterie** (choix de Kevin, à la place des 30 min) : en arrivant sur une case où les zombies dépassent votre contrôle, vous avez
  droit à **une seule action** (repartir, utiliser un objet...). Ensuite la case est perdue : il faut fuir ou tuer assez de zombies.
  Vaut aussi en temps classique. `s.me.grace = { x, y, spent }`, `Hordes._.graceActive(s)`.
- **Minuit, c'est minuit** (choix de Kevin) : quand l'horloge l'atteint, l'attaque part sans attendre personne. « Attendre minuit » saute la fin de journée.
- **Pour le multijoueur** (décidé le 08/12) : un joueur déconnecté est remplacé par une IA ; s'il revient avec le même code de partie, il reprend
  son personnage au jour suivant. Comme l'attaque ne retient personne, l'horloge d'une partie à plusieurs devra suivre l'heure réelle du serveur
  (début de la journée + temps écoulé), sans les pauses du solo (onglet caché, fenêtre ouverte). Le pas de 2 s est validé.
- **Déterminisme** : sans `s.horloge` (simulateur, tests, anciennes sauvegardes), une action qui dure fait sauter l'heure d'un coup, comme avant.
  En temps réel, le résultat d'une action ne dépend pas de l'instant réel : même graine, mêmes résultats (`node src/hordes/test-horloge.js`).

## Interface : carte, chantiers, registre, mobile

- **Onglet Carte** (ville) : la carte de l'Outre-Monde en lecture seule (zombies vus au dernier passage), avec la liste des bâtiments repérés
  et leur distance. Dehors, la même grille (`mapGrid(true)` dans `ui.js`) reste interactive.
- **Filtres des chantiers** : Tous (arbre des chantiers), Constructibles maintenant (ressources en banque ou chantier lancé), En cours, Construits.
- **Registre de la banque** (`js/registre.js`) : le module compare la banque et le puits avant et après chaque action (`beforeAction` / `afterAction`).
  Ce qui change pendant une action est signé « Vous », ce qui change pendant la nuit est résumé (« Nuit du jour N »). Le vol à la banque
  (`robBank`) n'est pas signé, comme `CityActions.doTakeFromCity` à l'origine.
- **Mobile** (760 px et moins) : le sac à dos passe en haut de l'écran et reste visible en défilant ; le journal reste en bas.

## Vie sociale (`js/social.js`)

Les règles multijoueur sont adaptées avec les 39 citoyens simulés, au plus près du code d'origine :

- **Vols chez les voisins** (`ToolActions.doBorrow`, `User.canBeStolen`) : un vol par jour, seulement chez un citoyen parti en expédition
  (ils partent à l'aube et rentrent entre 19 h et 21 h 30) ou mort, et dont la maison n'est pas protégée (Maison clôturée ou mieux,
  chaîne et cadenas, chien, chaîne hi-fi défensive). 50 % d'être repéré ; un paillasson piégé blesse, ou tue un voleur déjà blessé.
- **Vol à la banque** (`Map.canRobBank`) : en Régions éloignées seulement, à partir de 20 h (approximation de la « nuit »), 40 % de rester anonyme.
- **Plaintes** (`CityActions.doComplaint`) : 4 par jour, une par suspect, 11 motifs d'origine, 2 points pour un héros si la Dictature des héros
  est construite. À 8 plaintes : pendaison si la ville a une Potence (détruite au passage), sinon Cage à viande (+40 défense, +60 pour un héros),
  sinon bannissement. Un banni peut encore être exécuté à 6 plaintes si la ville construit la Potence ou la Cage.
  Les citoyens portent plainte contre vous si un vol est repéré (la victime et des témoins, sur quelques nuits), si vous prenez souvent
  de l'eau à la banque, ou si vous ne faites rien pour la ville plusieurs jours de suite. Quelques citoyens simulés pillent la banque
  et finissent bannis ou pendus.
- **Bannissement** (`User.cityBan`, `getBanItems`) : la ville confisque les objets critiques et de défense ; le banni ne peut plus prendre à la banque,
  ouvrir les portes, recommander un chantier, voter ni prendre plus que sa ration au puits. Le Bureau des esclavagistes lui fait gagner
  50 % de PA en plus sur les chantiers. Le **chaos** (10 survivants ou moins après le jour 3) et l'**Autel de la rédemption** lèvent les bannissements.
  `s.me.banned` est le booléen lu par les autres modules.
- **Élections** (`Map.doElections`, `Cron`) : un rôle vacant est annoncé une nuit, élu la nuit suivante. Votre voix compte, environ un citoyen sur trois
  vote (les héros attirent les voix), les candidats sont complétés jusqu'à six et les abstentions réparties au hasard. Le guide de l'Outre-Monde
  a +1 de contrôle dehors ; l'élu reçoit `guide` ou `shaman` à `true` (les pouvoirs du chaman sont dans le module personnage).
- **Distinctions et points d'âme** : `Hordes.gain(s, 'r_xxx', n)` ; à la mort, points d'âme = 1 + 2 + … + jours survécus (`Cadaver.getSurvivalPoints`),
  cumulés avec les distinctions dans `localStorage` (`kotiontwin:hordes:ames`), affichés sur l'écran de départ. Noms et icônes des distinctions :
  MyHordes (CC BY-NC-SA 4.0).

## Module du désert

Régénérer ses données : `python3 -I tools/hordes_desert_data.py WebGamesArchives/Hordes myhordes games/hordes` (textes cités par `TD("Id")`
dans `js/desert*.js`, décors des ruines réduits en JPEG avec Pillow).

- **Camping** (`doSettleCamp`, `doLeaveCamp`, `doUpgradeDefense`, `doPutOutsideDef`, `User.getCampingChance`, `Zone.getDefense`,
  `Cron.updateCamps`) : se cacher ou creuser une tombe (+8 %, 1 PA), aménager la planque (+5, 1 PA) ou y poser un objet de défense
  (+9, 1 PA), plafond 50, −15 chaque nuit. Chances : 80/60/35/15/0 puis négatives selon les nuits déjà passées dehors, défense du
  bâtiment (10 par défaut, −25 en rase campagne), +15 bâtiment enseveli, +5 par objet `CampBonus`, −7 par zombie (−3 camouflé),
  +10 la nuit (après 20 h), distance de la ville, Phare +25, ville dévastée −50, plafond 90 % (100 % pour l'ermite).
  Pas de camping en Région Non Éloignée (`Hordes.mode`), barème Pandémonium. Un campeur survivant a +10 % aux fouilles le lendemain
  et un bâtiment déterré donne un plan une fois par partie. Une fois caché, on ne peut plus rien faire sauf quitter sa planque.
- **Ruines explorables** (`MapGenerator.addExploBuildings`, `db.Explo.generateExplo`, `tools.MazeGenerator`, `tools.ExploMaze`,
  `handler.ExploActions`) : bunker, hôtel ou hôpital à 5 km ou plus (une 2e ruine en Pandémonium), labyrinthe 15 × 15 avec 10 pièces,
  portes verrouillées et clés, plans propres à chaque ruine, zombies (+5 par jour à partir du jour 3). **Pas d'oxygène**
  (choix de Kevin, 08/12 : converti par l'horloge en temps réel, il durerait une seconde) ; l'horloge s'arrête dans la ruine. Se faufiler
  entre les zombies est gratuit, le technicien prend l'empreinte d'une serrure, chaque pièce se fouille une fois par jour (55 %), une visite par jour.
  **Correction** : le code d'origine plaçait la clé à percussion devant une porte à décapsuleur et inversement ; ici, la bonne clé.
- **Héros** (métiers autres qu'habitant) : retour héroïque (11 km max), coup de poing (2 zombies), trouvaille (liste `_HERO LUCK`),
  sauvetage depuis la ville (2 km) ; chacun une fois par partie, un seul par jour.
- **Escorte** : jusqu'à 4 citoyens suivent le joueur et ajoutent chacun 2 au contrôle de zone (0 s'ils sont terrorisés).
- **Marqueurs de zone** (`doSetInfoTag`), **flair** de l'éclaireur (estimation des zombies voisins, précision liée à `zone.scout`)
  et du fouineur (zones voisines épuisées ou non).
- **Bannis** (`s.me.banned`, posé par le module social) : cacher tout son sac dans le sable (2 PA), fouiller les ordures devant les
  portes (1 PA, 3 fois par jour, liste `_GARBAGES`).
- **Inventé pour le solo** : les citoyens simulés ne sont pas sur la carte ; à partir du jour 2, certains restent bloqués dans le désert
  (« Appel à l'aide » sur la carte) et meurent à minuit si personne ne les escorte jusqu'en ville ou ne les sauve.

## Régénérer les données

```sh
git clone --filter=blob:none --sparse https://github.com/motion-twin/WebGamesArchives && (cd WebGamesArchives && git sparse-checkout set Hordes)
git clone --filter=blob:none --sparse https://gitlab.com/eternaltwin/myhordes/myhordes && (cd myhordes && git sparse-checkout set assets/img packages/myhordes-fixtures)
python3 tools/hordes_data.py WebGamesArchives/Hordes myhordes games/hordes
node src/hordes/sim.js 100 actif tous   # durée de vie d'une ville avec un joueur basique, dans les trois modes
```

Les textes d'origine (`xml/fr/locale.xml`) ne sont exportés que s'ils sont appelés dans `js/*.js` par `T("Id")` :
relancer le script après avoir ajouté un texte.

## Ce qui vient du code d'origine

- **Force de l'attaque** : `Horde.getTotalAttackForMap` (table « Attaques » du tableur, majorations aléatoires des jours 2 à 8).
- **Estimation de la tour de guet** : `Horde.getTotalAttackTowerEst`.
- **Défense de la ville** : `Map.getCityDefense` (base 10, chantiers, objets de défense en banque, 40 % des défenses des maisons, 5 par gardien).
- **Résolution de l'attaque** : `HordeAttack.resolve` (zombies répartis entre les maisons : `jour × max(1, jour/10)` par maison
  en moyenne sur au moins 15 maisons, 15 % de citoyens épargnés jusqu'au jour 5, mort si les zombies dépassent la défense de la maison).
- **Carte** : `MapGenerator` (ville à au moins 4 cases du bord, 7 bâtiments tirés selon leur distance, 50 % ensevelis) et
  `Cron.zombieFountainsInAction` (propagation quotidienne des zombies).
- **Fouille** : `OutsideActions.startGather` et `Zone.getRandomRessource` (60 % de chances, +20 % pour le fouineur, 2 h ou 1 h 30,
  liste `drop_list.xml`, zone épuisée → 35 %), bâtiments avec leur propre liste (`outside_buildings.xml`).
- **Objets** : `ToolActions` (boire, manger, drogues, boîtes et ouvre-boîtes, assemblages, armes avec usure, plans de chantier).
- **Veilleurs** : `CityActions.doGuardCity`, `User.getGuardianStats`, `data/Guardians.hx` et `veilleurs.ods` (Chemin de ronde
  obligatoire, défense de base 10 + métier + états + armes du sac, risque de mort 5 % + 5 % par nuit déjà veillée, blessure ou
  terreur, usure des armes après la veille, textes du journal d'origine).
- **Portes** : un citoyen resté dehors à minuit meurt, même devant les portes. Portail : les portes se verrouillent à 23 h 40.
- **Maison** : `home_upgrades.xml`. **Chantiers** : feuille « Chantiers » de `chantiers.ods` (PA, défense, ressources, parent, rareté du plan).

## Modes de jeu (`js/modes.js`)

Choisis sur l'écran de départ, comme les trois sortes de villes de Hordes (`Map.isFar`, `isBig`, `isHardcore`).

- **Région non éloignée** : carte de 12 + aléa(3) cases, 7 bâtiments à 3 km ou plus, Portail, Atelier et Tour de guet déjà construits,
  Scrutateur débloqué (`Map.initBuildings`). Les parties commencées avant l'ajout des modes gardent leur carte de 13 cases sans chantier offert.
- **Région éloignée** : carte de 25 + aléa(3) cases, ville à 6 cases du bord au moins, 20 bâtiments à toutes distances, fontaines à
  zombies jusqu'aux portes, remplissage à 50 zombies × jour / 2 (`MapGenerator`, `Cron`). De 19 h à minuit, fouille −20 % (−5 % avec une
  lampe ou une torche posée dans la zone), zone épuisée et bâtiments −10 % (`User.getGatherChance`, `OutsideActions`).
- **Pandémonium** : région éloignée avec l'eau du puits × 0,66 (`Map.hx`), veilles plus risquées (blessure ou terreur 25 % + 10 % par nuit
  déjà veillée, `User.getGuardianStats`), et à chaque attaque (`HordeAttack.resolve`) :
  - dégâts sur les chantiers : zombies arrêtés par les défenses ÷ 5, répartis au hasard entre les chantiers cassables (pas les chantiers
    d'eau, les merveilles, le Chemin de ronde…, colonne `isUnbreakable` du tableur), 70 % de la vie au plus par nuit ; défense réduite
    en proportion, chantier détruit à zéro (à reconstruire, ressources comprises) ;
  - objets de défense détruits en banque : (zombies − défense des chantiers) ÷ 50, 20 au plus.
  - Réparation (`CityActions.doRepairBuilding`) : 1 PA répare 2 points, depuis l'onglet Chantiers. Les citoyens simulés réparent
    d'abord les chantiers abîmés, les plus défensifs en premier.
- Règles des autres systèmes liées au mode, à brancher par leurs modules avec `Hordes.mode(s)` : camping, ruines explorables
  (deuxième ruine en Pandémonium), infection, goules, âmes, agression, vol en banque.
- Pas repris : estimation gratuite de la tour en RNE (`estimCount`), plans posés au sol au départ, récompenses et classements par mode.

- **Difficulté par mode** (ajout solo) : l'original ne change pas l'attaque selon le type de ville. Ici, la Région non éloignée
  reprend le drapeau d'origine `smoothAttack` (attaque × 0,75, pas d'attaque « en avance » avant J8) et le Pandémonium `bigAttack`
  (× 1,25). Les expéditions des citoyens simulés rapportent × 1,25 / × 1 / × 0,65 objets, avec un risque de mort × 0,7 / × 1,2 / × 2,5
  (RNE / RE / Pandémonium). Réglages dans `DIFF` de `js/modes.js`.

`node src/hordes/sim.js 100 actif tous` simule 100 parties par mode avec tous les modules (sans l'interface) et donne la moyenne,
l'écart-type, les quartiles et la répartition des jours de mort. Au 07/12 : RNE 12,7 jours (J9 à J16), RE 10,8 (J8 à J14),
Pandémonium 8,7 (J6 à J11) ; avant le réglage : 9,7 / 9,8 / 9,8, toujours entre J8 et J12.

### IA « stratège » : jusqu'où peut aller une ville de 40 citoyens bien joués (`js/ia.js`)

Référence d'équilibrage avant le multijoueur. `node src/hordes/sim.js 200 stratege tous` fait jouer les 40 citoyens (vous compris)
par une IA. **Les règles ne changent pas** : effort de chaque citoyen (profil et ambiance de la ville), rendement et risque des
expéditions, PA mis dans les chantiers, attaque, maisons et veilles restent ceux du moteur. Seules les décisions sont remplacées,
par des crochets de `simulateCitizens` (`Hordes.AI[s.ia]` : `plan`, `drink`, `building`, `watch`, `spare`, `dayStart`) actifs
seulement si la partie est lancée avec `newGame({ ia: 'stratege' })`. Sans cela, le jeu et `actif` gardent le comportement d'origine.

- **Expéditions** : beaucoup de monde les premiers jours (quand le risque de mort est faible), fouineurs, éclaireurs et citoyens les plus
  motivés d'abord, puis seulement sous un seuil de risque. Une mort coûte cher : un citoyen de moins, un zombie de plus, et une âme
  qui finit torturée (+4 % d'attaque chacune) s'il y a un chaman.
- **Chantiers** : la défense réellement gagnée est mesurée avec `cityDefense` (évolutions, Fixations, Supports, Quartiers circulaires
  compris), plus la valeur des chantiers utiles (Atelier, Tour, Chemin de ronde, eau, enfants débloqués), divisée par le coût en PA
  et en ressources pondérées par leur rareté. Un chantier qui défend moins que des remparts de fortune pour les mêmes PA est écarté.
  Défenses temporaires seulement quand l'estimation de la tour dépasse la défense.
- **Eau** : réserve comptée en jours ; chantiers d'eau et évolution de la Pompe en tête quand elle ne tiendra pas, et rationnement
  (un jour sur deux pour ceux qui restent en ville : on meurt au 3e jour sans boire, la soif ne gêne que les expéditions).
- **Atelier** : boîtes ouvertes (avec l'outil requis présent en banque), paquets de ressources déballés, béton coulé (1 ration),
  ferraille abîmée et caisses de matériel transformées (3 PA) quand la ville manque du résultat.
- **Veilles** : seulement quand le haut de la fourchette de la tour (âmes torturées comprises) dépasse la défense ; veilleurs choisis
  pour leur défense et leur faible risque, jusqu'à couvrir deux fois le débordement estimé. L'IA ne lit jamais l'attaque réelle.
- **Votes d'évolution** : toute la ville vote pour la même, la plus utile en défense ou la Pompe si l'eau manque. Aucun vol à la banque.
- **Vous** (`Hordes.ia.playMe`) : eau, maison (un verre d'alcool pour les niveaux à 7 PA), objets de maison de la banque, objets de défense
  dans le coffre et armes dans le sac pour la nuit, puis le chantier choisi par l'IA.

Résultats au 07/12 (200 parties par mode, graines 1000 à 1199) : jour de votre mort, et entre parenthèses jour où tombe le dernier
citoyen (`VILLE=1`).

| Mode | Citoyens d'origine (`actif`) | IA stratège : moyenne | médiane | meilleure partie |
| --- | --- | --- | --- | --- |
| Région non éloignée | 12,7 (13,5) | **17,6** (17,8) | 18 | J25 |
| Région éloignée | 10,8 (11,6) | **14,1** (14,6) | 14 | J21 |
| Pandémonium | 8,7 (9,4) | **11,8** (12,6) | 12 | J17 |

Ce qui arrête la ville, même bien jouée : vers J15-J20 l'attaque grandit de 400 à 1 000 zombies par jour, alors que 40 citoyens
ne produisent qu'environ 350 PA par jour (soit 120 de défense en remparts de fortune, 350 au mieux en chantiers, limités par les
ressources rapportées). L'ambiance de la ville pèse : une ville « touriste » tient environ J15 en Région non éloignée, une ville
motivée J19. Pour information, si les 40 citoyens étaient tous acharnés (effort 1,5, ce qui change la population et non
l'intelligence) : 20,4 / 16,3 / 13,7. En Pandémonium, l'eau est souvent le second mur (expéditions trop dangereuses pour rapporter
de quoi bâtir la Pompe). Réglages par mode dans `Hordes.iaParams` (variable `IA_PARAMS` du simulateur).

### Petites villes : 3 à 5 joueurs (`js/petiteville.js`)

Préparation d'une ville de 3 à 5 joueurs (avec ou sans un compagnon par joueur). `newGame({ habitants: n })` crée une ville de n habitants
(vous compris) ; sur l'écran de départ, « Taille de la ville » propose 40, 5, 4 ou 3. Dans une petite ville jouée en solo, les autres
habitants jouent avec l'IA stratège (de bons joueurs). Rien ne change pour une ville de 40.

Avec les règles d'origine, une ville de 4 bien jouée meurt aux jours 5 / 4 / 3 (RNE / RE / Pandémonium), même avec la réduction d'attaque
du code d'origine (`Map.getDiff` : attaque × max(0,6 ; 2 × joueurs / 40), donc × 0,6 sous 12 joueurs). Le module met à l'échelle,
avec k = habitants / 40 (réglages dans `Hordes.petiteVille.params`) :

| Levier | Réglage | Exemple à 4 habitants |
| --- | --- | --- |
| Attaque | × k × coefficient par taille et par mode (1,04 à 1,18) | ≈ × 0,12 |
| PA des chantiers | × √k, au moins 3 PA | Muraille 30 → 9 PA |
| Ressources des chantiers | × √k, arrondi au supérieur | Muraille 15 planches + 5 ferraille → 5 + 2 |
| Puits | × 3k, au moins 10 rations | 135 → 40 rations |
| Banque de départ | × √k | 8 planches → 3 |
| Objets rares utiles aux chantiers (moins de 3 % des fouilles : tube, pièces, piles…) | fréquence × 5 | tube 1 % → 5 % |
| Désert (joueur) | objets par case × 1,5, repousse × 1,5, sac + 1 place | 4 → 5 places |
| Expéditions (habitants simulés) | rendement × 1,5 (équivalent du désert plus riche et du sac plus grand) | |
| Maisons attaquées | plancher de 15 maisons (`HordeAttack`) remplacé par le nombre d'habitants | |
| Tour de guet | estimation d'une ville pleine (sinon fourchette très large) | |
| Remparts de fortune | ouverts au joueur : 3 PA = 1 défense définitive (onglet Chantiers) | |
| Règles sociales | pas de chaos (10 survivants) ni de citoyens bloqués dans le désert (invention solo) | |

Le coefficient d'attaque par taille est cherché par `node src/hordes/petite-ville.js regle 200` pour retrouver la durée moyenne d'une ville
de 40 citoyens bien joués. Résultat au 08/12 (`mesure 300`, jour de votre mort, quartiles et meilleure partie) :

| Habitants | Région non éloignée | Région éloignée | Pandémonium |
| --- | --- | --- | --- |
| 40 (référence) | 17,6 (16-20, max 24) | 14,1 (12-16, max 21) | 11,8 (10-13, max 17) |
| 3 | 17,7 (16-19, max 29) | 14,1 (13-16, max 18) | 11,8 (10-13, max 16) |
| 4 | 17,7 (15-19, max 29) | 13,9 (12-16, max 23) | 11,9 (10-13, max 19) |
| 5 | 17,8 (15-20, max 28) | 14,0 (12-16, max 22) | 11,8 (10-14, max 17) |
| 3 joueurs + 3 compagnons | 18,0 (15-21, max 29) | 14,0 (12-16, max 21) | 11,3 (10-13, max 16) |
| 5 joueurs + 5 compagnons | 17,9 (15-21, max 29) | 13,9 (12-16, max 23) | 11,8 (10-14, max 17) |

**Votre personnage sort dans le désert** (`expedition` dans `js/ia.js`), avec les vraies règles : ration d'eau et repas dans le sac,
portes, déplacements (1 PA, 10 min), fouilles (2 h, case qui s'épuise), bâtiments, sac plein (on garde le plus utile), cases où les
zombies sont plus nombreux traversées sans s'arrêter (risque de blessure), eau bue quand les PA sont épuisés, retour avant 20 h 30,
soins (bandage, Paracétoïde, Infirmerie). Il voit les zombies des cases voisines. Réglages `meExpDays`, `meExpEvery`, `meExpMax`,
`meDanger` de `Hordes.iaParams`. Une expédition rapporte en moyenne 1,9 objet (hors eau), quand un habitant simulé en rapporte 6 à 9 :
sortir tous les jours fait tomber une ville de 4 à 14,2 / 12,0 / 10,9 jours (blessures non soignées faute de bandages, et PA perdus
pour les chantiers). Le meilleur réglage est une expédition le premier jour, puis les chantiers ; c'est celui des résultats ci-dessus
(sans expédition : 17,4 / 13,8 / 11,8).

Compagnons (`COMPAGNONS=1`) : un habitant de plus par joueur, qui travaille à 70 % d'un joueur (`COMP_EFF`) ; l'attaque suit alors le nombre
d'habitants, compagnons compris, sans autre réglage. `node src/hordes/petite-ville.js leviers 200` enlève chaque levier un par un.

Limites : les autres habitants explorent de façon abstraite (nombre d'objets tiré au hasard), bien plus généreuse qu'une vraie
expédition ; avec un rendement ramené à 0,4 (proche d'une vraie expédition), le réglage de l'attaque ne bouge que de 5 à 15 %.
Une grande part de la défense d'une ville simulée, à 40 comme à 4, vient des remparts de fortune. Les coefficients sont à revoir
après une vraie partie à plusieurs.

## Ce qui est simplifié ou inventé

- Le temps réel est remplacé par une horloge de jeu : la journée va de 7 h à minuit ; un déplacement prend 10 min, une fouille 2 h.
- Quand les zombies sont plus nombreux que votre contrôle (2 + objets « Control »), vous avez 30 min pour agir avant de perdre la zone ;
  ensuite il faut tuer des zombies ou fuir (blessure). L'éclaireur (camouflage) passe toujours.
- Les 39 autres citoyens sont simulés chaque soir : eau, expéditions (objets tirés de la vraie liste de fouille, risque de mort croissant),
  travail sur les chantiers (choix par rapport défense/PA, priorité à l'eau si le puits baisse), atelier, maisons.
  Leur effort varie : chaque citoyen a un profil (20 % de touristes à 0,3-0,6, 60 % d'ordinaires à 0,8-1,2, 20 % d'acharnés
  à 1,3-1,7) et chaque ville une ambiance tirée au départ (un quart de villes molles à 0,35-0,75, la moitié à 0,8-1,3, un quart
  de villes motivées à 1,35-2,15), avec ±15 % d'humeur chaque jour. L'effort multiplie les objets rapportés et les PA mis dans les
  chantiers. Les plans qu'ils trouvent suivent le tirage du joueur (3 communs, 2 inhabituels, 1 rare sur 6). Les PA qui restent faute
  de chantier possible deviennent des « remparts de fortune » (1 point de défense permanent pour 3 PA), affichés dans la défense.
- Le puits démarre à 90 + aléa(90) rations. Une ration par jour (deux avec la Pompe). Pompe +15, Foreuse +40, Projet Eden +70, Réseau +15.
- Portes : en fin de journée, un citoyen peut fermer les portes pendant que vous êtes dehors (12 % par déplacement après 19 h,
  30 % après 22 h) ; il faut alors frapper (10 min ; 95 % avant 21 h, 80 % jusqu'à 23 h, 60 % ensuite). Frapper est un ajout solo :
  dans Hordes, seul un citoyen à l'intérieur peut rouvrir. Avec le Portail, plus personne ne rouvre après 23 h 40 : l'interface
  l'annonce dès 22 h quand vous êtes dehors.
- **Règle KotionTwin (proposée par Kevin)** : après 23 h 40, avec le Portail, on peut « taper plus fort » (2 PA) : des citoyens
  forcent le Portail et ouvrent. Les portes restent alors ouvertes (`s.town.forced`, pas de fermeture automatique au crépuscule) :
  il faut les refermer soi-même (1 PA), sinon défense nulle à l'attaque. Interdit aux bannis.
- Portes et expéditions (module social) : les citoyens partis explorer à l'aube ouvrent les portes en sortant (gratuit pour vous) ;
  ce sont les mêmes citoyens « dehors » qui rapportent des objets ou disparaissent la nuit (`c.away` remplace le tirage d'`engine.js`).
- **Règle KotionTwin (ajout)** : si des zombies entrent chez vous la nuit, vous pouvez utiliser les armes du sac puis du coffre
  (réglable dans « Ma maison »). Chaque zombie tué compte avant de comparer avec la défense de la maison.
- Les autres citoyens se portent veilleurs une fois le Chemin de ronde construit (45 % des gardiens, 7 % des autres, 6 au plus).
- **Soif liée aux pas** (`User.changeZone`, `User.drink`) : au-delà de 10 déplacements (`StepsForThirst`) depuis la dernière gorgée
  ou le début de la journée, on passe à « soif », puis « déshydraté(e) » ; un(e) déshydraté(e) qui fait encore 10 pas meurt.
  Boire remet le compteur à zéro ; les goules n'ont pas soif.

## Règles du personnage (`js/perso.js`)

Module chargé entre `engine.js` et `ui.js`, branché sur le socle d'extension. Textes d'origine dans `js/perso-textes.js`,
généré par `python3 tools/hordes_perso_textes.py WebGamesArchives/Hordes` (relancer après avoir ajouté un `TX("Id")`).

- **Effets d'objets** (`ToolActions`) : café et cafetière, alcool et cidre, drogues (dépendance, drogue aléatoire, calmant,
  Hydratone, Paracétoïde), poisons et objets piégés, animaux (grenade dehors, Boucherie en ville), chaton furieux, club de golf,
  nounours, vibro, dés, cartes, Sport-Elec, kits de réparation, cartons et barricades, objets à allumer/éteindre et camouflage,
  balise Radius, fusée éclairante, désherbant, fumigène, coffres-forts, guitare, sérum pour goule, potion chamanique, âmes.
  Les objets « héros », « ville seulement », « dehors seulement » et « une fois par jour » suivent leurs attributs de `tools.xml`.
- **États** (`User.hx`, `Cron.horde`) : infection (50 % de mort à minuit, 75 % en Pandémonium, une blessure non soignée s'infecte),
  dépendance (mort sans drogue du jour), ivresse puis gueule de bois, convalescence, immunité, six types de blessure
  (bras : portes et chantiers interdits ; main : armes et outils ; jambe : 15 % de chute ; œil : fouille divisée par deux).
  Infobulle sur chaque état du bandeau : effet, quoi faire, urgence.
- **Goules** : transformation en mangeant (attribut `ghoulProba`), faim +25 par nuit et mort au-delà de 40, l'eau blesse,
  dévorer un citoyen une fois par jour (détection), dévorer un cadavre frais.
- **Héros** (`heroUpgrades.xml`) : en solo, chaque jour survécu compte comme un jour de héros (stockage local). Places de sac et de
  coffre, Corps sain, Armoire à glace, objets de départ, Second souffle, Vaincre la mort, Veilleur Pro. Les métiers de héros ont
  +1 place de sac comme à l'origine.
- **Métiers** : Ermite (Manuel de survie : boire ou manger une fois par jour à 3 km de la ville au moins) et Apprivoiseur
  (Bichon : renvoie le sac au coffre ou à la banque si les portes sont ouvertes, stéroïdes pour porter un encombrant).
- **Chaman** : 5 actions par jour, potion chamanique, danse de la pluie, soins des citoyens ; âmes errantes qui deviennent
  torturées et renforcent l'attaque (4 % chacune, 20 % au plus). Option sur l'écran de départ en attendant l'élection.
- **Infirmerie** : 5 PA pour soigner une infection ou une blessure.

## Module ville (`js/ville.js`, `data-ville.js`)

Données régénérées par `python3 tools/hordes_ville_data.py WebGamesArchives/Hordes games/hordes` (cityUpgrades.xml, home.xml,
constantes et textes d'origine cités par `T('…')` dans `js/ville.js`). Vérifications : `node src/hordes/test-ville.js`.

- **Évolutions du jour** (`Cron.cityUpgrades`, `CityUpgrade`) : un vote par jour sur les chantiers construits qui ont des niveaux
  (Atelier, Pompe, Grand fossé, Muraille évolutive, Scrutateur, Tour de guet, Fixations de défense, Aqua tourelles, Architectoire,
  Supports défensifs) ; l'évolution la plus votée gagne un niveau avant l'attaque. Effets d'origine : coût des chantiers et réparation
  (Atelier), eau (Pompe), défense (Fossé, Muraille, Aqua tourelles qui consomment de l'eau), zones révélées (Tour), objets de défense,
  plans, régénération, bonus en %. *Simplification* : les citoyens simulés votent aussi (60 % d'entre eux, dont 35 % suivent votre vote).
- **Effets des chantiers** : Potager (+ Fertilisation, Pamplemousses), Pommier, Poulailler, Architectoire, Cantine à bois, eau des
  Derrick, Foreuse améliorée, Percée, Roquette foreuse, Détecteur à eau, Habitations fortifiées, Dernière chance, Montgolfière,
  Roquettes, Fixations de défense, Supports défensifs, Cimetière cadenassé et Cercueils, Réacteur soviétique (dégâts chaque nuit,
  explosion), Feux d'artifice (option FIREWORK activée), Boucherie, Crémato-Cue, Douches, Cinéma, Tour des gardiens,
  Tour des éclaireurs, Robinetterie (l'Infirmerie est dans `js/perso.js`), Catapulte (+ calibrée), Piston verrou et Piston calibré, Labyrinthe, Conduite d'aération,
  Stratégies citoyennes (obligatoires au-delà de la Maison), Cantine et Laboratoire centraux, Planificateur, Décharge publique et ses
  variantes (`CityActions.getSinkValues`, sans l'option IMPROVED_DUMP).
- **Maison des héros** (`home.xml`, `HomeActions`) : Rangements, Verrou, Alarme, Gros rideau, Cuisine, Coin sieste, Cave laboratoire,
  Renforts, Clôture ; objets à fixer chez soi (`upgradeChest`, `upgradeDef`). Le verrou, l'alarme et le rideau sont enregistrés
  (`s.me.hup`) pour les règles de vol. **Décoration** : la terreur après une attaque baisse avec les points de déco du coffre
  (10 au plus), le ménage, l'uniforme, la douche et les boules Quiès ; la chaîne hi-fi maudite terrorise, la Bamba protège.
- Derniers chantiers (`js/chantiers.js`) :
  - **Chantiers de veille** (`data.Guardians.getToolInfo`) : Lance-bête (animaux), Tourelle lance-eau (armes à eau, bombes à eau),
    Armurerie (armes) et Magasin suédois (fournitures) donnent chacun +20 % à la défense en veille des objets concernés, arrondi
    à l'entier inférieur à chaque bonus (un chien, animal, arme et fourniture, passe de 10 à 16). Moteur : `reduce('guardWeaponDef', def, s, clé)`.
    *Simplification* : l'équipement des veilleurs simulés n'est qu'un total, l'Armurerie le majore de 20 %.
  - **Scanner** (`CityActions.getEstim`) : 2 fois moins d'inspections nécessaires (la part « citoyens » de la fiabilité est doublée)
    et fiabilité plafonnée à 95 % au lieu de 85 % (`reduce('watchQuality')`).
  - **Carte améliorée** (`XmlActions.getXmlMap`, `MapCommon.zombieDanger`) : sans elle, la carte n'affiche qu'un niveau de danger
    (zombies isolés, groupe, horde), calculé sur un nombre faussé de ±1 selon la zone ; avec elle, le nombre exact (`Hordes.zoneZombieView`).
    La zone où l'on se trouve donne toujours le compte exact.
  - **Phare** : +25 % aux chances de survie en camping (`User.getCampingChance`), appliqué par `js/desert.js`.
- Réparation : l'action `repair` de secours n'est définie que si aucun autre module ne fournit la sienne.

## Animation de l'attaque (`js/attaque.js`, `attaque.css`, `swf/attack.swf`)

À minuit, entre « Attendre l'attaque » et la Gazette, une scène joue le film Flash d'origine
(`WebGamesArchives/Hordes/fla/attack/attack.swf`, Flash 8 déjà compilé, sans son) dans Ruffle,
puis affiche le bilan de la nuit (zombies, défense, morts) au bout de 4,5 s. « Passer » ou Échap y mettent fin.

- `ui.js` appelle la première fonction enregistrée par `Hordes.onUI('night', fn(s, suite))` avant la Gazette.
- Ruffle est chargé à la demande (`../../vendor/ruffle/ruffle.js`, sinon jsDelivr 0.7.1) et préchargé dès
  l'ouverture de la fenêtre « Attendre minuit ? ». S'il ne se charge pas, la scène s'affiche sans le film.
- Option « Montrer l'attaque chaque nuit » (localStorage `kotiontwin:hordes:animAttaque`), réactivable depuis
  la fenêtre « Attendre minuit ? ». Coupée par défaut si le navigateur demande de limiter les animations.
- Le SWF d'origine affiche l'heure réelle du joueur dans l'incrustation « REC ». `tools/hordes_attack_swf.py`
  greffe un DoAction qui fait partir cette horloge de 00:00:00 :
  `python3 -I tools/hordes_attack_swf.py WebGamesArchives/Hordes/fla/attack/attack.swf games/hordes/swf/attack.swf`.
- `desert.swf` (même décor, sans zombies) et `zombie_cool.swf` (pieds de zombie en boucle) existent aussi dans l'archive,
  non utilisés pour l'instant.

## Partie en ligne entre amis (`js/multi-moteur.js`, `js/multi.js`)

Mise en place Supabase et règles : `docs/HORDES-MULTIJOUEUR.md`. Le moteur accepte `newGame({ joueurs: [{ id, pseudo, job, heroDays }], habitants })` :
`s.players` contient un personnage par joueur (`s.me` est l'un d'eux), la nuit passe sur chacun, la partie ne s'arrête que
quand tous sont morts. `js/multi-moteur.js` rejoue le journal (places, lancement, horloge commune avec pause et ×2/×4,
actions) ; `js/multi.js` parle à Supabase et affiche la salle d'attente. Vérifications : `node src/hordes/test-multi.js` ;
essai à plusieurs fenêtres sans Supabase : `node src/hordes/serveur-test-multi.js`.
