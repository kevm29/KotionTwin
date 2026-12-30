// Kingdom (Muxxu) : données du jeu. Les fichiers XML d'origine (buildings.xml, units.xml…)
// manquent dans l'archive : coûts, noms et textes sont repris des pages d'aide et des
// infobulles du site kingdom.muxxu.com sauvegardées par Eternaltwin (kingdom-extra,
// DataMTKingdom), les points de vie des unités du remake EternalKingdom.

export const RES = ['food', 'gold', 'wood', 'metal', 'lin', 'horse'];
export const RES_INFO = {
  food: { name: 'Nourriture', desc: 'La nourriture est produite par les <em>paysans</em> et permet de nourrir la population de la ville.' },
  gold: { name: 'Or', desc: "L'or est produit par les <em>marchands</em> et permet de payer les soldats." },
  wood: { name: 'Bois', desc: 'Le bois est produit par les <em>bûcherons</em> et utilisé pour construire des bâtiments.' },
  metal: { name: 'Métal', desc: "Le métal est extrait des mines et permet entre autres d'améliorer les soldats en <em>paladins</em>.", place: 'Mine de métal', placePre: 'une ' },
  lin: { name: 'Lin', desc: "Le lin se trouve dans certains lieux et permet entre autres d'améliorer les soldats en <em>archers</em>.", place: 'Champ de lin', placePre: 'un ' },
  horse: { name: 'Chevaux', desc: "Les chevaux se capturent dans les prairies et permettent entre autres d'améliorer les soldats en <em>cavaliers</em>.", place: 'Prairie', placePre: 'une ' },
};
// image du panneau de mapview.swf (numéros vérifiés à l'écran : resources.xml manque dans l'archive)
export const RES_MAPGFX = { metal: 1, horse: 2, lin: 3 };

// ordre de l'énumération PuzzlePiece (cases de la grille de production)
export const PIECES = ['food', 'gold', 'wood', 'build', 'soldier', 'people', 'gather', 'again'];

export const PEOPLE = [
  { id: 'farmer', f: 'farmers', name: 'Paysan', names: 'Paysans', desc: 'Les paysans produisent la nourriture permettant de nourrir la population.' },
  { id: 'wooder', f: 'wooders', name: 'Bûcheron', names: 'Bûcherons', desc: 'Les bûcherons approvisionnent la ville en bois permettant la construction de bâtiments.' },
  { id: 'worker', f: 'workers', name: 'Ouvrier', names: 'Ouvriers', desc: 'Les ouvriers travaillent sur les chantiers à la construction des bâtiments de la ville.' },
  { id: 'mercht', f: 'merchants', name: 'Marchand', names: 'Marchands', desc: "Les marchands produisent de l'or grâce à leur commerce, ce qui permet de payer les soldats." },
  { id: 'recrut', f: 'recruiters', name: 'Recruteur', names: 'Recruteurs', desc: 'Les recruteurs permettent d\'accélérer la construction des armées.' },
];
export const PEOPLE_PEND = { id: 'pend', f: 'pending', name: 'Citoyen', names: 'Citoyens', desc: 'Un nouveau citoyen attend que vous lui choisissiez un métier.' };

// ordre de db.Units / EUnit (et des images de battle.swf)
export const UNITS = [
  { id: 'sold', name: 'Soldat', names: 'Soldats', life: 50, desc: "Un bon soldat qui fera bien son travail tant qu'il sera payé." },
  { id: 'arch', name: 'Archer', names: 'Archers', life: 70, desc: "Grâce à ses flèches perçantes, un archer dispose d'un bonus de +100% contre les piquiers et les paladins." },
  { id: 'cav', name: 'Cavalier', names: 'Cavaliers', life: 70, desc: "La rapidité du cavalier lui permet d'obtenir un bonus de +100% contre les archers." },
  { id: 'pal', name: 'Paladin', names: 'Paladins', life: 100, desc: "L'armure du paladin lui donne une forte robustesse qui saura décourager la plupart de ses adversaires." },
  { id: 'piq', name: 'Piquier', names: 'Piquiers', life: 70, desc: 'La longue lance du piquier lui donne un avantage de +150% contre les unités à cheval.' },
  { id: 'chev', name: 'Chevalier', names: 'Chevaliers', life: 70, desc: 'La puissance du chevalier lui donne un avantage de +100% contre les soldats.' },
  { id: 'caa', name: 'Archer Monté', names: 'Archers Montés', life: 80, desc: "Agile, rapide, resistant et polyvalent l'archer monté permet d'annuler tous les bonus des unités contre lesquelles il combat." },
  { id: 'bal', name: 'Baliste', names: 'Balistes', life: 60, machine: true, desc: "Une baliste est une unité ayant un bonus de +200% mais uniquement lors de la défense d'une ville ou d'un lieu." },
  { id: 'cat', name: 'Catapulte', names: 'Catapultes', life: 60, machine: true, desc: "Une catapulte est une unité ayant un bonus de +200% mais uniquement lors de l'attaque d'une ville ou d'un lieu." },
];
export const U = Object.fromEntries(UNITS.map((u, i) => [u.id, i]));

