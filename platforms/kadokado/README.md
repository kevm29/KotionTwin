# Plateforme KadoKado

`loader.swf` remplace le loader d'origine (`KadoKado/Games/api/loader.swf`), qui attendait le
serveur KadoKado (`gameinit.xml`, jetons, envoi des scores) et restait vide hors ligne.

## Utilisation dans `data/games.json`

```json
"entry": {
  "type": "ruffle",
  "swf": "platforms/kadokado/loader.swf",
  "base": "games/<id>/",
  "flashvars": { "swf": "game.swf", "gid": "<id>" },
  "width": 300, "height": 320, "scale": 2, "bgcolor": "#ffffff"
}
```

FlashVars :

| nom      | rôle |
|----------|------|
| `swf`    | SWF du jeu, relatif à `base` (défaut `game.swf`) |
| `gid`    | identifiant du jeu, clé du record local |
| `attach` | nom d'export du clip de code (défaut `90D*`, repli `code`) |
| `mt`     | `1` pour les anciens jeux MotionTypes : installe le runtime MT d'origine |
| `mode`   | mode de jeu ajouté par KotionTwin (vide = jeu d'origine), choisi sur la page du jeu via `entry.modes` |
| `seed`   | graine du hasard (entier ≥ 1) : `Std.random` du runtime MT et `Math.random` suivent une suite fixe, donc la même graine redonne la même partie. Le loader signale la graine de chaque partie par `ExternalInterface.call("ktSeed", graine)` et fournit `ktRandom()` (suite dédiée aux ajouts KotionTwin, modes de jeu…). Côté site, `"replay": true` dans `entry` affiche le bouton « Même partie » (Opalus 2). |

## Fonctionnement

1. Le loader définit l'API `KKApi` dans `_global`, sous son nom obfusqué **et** en clair.
   Les SWF KadoKado sont obfusqués par un hachage déterministe commun à tous les jeux :

   | clair | obfusqué | clair | obfusqué |
   |---|---|---|---|
   | KKApi | `;ndCG` | Manager | `980Sb` |
   | init | `}-B2` | main | `0D 6` |
   | available | `(kJ+1(` | isLocal | `03(H;` |
   | saveScore | `}(Rc5` | gameOver | `7T4cF(` |
   | setScore | `}B)Y_` | addScore | `5b)bA(` |
   | getScore | `{8}XA(` | const | `-Q)9)` |
   | aconst | `*G6KR` | cadd | `3B(*` |
   | cmult | `4u57)` | val | `8kN` |
   | flagCheater | `0ze*c` | registerButton | `7vdL6(` |
   | processing | `-p3G*` | getPeriod | `}Mzy-(` |
   | t | `]` | | |

   Les valeurs « protégées » `KKConst` sont de simples nombres.
2. Il charge le jeu dans un clip masqué à 300×300, attache le symbole de code exporté `90D*`
   (le scénario principal des jeux est vide), attend la fin de frame que `Manager` existe,
   appelle `Manager.init(clip)` puis `Manager.main()` à chaque frame (40 images/s, comme l'original).
3. Le bandeau du bas (300×20) affiche le score et le record. Le record est conservé dans un
   SharedObject (stockage local du navigateur via Ruffle). À la fin de partie, un écran
   « Partie terminée » propose de rejouer.
4. Le site peut écouter `window.KotionTwinKK(evenement, gid, score, record)` (`start`, `gameover`).

## Sons ajoutés (jeux d'origine muets)

Pour certains jeux, le loader enveloppe une méthode du jeu (noms obfusqués retrouvés avec
`tools/swfdis.py` et `tools/avm1dec.py`) et prévient la page par `ExternalInterface.call("ktSnd", type, valeur)`.
La page joue alors le son décrit dans `entry.sounds` de `data/games.json` (voir `assets/js/game-audio.js`),
avec deux curseurs de volume (bruitages, musique) sous le jeu.

| jeu | méthode enveloppée | son |
|---|---|---|
| Opalus 2 | `44{N.prototype["88rS("]` (une bulle éclate en débris) | `bulles`, 1 à 4 selon le nombre de bulles éclatées dans la même frame (1-3, 4-6, 7-11, 12+) |
| Opalus 2 | `638J.prototype[" 1qEn"]` (le cadre recalcule sa taille) | `gelee` quand le cadre grandit (aucun fichier pour l'instant) |
| Alchimie | `4FAK.prototype["5aiB)("]` (passage de l'état 0 à 1 de l'élément cible d'une fusion) | `element`, 1 à 12 selon le type fusionné |

## Modes de jeu ajoutés

La page du jeu propose les modes décrits dans `entry.modes` de `data/games.json` sur l'écran de
lancement ; les `flashvars` du mode choisi s'ajoutent à celles de l'entrée (FlashVar `mode`).
Chaque mode a son propre record et son propre classement (local et en ligne) : le premier mode
de la liste garde l'identifiant du jeu, les autres utilisent `<id>--<mode>` (ex. `kk-opalus2--bombe`).

| jeu | mode | effet |
|---|---|---|
| Opalus 2 | `bombe` | une bulle noire à mèche est cachée au hasard dans la grille (jamais au bord ni près du départ). Elle ne se clique pas et n'éclate pas en chaîne ; si elle se retrouve isolée et tombe, elle détruit rangée après rangée toutes les bulles de sa chute sur 3 colonnes (750 points chacune), puis les bulles laissées isolées tombent à leur tour. Crochets sur `Game.initSel`, `Game.initStep` et `Game.main` (noms obfusqués dans `build/loader.as`). |
| Opalus 2 | `oeil` | une bulle au hasard, cachée dans le brouillard (à 3 à 5 cases du centre), porte un œil visible à travers lui. Quand elle est attrapée (éclatée ou tombée), le brouillard se lève pour le reste de la partie : le masque du plateau (la gelée) est remplacé par un cercle qui grandit depuis l'œil. À la fin de partie, la gelée redevient le masque pour l'animation de fermeture. Crochet : `44{N.prototype["0D 6"]` (Game.main), enchaîné sur la version courante. |

## Reconstruire

Aucun compilateur Flash n'est nécessaire : `build/avm1c.py` est un petit compilateur
d'un sous-ensemble d'ActionScript 1 (syntaxe JavaScript) vers du bytecode AVM1.

```sh
sh platforms/kadokado/build/build.sh
```

`build/mt_runtime.bin` est le DoAction d'origine du runtime MotionTypes (sprite exporté `}ND*9`
du loader d'origine), réinjecté tel quel pour les anciens jeux.

## Tests

Ruffle 0.7.1 en local (`vendor/ruffle`). En navigateur headless, utiliser le moteur
`wgpu-webgl` : les moteurs `canvas` et `webgl` de Ruffle ne gèrent pas `BitmapData.draw`,
utilisé par plusieurs jeux (Alphabounce…).

## Jeux Flash 9 (AS3) : `loader9.swf`

Quatre jeux KadoKado ont été compilés en Flash 9 (Haxe 2, AVM2) : Fragocytoz, Diver,
Happy Pty Tank et Tortuga Qix. Leur loader d'origine (`KadoKado/Games/api/loader9.swf`)
reste bloqué hors ligne sur « Cliquer pour commencer ». `loader9.swf` le remplace
(source `as3/src/Loader9.hx`, Haxe 3.4.7 : `cd as3 && haxe build.hxml`).

```json
"entry": {
  "type": "ruffle",
  "swf": "platforms/kadokado/loader9.swf",
  "base": "games/<id>/",
  "flashvars": { "swf": "game.swf", "gid": "<id>", "fps": "30" },
  "width": 300, "height": 320, "scale": 2, "bgcolor": "#ffffff"
}
```

Ces jeux n'ont pas de point d'entrée : le loader charge `game.swf` dans son propre
`ApplicationDomain`, règle `mt.Timer` comme l'original, passe l'objet API à
`KKApi.setApi`, appelle `Manager.init()` puis `Manager.main()` à chaque image.
Le hachage d'obfuscation Flash 9 est commun aux quatre jeux et ses noms contiennent
des caractères de contrôle (relevés avec `tools/abcdump.py` et la table de chaînes ABC) :

| clair | obfusqué | clair | obfusqué |
|---|---|---|---|
| KKApi | `\x0eBK_\x03` | Manager | `]\x15g\x10\x03` |
| setApi | `Zeo;` | init / main | `QhvU` / `\x1a9&K` |
| mt.Timer | `\|g\x01.6Zyr\x03` | available | `\x18PH)\x01` |
| isLocal | `/p\x06\x0e` | saveScore | `Te\x036\x03` |
| setScore | `7wed\x02` | addScore | ` z\x1bG\x02` |
| getScore | `` `d\x1fx `` | gameOver | `0+X\x10\x02` |
| const | `\|}C\x1f\x01` | aconst | `]\x1ed&\x03` |
| cadd | `/1Yt` | cmult | `\x1fm@2\x01` |
| val | `L{_\x01` | flagCheater | `!]8u\x03` |
| registerButton | `RHMl` | getPeriod | `V%'t` |

Le bandeau du bas, l'écran « Partie terminée », le record local (SharedObject
`kotiontwin-kadokado9`) et les appels `ktSubmitScore` / `KotionTwinKK` reprennent le loader AVM1.
« Rejouer » décharge et recharge le SWF pour repartir d'un état neuf.
