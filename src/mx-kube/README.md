# Kube (Muxxu, 2010) dans KotionTwin

Kube est un monde de kubes (voxels) infini, fait d'îles dans l'océan, que les joueurs de Muxxu exploraient et modifiaient ensemble.
L'archive `Muxxu/Kube` contient le client Flash (Haxe 2, `client/src`) et ses graphismes (`client/gfx.swf`), mais pas le serveur,
ni `../src/Common.hx` (types partagés client/serveur), ni le site. `client2/` est une réécriture plus tardive jamais sortie ;
seul son `client.xml` (noms des kubes) a servi.

## Pourquoi un portage HTML5

Le client Flash d'origine a d'abord été recompilé (Haxe 2.07, `Common.hx` reconstruit, faux serveur dans le SWF : voir `flash/`).
Il fonctionne dans Ruffle, mais son moteur 3D est un lanceur de rayons logiciel en ActionScript : environ 2 images/s dans Ruffle,
et 7 s de génération par région. Le jeu est donc porté en HTML5 :

- **Génération du monde** : `Generator.hx` et `World.hx` d'origine, compilés en JavaScript avec Haxe 2.07 (`gen/`).
  Les appels Flash (BitmapData.perlinNoise, floodFill, threshold, GlowFilter, Memory…) sont remplacés par le paquet `gen/kt/`.
  `kt/Bmp.hx` reprend l'algorithme perlinNoise de Ruffle (`core/src/bitmap/turbulence.rs`), qui suit celui de Flash ;
  le monde obtenu est donc celui du jeu pour une graine donnée. Une région de 256 × 256 × 128 kubes se génère en 0,3 à 1 s,
  dans un Worker (`games/mx-kube/js/gen-worker.js`).
- **Rendu** : WebGL2 (`games/mx-kube/js/kube.js`), qui reprend les règles de `Level.hx` et `Render.hx` : faces visibles,
  ombrage par face et sous les surplombs, brouillard vers le dégradé du ciel, couleur du ciel tirée d'un perlinNoise,
  kubes translucides (pierres précieuses, brouillard, ombre, lumière), eau et lave animées.
- **Jeu** : physique et règles de `Kube.hx` (déplacement, gravité, saut, nage et noyade, escalade automatique, ressort,
  lave, téléporteurs, sélection à 6 kubes maximum, kubes fixes, pont, annulation), minicarte de `Minimap.hx`,
  tutoriel de `Tuto.hx` (étapes qui dépendaient du site retirées).
- **Interface** : images du client (`inventaire.png`, `pioche.png`, cadres) extraites de `gfx.swf` avec `tools/swfbitmaps.py`.
  Les textures des kubes forment la planche `games/mx-kube/img/kubes.png`, construite par `mkatlas.py`.

## Common.hx reconstruit

`haxe/Common.hx` est reconstruit à partir de l'usage dans le client : constantes (`XYBITS=8`, `ZBITS=7`, `ZONEBITS=5`,
`PREC=16`, `POWER=10000`) et surtout l'ordre des 77 kubes de `BlockKind`, qui fixe le codage du monde.
Cet ordre est vérifié : le client calcule une signature des textures dans cet ordre et la compare à `CUR_SIGN` (8310507) ;
la signature obtenue est exacte. Le client était compilé avec `-D tora` (monde de 256 de côté, lissage, lueur), qu'il faut garder.

## Ce qui est refait (le serveur manque)

- Inventaire (99 kubes au plus par sorte), énergie : 500 actions, une action rendue toutes les 3 s, même hors ligne.
- Coffres : donnent quelques kubes rares au hasard. Dolmens : comptés comme découverts.
- Sauvegarde dans le navigateur : `localStorage` `kotiontwin:kube` (graine, position, inventaire, énergie, tutoriel, compteurs)
  et `kotiontwin:kube:patches` (kubes modifiés). Le bouton « Nouveau monde » tire une nouvelle graine.
- Pas de multijoueur, de zones achetées, de photos, de messages ni de forum.

## Reconstruire

- Générateur : `gen/build.sh <WebGamesArchives> <haxe 2.07>` régénère `games/mx-kube/js/gen.js`.
  Haxe 2.07 s'obtient depuis le paquet Ubuntu `haxe_2.7+20110131-3_amd64.deb` (old-releases.ubuntu.com), extrait avec `dpkg -x`.
- Textures : extraire les images de `client/gfx.swf` (`tools/swfbitmaps.py`), puis `mkatlas.py <dossier> kubes.png`.
- `flash/` garde l'essai de recompilation Flash (patch du client, faux serveur `KubeServer.hx`, `build.hxml`, `swfmerge9.py`)
  pour mémoire ; il n'est pas utilisé par le site.

Kube © Motion Twin, sources sous licence CC BY-NC-SA 4.0.