// titres (gloire = taille du royaume à l'apogée)
export const TITLES = [
  { id: 'cheva', name: 'Chevalier', size: 1 },
  { id: 'seign', name: 'Seigneur', size: 3 },
  { id: 'baron', name: 'Baron', size: 7 },
  { id: 'vicom', name: 'Vicomte', size: 10 },
  { id: 'comte', name: 'Comte', size: 15 },
  { id: 'marqu', name: 'Marquis', size: 20 },
  { id: 'duc', name: 'Duc', size: 30 },
  { id: 'princ', name: 'Prince', size: 50 },
  { id: 'roi', name: 'Roi', size: 75 },
  { id: 'emper', name: 'Empereur', size: 100 },
];
export function titleOf(maxTerritory) {
  let t = TITLES[0];
  for (const x of TITLES) if (maxTerritory >= x.size) t = x;
  return t;
}

const L = (levels) => levels.map(([cost, turns]) => ({ cost, turns }));
// coûts par niveau (page d'aide « coût construction bâtiments »)
export const BUILDINGS = {
  palace: { name: 'Palais', levels: L([[{ wood: 15 }, 2], [{ food: 100, gold: 200, wood: 250 }, 24], [{ food: 200, gold: 400, wood: 500 }, 54], [{ food: 800, gold: 1500, wood: 2000 }, 120], [{ food: 2000, gold: 3250, wood: 4750 }, 240]]),
    titles: [null, 'seign', 'vicom', 'marqu', 'princ'],
    desc: 'Le Palais est le bâtiment central de la capitale mais aussi le centre de votre pouvoir.',
    up: "Améliorer votre Palais vous permettra d'améliorer vos bâtiments au niveau suivant." },
  store: { name: 'Grenier', levels: L([[{ wood: 40 }, 2], [{ wood: 100 }, 4], [{ wood: 200 }, 9], [{ wood: 800 }, 20], [{ wood: 1900 }, 40]]),
    desc: 'Le Grenier vous permet de stocker votre nourriture, ce qui est particulièrement utile en cas de famine prolongée.',
    up: 'Plus le Grenier de la ville est grand et plus votre stock maximum de nourriture augmentera.' },
  market: { name: 'Marché', levels: L([[{ gold: 20, wood: 40 }, 4], [{ gold: 40, wood: 100 }, 8], [{ gold: 80, wood: 200 }, 18], [{ gold: 300, wood: 800 }, 40], [{ gold: 650, wood: 1900 }, 80]]),
    desc: "Le Marché augmente l'activité des marchands de votre ville, ce qui vous permettra de financer vos coûteuses campagnes militaires.",
    up: "Améliorer votre marché rendra vos Marchands plus efficaces et ils produiront donc plus d'or." },
  hut: { name: 'Cabane', levels: L([[{ wood: 60 }, 4], [{ wood: 150 }, 8], [{ wood: 300 }, 18], [{ wood: 1200 }, 40], [{ wood: 2850 }, 80]]),
    desc: "La Cabane est le lieu de travail de vos <em>Bûcherons</em>. C'est un lieu bruyant où sont entassés de grandes quantités de bois et parait-il d'alcool.",
    up: 'Une cabane plus grande vous permettra d\'augmenter à la fois la production de bois par les Bûcherons mais aussi le stock maximum de bois que votre ville peut conserver.' },
  farm: { name: 'Ferme', levels: L([[{ wood: 20 }, 8], [{ wood: 50 }, 16], [{ wood: 100 }, 36], [{ wood: 400 }, 80], [{ wood: 950 }, 160]]),
    desc: 'La Ferme est habitée par vos <em>Paysans</em> et contribue à nourrir la population de votre ville, à condition que le blé veuille bien pousser !',
    up: 'Plus la Ferme de la ville est développée et plus la production de nourriture par les Paysans augmente.' },
  yard: { name: 'Chantier', levels: L([[{ food: 40, wood: 40 }, 8], [{ food: 100, wood: 100 }, 16], [{ food: 200, wood: 200 }, 36], [{ food: 800, wood: 800 }, 80], [{ food: 2000, wood: 1900 }, 160]]),
    desc: "Quand les <em>Ouvriers</em> n'ont rien à construire, ils produiront quand-même un peu d'or et de nourriture s'ils ont un Chantier où s'occuper. Mais attention à toujours porter un casque... Surtout quand ils s'amusent au lancer de marteau !",
    up: "L'amélioration du Chantier permettra à vos Ouvriers de produire un peu de nourriture et d'or quand vous effectuez l'action construire et qu'aucun bâtiment n'est en cours de construction." },
  casern: { name: 'Caserne', levels: L([[{ food: 40, gold: 100 }, 2], [{ food: 100, gold: 200 }, 4], [{ food: 200, gold: 400 }, 9], [{ food: 800, gold: 1500 }, 20], [{ food: 2000, gold: 3250 }, 40]]),
    desc: "Engagez-vous qu'ils disaient ! La Caserne vous permet de recruter des <em>Soldats</em> qui viendront défendre la ville contre les attaques de vos ennemis.",
    up: 'Chaque agrandissement de la caserne vous donnera la possibilité d\'avoir quelques soldats qui ne demanderont aucun salaire. Au niveau 2, elle permet de former des <em>Recruteurs</em>.' },
  hq: { name: 'Quartier Général', requires: ['casern'], levels: L([[{ food: 40, gold: 100 }, 4], [{ food: 100, gold: 200 }, 8], [{ food: 200, gold: 400 }, 18], [{ food: 800, gold: 1500 }, 40], [{ food: 2000, gold: 3250 }, 80]]),
    desc: "On reconnait le Quartier Général aux bonnes odeurs qui s'en échappent vers l'heure du déjeuner. Mais il ne s'agit pas d'une simple cantine trois-étoiles car il abrite les <em>Généraux</em> de passage.",
    up: 'Chaque amélioration du Quartier Général vous permettra de contrôler un Général supplémentaire pour mener vos armées.' },
  wshop: { name: 'Atelier', requires: ['casern'], levels: L([[{ gold: 40, wood: 40 }, 16], [{ gold: 80, wood: 100 }, 32], [{ gold: 160, wood: 200 }, 72], [{ gold: 600, wood: 800 }, 160], [{ gold: 1300, wood: 1900 }, 320]]),
    desc: "L'Atelier est un lieu où on assemble les machines de guerre <em>Balistes</em> et <em>Catapultes</em>, particulièrement meutrières pour peu qu'on les manie correctement.",
    up: 'Un Atelier plus grand diminuera les coûts des Balistes et des Catapultes et augmentera aussi la productivité de vos Ouvriers.' },
  academ: { name: 'Académie Militaire', requires: ['casern'], levels: L([[{ food: 40, gold: 160 }, 6], [{ food: 100, gold: 320 }, 12], [{ food: 200, gold: 640 }, 27], [{ food: 800, gold: 2400 }, 60], [{ food: 2000, gold: 5200 }, 120]]),
    desc: "L'Académie est un lieu de formation pour les unités d'élite, mais aussi pour les fils de généraux qui ont eu du piston et rêvent de devenir <em>Chevalier</em> ou <em>Archer Monté</em>.",
    up: "Améliorer l'Académie vous permettra de réduire le coût d'amélioration d'un Soldat en Chevalier ou en Archer Monté." },
  tour: { name: 'Tour de Garde', requires: ['casern'], levels: L([[{ food: 40, lin: 5, metal: 5 }, 22], [{ food: 100, lin: 20, metal: 20 }, 44], [{ food: 200, lin: 40, metal: 40 }, 99], [{ food: 800, lin: 70, metal: 70 }, 220], [{ food: 2000, lin: 100, metal: 100 }, 440]]),
    desc: 'La Tour de Garde permet d\'améliorer les simples Soldats en <em>Paladins</em>. On voit les ennemis de très loin depuis là-haut, ce qui en fait un endroit privilégié pour les futurs déserteurs.',
    up: "Améliorer la Tour de Garde vous permettra de réduire le coût d'amélioration d'un Soldat en Paladin." },
  wall: { name: 'Mur', requires: ['casern'], levels: L([[{ wood: 200 }, 10], [{ wood: 500 }, 20], [{ wood: 1000 }, 45], [{ wood: 4000 }, 100], [{ wood: 9500 }, 200]]),
    desc: 'Le Mur permet d\'empêcher les Généraux des autres joueurs de traverser les lieux de votre royaume qui sont défendus.',
    up: 'Améliorer le Mur vous permettra de ralentir les attaques ennemies sur votre capitale, en diminuant le nombre de duels lors d\'une bataille.' },
  forge: { name: 'Forge', levels: L([[{ food: 20, wood: 60, metal: 5 }, 14], [{ food: 50, wood: 150, metal: 20 }, 28], [{ food: 100, wood: 300, metal: 40 }, 63], [{ food: 400, wood: 1200, metal: 70 }, 140], [{ food: 1000, wood: 2850, metal: 100 }, 280]]),
    desc: 'La Forge est un lieu surchauffé rempli de vapeurs nauséabondes. On y fabrique les lances qui équipent les <em>Piquiers</em> et on y stocke aussi du métal.',
    up: "Agrandir la Forge vous permettra de réduire le coût d'amélioration d'un Soldat en Piquier et d'augmenter votre stock maximum de métal." },
  stable: { name: 'Etables', levels: L([[{ gold: 140, wood: 60, horse: 5 }, 4], [{ gold: 280, wood: 150, horse: 20 }, 8], [{ gold: 560, wood: 300, horse: 40 }, 18], [{ gold: 2100, wood: 1200, horse: 70 }, 40], [{ gold: 4550, wood: 2850, horse: 100 }, 80]]),
    desc: 'On repère facilement la direction des Etables grâce à l\'odeur. Mais pas question de critiquer, les <em>Cavaliers</em> sont très susceptibles quand il s\'agit de leurs montures.',
    up: "Agrandir les Etables vous permettra de réduire le coût d'amélioration d'un Soldat en Cavalier et d'augmenter votre stock maximum de chevaux." },
  archer: { name: 'Archerie', levels: L([[{ gold: 60, wood: 160, lin: 5 }, 2], [{ gold: 120, wood: 400, lin: 20 }, 4], [{ gold: 240, wood: 800, lin: 40 }, 9], [{ gold: 900, wood: 3200, lin: 70 }, 20], [{ gold: 1950, wood: 7600, lin: 100 }, 40]]),
    desc: "Il vaut mieux ne pas se promener du côté de l'Archerie à l'heure de l'apéritif, car il arrive parfois de se retrouver en face d'une flèche égarée par un <em>Archer</em> ayant forcé sur la boisson.",
    up: "Agrandir l'Archerie vous permettra de réduire le coût d'amélioration d'un Soldat en Archer." },
  cauldr: { name: 'Chaudron', requires: ['forge'], levels: L([[{ wood: 80 }, 12], [{ wood: 200 }, 24], [{ wood: 400 }, 54], [{ wood: 1600 }, 120], [{ wood: 3800 }, 240]]),
    desc: 'Le Chaudron vous permettra de faire fondre de vastes quantités de terre ocre pour en extraire un peu de métal. Pas très écologique, mais ça marche.',
    up: "Améliorer l'efficacité du Chaudron vous permettra d'avoir un meilleur bilan énergétique, et donc de consommer moins de bois par unité de métal produite." },
  butch: { name: 'Boucherie', requires: ['stable'], levels: L([[{ food: 30, gold: 120 }, 2], [{ food: 75, gold: 240 }, 4], [{ food: 150, gold: 480 }, 9], [{ food: 600, gold: 1800 }, 20], [{ food: 1500, gold: 3900 }, 40]]),
    desc: 'La faim justifie parfois les moyens. En cas de famine, un cheval pourra toujours nourrir votre population.',
    up: "Améliorer l'efficacité de la Boucherie vous permettra d'obtenir plus de nourriture pour chaque cheval (miam !)" },
  factry: { name: 'Manufacture', requires: ['archer'], levels: L([[{ gold: 60, wood: 100 }, 4], [{ gold: 120, wood: 250 }, 8], [{ gold: 240, wood: 500 }, 18], [{ gold: 900, wood: 2000 }, 40], [{ gold: 1950, wood: 4750 }, 80]]),
    desc: 'La Manufacture vous permettra de tisser des vêtements à l\'aide de lin qui seront ensuite vendus contre de l\'or à vos voisins pour que vous puissiez enfin les envahir. On y stocke aussi du lin.',
    up: "Agrandir la Manufacture vous permettra d'augmenter votre stock maximum de lin ainsi que l'or tiré de chaque lin tissé." },
  // machines de guerre : construites comme des bâtiments, ajoutées à la défense
  cat: { name: 'Catapulte', unit: 'cat', requires: ['wshop'], levels: L([[{ wood: 60 }, 24]]),
    desc: 'Construisez une <em>Catapulte</em> pour vous aider lors des attaques des villes adverses.' },
  bal: { name: 'Baliste', unit: 'bal', requires: ['wshop'], levels: L([[{ wood: 240 }, 6]]),
    desc: 'Construisez une <em>Baliste</em> pour défendre votre capitale.' },
};
export const BUILD_ORDER = ['palace', 'store', 'market', 'hut', 'farm', 'yard', 'casern', 'hq', 'wshop', 'academ', 'tour', 'wall', 'forge', 'stable', 'archer', 'cauldr', 'butch', 'factry', 'cat', 'bal'];

