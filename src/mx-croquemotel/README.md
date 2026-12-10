# CroqueMotel (Muxxu, 2011) — version solo

Page : `games/mx-croquemotel/index.html` (id catalogue `mx-croquemotel`).

## Principe

- **Client Flash** : `Muxxu/Hotel/flash/src` (Haxe 2, Flash 10 AS3) recompilé avec Haxe 2.07 et `_gfx.swf`
  (décompressé, sinon Haxe 2.07 le dit « corrompu ») → `games/mx-croquemotel/swf/client.swf`.
- **Serveur** : `Muxxu/Hotel/com` (Solver.hx, _Hotel, _Client, _Room, Quest, Shop, TalentXml…) compilé en
  JavaScript (`-js`) → `games/mx-croquemotel/js/serveur.js`, objet `window.KtHotel`. C'est la logique d'origine :
  arrivées des clients, nuits, paiements, taxes, événements, missions, recherche, campagnes.
- Le `Codec` Muxxu (absent) est remplacé par `cli/Codec.hx` : l'action est sérialisée (haxe.Serializer) et envoyée à
  `window.ktHotelAction`, qui appelle `KtHotel.action(sauvegarde, action, décalage)` et renvoie le `Rsult` sérialisé.
- L'API JavaScript du jeu (`haxe.remoting.ExternalConnection` « cnx » : setLog, setMoney, print, inject, htmlPopUp…)
  est servie par `js/ui.js` ; les appels inverses (`GameJsApi._unlockGame`, `_clientCall`) passent par
  `player.externalRemotingCall`.
- Sauvegarde : localStorage `kotiontwin:croquemotel` = `{ v:1, h:<hôtel sérialisé>, off:<décalage d'horloge en ms> }`.

## Ce qui est refait (site absent de l'archive)

- Gabarits templo `mini/*.mtt` (mission, bilan de nuit, semaine, niveau, retour d'absence, fiche client) :
  `srv/KtTpl.hx`.
- Pages : journal, supermarché, recherche (arbre de spécialités), sponsors (campagnes), mon hôtel (renommer,
  appeler un client, avancer le temps, léguer l'hôtel, recommencer) : `srv/KtServer.hx` (`state`, `site`) + `js/ui.js`.
- Jetons Muxxu → C€ : 1 jeton = 15 C€ (`KtServer.TOKEN`). Les « détournements de fonds » (argent contre jetons) sont retirés.
- « Léguer l'hôtel » : nouvel hôtel de départ rapide (`Solver.newHotel(date, true)`), une étoile de plus, +150 prestige
  (règle supposée, la page d'origine manque).
- Score du site : prestige.

## Retouches

- `patch_server.py` : `#if neko` → `#if (neko||js)`, lecture des XML par `KtFiles` (ressources), `template()` → `KtTpl`,
  `_Hotel.getQuest` réécrit (Haxe 2 -js refuse un `try` dans une expression).
- `srv/DateTools.hx` : copie du std Haxe 2 avec `%b %B %a %A` en français (non gérés en JS).
- `patch_client.py` : retrait de la visite d'hôtels d'amis, `getDecoPos` non inline (erreur #1034 en AS3 avec Haxe 2.07).
- `lib/` : `mt.deepnight.Range` (ancienne place de `deprecated/Range`), `mt.BitCodec` (bouchon) ; `Tweenie` de libs-haxe2
  recopié avec `Reflect.setField/field` (Haxe 2.07 n'a pas `setProperty`).

## Pièges

- Le jeu dessine ses textures avec `BitmapData.draw` : seuls les rendus **wgpu** de Ruffle le font ; Canvas et WebGL
  simple bloquent le chargement (« Chargement… »). La page force `wgpu-webgl` ; `?rendu=…` pour tester un autre rendu.
- Ne jamais reculer l'horloge (`off`) : le Solver rejouerait les nuits déjà passées.

## Reconstruire

```
src/mx-croquemotel/build.sh <WebGamesArchives> <racine haxe 2.07 extraite par dpkg -x>
```
Haxe 2.07 : http://old-releases.ubuntu.com/ubuntu/pool/universe/h/haxe/haxe_2.7+20110131-3_amd64.deb
