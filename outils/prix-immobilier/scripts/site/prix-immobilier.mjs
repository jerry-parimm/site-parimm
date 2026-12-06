// Pages « Prix de l'immobilier » du site parimm.com : une page par arrondissement de Paris et par commune proche,
// plus une page d'accueil qui les compare. Calculées à partir des ventes publiques de l'État (DVF, data.gouv.fr),
// lues comme le fait l'estimation du CRM (services/estimation.js). Aucune donnée de l'agence ni de ses clients.
//
//   node scripts/site/prix-immobilier.mjs <dossier du site> [dossier de cache des ventes]
//
// Relancé tout seul chaque mois par GitHub (dépôt du site : .github/workflows/prix-immobilier.yml, copie de ce script
// dans outils/prix-immobilier/ faite par scripts/site/outils-site.py). Les ventes publiques sont mises à jour deux fois par an.
import fs from 'node:fs';
import path from 'node:path';
import { ventesDuCSV } from '../../server/services/estimation.js';
import { telecharger } from '../apercu-site/dvf.mjs';
import { LIEUX } from '../../server/services/lieux-prix.js';



const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const mediane = (t) => { if (!t.length) return 0; const s = [...t].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const quantile = (t, q) => { const s = [...t].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : 0; };
const nbsp = (s) => String(s).replace(/ /g, '&nbsp;');
const euros = (n, pas = 1) => nbsp(`${(Math.round(n / pas) * pas).toLocaleString('fr-FR').replace(/[  ]/g, ' ')} €`);
const pct = (x) => `${x > 0 ? '+' : ''}${(Math.round(x * 10) / 10).toLocaleString('fr-FR')}&nbsp;%`;
const moisAnnee = (d) => `${MOIS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sup = (nom) => nom.replace(/(\d+)(er|e)\b/, '$1<sup>$2</sup>');

function statistiques(ventes) {
  const apparts = ventes.filter((v) => v.type === 'Appartement');
  const maisons = ventes.filter((v) => v.type === 'Maison');
  const fin = Math.max(...ventes.map((v) => Date.parse(v.date)));
  const an = 365 * 864e5;
  const recentes = (t) => t.filter((v) => Date.parse(v.date) > fin - an);
  const avant = (t) => t.filter((v) => Date.parse(v.date) <= fin - an && Date.parse(v.date) > fin - 2 * an);
  const r = recentes(apparts);
  const p = avant(apparts);
  const m2 = (t) => t.map((v) => v.prix_m2);
  const parPieces = [1, 2, 3, 4, 5].map((n) => {
    const t = r.filter((v) => (n === 5 ? (v.pieces || 0) >= 5 : v.pieces === n));
    return { n, nb: t.length, m2: mediane(m2(t)), surface: mediane(t.map((v) => v.surface)), prix: mediane(t.map((v) => v.prix)) };
  }).filter((x) => x.nb >= 8);
  const annees = [...new Set(apparts.map((v) => v.date.slice(0, 4)))].sort().map((a) => {
    const t = apparts.filter((v) => v.date.startsWith(a));
    return { annee: a, nb: t.length, m2: mediane(m2(t)) };
  }).filter((x) => x.nb >= 30);
  const rm = recentes(maisons);
  return {
    fin: new Date(fin), debut: new Date(fin - an + 864e5), nb: r.length, m2: mediane(m2(r)), bas: quantile(m2(r), 0.25), haut: quantile(m2(r), 0.75),
    evolution: p.length >= 30 && r.length >= 30 ? (mediane(m2(r)) / mediane(m2(p)) - 1) * 100 : null,
    prix: mediane(r.map((v) => v.prix)), surface: mediane(r.map((v) => v.surface)), parPieces, annees,
    maisons: rm.length >= 15 ? { nb: rm.length, m2: mediane(m2(rm)), prix: mediane(rm.map((v) => v.prix)) } : null,
  };
}

// En-tête (menu) et pied de page repris d'une page existante du site : le menu reste le même partout.
function gabarit(site) {
  const html = fs.readFileSync(path.join(site, 'nos-honoraires/index.html'), 'utf8');
  const entete = html.slice(html.indexOf('<header class="hdr">'), html.indexOf('</header>') + 9).replace(/ aria-current="page"/g, '')
    .replace('<a href="/prix-immobilier/">', '<a href="/prix-immobilier/" aria-current="page">')
    // Bouton drapeaux (scripts/site/anglais.py) : ces pages n'existent qu'en français, il mène à l'accueil anglais.
    .replace(/(<a class="hlang" href=")[^"]*/, '$1/en/');
  const pied = html.slice(html.indexOf('<footer'), html.indexOf('</footer>') + 9);
  return { entete, pied };
}

const STYLE = `<style>
body{margin:0;background:var(--fond);color:var(--texte);font-family:'Hanken Grotesk',system-ui,sans-serif;font-size:18px;line-height:1.6}
h1,h2,h3{font-family:Newsreader,Georgia,serif;font-weight:500;margin:0;color:var(--bleu);line-height:1.12}
h1{font-size:clamp(34px,5vw,56px);text-align:center}h2{font-size:clamp(26px,3.2vw,34px)}
p{margin:0}a{color:var(--bleu)}a:hover{color:var(--bleu-h)}
.wrap{max-width:1080px;margin:0 auto;padding-left:32px;padding-right:32px}
.btn{display:inline-block;padding:14px 26px;border-radius:2px;text-decoration:none;font-weight:600;background:var(--bleu-fond);color:#fff}
.btn:hover{background:var(--bleu-fond-h);color:#fff}
.btn-l{display:inline-block;padding:13px 24px;border:1px solid var(--bleu);border-radius:2px;text-decoration:none;font-weight:600;color:var(--bleu)}
.btn-l:hover{background:var(--fond2)}
.px-fil{font-size:14px;color:var(--texte3);text-align:center;margin-bottom:14px}.px-fil a{color:var(--texte3)}
.px-intro{max-width:44em;margin:18px auto 0;text-align:center;color:var(--texte2)}
.px-chiffre{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:36px 0 0}
.px-chiffre div{border:1px solid var(--trait);border-radius:14px;padding:20px 22px;background:var(--fond3)}
.px-chiffre span{display:block;font-size:14px;color:var(--texte3)}
.px-chiffre b{display:block;margin-top:6px;font-family:Newsreader,Georgia,serif;font-weight:500;font-size:34px;line-height:1.1;color:var(--bleu)}
.px-chiffre small{display:block;margin-top:6px;font-size:14px;color:var(--texte3)}
.px-sec{padding-top:52px}.px-sec h2{margin-bottom:16px}
.px-t{width:100%;border-collapse:collapse;font-size:16px}
.px-t th,.px-t td{padding:12px 10px;border-bottom:1px solid var(--trait);text-align:right;white-space:nowrap}
.px-t th:first-child,.px-t td:first-child{text-align:left}
.px-t th{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--texte3);font-weight:600}
.px-t td b{color:var(--bleu)}
.px-t a{text-decoration:none;font-weight:600}.px-t a:hover{text-decoration:underline}
.px-defile{overflow-x:auto}
.px-barres{display:grid;gap:10px;max-width:640px}
.px-barre{display:grid;grid-template-columns:60px 1fr 120px;align-items:center;gap:12px;font-size:16px}
.px-barre i{display:block;height:12px;border-radius:6px;background:var(--bleu-fond)}
.px-barre b{text-align:right;color:var(--bleu)}
.px-cta{margin-top:56px;padding:36px 32px;border-radius:16px;background:var(--fond2);display:grid;grid-template-columns:1fr 1fr;gap:28px}
.px-boutons{display:flex;flex-wrap:wrap;gap:12px}
.px-cta h3{font-size:26px;margin-bottom:8px}.px-cta p{color:var(--texte2);margin-bottom:16px}
.px-source{margin:40px 0 64px;font-size:14px;color:var(--texte3);line-height:1.6}
.px-voisins{display:flex;flex-wrap:wrap;gap:8px 10px}.px-voisins a{padding:7px 14px;border:1px solid var(--trait3);border-radius:999px;text-decoration:none;font-size:15px}
.px-voisins a:hover{border-color:var(--bleu)}
@media (max-width:760px){.wrap{padding-left:18px;padding-right:18px}.px-chiffre{grid-template-columns:1fr}.px-cta{grid-template-columns:1fr;padding:26px 20px}.px-t{font-size:14px}.px-t th,.px-t td{padding:10px 5px}.px-t th{font-size:11px;letter-spacing:.03em}.px-t.p5 th:nth-child(5),.px-t.p5 td:nth-child(5){display:none}.px-barre{grid-template-columns:48px 1fr 100px}}
</style>`;

function tete({ titre, description, url, fil, faq }) {
  const ld = [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: fil.map(([nom, u], i) => ({ '@type': 'ListItem', position: i + 1, name: nom, item: u })) }];
  if (faq) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })) });
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titre)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#2F5496" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0e1422" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<meta http-equiv="Content-Security-Policy" content="upgrade-insecure-requests">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="PARIMM">
<meta property="og:title" content="${esc(titre)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="https://parimm.com/images/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/hanken-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/parimm.css">
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}
${STYLE}
</head>
<body>
<div>
`;
}

const fin = (pied) => `${pied}\n</div>\n\n<script src="/js/parimm.js" defer></script>\n</body>\n</html>\n`;

function cta(l) {
  return `<div class="px-cta">
<div><h3>Combien vaut votre bien ?</h3><p>Ces prix sont des moyennes. Pour votre appartement, l'étage, l'état, la vue ou l'extérieur changent tout : faites une estimation gratuite, puis un conseiller PARIMM l'affine avec vous sous 48&nbsp;heures.</p><a class="btn" href="/estimation/">Estimer mon bien</a></div>
<div><h3>Vous louez votre bien${l.paris ? ' à Paris' : ''} ?</h3><p>${l.paris ? 'À Paris, les loyers sont encadrés : calculez le loyer conseillé et le plafond légal de votre quartier. ' : 'Calculez le loyer de votre appartement d\'après les loyers du marché. '}Puis confiez-nous la gestion : locataire, bail, loyers, quittances, avec une seule interlocutrice.</p><div class="px-boutons"><a class="btn-l" href="/estimation-loyer/">Estimer mon loyer</a><a class="btn-l" href="/gestion-locative/">Gestion locative</a></div></div>
</div>
${suivi(l)}`;
}

// « Recevez les prix chaque mois » : formulaire servi par le CRM (inscription, puis un email par mois avec ces chiffres).
function suivi(l) {
  const liste = l.slug ? '' : ` data-lieux="${LIEUX.map((x) => `${x.slug}:${x.nom}`).join('|')}"`;
  return `<div id="parimm-suivi-prix" data-lieu="${l.slug || ''}" data-nom="${l.nom || ''}"${liste}></div>
<script src="https://crm.parimm.com/api/public/site/suivi-prix.js" defer></script>`;
}

// Google coupe les descriptions au-delà d'environ 155 caractères : la fin n'est ajoutée que si elle tient.
const DESCRIPTION_MAX = 155;
function descriptionCourte(debut, fin = '') {
  if ((debut + fin).length <= DESCRIPTION_MAX) return debut + fin;
  if (debut.length <= DESCRIPTION_MAX) return debut;
  return debut.slice(0, DESCRIPTION_MAX - 1).replace(/\s+\S*$/, '') + '…';
}

function pageLieu(l, s, tous, gab, paris) {
  const url = `https://parimm.com/prix-immobilier/${l.slug}/`;
  const periode = `de ${moisAnnee(s.debut)} à ${moisAnnee(s.fin)}`;
  const titre = `Prix de l'immobilier à ${l.nom} (${l.cp}) : prix au m² · PARIMM`;
  const description = descriptionCourte(`Prix au m² à ${l.nom} : ${euros(s.m2, 10).replace(/&nbsp;/g, ' ')} en médiane, d'après ${s.nb} ventes réelles ${periode}.`, ' Prix par pièces et estimation gratuite.');
  const faq = [
    [`Quel est le prix du m² à ${l.nom} ?`, `D'après les ${s.nb} ventes d'appartements enregistrées ${periode}, le prix médian est de ${euros(s.m2, 10).replace(/&nbsp;/g, ' ')} le m². La moitié des ventes se situent entre ${euros(s.bas, 10).replace(/&nbsp;/g, ' ')} et ${euros(s.haut, 10).replace(/&nbsp;/g, ' ')} le m².`],
    [`Les prix montent-ils à ${l.nom} ?`, s.evolution == null ? 'Il n\'y a pas assez de ventes sur deux ans pour mesurer une évolution fiable.' : `Sur un an, le prix médian au m² a évolué de ${pct(s.evolution).replace(/&nbsp;/g, ' ')} par rapport aux douze mois précédents.`],
    ['Comment connaître le prix de mon appartement ?', 'Faites l\'estimation gratuite en ligne de PARIMM : elle utilise les ventes réelles de votre quartier, puis un conseiller vous rappelle sous 48 heures pour l\'affiner.'],
  ];
  const maxBarre = Math.max(...s.annees.map((a) => a.m2), 1);
  const voisins = tous.filter((x) => x.l.slug !== l.slug && x.l.paris === l.paris).slice(0, 40);
  const compare = !l.paris || !paris ? '' : ` Pour comparer, la médiane de tout Paris est de ${euros(paris.m2, 10)} le m² sur la même période.`;
  return `${tete({ titre, description, url, faq, fil: [['Accueil', 'https://parimm.com/'], ["Prix de l'immobilier", 'https://parimm.com/prix-immobilier/'], [l.nom, url]] })}${gab.entete}

<section class="wrap" style="padding-top: 48px">
<p class="px-fil"><a href="/">Accueil</a> › <a href="/prix-immobilier/">Prix de l'immobilier</a> › ${sup(l.nom)}</p>
<h1>Prix de l'immobilier à ${sup(l.nom)}</h1>
<p class="px-intro">Prix réels des appartements vendus à ${sup(l.paris ? l.long : l.nom)} (${l.cp}), ${periode}, d'après les ventes enregistrées par l'État.${compare}</p>
<div class="px-chiffre">
<div><span>Prix médian au m²</span><b>${euros(s.m2, 10)}</b><small>appartements, ${s.nb} ventes</small></div>
<div><span>La moitié des ventes entre</span><b style="font-size: 26px">${euros(s.bas, 10)} et ${euros(s.haut, 10)}</b><small>le m², selon l'état et l'emplacement</small></div>
<div><span>Évolution sur un an</span><b>${s.evolution == null ? '—' : pct(s.evolution)}</b><small>par rapport aux 12 mois précédents</small></div>
</div>
</section>

${s.parPieces.length ? `<section class="wrap px-sec">
<h2>Prix selon le nombre de pièces</h2>
<div class="px-defile"><table class="px-t p5"><thead><tr><th>Appartement</th><th>Prix au m²</th><th>Surface type</th><th>Prix type</th><th>Ventes</th></tr></thead><tbody>
${s.parPieces.map((x) => `<tr><td>${x.n === 1 ? 'Studio / 1 pièce' : x.n === 5 ? '5 pièces et plus' : `${x.n} pièces`}</td><td><b>${euros(x.m2, 10)}</b></td><td>${nbsp(`${Math.round(x.surface)} m²`)}</td><td>${euros(x.prix, 1000)}</td><td>${x.nb}</td></tr>`).join('\n')}
</tbody></table></div>
<p class="px-source" style="margin: 14px 0 0">Prix type : la moitié des ventes est au-dessus, l'autre au-dessous (médiane).</p>
</section>` : ''}

${s.annees.length > 1 ? `<section class="wrap px-sec">
<h2>Évolution du prix au m²</h2>
<div class="px-barres">
${s.annees.map((a) => `<div class="px-barre"><span>${a.annee}</span><i style="width: ${Math.round((a.m2 / maxBarre) * 100)}%"></i><b>${euros(a.m2, 10)}</b></div>`).join('\n')}
</div>
</section>` : ''}

${s.maisons ? `<section class="wrap px-sec">
<h2>Et les maisons ?</h2>
<p style="color: var(--texte2)">${s.maisons.nb} maisons vendues sur la même période, à ${euros(s.maisons.m2, 10)} le m² en médiane (prix type : ${euros(s.maisons.prix, 1000)}).</p>
</section>` : ''}

<section class="wrap">
${cta(l)}
<div class="px-sec"><h2 style="font-size: 26px">${l.paris ? 'Les autres arrondissements' : 'Les communes voisines'}</h2>
<div class="px-voisins">${voisins.map((x) => `<a href="/prix-immobilier/${x.l.slug}/">${sup(x.l.nom)}</a>`).join('')}<a href="/prix-immobilier/">Tout comparer</a></div></div>
<p class="px-source">Source : Demandes de valeurs foncières (DVF), publiées par la Direction générale des Finances publiques sur data.gouv.fr. Ventes d'appartements enregistrées ${periode}, hors ventes de plusieurs logements, de locaux commerciaux et ventes atypiques. Surface « loi Carrez » quand elle est connue. Chiffres indicatifs, recalculés automatiquement chaque mois par l'agence PARIMM.</p>
</section>
${fin(gab.pied)}`;
}

function pageAccueil(tous, gab, paris) {
  const url = 'https://parimm.com/prix-immobilier/';
  const fin_ = tous[0].s.fin;
  const titre = "Prix de l'immobilier à Paris et dans les communes voisines · PARIMM";
  const description = descriptionCourte(`Prix au m² des appartements dans chaque arrondissement de Paris et les communes voisines, d'après les ventes réelles jusqu'en ${moisAnnee(fin_)}.`);
  const ligne = ({ l, s }) => `<tr><td><a href="/prix-immobilier/${l.slug}/">${sup(l.nom)}</a></td><td><b>${euros(s.m2, 10)}</b></td><td>${s.evolution == null ? '—' : pct(s.evolution)}</td><td>${s.nb}</td></tr>`;
  const tableau = (liste) => `<div class="px-defile"><table class="px-t"><thead><tr><th>Lieu</th><th>Prix médian au m²</th><th>Sur un an</th><th>Ventes</th></tr></thead><tbody>\n${liste.map(ligne).join('\n')}\n</tbody></table></div>`;
  return `${tete({ titre, description, url, fil: [['Accueil', 'https://parimm.com/'], ["Prix de l'immobilier", url]] })}${gab.entete}

<section class="wrap" style="padding-top: 48px">
<p class="px-fil"><a href="/">Accueil</a> › Prix de l'immobilier</p>
<h1>Prix de l'immobilier à Paris</h1>
<p class="px-intro">Le prix au m² des appartements dans chaque arrondissement et dans les communes voisines, calculé sur les ventes réelles des douze derniers mois connus (jusqu'en ${moisAnnee(fin_)}). Cliquez sur un lieu pour le détail par nombre de pièces.</p>
${paris ? `<div class="px-chiffre"><div><span>Tout Paris</span><b>${euros(paris.m2, 10)}</b><small>le m², ${paris.nb.toLocaleString('fr-FR')} ventes</small></div><div><span>Évolution sur un an</span><b>${paris.evolution == null ? '—' : pct(paris.evolution)}</b><small>par rapport aux 12 mois précédents</small></div><div><span>Notre quartier : Paris 15<sup>e</sup></span><b>${euros(tous.find((x) => x.l.slug === 'paris-15e').s.m2, 10)}</b><small><a href="/prix-immobilier/paris-15e/">Voir le détail</a></small></div></div>` : ''}
</section>
<section class="wrap px-sec"><h2>Les 20 arrondissements</h2>${tableau(tous.filter((x) => x.l.paris))}</section>
<section class="wrap px-sec"><h2>Les communes voisines</h2>${tableau(tous.filter((x) => !x.l.paris))}</section>
<section class="wrap">
${cta({ paris: true })}
<p class="px-source">Source : Demandes de valeurs foncières (DVF), publiées par la Direction générale des Finances publiques sur data.gouv.fr. Prix médian : la moitié des ventes est au-dessus, l'autre au-dessous. Appartements seulement, hors ventes de plusieurs logements et ventes atypiques. Chiffres indicatifs.</p>
</section>
${fin(gab.pied)}`;
}

async function main(site, cache) {
  fs.mkdirSync(cache, { recursive: true });
  const annee = new Date().getFullYear();
  const gab = gabarit(site);
  const tous = [];
  for (const l of LIEUX) {
    const textes = [];
    for (const a of [annee, annee - 1, annee - 2, annee - 3]) textes.push(await telecharger(l.code, a, cache));
    const ventes = textes.flatMap((t) => ventesDuCSV(t));
    if (!ventes.length) { console.error('aucune vente :', l.nom); continue; }
    tous.push({ l, s: statistiques(ventes), ventes });
  }
  // Sécurité de la mise à jour automatique : si une commune n'a rien donné (service de l'État indisponible…),
  // on ne touche à rien plutôt que de retirer sa page.
  if (tous.length < LIEUX.length) { console.error(`Mise à jour annulée : ${LIEUX.length - tous.length} lieu(x) sans ventes.`); process.exit(1); }
  const venteParis = tous.filter((x) => x.l.paris).flatMap((x) => x.ventes);
  const paris = venteParis.length ? statistiques(venteParis) : null;
  const dossier = path.join(site, 'prix-immobilier');
  fs.rmSync(dossier, { recursive: true, force: true });
  for (const x of tous) {
    fs.mkdirSync(path.join(dossier, x.l.slug), { recursive: true });
    fs.writeFileSync(path.join(dossier, x.l.slug, 'index.html'), pageLieu(x.l, x.s, tous, gab, paris));
  }
  fs.writeFileSync(path.join(dossier, 'index.html'), pageAccueil(tous, gab, paris));
  // Chiffres clés lus par le CRM pour les emails « Suivre les prix » (prix au m², évolution sur un an).
  const donnees = { fin: tous[0].s.fin.toISOString().slice(0, 10), lieux: Object.fromEntries(tous.map((x) => [x.l.slug, { nom: x.l.nom, m2: Math.round(x.s.m2), evolution: x.s.evolution == null ? null : Math.round(x.s.evolution * 10) / 10, ventes: x.s.nb }])) };
  fs.writeFileSync(path.join(dossier, 'donnees.json'), `${JSON.stringify(donnees)}\n`);
  // Plan du site pour Google : les pages de prix y sont ajoutées (ou remplacées).
  const plan = path.join(site, 'sitemap.xml');
  let xml = fs.readFileSync(plan, 'utf8').replace(/\s*<url>\s*<loc>https:\/\/parimm\.com\/prix-immobilier\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');
  const urls = ['', ...tous.map((x) => `${x.l.slug}/`)].map((s) => `  <url>\n    <loc>https://parimm.com/prix-immobilier/${s}</loc>\n    <priority>${s ? '0.6' : '0.7'}</priority>\n  </url>`).join('\n');
  xml = xml.replace('</urlset>', `${urls}\n</urlset>`);
  fs.writeFileSync(plan, xml);
  console.log(`${tous.length} pages de prix + la page d'accueil · ventes jusqu'au ${tous[0].s.fin.toISOString().slice(0, 10)}`);
  for (const x of tous) console.log(`${x.l.nom.padEnd(22)} ${Math.round(x.s.m2)} €/m²  ${x.s.nb} ventes  ${x.s.evolution == null ? '' : x.s.evolution.toFixed(1) + ' %'}`);
}

const [site, cache = path.join(process.env.TMPDIR || '/tmp', 'dvf-apercu')] = process.argv.slice(2);
if (!site) { console.error('usage : node scripts/site/prix-immobilier.mjs <dossier du site> [cache]'); process.exit(1); }
await main(path.resolve(site), path.resolve(cache));
