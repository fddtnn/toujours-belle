/* Ce que chaque page dit d'elle-meme, en un seul endroit.
 *
 * Deux lecteurs s'en servent, et c'est la raison d'etre du fichier : le
 * navigateur, qui met le titre a jour quand on change de page sans
 * recharger, et le script de pre-rendu, qui ecrit un vrai fichier HTML par
 * adresse au moment de la construction. S'ils lisaient deux listes, elles
 * finiraient par diverger, et la page vue par une cliente ne serait plus
 * celle vue par Google.
 *
 * D'ou du JavaScript nu plutot que du TypeScript : Node le lit directement,
 * sans etape de compilation, et Vite aussi.
 *
 * Les textes ne sont pas de la decoration. Un moteur de recherche n'affiche
 * que le titre et la description ; une IA qui repond a « ou acheter une
 * perruque en cheveux naturels en Tunisie » ne lit souvent rien d'autre que
 * le HTML brut, sans executer le moindre script. Tout ce qui compte doit
 * donc tenir ici, et etre vrai.
 */

export const SITE = {
  nom: 'Toujours Belle',
  origine: 'https://www.toujourbelle.com',
  langue: 'fr',
  /* Les sept autres langues de la boutique. Elles partagent une adresse :
     le choix est garde dans le navigateur, pas dans l'URL. On le declare
     donc en x-default plutot qu'en hreflang par langue, qui mentirait. */
  autresLangues: ['ar', 'en', 'es', 'it', 'de', 'tr', 'ru'],
  telephone: '+216 54 983 989',
  whatsapp: '21654983989',
  courriel: 'support@toujourbelle.com',
  pays: 'TN',
  devise: 'TND',
  /* sameAs designe les profils officiels d'une entite, et sert aux moteurs a
     reconnaitre qu'ils parlent bien de la meme boutique. Pointer vers des
     comptes inexistants ne laisse donc pas le champ neutre : il affirme
     quelque chose de faux. Vide tant que la boutique n'a pas de comptes. */
  reseaux: [],
  /* Repris mot pour mot de la FAQ de la boutique, qui est la source. */
  delais: 'Livraison en 5 a 7 jours ouvres en Tunisie, 5 a 10 jours a l\u2019international.',
};

/* priorite et frequence servent au plan du site. Une page catalogue qui
   bouge quand un modele arrive n'a pas le rythme des conditions de vente. */
const CATALOGUE = { priorite: 0.9, rythme: 'weekly' };
const FIXE = { priorite: 0.3, rythme: 'yearly' };

