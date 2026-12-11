# Anticorps (CaféJeux, 2007)

Duel au tour par tour façon artillerie dans un corps humain : chaque camp place 3 cosmos, puis tire
capsules antibiotiques, grenades et fusils qui creusent les cellules.

## Comment c'est fait

- **Jeu d'origine recompilé** : `CafeJeux/games/anticorps/src` (Haxe 2, Flash 8) est compilé tel quel par
  le vrai Haxe 2.07 avec l'API CaféJeux recréée (`platforms/cafejeux/api` : `MMApi`, `MMGame`, `Main`,
  `mt.Timer`) et `libs-haxe2` (mt.bumdum, DepthManager, OldRandSeed). Les graphismes `gfx.swf` et
  `bumdum.swf` sont fusionnés par `tools/swfmerge.py`, comme le faisait `swfmake.xml`.
- **Serveur CaféJeux** : la page `platforms/cafejeux/host.html?g=cj-anticorps` lance deux copies du jeu dans
  Ruffle (une par joueur) et relaie les messages entre elles. Les deux copies simulent la même partie (même
  graine, même physique) : vérifié sur une partie entière, impacts identiques au pixel près.
- **Modes** : contre l'ordinateur (par défaut), à deux chacun son tour (on passe la souris, le joueur suivant
  voit rejouer le tour de l'autre), à deux côte à côte.
- **Score** (contre l'ordinateur) : nombre total de victoires, envoyé au site à chaque victoire ; bilan
  victoires/défaites gardé dans `localStorage['kotiontwin:cj-anticorps']`.

## Retouches (`patch.py`)

- Les options CaféJeux (cartes débloquées) allaient jusqu'à 10 cartes alors que le jeu n'en a que 7 :
  on ne tire que parmi les cartes existantes (sinon carte vide et cosmos posés en 0,0).
- Accroches de l'adversaire ordinateur (seulement si la FlashVar `ai=1`) : `Ai.update` dans la boucle,
  placement sans souris (`Cosmo.placeAt`), tour joué par `Ai` au lieu du mode souris, fin de tour après l'action.
- Débogage (`&debug=1` sur la page hôte) : chaque explosion est affichée dans la console (`impact x,y`).

API : `initialize()` est appelé chez le joueur qui commence et **il garde la main** (il place le premier
cosmo) : option `initKeepsTurn` de la page hôte (`init` avec la donnée `keep`).

## Adversaire ordinateur (`hx/Ai.hx`, ajouté par KotionTwin)

Il tourne dans la copie du joueur 2 (cachée) et envoie les mêmes messages qu'un joueur humain.
- Placement : premier cosmo au point de départ, les suivants sur un sol stable dans sa zone.
- Tir : simule la capsule antibiotique (vent, gravité, collision au pixel sur la carte de collision) pour
  ~900 couples angle/puissance, 18 par image, et le fusil en ligne droite ; note = dégâts infligés
  (formule de `Game.rayDamage`) moins dégâts subis, plus un petit bonus pour creuser vers l'adversaire.
- S'il ne peut rien toucher, il marche d'abord vers l'adversaire le plus proche puis recalcule.
- Niveaux (`aiLevel`, boutons Facile/Moyen/Difficile) : imprécision de 0,09 / 0,04 / 0,012 sur l'angle et la puissance.
- Test : `host.html?g=cj-anticorps&mode=ia&debug=1&aivsai=1` fait jouer l'ordinateur des deux côtés.

## Recompiler

```sh
# Haxe 2.07 : http://old-releases.ubuntu.com/ubuntu/pool/universe/h/haxe/haxe_2.7+20110131-3_amd64.deb (dpkg -x)
platforms/cafejeux/build.sh <WebGamesArchives> <racine haxe 2.07> anticorps
```

Ruffle : le jeu dessine sa carte avec `BitmapData.draw`, la page force donc le rendu `wgpu-webgl`.
