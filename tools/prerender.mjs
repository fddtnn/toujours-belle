/* Ecrit un vrai fichier HTML par adresse, apres la construction.
 *
 * Pourquoi : la boutique est une application qui se dessine dans le
 * navigateur. Le fichier qu'un serveur envoie ne contient qu'un <div> vide
 * et un script. Google finit par executer ce script, parfois des jours plus
 * tard ; les robots qui alimentent les reponses des IA - ChatGPT,
 * Perplexity, Claude - ne l'executent pour la plupart jamais. Pour eux, la
 * boutique etait litteralement une page blanche.
 *
 * Ce script ne rend pas l'application - il n'en a pas besoin. Il ecrit, pour
 * chaque adresse, la tete du document (titre, description, canonique,
 * partage social, donnees structurees) et un resume lisible du contenu, pris
 * dans src/seo/pages.js. React remplace ce resume des qu'il demarre, donc
 * une visiteuse ne le voit qu'un instant ; un robot sans JavaScript, lui, ne
 * voit que lui, et c'est tout l'objet.
 *
 * Rien ici n'est ecrit pour les robots seuls : chaque phrase est vraie et
 * dit ce que la page dit. Un resume qui promettrait autre chose que la page
 * serait du camouflage, que Google sanctionne et qu'une cliente decouvrirait
 * en arrivant.
 *
 *   node tools/prerender.mjs <dossier de sortie> <base>
 *   node tools/prerender.mjs app/dist/hostinger /
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , dossier, baseBrute = '/'] = process.argv;
if (!dossier) {
  console.error('usage: node tools/prerender.mjs <dist> <base>');
  process.exit(1);
}
const base = baseBrute.endsWith('/') ? baseBrute : baseBrute + '/';

const racine = process.cwd();
const { PAGES, PRIVEES, SITE } = await import(
  pathToFileURL(join(racine, 'app/src/seo/pages.js')).href
);

const gabarit = readFileSync(join(dossier, 'index.html'), 'utf8');
if (!gabarit.includes('<div id="root"></div>')) {
  console.error('prerender: le gabarit ne contient pas <div id="root"></div>');
  process.exit(1);
}

const ech = (t) =>
  String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* Les questions de la FAQ, relues dans la page qui les affiche plutot que
   recopiees ici : deux copies finiraient par se contredire, et c'est la
   page qui a raison. Un extrait de FAQ dans une reponse d'IA ou dans
   Google doit dire exactement ce que la cliente lira. */
function lireFaq() {
  const src = readFileSync(join(racine, 'app/src/pages/FAQ.tsx'), 'utf8');
  const out = [];
  const re = /questionFr:\s*'((?:[^'\\]|\\.)*)'[\s\S]*?answerFr:\s*'((?:[^'\\]|\\.)*)'/g;
  let m;
  while ((m = re.exec(src))) {
    const net = (s) =>
      s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
       .replace(/\\'/g, "'")
       .replace(/\\n/g, ' ')
       .trim();
    out.push({ q: net(m[1]), r: net(m[2]) });
  }
  return out;
}
const faq = lireFaq();

/* --------------------------------------------------- donnees structurees */

const organisation = {
  '@type': 'Store',
  '@id': SITE.origine + '/#boutique',
  name: SITE.nom,
  url: SITE.origine + '/',
  description:
    'Boutique de perruques et d\u2019extensions en cheveux 100% naturels et humains. Livraison en Tunisie et a l\u2019international.',
  telephone: SITE.telephone,
  email: SITE.courriel,
  currenciesAccepted: SITE.devise,
  areaServed: [
    { '@type': 'Country', name: 'Tunisie' },
    { '@type': 'Place', name: 'International' },
  ],
  address: { '@type': 'PostalAddress', addressCountry: SITE.pays },
  knowsLanguage: [SITE.langue, ...SITE.autresLangues],
};

/* sameAs ne s'ecrit que s'il y a des profils a declarer. Un tableau vide
   serait une affirmation creuse, et les validateurs de donnees structurees
   le signalent comme un champ a remplir. */
if (SITE.reseaux.length > 0) organisation.sameAs = SITE.reseaux;

const siteWeb = {
  '@type': 'WebSite',
  '@id': SITE.origine + '/#site',
  name: SITE.nom,
  url: SITE.origine + '/',
  inLanguage: SITE.langue,
  publisher: { '@id': SITE.origine + '/#boutique' },
};

function filAriane(page) {
  if (page.path === '/') return null;
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE.origine + '/' },
      { '@type': 'ListItem', position: 2, name: page.h1, item: SITE.origine + page.path + '/' },
    ],
  };
}
/* ------------------------------------------------------------- la page */