/** @type {{path:string, titre:string, description:string, h1:string, intro:string, type?:string, priorite:number, rythme:string}[]} */
export const PAGES = [
  {
    path: '/',
    titre: 'Toujours Belle — Perruques et extensions en cheveux 100% naturels',
    description:
      'Perruques, extensions, toppers et chignons en cheveux 100% naturels. 16 couleurs, 7 longueurs de 30 a 70 cm. Livraison en Tunisie sous 5 a 7 jours et a l\u2019international.',
    h1: 'Perruques et extensions en cheveux 100% naturels',
    intro:
      'Toujours Belle est une boutique de cheveux 100% naturels et humains : perruques longues, mi-longues, extra-longues et carre long, demi-perruques, toppers, franges, chignons, queues de cheval, extensions et rajouts frontaux. Quatre textures — lisse, ondule, boucle et crepu — en 16 couleurs, du noir naturel au blond miel, a l\u2019auburn et au violet pastel, et en 7 longueurs de 12 pouces (30 cm) a 24 pouces (60 cm). Nos cheveux peuvent etre colores, decolores et lisses comme les votres, et durent de 6 mois a un an avec un entretien adapte. Livraison en 5 a 7 jours ouvres en Tunisie, 5 a 10 jours a l\u2019international. Essayage virtuel en ligne, consultation personnalisee sur demande, et remise speciale pour raisons medicales.',
    priorite: 1.0,
    rythme: 'weekly',
  },

  /* --------------------------------------------------------- catalogue */
  {
    path: '/perruques',
    titre: 'Perruques en cheveux naturels — toutes nos collections | Toujours Belle',
    description:
      'Toutes nos perruques en cheveux 100% naturels : longues, mi-longues, extra-longues, carre long, demi-perruques et toppers. 16 couleurs, lace front et full lace.',
    h1: 'Perruques en cheveux naturels',
    intro:
      'L\u2019ensemble de nos perruques en cheveux 100% naturels et humains, classees par longueur et par type de pose. Chaque modele existe en plusieurs densites et plusieurs montages — 13x4 lace front, full lace, ou standard — et peut etre coiffe, colore et lisse comme des cheveux qui poussent.',
    ...CATALOGUE,
  },
  {
    path: '/perruques-mi-long',
    titre: 'Perruques mi-longues en cheveux naturels | Toujours Belle',
    description:
      'Perruques mi-longues en cheveux 100% naturels, 14 a 18 pouces (35 a 45 cm). Lisses, ondulees, bouclees ou crepues, en 16 couleurs. Livraison Tunisie 5 a 7 jours.',
    h1: 'Collection perruques mi-longues',
    intro:
      'Les perruques mi-longues tombent entre l\u2019epaule et la poitrine — 14 a 18 pouces, soit 35 a 45 cm. C\u2019est la longueur la plus portee au quotidien : assez pour se coiffer et s\u2019attacher, assez courte pour rester facile a entretenir. Disponibles en lisse, ondule, boucle et crepu.',
    ...CATALOGUE,
  },
  {
    path: '/perruques-long',
    titre: 'Perruques longues en cheveux naturels | Toujours Belle',
    description:
      'Perruques longues en cheveux 100% naturels, 20 a 22 pouces (50 a 55 cm). Lace front 13x4 et full lace, 16 couleurs, quatre textures. Livraison en Tunisie et a l\u2019international.',
    h1: 'Collection perruques longues',
    intro:
      'Nos perruques longues descendent jusqu\u2019au milieu du dos — 20 a 22 pouces, soit 50 a 55 cm. Cheveux 100% naturels et humains, montes en lace front 13x4 ou en full lace, avec des densites de 150% a 200% selon le volume recherche.',
    ...CATALOGUE,
  },
  {
    path: '/perruques-extra-long',
    titre: 'Perruques extra-longues en cheveux naturels | Toujours Belle',
    description:
      'Perruques extra-longues en cheveux 100% naturels, 24 pouces (60 cm) et plus. Lisses, ondulees ou bouclees, colorables et lissables.',
    h1: 'Collection perruques extra-longues',
    intro:
      'Les plus longues de la boutique : 24 pouces (60 cm) et au-dela. Reservees aux cheveux 100% naturels, car a cette longueur la matiere se voit — une fibre synthetique ne tombe pas de la meme facon et ne supporte ni la chaleur ni la couleur.',
    ...CATALOGUE,
  },
  {
    path: '/perruques-carre-long',
    titre: 'Perruques carre long en cheveux naturels | Toujours Belle',
    description:
      'Perruques carre long (long bob) en cheveux 100% naturels. Une coupe nette qui tombe sur les epaules, en 16 couleurs.',
    h1: 'Collection carre long',
    intro:
      'Le carre long — long bob — tombe juste sur les epaules, coupe droite ou legerement degradee. Une coupe qui structure le visage sans la contrainte d\u2019une longueur a entretenir.',
    ...CATALOGUE,
  },
  {
    path: '/demi-perruques',
    titre: 'Demi-perruques en cheveux naturels | Toujours Belle',
    description:
      'Demi-perruques en cheveux 100% naturels : du volume et de la longueur en gardant vos cheveux visibles sur le dessus. Pose en quelques secondes.',
    h1: 'Demi-perruques',
    intro:
      'Une demi-perruque se clipse sous vos propres cheveux et laisse le dessus de la tete decouvert : c\u2019est votre racine et votre raie que l\u2019on voit, ce qui rend le resultat tres difficile a deceler. Elle se met et se retire en quelques secondes.',
    ...CATALOGUE,
  },
  {
    path: '/topper',
    titre: 'Toppers cheveux naturels — volume sur le dessus | Toujours Belle',
    description:
      'Toppers en cheveux 100% naturels pour couvrir une raie qui s\u2019elargit ou un dessus clairseme. Pose par clips, sans colle.',
    h1: 'Toppers',
    intro:
      'Un topper couvre le dessus du crane — la raie, le sommet, la zone qui se degarnit la premiere — sans toucher au reste de la chevelure. Il se fixe par clips, sans colle, et se retire le soir. C\u2019est la reponse la plus discrete a une chevelure qui s\u2019affine.',
    ...CATALOGUE,
  },
  {
    path: '/secret-volume',
    titre: 'Secret Volume — volume instantane en cheveux naturels | Toujours Belle',
    description:
      'Secret Volume : une piece en cheveux 100% naturels qui ajoute du volume en quelques secondes, sans tresse ni colle.',
    h1: 'Secret Volume',
    intro:
      'Une piece pensee pour une seule chose : le volume, tout de suite. Elle se pose sans tresse prealable et sans colle, et disparait sous vos cheveux.',
    ...CATALOGUE,
  },
  {
    path: '/franges',
    titre: 'Franges en cheveux naturels — a clipser | Toujours Belle',
    description:
      'Franges en cheveux 100% naturels, a clipser. Changer de tete sans couper, et revenir en arriere le lendemain.',
    h1: 'Franges',
    intro:
      'Une frange a clipser permet d\u2019essayer la coupe avant de la faire — et de revenir en arriere le lendemain. En cheveux naturels, elle se coiffe et se raccourcit chez votre coiffeur pour epouser exactement votre visage.',
    ...CATALOGUE,
  },
  {
    path: '/chignons',
    titre: 'Chignons en cheveux naturels — prets a poser | Toujours Belle',
    description:
      'Chignons en cheveux 100% naturels, prets a poser. Pour un mariage, une soiree ou un jour ou le temps manque.',
    h1: 'Chignons',
    intro:
      'Un chignon pret a poser se fixe sur une queue de cheval et tient la soiree. En cheveux naturels, il prend la lumiere comme les votres, ce qu\u2019une fibre synthetique ne sait pas faire sous un flash.',
    ...CATALOGUE,
  },
  {
    path: '/queues',
    titre: 'Queues de cheval en cheveux naturels | Toujours Belle',
    description:
      'Queues de cheval en cheveux 100% naturels, a clipser ou a enrouler. Longueur et densite immediates.',
    h1: 'Queues de cheval',
    intro:
      'Une queue de cheval rapportee donne d\u2019un coup la longueur et la densite qui manquent. Elle s\u2019enroule autour de votre propre attache et se fond dedans.',
    ...CATALOGUE,
  },
  {
    path: '/extensions',
    titre: 'Extensions de cheveux 100% naturels | Toujours Belle',
    description:
      'Extensions en cheveux 100% naturels : a clips, a bandes ou a keratine. 16 couleurs, 7 longueurs. Duree de vie 6 mois a 1 an.',
    h1: 'Extensions de cheveux naturels',
    intro:
      'Nos extensions sont en cheveux 100% naturels et humains : elles se lavent, se lissent, se bouclent et se colorent comme les votres. Avec un entretien adapte — shampooing sans sulfate une a deux fois par semaine, protecteur de chaleur, rangement a plat — elles durent de 6 mois a un an, parfois davantage.',
    ...CATALOGUE,
  },
  {
    path: '/frontaux',
    titre: 'Rajouts frontaux en cheveux naturels | Toujours Belle',
    description:
      'Rajouts frontaux en cheveux 100% naturels pour densifier l\u2019avant de la chevelure et les tempes.',
    h1: 'Rajouts frontaux',
    intro:
      'Les rajouts frontaux densifient l\u2019avant de la chevelure et les tempes — la zone que tout le monde regarde en premier et qui se degarnit souvent la premiere.',
    ...CATALOGUE,
  },
  {
    path: '/perruques-garcon',
    titre: 'Perruques courtes garcon en cheveux naturels | Toujours Belle',
    description:
      'Perruques courtes coupe garcon en cheveux 100% naturels. Legeres, nettes, faciles a porter tous les jours.',
    h1: 'Perruques coupe garcon',
    intro:
      'Une coupe courte en cheveux naturels : legere a porter, nette a regarder, et sans l\u2019entretien d\u2019une longueur. Elle convient particulierement a une premiere perruque.',
    ...CATALOGUE,
  },
  {
    path: '/accessoires',
    titre: 'Accessoires perruques — pose, soin et rangement | Toujours Belle',
    description:
      'Tout pour poser, entretenir et ranger une perruque : colles et dissolvants, bonnets, brosses, shampooings sans sulfate, tetes et supports.',
    h1: 'Pose, soin et rangement',
    intro:
      'Une perruque dure aussi longtemps que le soin qu\u2019on lui donne. Colles et dissolvants, bonnets, brosses a picots, shampooings sans sulfate, tetes de pose et supports de rangement.',
    ...CATALOGUE,
  },
  {
    path: '/wedding',
    titre: 'Extensions et chignons de mariage — Collection Mariee | Toujours Belle',
    description:
      'Collection mariee : extensions, chignons et perruques en cheveux 100% naturels pour le jour du mariage. Essai et consultation sur demande.',
    h1: 'Collection Mariee',
    intro:
      'Le jour d\u2019un mariage, la coiffure tient de huit heures du matin a la fin de la soiree, et passe sous des centaines de photographies. Nos pieces de mariage sont en cheveux 100% naturels, qui prennent la lumiere et le flash comme votre propre chevelure. Essai et consultation personnalisee sur demande.',
    priorite: 0.8,
    rythme: 'monthly',
  },
  {
    path: '/resultats',
    titre: 'Avant / apres — transformations de nos clientes | Toujours Belle',
    description:
      'Photographies avant et apres de poses realisees pour nos clientes : perruques, extensions, toppers et chignons.',
    h1: 'Transformations',
    intro:
      'Des poses reelles, photographiees avant et apres, pour juger du rendu plutot que de la description.',
    priorite: 0.7,
    rythme: 'monthly',
  },
  {
    path: '/try-on',
    titre: 'Essayage virtuel de perruques en ligne — gratuit | Toujours Belle',
    description:
      'Essayez nos perruques en ligne depuis votre telephone, gratuitement et sans inscription : la perruque se place sur votre photo.',
    h1: 'Essayage virtuel',
    intro:
      'Essayez une perruque sur votre propre visage avant de commander, depuis le navigateur de votre telephone. Gratuit, sans inscription, et rien n\u2019est envoye : l\u2019image reste sur votre appareil.',
    priorite: 0.8,
    rythme: 'monthly',
  },
  {
    path: '/e-gift-cards',
    titre: 'Cartes cadeaux Toujours Belle',
    description:
      'Offrez une carte cadeau Toujours Belle : le montant de votre choix, a utiliser sur toute la boutique.',
    h1: 'Cartes cadeaux',
    intro:
      'Une carte cadeau laisse le choix de la longueur, de la couleur et de la texture a celle qui la recoit — trois decisions qu\u2019il vaut mieux ne pas prendre a sa place.',
    priorite: 0.5,
    rythme: 'monthly',
  },
  {
    path: '/rewards',
    titre: 'Programme de fidelite | Toujours Belle',
    description: 'Le programme de fidelite Toujours Belle : des points a chaque commande.',
    h1: 'Fidelite',
    intro: 'Chaque commande compte des points, a faire valoir sur les suivantes.',
    priorite: 0.5,
    rythme: 'monthly',
  },

  /* ------------------------------------------------------ informations */
  {
    path: '/faq',
    titre: 'Questions frequentes — cheveux naturels, couleurs, entretien | Toujours Belle',
    description:
      'Nos cheveux sont-ils vraiment naturels, comment choisir sa couleur et sa longueur, comment entretenir ses extensions, quels delais de livraison : les reponses.',
    h1: 'Questions frequentes',
    intro:
      'Les questions qu\u2019on nous pose le plus souvent, et les reponses, sur la nature des cheveux, le choix de la couleur et de la longueur, l\u2019entretien, la duree de vie et la livraison.',
    type: 'faq',
    priorite: 0.8,
    rythme: 'monthly',
  },
  {
    path: '/livraison',
    titre: 'Livraison et expedition | Toujours Belle',
    description:
      'Livraison en 5 a 7 jours ouvres en Tunisie et 5 a 10 jours a l\u2019international. Le reglement se fait avant l\u2019envoi du colis.',
    h1: 'Livraison',
    intro:
      'Nous livrons en 5 a 7 jours ouvres en Tunisie et en 5 a 10 jours a l\u2019international. Il n\u2019y a pas de paiement a la livraison : le reglement se fait avant l\u2019envoi du colis.',
    priorite: 0.6,
    rythme: 'monthly',
  },
  {
    path: '/reclamation',
    titre: 'Ouvrir une reclamation | Toujours Belle',
    description:
      'Un probleme avec une commande ? Ouvrez une reclamation avec photos et suivez la reponse de la boutique en ligne.',
    h1: 'Reclamation',
    intro:
      'Decrivez le probleme, joignez des photographies, et vous recevrez un lien pour suivre la reponse de la boutique sans avoir a rappeler.',
    priorite: 0.4,
    rythme: 'yearly',
  },
  {
    path: '/conditions',
    titre: 'Conditions generales de vente | Toujours Belle',
    description: 'Les conditions generales de vente de la boutique Toujours Belle.',
    h1: 'Conditions generales de vente',
    intro: 'Les conditions dans lesquelles une commande est passee, reglee et expediee.',
    ...FIXE,
  },
  {
    path: '/privacy',
    titre: 'Politique de confidentialite | Toujours Belle',
    description:
      'Quelles donnees la boutique conserve, pourquoi, et ce qui n\u2019est charge qu\u2019avec votre accord.',
    h1: 'Politique de confidentialite',
    intro:
      'Ce que la boutique conserve, pourquoi elle le conserve, et ce qui n\u2019est charge qu\u2019apres votre accord.',
    ...FIXE,
  },
];

/* Le panier, l'administration et la connexion n'ont rien a faire dans un
   moteur de recherche : ni l'un ni l'autre ne mene a une page qu'une
   inconnue puisse lire. On les nomme ici pour les tenir hors du plan du
   site et leur poser une balise noindex. */
export const PRIVEES = ['/checkout', '/admin', '/login'];
