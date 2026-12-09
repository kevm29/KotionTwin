# Intrusion (version solo)

Jeu : `games/mx-intrusion/` (entrée `mx-intrusion` de `data/games.json`).

## Ce qui vient de l'archive Motion Twin (`Muxxu/Intrusion`)

- **Client Flash** : `client/src` (Haxe 2, 13 600 lignes) recompilé tel quel avec Haxe 2.07 en `games/mx-intrusion/swf/client.swf`,
  puis fusionné avec `client/swf/_gfx.swf` par `tools/swfmerge.py` (rôle de `swfmake`).
- **Missions** : `com/MissionGen.hx` et `com/data/TextXml.hx` (code partagé client/serveur à l'origine) compilés en JavaScript
  (`games/mx-intrusion/js/gen.js`, Haxe 2.07 cible JS). La page tire la mission et la transmet au SWF dans `_m`, comme le
  faisait le serveur Muxxu : la mission annoncée dans la liste des contrats est exactement celle que joue le SWF.
- **Données** : `xml/virus.xml` (prix `pr`, niveau requis `l`, virus de départ `start`), `xml/chipsets.xml`, `xml/valuables.xml`
  → `games/mx-intrusion/js/donnees.js` (`mkdata.py`). Primes (`getPrimeByLevel`), réduction après échec (`getPrime`),
  paliers d'XP (`XP_LEVELS`) : fonctions d'origine de `MissionGen`.
- **Sons** (`www/sfx`), **icônes des virus** (`client/dockIcons`), **images du site** (`www/img/design`, `www/img/icons`).

## Retouches du client (`patch_client.py`, `haxe/`)

- `haxe/Codec.hx` : remplace le Codec chiffré de Muxxu. `getData("init")` lit `ktIntrusionInit()` de la page ;
  `Codec.load(url, msg, cb)` appelle `ktIntrusionLoad(url, message sérialisé)` (`start` → `PStart`, `end` → `MISSION_RESULT`).
- `haxe/mt/flash/FastCrypt.hx` (neutre) + `mkres.py` : `xml/_crypt.xml` (absent) est remplacé par un `Hash` Haxe sérialisé
  en clair des 4 XML que le client lisait chiffrés. `haxe/mt/flash/Volatile.hx` (`Volatile<T> = T`), `haxe/mt/Timer.hx` (absent
  de libs-haxe2, 30 i/s).
- Mission absente des paramètres : le SWF la tire lui-même (ancien mode debug).
- `GNetwork.dispatchMoney` : `Data.spread` boucle sans fin quand aucun système n'a de PACK (missions d'entraînement).
- `Live.hx` : les aperçus YouTube / Yahoo n'existent plus, le fichier affiche directement « erreur externe ».
- Traces et exceptions envoyées vers la console du navigateur.
- Fin de partie et erreur fatale : appel direct `ktIntrusionDebrief` / `ktIntrusionQuit` (ExternalInterface) au lieu de
  `getURL("javascript:…")`, qui faisait sortir du plein écran. La page n'utilise pas non plus `confirm()` ni `prompt()`
  (même effet) : confirmations en deux clics.

Le client appelle la page par `haxe.remoting.ExternalConnection` (`hackerConnect`, `JsMain.print`, `printTip`, …) :
`js/ui.js` définit `haxe.remoting.ExternalConnection.doCall` et affiche documents, mails et conseils dans le panneau de droite.
`js/hxser.js` lit et écrit le format `haxe.Serializer`.

## Ce qui est refait (le site Muxxu n'est pas dans l'archive)

- **Contrats** : niveaux 1 à 3 = les trois missions d'entraînement ; ensuite trois contrats (niveau −1, niveau, niveau +1, de 4
  à 10). Succès : prime + 1 XP. Échec ou abandon : prime réduite au contrat suivant (barème d'origine), retiré après 10 échecs.
  Les PACK ouverts rapportent leur valeur (objets de `valuables.xml`) même en cas d'échec.
- **Logithèque** : virus et chipsets aux prix et niveaux de l'archive. **Decks** : 3 decks de 10 virus au plus (les suivants
  ne servent qu'avec Multi-Deck Pro), un chipset installé. **Disque** : fichiers copiés pendant les missions.
- Score envoyé au site : crédits gagnés au total. Sauvegarde locale `kotiontwin:intrusion`.
- Non repris : mode « leet » (ligne de commande), défis, classement entre joueurs.

## Recompiler

```sh
# Haxe 2.07 : http://old-releases.ubuntu.com/ubuntu/pool/universe/h/haxe/haxe_2.7+20110131-3_amd64.deb (dpkg -x)
src/mx-intrusion/build.sh <WebGamesArchives> <racine haxe 2.07>
```