function construire(page) {
  /* Apache sert un dossier : /perruques-long redirige vers
     /perruques-long/. La canonique, le plan du site et les liens internes
     designent donc la forme qui repond directement, sans rebond. */
  const url = SITE.origine + (page.path === '/' ? '/' : page.path + '/');
  /* Toujours l'adresse reelle, meme dans la copie GitHub : c'est elle que
     la canonique designe, et une carte de partage doit montrer la meme. */
  const image = SITE.origine + '/images/og-toujours-belle.jpg';

  const graphe = [organisation, siteWeb];
  const fil = filAriane(page);
  if (fil) graphe.push(fil);

  /* Une page, une declaration. La FAQ portait d'abord deux noeuds FAQPage
     - l'un pour les questions, l'autre pour la page elle-meme - et Google,
     devant deux fois le meme type pour une seule adresse, ne sait plus
     lequel des deux decrit la page. On n'en ecrit donc qu'un, qui porte
     les questions. */
  const noeud = {
    '@type': page.type === 'faq' ? 'FAQPage' : page.path === '/' ? 'WebPage' : 'CollectionPage',
    '@id': url + '#page',
    url,
    name: page.titre,
    description: page.description,
    isPartOf: { '@id': SITE.origine + '/#site' },
    inLanguage: SITE.langue,
  };
  if (page.type === 'faq' && faq.length > 0) {
    noeud.mainEntity = faq.map((e) => ({
      '@type': 'Question',
      name: e.q,
      acceptedAnswer: { '@type': 'Answer', text: e.r },
    }));
  }
  graphe.push(noeud);

  const tete = [
    `    <title>${ech(page.titre)}</title>`,
    `    <meta name="description" content="${ech(page.description)}" />`,
    `    <link rel="canonical" href="${ech(url)}" />`,
    /* Les huit langues partagent une adresse - le choix est garde dans le
       navigateur. Annoncer un hreflang par langue designerait des pages
       qui n'existent pas ; x-default dit la verite. */
    `    <link rel="alternate" hreflang="x-default" href="${ech(url)}" />`,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:site_name" content="${ech(SITE.nom)}" />`,
    `    <meta property="og:locale" content="fr_FR" />`,
    `    <meta property="og:title" content="${ech(page.titre)}" />`,
    `    <meta property="og:description" content="${ech(page.description)}" />`,
    `    <meta property="og:url" content="${ech(url)}" />`,
    `    <meta property="og:image" content="${ech(image)}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${ech(page.titre)}" />`,
    `    <meta name="twitter:description" content="${ech(page.description)}" />`,
    `    <meta name="twitter:image" content="${ech(image)}" />`,
    `    <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graphe,
    })}</script>`,
  ].join('\n');

  /* Le resume. React le remplace en demarrant ; c'est ce que lit un robot
     qui n'execute rien. Les liens comptent autant que le texte : sans eux,
     un robot sans JavaScript ne trouverait aucune autre page, le menu
     n'existant qu'une fois l'application demarree. */
  const liens = PAGES.filter((p) => p.path !== page.path)
    .map((p) => `<li><a href="${base.replace(/\/$/, '')}${p.path === '/' ? '/' : p.path + '/'}">${ech(p.h1)}</a></li>`)
    .join('');

  const questions =
    page.type === 'faq'
      ? '<dl>' + faq.map((e) => `<dt>${ech(e.q)}</dt><dd>${ech(e.r)}</dd>`).join('') + '</dl>'
      : '';

  const corps = [
    '<div id="root">',
    '<article>',
    `<h1>${ech(page.h1)}</h1>`,
    `<p>${ech(page.intro)}</p>`,
    questions,
    `<p>${ech(SITE.delais)} Contact : <a href="mailto:${SITE.courriel}">${SITE.courriel}</a>`,
    ` — <a href="https://wa.me/${SITE.whatsapp}">WhatsApp ${ech(SITE.telephone)}</a>.</p>`,
    '<nav><h2>Nos collections</h2><ul>' + liens + '</ul></nav>',
    '</article>',
    '</div>',
  ].join('');

  /* Le gabarit porte deja un titre, une canonique et des balises de
     partage : ceux de l'accueil, utiles tant qu'aucune page precise n'est
     connue. Les laisser ici serait une faute - un navigateur, comme Google,
     retient le PREMIER titre et la PREMIERE canonique qu'il rencontre, si
     bien que chacune des vingt-six pages se declarerait etre l'accueil.
     On les retire donc avant d'ecrire les siens. */
  const sansDefaut = gabarit.replace(/[ \t]*<!--seo-defaut-->[\s\S]*?<!--\/seo-defaut-->\n?/, '');
  if (sansDefaut === gabarit) {
    throw new Error('prerender: bloc <!--seo-defaut--> introuvable dans index.html');
  }

  return sansDefaut
    .replace('</head>', tete + '\n  </head>')
    .replace('<div id="root"></div>', corps);
}

/* ------------------------------------------------------------ ecriture */

let ecrites = 0;
for (const page of PAGES) {
  const html = construire(page);
  const cible =
    page.path === '/' ? join(dossier, 'index.html') : join(dossier, page.path.slice(1), 'index.html');
  mkdirSync(dirname(cible), { recursive: true });
  writeFileSync(cible, html, 'utf8');
  ecrites++;
}

/* GitHub Pages n'a pas de .htaccess : il sert 404.html quand il ne trouve
   rien. On y met l'accueil, pour qu'une adresse inconnue demarre tout de
   meme l'application au lieu de montrer la page d'erreur de GitHub. */
writeFileSync(join(dossier, '404.html'), construire(PAGES[0]), 'utf8');

/* Le plan du site. Les pages privees n'y figurent pas : le panier et
   l'administration ne menent nulle part pour une inconnue. */
const jour = new Date().toISOString().slice(0, 10);
const plan =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  PAGES.filter((p) => !PRIVEES.includes(p.path))
    .map(
      (p) =>
        `  <url>\n    <loc>${SITE.origine}${p.path === '/' ? '/' : p.path + '/'}</loc>\n` +
        `    <lastmod>${jour}</lastmod>\n    <changefreq>${p.rythme}</changefreq>\n` +
        `    <priority>${p.priorite.toFixed(1)}</priority>\n  </url>`,
    )
    .join('\n') +
  '\n</urlset>\n';
writeFileSync(join(dossier, 'sitemap.xml'), plan, 'utf8');

console.log(`    ${ecrites} pages pre-rendues, 404.html et sitemap.xml ecrits`);
if (!existsSync(join(dossier, 'robots.txt'))) {
  console.log('    ATTENTION : robots.txt absent de la sortie');
}
