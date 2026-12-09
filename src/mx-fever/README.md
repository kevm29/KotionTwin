# Fever (Muxxu) — restauration KotionTwin

Source : `Muxxu/Fever` de WebGamesArchives (Haxe → Flash 9, scène 400×436). On utilise
`www/swf/fr/game.swf`, la version française de production (le `clients/run/swf/game.swf`
est une compilation `-D dev` en anglais). Les noms du SWF sont obfusqués, sauf ceux du
protocole (`_DataGame`, `_IslandStatus`, `_PlayerAction`…), qui commencent par `_`.

## Retouches (`patch_game.py`)

`python3 src/mx-fever/patch_game.py <archive>/Muxxu/Fever/www/swf/fr/game.swf games/mx-fever/game.swf`
(outils `tools/abc_patch.py`, `tools/abcdump.py`, `src/mx-snake/patch_game.py`).

1. `World.send(action)` : après `Loader.me.majAction(action)` (le client met lui-même
   son état à jour, « AUTO MAJ »), ajout de
   `ExternalInterface.call("ktFeverSave", Serializer.serialize(Loader.me.data))`.
   La page n'a donc pas à refaire les règles ni la génération du monde (`WorldData`) :
   elle enregistre l'état que le jeu lui envoie.
2. `player.Jumper` (transition entre micro-jeux) : au premier duel, le constructeur
   lançait et dessinait les 100 micro-jeux d'un coup pour la mosaïque du zoom (16 s dans
   Ruffle, qui coupe le script au bout de 15 s). Il n'en prépare plus que 4 par
   transition : la mosaïque se complète au fil des duels.

## Faux serveur (`games/mx-fever/index.html`)

- Codec mt en mode « FAKE » : flashvars `k=K`, `data=Kn` ; requêtes et réponses sont alors
  `K` + sérialisation `haxe.Serializer` en clair (`USE_ENUM_INDEX`). Sérialiseur JS :
  `games/mx-fever/js/hxser.js`.
- Ruffle passe par `window.fetch` pour `URLLoader` : la page intercepte `kt-fever/game/start`
  (renvoie le `_DataGame` sauvegardé) et `kt-fever/game/action` (répond `_done:"ok"`).
  `_EndGame(1)` (portail, monde suivant) renvoie `_url = javascript:ktFeverReload()` :
  la page relance le jeu avec `wid` + 1 et un monde neuf (taille 100 + 20 × wid).
- Sauvegarde : `localStorage["kotiontwin:fever"]` = `{data, day, doneBefore, lastDone}`.
- Règles du serveur Muxxu reconstituées : nouvelle partie avec 3 glaçons, 3 glaçons du jour et
  3 arcs-en-ciel ; chaque jour, glaçons du jour remis à 3 et arcs-en-ciel à au moins 3
  (+1 avec la glace / le parapluie, objets d'abonnement). Plus de glaçon : flashvar
  `noplay = javascript:ktFeverNoPlay()` affiche un message.
- Score envoyé au site : nombre d'îles nettoyées (tous mondes confondus).
- Absents : classement entre amis (`ranking.swf`), boutique et pages du site Muxxu.

## Tests

Chromium headless (`--use-angle=swiftshader`) : carte de l'île, duel complet (micro-jeux,
défaite, retour sur la carte), glaçon décompté et sauvegarde reprise après rechargement,
message « plus de glaçons ».