// --- noms de villes (le générateur d'origine data/RandomText.hx a perdu son fichier de règles) ---
const SYL1 = ['Puit', 'Tri', 'Gui', 'Gas', 'Aux', 'Is', 'Yer', 'Lu', 'Thi', 'Ann', 'Gen', 'Rol', 'Lom', 'Erm', 'Vau', 'Rad', 'Osa', 'Ang', 'Ab', 'Sig', 'Ech', 'Bro', 'Cas', 'Mor', 'Bel', 'Val', 'Mon', 'Fon', 'Gre', 'Lan', 'Tor', 'Ver', 'Car', 'Dor', 'Mar', 'Sar', 'Bri', 'Cler', 'Ro', 'Pel'];
const SYL2 = ['o', 'a', 'i', 'e', 'ou', 'au', 'ei', 'oi', 'u'];
const SYL3 = ['vuch', 'lir', 'miris', 'ing', 'mes', 'aux', 'nes', 'lac', 'onne', 'ras', 'luch', 'much', 'lude', 'mbes', 'loux', 'loi', 'tel', 'gnac', 'mont', 'ville', 'court', 'bourg', 'gues', 'snil', 'rude', 'lette', 'thou', 'veil', 'ris', 'stel', 'zac', 'vieux'];
const SUFFIX = ['', '', '', '', '', '-les-Mines', '-sur-Mer', '-la-Forêt', '-les-Bains', '-du-Lac', '-le-Vieux', '-en-Vaux', '-la-Haute', '-les-Champs'];
const PREFIX = ['', '', '', '', '', '', 'Sainte-', 'Saint-', 'Château-', 'Mont-', 'Port-'];
export function cityName(rnd) {
  const pick = a => a[rnd(a.length)];
  let n = pick(SYL1).toLowerCase() + pick(SYL2) + pick(SYL3);
  n = n[0].toUpperCase() + n.slice(1);
  return pick(PREFIX) + n + pick(SUFFIX);
}

export const LORD_NAMES = ['Attila', 'Banana', 'Aldebert', 'Gontran', 'Isaure', 'Bertrade', 'Clotaire', 'Frédégonde', 'Hugues', 'Mahaut', 'Enguerrand', 'Ysolde', 'Childéric', 'Aliénor', 'Thibaud', 'Brunehaut', 'Godefroy', 'Mélisende', 'Raoul', 'Héloïse', 'Tancrède', 'Ermengarde', 'Baudouin', 'Pétronille'];
export const GENERAL_NAMES = ['Sauce barbecue', 'Gégé', 'Guerra', 'Sun', 'Moonlight', 'Odile', 'Sacrificio', 'Le Borgne', 'Tête-de-Fer', 'Barbe-Rousse', 'Petit Louis', 'Grosse Bertha', 'Le Hardi', 'Sans-Peur', 'Cœur de Lion', 'Le Bref', 'Main-Leste', 'Croc-Blanc', 'Le Taciturne', 'Pied-Léger'];
