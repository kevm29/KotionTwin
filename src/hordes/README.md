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
- Pas encore : camping, ruines explorables, goules, banissement, ermite et apprivoiseur, soif liée aux pas
  au-delà de l'état « soif ».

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
- Pas encore : bonus des armes de veille (Lance-bête, Tourelle lance-eau, Armurerie, Magasin suédois), Scanner, Carte améliorée, Phare.
- Réparation : l'action `repair` de secours n'est définie que si aucun autre module ne fournit la sienne.
