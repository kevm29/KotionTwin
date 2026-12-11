# La Brute (version solo)

Jeu : `games/mx-la-brute/` (entrée `mx-la-brute` de `data/games.json`).

## Ce qui vient de l'archive Motion Twin (`Muxxu/LaBrute`)

- **Moteur** : `src/com/Arena.hx` (combat), `Gladiator.hx` (brute tirée d'une graine, choix de niveau),
  `Data.hx` (armes, compétences, animaux) et `libs-haxe2/mt/Rand.hx`, portés en JavaScript dans
  `games/mx-la-brute/js/moteur.js`. Le portage est ligne à ligne : JS et Flash 8 calculent de la même façon
  (doubles, opérations bit à bit sur 32 bits), donc un combat est identique des deux côtés.
- **Textes** : `src/com/Lang.hx` → `games/mx-la-brute/js/textes.js` (`tools/labrute_textes.py`).
- **SWF recompilés** (`build.sh`, Haxe 2.07) : `swf/client.swf` (combat, `fla/client`), `swf/inventory.swf`
  (fiche de la brute, `fla/inventory`), `swf/tournoi.swf` (tableau de tournoi, `fla/tournoi`, pas encore utilisé).
  Ajouts : `haxe/Codec.hx` (lit les données en clair, sans le chiffrement du site), `haxe/mt/Timer.hx` (absent de
  libs-haxe2), `haxe/KtDebug.hx` (renvoie l'historique du combat à la page si `dbg=1`, pour les tests).
- **Images** : `www/img` (bandeau, icônes, cadres).

## Ce qui vient d'Eternaltwin

La brute n'existe dans l'archive qu'en `.fla`. Ses SWF d'origine viennent des dépôts du projet LaBrute
d'Eternaltwin : `swf/mini_perso.swf` (brute animée du combat, `labrute-pixi-fighter/src/swf`) et
`swf/perso.swf` (portrait, `labrute-pixi-static-portrait/src/swf`). Voir `CREDITS.md`.

Ces deux SWF lisent leurs palettes de couleurs avec `BitmapData.draw`, que Ruffle ne gère qu'avec le rendu
wgpu (WebGPU ou WebGL2) : ailleurs la brute disparaissait (constaté sur le site le 09/12/2026).
`tools/labrute_palette.py` leur ajoute un petit script qui remplace `BitmapData` par une imitation lisant
`palettes.json` (palettes relevées dans les SWF d'origine). Les SWF du dépôt sont déjà retouchés ; pour repartir
des originaux : `python3 tools/labrute_palette.py src/mx-la-brute/palettes.json <original>.swf games/mx-la-brute/swf/<nom>.swf`.

## Ce qui est refait (le site d'origine n'est pas dans l'archive)

- Création (nom, apparence en 16 nombres lus modulo par `perso.swf` et `mini_perso.swf`), cellule, arène, historique.
- Manches : jusqu'à 6 en réserve (7 avec Régénération), une de plus toutes les 2 minutes ; victoire +2 XP, défaite +1 XP, niveau n → n+1 : `floor(1,2 n + 3)` XP
- Arène : 10 adversaires du même niveau, fiche au survol, renouvelés à chaque combat ; les combats se regardent en entier
  (règle reprise du remake). Le choix de chaque niveau est un bit dans `bits` (format `_bits` d'origine).
- Adversaires : 6 brutes tirées au sort (niveau −2 à +1), sans choix de niveau fournis (le moteur les tire alors
  avec la graine de la brute, comme le faisait le jeu pour `levels == null`).
- Talents : Cuisinier (`_poi`), Saboteur (`_sab`) et Espion (stats des adversaires) s'activent pour 24 h contre
  un combat ; Renforts sans effet (pas d'élèves).
- Score envoyé au site : le niveau de la brute.
- Pas encore : élèves, tournois (le SWF est prêt), classement entre joueurs.

## Tests

- `node src/mx-la-brute/test-moteur.js` : 3 000 combats, déterminisme, prévisualisation des niveaux.
- `src/mx-la-brute/test-flash.html?n=40&graine=3` (serveur local à la racine, `vendor/ruffle` installé) : compare
  chaque combat du moteur JS avec celui calculé par `client.swf`. Au 09/12/2026 : 140 combats sur 140 identiques
  (niveaux 1 à 70, poison, sabotage, choix de niveau fournis ou tirés).

## Recompiler

```sh
# Haxe 2.07 : http://old-releases.ubuntu.com/ubuntu/pool/universe/h/haxe/haxe_2.7+20110131-3_amd64.deb (dpkg -x)
src/mx-la-brute/build.sh <WebGamesArchives> <racine haxe 2.07>
```
