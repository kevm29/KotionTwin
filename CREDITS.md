# Crédits

## Jeux d'origine

Tous les jeux, graphismes, sons, musiques, textes et sources proviennent de l'archive
[motion-twin/WebGamesArchives](https://github.com/motion-twin/WebGamesArchives) publiée par **Motion Twin**,
sous licence [Creative Commons Attribution - Pas d'Utilisation Commerciale - Partage dans les Mêmes Conditions 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr).

Jeux de Motion Twin (2001-2015) : Frutiparc, KadoKado, Dinoparc, Socratomancie, Dinocard, Pioupiouz, Miniville,
Alphabounce, CaféJeux, DinoRPG, Hordes, SkyWar, Muxxu (Intrusion, Kingdom, Fever, Kube, La Brute, Snake, CroqueMotel, Odyssey),
Naturalchimie 2, La Bourinette, Mush, Galaxy55, Teacher Story, Arkadeo, Uppercup Football, Rockfaller Journey, Monster Hotel.

Hammerfest n'est volontairement pas inclus.

## Ce dépôt

KotionTwin est un projet de fan **non commercial**, sans lien avec Motion Twin. Les adaptations (loaders, API simulées,
recompilations, portages HTML5, interface du site) sont redistribuées sous la même licence CC BY-NC-SA 4.0.

## Sons ajoutés

Alphabounce était muet à l'origine. Les bruitages (rebond de la balle, brique cassée, bonus) et les
musiques d'ambiance ajoutés par KotionTwin (`games/alphabounce/sons/`) sont des créations faites avec Suno ;
ils ne viennent pas de l'archive Motion Twin.

Opalus 2 et Alchimie (KadoKado) étaient muets eux aussi. Leurs bruitages (bulles qui éclatent, un son par
élément d'Alchimie) ont été créés avec ElevenLabs et les trois musiques d'ambiance d'Alchimie avec Suno
(`games/kk-opalus2/sons/`, `games/kk-alchimie/sons/`) ; ils ne viennent pas de l'archive Motion Twin.

## Hordes (portage solo)

Le portage solo de Hordes (`games/hordes/`) reprend les règles et les données de l'archive Motion Twin
(`Hordes/src`, `Hordes/xml/fr`, `Hordes/ods/chantiers.ods`). L'interface d'origine (gabarits HTML et icônes des
objets) n'est pas dans l'archive : les icônes des objets, chantiers, ruines, états, distinctions (avec leurs noms) et les fonds d'écran viennent de
[MyHordes](https://gitlab.com/eternaltwin/myhordes/myhordes), le remake de la communauté
[Eternaltwin](https://eternaltwin.org), dont les ressources graphiques sont publiées sous licence
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr). Merci à toute l'équipe de MyHordes.

## La Brute (version solo)

La Brute (`games/mx-la-brute/`) reprend le moteur de combat, les données et les textes de l'archive Motion Twin
(`Muxxu/LaBrute/src/com`), et recompile le client de combat, la fiche de la brute et le tableau de tournoi
d'origine (`Muxxu/LaBrute/fla`). La brute elle-même n'existe dans l'archive qu'en fichiers `.fla` : ses SWF
d'origine (`mini_perso.swf`, `perso.swf`) viennent des dépôts
[labrute-pixi-fighter](https://github.com/Zenoo/labrute-pixi-fighter) et
[labrute-pixi-static-portrait](https://github.com/Zenoo/labrute-pixi-static-portrait) du projet
[LaBrute](https://github.com/Zenoo/labrute) d'[Eternaltwin](https://eternaltwin.org) (ressources sous licence
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr)). Aucun code du remake n'est repris.
Merci à toute l'équipe de LaBrute.

## Kingdom (version solo)

Kingdom (`games/mx-kingdom/`) reprend les règles de l'archive Motion Twin (`Muxxu/Kingdom/src` : production,
commerce, généraux, batailles, vassaux) et le générateur de carte (`src/data/MapGenerator.hx`), portés en JavaScript,
ainsi que les images du site (`Muxxu/Kingdom/www/img`). L'archive ne contient pas les SWF compilés : `puzzle.swf`,
`mapview.swf`, `battle.swf` et `minimap.swf` d'origine, les feuilles de style et les pages d'aide (coûts des
bâtiments) viennent des sauvegardes du site rassemblées par Glaurung dans le dépôt
[kingdom-extra](https://gitlab.com/eternaltwin/kingdom/kingdom-extra) d'[Eternaltwin](https://eternaltwin.org)
(licence [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr)). Quelques valeurs absentes
de l'archive (vies des unités, seuils des titres, coûts des machines de guerre) ont été vérifiées dans le remake
[EternalKingdom](https://gitlab.com/eternaltwin/kingdom/kingdom) ; aucun code du remake n'est repris.
Les seigneurs rivaux joués par l'ordinateur sont une création KotionTwin (sur Muxxu, tous les seigneurs étaient des joueurs).

## Teacher Story (version solo)

Teacher Story (`games/teacher-story/`) utilise le client Flash d'origine (`client.fr.swf`) et les données du jeu
(`gameData.json`) sauvegardés par la communauté dans le dépôt
[teacher-story-extra](https://gitlab.com/eternaltwin/teacher-story/teacher-story-extra) d'[Eternaltwin](https://eternaltwin.org)
(licence [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr)), ainsi que les images et
musiques du site de l'archive Motion Twin (`TeacherStory/www`). Le client est légèrement retouché pour renvoyer l'état
des cours à la page ; le serveur et le site (missions, progression, boutique) sont une recréation KotionTwin.

## Outils tiers

- [Ruffle](https://ruffle.rs) : émulateur Flash, licences MIT / Apache 2.0, chargé depuis jsDelivr (non inclus dans le dépôt).
