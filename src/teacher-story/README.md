# Teacher Story (Motion Twin, 2013) — version solo

Page : `games/teacher-story/index.html`.

## Ce qui vient d'où

- **Client Flash** : `client.fr.swf` d'origine (AS3, Flash 11, Haxe 2, noms obfusqués par obfu9), sauvegardé par la
  communauté dans [teacher-story-extra](https://gitlab.com/eternaltwin/teacher-story/teacher-story-extra)
  (`swf-original/`, licence CC BY-NC-SA 4.0). Il tourne dans Ruffle (rendu `wgpu-webgl`). Le client contient toute
  la logique d'un cours (`logic.Solver`) et rejoue la liste des actions déjà jouées à chaque chargement.
- **Données** (actions, élèves, objets, compétences, assistants, en français) : `gameData.json`, extrait du client
  par la même communauté (« ts-gamedata »), converti par `make_data.py` en `games/teacher-story/js/donnees.js`.
- **Images et musiques du site** : archive Motion Twin `TeacherStory/www`.
- **Refait** : le serveur (missions, classes, élèves, objectifs, périodes, XP, niveaux, compétences, assistants, or,
  objets) dans `js/serveur.js`, le site dans `js/ui.js`, sauvegarde `localStorage` (`kotiontwin:teacher-story`).

## Retouche du client (`patch_client.py`)

```
python3 src/teacher-story/patch_client.py client.fr.swf games/teacher-story/swf/client.swf
```

La méthode `Manager.jsCall` (callback ExternalInterface `_js`) reçoit une branche « mousewheel » détournée :
elle appelle `ExternalInterface.call("ktDump", Serializer.serialize(solver))` avec `useCache` et
`useEnumIndex`. La page appelle `player._js('mousewheel', [])` après chaque action et en fin de cours, puis lit
l'état (notes, self-control, or, journal du cours) avec `KtHx.unserialize` (`js/hxser.js`).

## Protocole

- Flashvars `k=CLÉ`, `d=CLÉ+ClientInit sérialisé` (mode « FAKE » du Codec : en clair quand les données commencent
  par la clé). Les enums sont envoyées par index.
- `Codec.load` poste `__d=CLÉ+SendAction` vers `http://kt.local/action` ; `fetch` est surchargé par la page et
  répond `CLÉ+{_r,_ok,_leftAct,_url}` sérialisé.
- Les URL de navigation (`_urlNext`…) sont des `javascript:ktTs('suivant')//`, que Ruffle exécute.

## Pièges

- `StudentData._pet` doit être un objet (`{_a, _k}`), sinon erreur #1009.
- Les noms obfusqués contiennent des caractères de contrôle : les comparer après les avoir retirés.
- Le SWF a deux balises ABC : la grande est celle du jeu.
- Après `suivant`, il faut détruire et recréer le lecteur Ruffle (sinon l'ancienne période reste affichée).
- Tests headless : retirer `#hardware-acceleration-modal` du shadow DOM, clics lents.
