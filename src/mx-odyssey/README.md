# Odyssey (Muxxu, 2011) — version solo

Page : `games/mx-odyssey/index.html` (id catalogue `mx-odyssey`).

## Ce que contient l'archive (`Muxxu/Odyssey`)

- `fla/client/swf/game.swf` : le **client de combat** compilé (Haxe 2, Flash 10, compilation `-D dev`). Son
  obfuscation est « factice » : tous les noms sont suffixés par `_` (`Main_`, `Data_`, `Gameplay_`, enums `_HT`
  héros, `_MT` monstres, `_ST` compétences, `_BT` runes ; champs `heroes_`, `state_`…). En mode dev, son `main`
  lance un prototype de test (`mod.Grid`, grille 10×10).
- `fla/map/src` : la source de la **carte** (mer de Nuages, îles, navire, dialogues, transitions) et ses graphismes
  `fla/map/swf/gfx.swf` + `ui.swf`. La carte compilée (`www/swf/map.swf`) est absente.
- `www/img` : images du site (habillage, icônes, portraits).
- **Absents** : `src/com` (Protocol, WorldData, Const, générateur d'îles `Generator`, Codec, serveur), `base/com`,
  la base de données du monde (îles, PNJ, quêtes, dialogues) et le site.

## Principe

- **Carte** : `fla/map/src` recompilé avec Haxe 2.07 → `games/mx-odyssey/swf/map.swf`, avec les pièces manquantes
  reconstituées dans `common/` et `map/` :
  - `common/Protocol.hx` : actions (`Act`), réponses (`Result`), types de la carte, `Const` ; noms tirés de leur usage
    dans la source, le reste supposé (taille d'une case de mer : 16 tuiles, 60 px).
  - `common/Generator.hx` : générateur d'îles (relief 0..3 par tuile, lieux, chemins) écrit pour KotionTwin,
    déterministe en Flash comme en JavaScript.
  - `common/Bits.hx`, `common/WorldData.hx` (PnjSkin, Pos, Script).
  - `map/Codec.hx` : l'état initial vient de `window.ktOdyInit`, chaque action va à `window.ktOdyAction`
    (sérialisation Haxe dans les deux sens).
  - `map/Fight.hx` : charge `game.swf` dans son propre domaine, retire le prototype `mod.Grid`, coupe les boutons
    d'administration (`Main_.ADMIN_`), puis construit le combat avec les classes du jeu (`Data_.getGhost_`,
    `Gameplay_.initHeroState_`, `Cs_.getGameInit_`) à partir d'une description simple envoyée par le serveur.
  - `map/mt/…` : bouchons (`mt.Timer`, `mt.flash.Gc`, `mt.flash.Volatile`).
- **Faux serveur** : `srv/KtServer.hx` compilé en JavaScript → `games/mx-odyssey/js/serveur.js` (`window.KtOdy`).
  Le monde est **réinventé** et généré à partir d'une graine : 6 mers de 12×8 cases, 6 îles par mer, lieux (port,
  monstres, gardien, trésor, auberge, fontaine, marchand, sanctuaire, bibliothèque, habitants, objets).
- **Données du jeu** : `games/mx-odyssey/js/donnees.js` (16 héros, 45 monstres, 155 compétences en français),
  extraites de `game.swf` avec `bridge/Bridge.hx` (voir plus bas).
- **Page** : `games/mx-odyssey/js/ui.js` sert l'API JavaScript de la carte (`haxe.remoting.ExternalConnection`
  « cnx » : `setHTML`, `setTip`, `setLock`, `flashActions`…) et renvoie les clics du menu à la carte par
  `player.externalRemotingCall('cnx', 'api._action', …)`. Onglets Héros (compétences, équipe), Journal, Aide.
- Sauvegarde : localStorage `kotiontwin:odyssey` (état Haxe sérialisé).

## Règles réinventées (choix faits sans l'original)

- Départ : un héros au choix parmi les 16, au niveau 3 (12 XP, comme le prototype des développeurs).
  Niveau = racine carrée de l'XP (`Gameplay.LEVEL_EXP = 2`) ; un point de compétence par niveau.
- Chemins d'une île : un chemin est ouvert si l'un de ses deux lieux est « franchi » (port, lieu visité, monstres
  vaincus). Danger d'un combat = 1 + 4 × mer + ordre de l'île + distance au port ; budget de monstres = danger × 10
  niveaux de monstre (formule du prototype `mod.Grid`). XP = danger partagé entre les héros.
- Runes : la grille d'un héros ((6 + connaissance) × (6 + éveil)) s'use en combat ; à 0 le héros est épuisé.
  Auberge (or), fontaine, camp au port (3 rations, gratuit si tous les héros sont épuisés), potions.
- Fragments : 3 gardiens par mer (Seigneur cobra, Envoyé d'Hypérion, Tristan, Minotaure, Cyclope de Tartan,
  Kevinathan) ; tous les fragments ouvrent la mer suivante. Fin : Chronatorgh dans la 6ᵉ mer (écran de fin d'origine).
- Vivres : 1 ration toutes les 2 400 unités de distance (le vent change la distance) ; sans vivres, les héros perdent
  des runes. Score : renommée (10 × danger par victoire, +500 par fragment, +5 000 à la fin).

## Retouches de la source de la carte (`patch_map.py`)

- Haxe 2.07 refuse `this` dans une fonction locale : `fix_closures.py` réécrit automatiquement chaque fonction
  locale (`membre` → `me.membre`, `var me = this;` en tête de méthode). Aussi : fonction locale récursive `rec`,
  `new Codec().unserialize` → `(new Codec())…`, `{ ?color : Int }` dans `mt.fx.Flash` (libs-haxe2).
- Mini-carte (`qmap`, autre SWF) redirigée vers la page ; images `"/img/…"` → `img/` ; pas de navigation vers `/`.

## Pièges

- Rendu Ruffle : la carte dessine les îles avec `BitmapData.draw` → `wgpu-webgl` forcé (`?rendu=…` pour tester).
- `-D no-swf-compress` obligatoire avec Haxe 2.07 (sinon « zlib_deflate »), puis compression par `build.sh`.
- Test headless : retirer `#hardware-acceleration-modal` du shadow DOM de Ruffle ; un clic doit être lent
  (déplacer, 300 ms, appuyer, 150 ms, relâcher). Les directions `up/down/left/right` envoyées à `api._action`
  déplacent le héros sur l'île.

## Reconstruire

```
src/mx-odyssey/build.sh <WebGamesArchives> <racine haxe 2.07 extraite par dpkg -x>
```
Haxe 2.07 : http://old-releases.ubuntu.com/ubuntu/pool/universe/h/haxe/haxe_2.7+20110131-3_amd64.deb

Données (`js/donnees.js`) : compiler `bridge/Bridge.hx`
(`haxe -swf9 bridge.swf -swf-version 10 -main Bridge -D no-swf-compress`), l'ouvrir dans Ruffle à côté de
`game.swf` (`allowScriptAccess`), attendre `ktOdyReady()` puis appeler `player.ktData()` et enregistrer le JSON.
