# Bandas (CaféJeux, 2007)

Cerises contre meringues sur un gâteau de 7×7 cases. À chaque tour, tous les fruits du joueur sautent
d'une case dans la même direction et poussent ceux qui sont devant ; un fruit poussé hors du gâteau est
perdu, et les bords vides du gâteau s'effritent. Avant la partie, chacun choisit 3 biscuits (pouvoirs à
usage unique : enclume, conversion, pétrification, pelle à tarte, piège, relais, double charge…).

Remarque : dans l'archive, `CafeJeux/games/marbils` est une copie exacte de Bandas (seul `game.html` diffère).

## Comment c'est fait

- **Jeu d'origine recompilé** : `CafeJeux/games/bandas/src` (Haxe 2, Flash 8) est compilé par le vrai
  Haxe 2.07 avec l'API CaféJeux recréée (`platforms/cafejeux/api`) et `libs-haxe2` (mt.DepthManager,
  mt.bumdum). Bandas n'a pas de `swfmake.xml` : `build.sh` fusionne alors `swf/gfx.swf`.
- **Serveur CaféJeux** : `platforms/cafejeux/host.html?g=cj-bandas` lance deux copies du jeu dans Ruffle et
  relaie les messages entre elles (voir `src/cj-anticorps/README.md`). Toute la logique du jeu est
  déterministe (le hasard ne sert qu'aux animations), les deux copies restent donc synchronisées.
- **Modes** : contre l'ordinateur (par défaut), à deux chacun son tour, à deux côte à côte.
- **Score** (contre l'ordinateur) : nombre total de victoires, bilan dans `localStorage['kotiontwin:cj-bandas']`.

## Retouches (`patch.py`)

- Haxe 2.07 refuse `splice(i--,1)` dans une boucle `for` (`Game.movePart`) : boucle réécrite en `while`.
- **Plantage Ruffle** (« unreachable ») quand le gâteau rétrécit : la boucle des 30 miettes continuait sur
  les cases vides du tableau après un `splice`. On s'arrête à la première case vide.
- Accroche de l'adversaire ordinateur : `Ai.update(this)` au début de `Game.main`.

## Adversaire ordinateur (`hx/Ai.hx`, ajouté par KotionTwin)

Il tourne dans la copie du joueur 2 (cachée, FlashVar `ai=1`) et joue comme un humain : `Card.choose` pour
prendre un biscuit, `Game.doMove` pour une direction (donc le Désordre et la Double charge adverses
s'appliquent normalement), messages `UseCard` identiques à ceux de la souris.

- Simulation exacte du plateau : `Cell.move` (ordre de parcours, poussées en chaîne, chutes, pierres,
  pièges) et `Game.checkBorder` (rétrécissement), victoire comme `Game.checkVictory`.
- Pour chaque direction et chaque biscuit utile (enclume, conversion, pétrification sur un fruit adverse ;
  pelle à tarte sur une colonne ; solo ; renforts ; double charge ; relais ; sieste si tout coup fait
  perdre), il regarde la meilleure réponse de l'adversaire. Un biscuit coûte quelques points : il n'est
  joué que s'il rapporte vraiment. Il ne voit pas les pièges cachés de l'adversaire.
- Choix des biscuits par ordre de préférence (enclume, conversion, pelle à tarte, double charge…).
- Niveaux (`aiLevel`) : facile = un coup d'avance avec du hasard et peu de biscuits ; moyen = réponse
  de l'adversaire ; difficile = trois coups d'avance pour les 4 meilleurs coups (jusqu'à ~1 s de calcul).
- Test : `host.html?g=cj-bandas&debug=1&aivsai=1[&niveau=2]` fait jouer l'ordinateur des deux côtés
  (parties complètes vérifiées aux niveaux moyen et difficile).

## Recompiler

```sh
platforms/cafejeux/build.sh <WebGamesArchives> <racine haxe 2.07> bandas
```

`MMApi.busy()` (ajouté à l'API) dit à l'IA si des messages attendent encore d'être traités.
