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
| `games/hordes/js/modes.js` | Modes de jeu choisis au lancement : Région non éloignée, Région éloignée, Pandémonium. |
| `games/hordes/data.js` | Données générées (objets, listes de fouille, ruines, chantiers, attaques, textes d'origine). |
| `games/hordes/img/` | Icônes et fonds d'écran copiés depuis MyHordes (CC BY-NC-SA 4.0). |
| `tools/hordes_data.py` | Génère `data.js` et `img/` depuis l'archive et le dépôt MyHordes. |
| `src/hordes/sim.js` | Simulation sans interface pour équilibrer le moteur. |
| `games/hordes/js/desert.js`, `js/desert-ui.js`, `desert.css` | Module du désert : camping, ruines explorables, héros, escorte, marqueurs (voir plus bas). |
| `games/hordes/desert-data.js`, `tools/hordes_desert_data.py` | Données du module du désert (constantes, textes, contenu des ruines) et décors MyHordes des ruines. |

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
- `reduce` : `maxPA`, `control`, `bagCapacity`, `chestCapacity`, `gatherChance`, `homeDef`, `buildingDef(def, s, clé)`,
  `cityDefense`, `buildCost(pa, s, b)`, `attackZombies(z, s, jour)`, `terrorChance`, `guardStatus(liste, s)`,
  `mapParams({ w, radius, buildings, buildMinLevel, fountainMinLevel, iter }, s)`, `minZombiesOnMap`, `overflowChance`,
  `exploreEmpty(probaEmpty, s)`, `guardInfo(info, s, citoyen)`, `citizensPA(pa, s, news)`, `repairRatio`.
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
  portes verrouillées et clés, plans propres à chaque ruine, zombies (+5 par jour à partir du jour 3). Oxygène en temps réel : 5 min
  (7 min 30 pour le fouineur, × 0,7 en Pandémonium) ; à court d'oxygène, on ressort blessé(e) en laissant son sac. Fuir coûte 20 s,
  le technicien prend l'empreinte d'une serrure, chaque pièce se fouille une fois par jour (55 %), une visite par jour.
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
node src/hordes/sim.js 20 actif     # durée de vie moyenne d'une ville avec un joueur basique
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
  (oxygène × 0,7 et deuxième ruine en Pandémonium), infection, goules, âmes, agression, vol en banque.
- Pas repris : estimation gratuite de la tour en RNE (`estimCount`), plans posés au sol au départ, récompenses et classements par mode.

`node src/hordes/sim.js 30 actif pande` simule 30 parties dans un mode donné (au 05/12 : RNE 10,5 jours en moyenne, RE 9,6, Pandémonium 9,0).

## Ce qui est simplifié ou inventé

- Le temps réel est remplacé par une horloge de jeu : la journée va de 7 h à minuit ; un déplacement prend 10 min, une fouille 2 h.
- Quand les zombies sont plus nombreux que votre contrôle (2 + objets « Control »), vous avez 30 min pour agir avant de perdre la zone ;
  ensuite il faut tuer des zombies ou fuir (blessure). L'éclaireur (camouflage) passe toujours.
- Les 39 autres citoyens sont simulés chaque soir : eau, expéditions (objets tirés de la vraie liste de fouille, risque de mort croissant),
  travail sur les chantiers (choix par rapport défense/PA, priorité à l'eau si le puits baisse), atelier, maisons.
- Le puits démarre à 90 + aléa(90) rations. Une ration par jour (deux avec la Pompe). Pompe +15, Foreuse +40, Projet Eden +70, Réseau +15.
- Portes : en fin de journée, un citoyen peut fermer les portes pendant que vous êtes dehors (12 % par déplacement après 19 h,
  30 % après 22 h) ; il faut alors frapper (10 min, chance d'ouverture décroissante avec l'heure).
- **Règle KotionTwin (ajout)** : si des zombies entrent chez vous la nuit, vous pouvez utiliser les armes du sac puis du coffre
  (réglable dans « Ma maison »). Chaque zombie tué compte avant de comparer avec la défense de la maison.
- Les autres citoyens se portent veilleurs une fois le Chemin de ronde construit (45 % des gardiens, 7 % des autres, 6 au plus).
- Pas encore : goules, banissement, chantiers évolutifs, ermite et apprivoiseur, soif liée aux pas
  au-delà de l'état « soif ».
