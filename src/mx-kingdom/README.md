# Kingdom (Muxxu) — restauration KotionTwin

Jeu de gestion et de conquête de Motion Twin (Muxxu, 2009). Sur Muxxu, tout le jeu tournait sur le
serveur (neko + base de données) et le site affichait trois petits SWF. Ici, la page
`games/mx-kingdom/index.html` recrée le site et remplace le serveur par un moteur JavaScript ; les
seigneurs rivaux sont joués par l'ordinateur (choix de Kevin, 10/12/2026).

## Sources

- Archive WebGamesArchives `Muxxu/Kingdom` : règles du serveur (`src/Rules.hx`, `src/db/*.hx`),
  générateur de carte (`src/data/MapGenerator.hx`, `Delaunay.hx`), sources Haxe des SWF
  (`gfx/puzzle`, `gfx/mapview`, `gfx/battle`), images du site (`www/img` → `games/mx-kingdom/img`).
  Pas de SWF compilés, pas de gabarits, pas de fichiers XML de données.
- SWF d'origine (`swf/puzzle.swf` AVM1, `mapview.swf`, `battle.swf`, `minimap.swf` AVM2), feuilles de
  style et pages d'aide sauvegardées : dépôt Eternaltwin
  [kingdom-extra](https://gitlab.com/eternaltwin/kingdom/kingdom-extra), dossier `DataMTKingdom/Glaurung`
  (CC BY-NC-SA 4.0). Les coûts et durées de construction viennent de la page d'aide « coût construction
  bâtiments ».
- Vérifications ponctuelles (vies des unités, seuils de gloire des titres, catapulte/baliste) dans le remake
  [EternalKingdom](https://gitlab.com/eternaltwin/kingdom/kingdom) (AGPL) : seulement des valeurs, pas de code.

## Fichiers (`games/mx-kingdom/js`)

- `mapgen.js` : `MapGenerator` + `Delaunay` portés, et la sérialisation `mt.BitCodec` (6 bits par
  caractère, CRC sur 4 caractères) attendue par `mapview.swf` (flashvar `data`).
- `data.js` : ressources, métiers, unités (ordre de `EUnit`), titres, bâtiments (coûts par niveau),
  noms de villes et de seigneurs.
- `engine.js` : `Rules.hx` porté (grille 8×8, production, fin de tour : commerce, nourriture, solde,
  désertion, famine, âge et santé ; généraux, déplacements, batailles par duels, conquêtes, vassaux,
  révoltes, taxes, récolte, ressources rares) + `newWorld` et `advance` (rattrapage minute par minute,
  plafonné à 10 jours d'absence).
- `ai.js` : seigneurs de l'ordinateur. Ils jouent avec les mêmes règles (l'alignement est choisi selon
  leurs besoins au lieu d'une vraie grille). **Coups de grille** : chaque coup du joueur donne exactement
  un coup à chaque seigneur (`playerMoved`, appelé par `ui.js` quand `puzzle.swaps` change) ; ils n'en jouent
  jamais plus que lui (demande de Kevin, 14/12/2026). **Généraux** (`aiTick`, chaque minute du monde) :
  ils prennent des troupes à la capitale, explorent les lieux voisins, conquièrent de proche en proche
  seulement quand toutes leurs terres ont leur garnison (2 + distance à la capitale, 8 au plus ; un général va
  d'abord garnir les terres nues, et l'armée visée est proportionnelle au royaume, demande de Kevin du 24/12), attaquent les garnisons barbares, et
  partent en campagne contre un ennemi choisi de temps en temps (le joueur l'est plus souvent en
  difficulté élevée ; répit de 24 / 12 / 8 heures au début). La capitale d'un seigneur déjà vassal n'est
  plus une cible. Piège corrigé le 14/12 : l'horloge du monde part de `Date.now()` et n'est pas alignée
  sur la minute, il faut `Math.floor(S.time / MIN)` pour les tests « toutes les N minutes ».
  **Droits** (24/12) : `manageRights` rend au joueur les droits de passage et de récolte qu'il accorde, sauf
  seigneur belliqueux (`aggr` > 0,8), en guerre contre lui, déclaré « Ennemi » ou attaqué depuis moins d'un
  jour de jeu (`engine.breakAgreement`). Comme à l'origine, un général du joueur n'attaque à l'arrivée que
  chez un « Ennemi ». Un seigneur IA qui attaque le joueur perd les droits que celui-ci lui accordait, et
  l'historique dit pourquoi un général étranger a traversé une terre (`logCrossing` : terre vide, droit, pas de Mur).
  **Passage des vassaux** (31/12, écart voulu avec l'original) : un vassal du joueur ne traverse ses terres gardées
  que si la case « Passage » est cochée (`allowPassage`). `isClosed` : l'IA contourne ces terres, fait demi-tour
  ou en sort (`leaveClosed`) ; elle ne les attaque pas.
- `ui.js` : pages Gestion, Carte, Capitale, Bataille, Aide, Panthéon, avec le HTML et les CSS du site
  d'origine.
- `hxser.js` : sérialiseur Haxe (copie de celui de Fever, plus les `List`).

## Protocole des SWF

- Codec mt en mode « FAKE » : flashvar `k=K`, données `K` + `haxe.Serializer` en clair.
- `puzzle.swf` : `data` = `{_s, _t, _url, _act, _reload}` ; chaque échange envoie un `LoadVars` POST
  (`__d`) que Ruffle fait passer par `window.fetch` sous forme d'objet `Request` (lire `input.text()`).
  Réponse `{_fill, _res, _url}`. En fin d'animation, le SWF évalue `_reload` (`ktKingdom.reload()`) et
  reste verrouillé : la page le recharge à chaque tour. `_x = -1` : plus d'échange possible, la page
  renvoie une grille neuve.
- `mapview.swf` : flashvars `data` (carte BitCodec), `cities` (`id#nom:…`), `infos` (`MapData`).
  Survol : `haxe.Http` vers `_infUrl` (bulles HTML) puis `js.King.showPanel/hidePanel` ; clic :
  `js.App.reload("content", _selectUrl + "c=" / "g=")`. Le mode déplacement s'active par
  `externalRemotingCall("cnx", "api._enableMove", [gid, true])` ; le clic de destination navigue vers
  `#move/<gid>/p=…;c=…` (`c` = première étape, `p` = la suite jusqu'à la destination ; la page refait le
  chemin avec `findPath` s'il n'est pas valable). Si l'appel échoue, la page prend le clic suivant comme
  destination. Piège : Ruffle fait ce `getURL(…, "_self")` par `location.assign` en ajoutant un « ? » vide
  quand la page n'a pas de requête, ce qui rechargeait toute la page (retour à la capitale) : la page se
  donne donc une requête `?jeu=kingdom` au démarrage.
- `infos._infos[i]._s` d'un lieu = image de son panneau : 1 métal, 2 chevaux, 3 lin (`RES_MAPGFX`, data.js).
- Zoom : `api._getMap` (champs obfusqués : x = `"\u001d\u0001"`, y = `"Z\u0001"`, en demi-unités,
  coin haut gauche) donne la position de la vue, `api._setMapPos(x/2, y/2)` la recentre. Les niveaux de
  dézoom sont une vue d'ensemble dessinée en canvas par `ui.js` (territoires, routes, généraux), où l'on
  sélectionne et déplace comme dans le SWF.
- `mapview.swf` ne se met jamais à jour tout seul (ses données sont lues une fois, au chargement). `ui.js`
  (`refreshMapSwf`, à chaque battement de 5 s) compare ce qu'il montre au monde et, si besoin, charge une
  nouvelle carte invisible par-dessus l'ancienne, puis l'échange quand elle répond à `api._getMap` : tout de
  suite quand un général du joueur part, arrive ou se bat, au plus toutes les 2 minutes pour le reste.
- Couleurs des seigneurs de l'ordinateur : `LORD_COLORS` (engine.js), une par seigneur en jeu (8 au plus, comme le
  nombre de rivaux). `mapview.swf` ne sait que tourner la teinte du drapeau rouge (`_c`, en degrés) : 0 = joueur,
  les vassaux gardent leur couleur (contour bleu clair en vue d'ensemble) ; les angles de 30 à 140 donnent des verts et bruns presque pareils, donc ne pas tirer au hasard.
- `battle.swf` : `data` = `{_campUrl, _lifes, _camps, _pairs}` ; la page le recharge chaque minute.

## Boutons ajoutés au menu

- « 100 tours » : remplit la réserve de tours sans toucher à l'horloge du monde (depuis le 14/12 : avancer
  l'horloge de ~16 h faisait traverser la carte aux généraux en un instant). `S.skew` des anciennes parties est gardé.
- « Nouvelle grille » : `engine.newGrid` retire toute la grille sans coûter de tour et incrémente
  `swaps` (l'ancien SWF ne peut plus jouer), puis la page remonte `puzzle.swf` avec la nouvelle grille.
- « Abandonner cette terre » (panneau d'un lieu sur la carte, et Gestion > Royaume) : `engine.abandonPlace`
  rend le lieu barbare (ou libère le vassal si c'est sa capitale), la garnison est supprimée, les généraux
  du joueur restent sur place mais perdent leur fortification. Refusé pendant une bataille sur le lieu.

## Terres perdues et fortification (demande de Kevin, 24/12/2026)

- Règle d'origine : seuls une garnison ou un général **fortifié** défendent un lieu. Un général à l'arrêt
  laisse l'ennemi prendre la terre sans combat et reste dessus.
- Alerte : `S.lossAlerts` (sauvegardé, 50 au plus) garde chaque terre perdue (sans combat, bataille, faillite,
  capitale) ; `showLosses` l'affiche, y compris au retour après une absence, jusqu'au clic sur « Fermer ».
- Écart avec l'original : le général du joueur se fortifie aussi après une conquête **sans** combat
  (l'original ne le faisait qu'après une bataille gagnée). Les généraux de l'IA ne sont pas concernés.

## Provoquer sans général (demande de Kevin, 02/01/2027)

- À l'origine il faut un général à soi, à l'arrêt et non fortifié, pour provoquer les généraux présents sur sa terre.
- Écart : `engine.provokeWithGarrison` lance la garnison (ou la défense de la capitale) contre un général
  étranger présent, vassal compris, ou contre tous. Comme toute provocation, le lieu ne change pas de mains.
  Sans garnison, rien n'est possible ; un général fortifié peut ensuite « Rejoindre la défense ».

## Sauvegarde et score

`localStorage["kotiontwin:kingdom"]` : l'état complet du monde (JSON, ~100 Ko). Le monde avance en
temps réel, page fermée comprise. Score envoyé au site : base selon le titre + territoires, réputation
et puissance maximales (`engine.score`).

## Tests

Headless (Chromium + Ruffle wgpu-webgl, `--use-angle=swiftshader`) : création d'un monde, tours joués
dans la grille, carte (sélection, envoi d'un général), bataille contre une garnison barbare, abdication
et reprise d'une cité. En headless, Ruffle affiche un avertissement « hardware acceleration » par-dessus
chaque SWF : le retirer du shadow DOM (`#hardware-acceleration-modal`) avant de cliquer. Simulation
Node : 8 jours de monde avec 4 seigneurs IA en ~150 ms.
