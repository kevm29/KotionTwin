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
| `games/hordes/data.js` | Données générées (objets, listes de fouille, ruines, chantiers, attaques, textes d'origine). |
| `games/hordes/img/` | Icônes et fonds d'écran copiés depuis MyHordes (CC BY-NC-SA 4.0). |
| `tools/hordes_data.py` | Génère `data.js` et `img/` depuis l'archive et le dépôt MyHordes. |
| `src/hordes/sim.js` | Simulation sans interface pour équilibrer le moteur. |

## Ajouter un module (API d'extension)

Plusieurs chantiers avancent en parallèle : une règle nouvelle va dans son propre fichier `games/hordes/js/<module>.js`,
chargé dans `index.html` **entre** `engine.js` et `ui.js`. Le moteur et l'interface n'ont alors pas à être modifiés.

**Moteur**
- `Hordes.on(nom, fn)` branche une fonction. `fire` appelle toutes les fonctions et renvoie la dernière valeur non `undefined` ;
  `reduce` fait passer une valeur par chaque fonction `fn(valeur, s, …)` (renvoyer `undefined` la laisse inchangée).
- `fire` : `newGame(s)`, `beforeAction(s, action, args)` (renvoyer `Hordes._.no('…')` annule l'action),
  `afterAction(s, action, args, res)`, `useItem(s, { li, idx, list, it, d, outside })` (renvoyer un résultat remplace l'usage normal),
  `finishBuilding(s, b)`, `outsideNight(s, news)` (renvoyer `true` sauve le joueur resté dehors), `citizensDay(s, news)`,
  `nightStart(s, news, attackLog)`, `afterAttack(s, news, { zombies, def, deads })`, `newDay(s, news)`.
- `reduce` : `maxPA`, `control`, `bagCapacity`, `chestCapacity`, `gatherChance`, `homeDef`, `buildingDef(def, s, clé)`,
  `cityDefense`, `buildCost(pa, s, b)`, `attackZombies(z, s, jour)`, `terrorChance`, `guardStatus(liste, s)`.
- `Hordes.A` reçoit les nouvelles actions (appelées par `Hordes.act(s, 'nom', …)`) ; `Hordes._` donne les outils internes
  (aléatoire, banque, journal, `ok`/`no`, `killMe`, `T`…).

**Interface** : `Hordes.onUI(zone, fn)`, où `fn` renvoie du HTML (ou rien).
- Zones : `side`, `pills` (bandeau), `townMain`, `townBank`, `townBuild`, `buildRow`, `townHome`, `outside`, `screen` (remplace la vue),
  `start` (écran de départ, reçoit la sauvegarde ou `null`), `over` (écran de mort).
- `tabs` : `fn(s)` renvoie `{ id, label, render() }` ; un `id` existant remplace l'onglet, sinon il s'ajoute avant la Gazette.
- `itemMenu(s, it, where, idx, acts)` ajoute des actions d'objet ; `keys(s, e, run)` et `click(bouton, dataset, s, run)` renvoient
  `true` s'ils ont géré l'évènement. Un bouton `data-act="nom" data-args='[…]'` appelle directement `Hordes.act`.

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
- Pas encore : camping, ruines explorables, banissement, chantiers évolutifs, soif liée aux pas au-delà de l'état « soif ».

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
