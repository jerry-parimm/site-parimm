// Lieux des pages « Prix de l'immobilier » du site (arrondissements de Paris et communes proches) : partagés par
// le générateur des pages (scripts/site/prix-immobilier.mjs) et le CRM (« Suivre les prix », relances).
export const LIEUX = [
  ...Array.from({ length: 20 }, (_, i) => {
    const n = i + 1;
    const rang = n === 1 ? '1er' : `${n}e`;
    return { code: `751${String(n).padStart(2, '0')}`, cp: `750${String(n).padStart(2, '0')}`, nom: `Paris ${rang}`, long: `Paris ${rang} arrondissement`, slug: `paris-${n === 1 ? '1er' : `${n}e`}`, paris: true, n };
  }),
  { code: '92012', cp: '92100', nom: 'Boulogne-Billancourt', slug: 'boulogne-billancourt' },
  { code: '92040', cp: '92130', nom: 'Issy-les-Moulineaux', slug: 'issy-les-moulineaux' },
  { code: '92075', cp: '92170', nom: 'Vanves', slug: 'vanves' },
  { code: '92046', cp: '92240', nom: 'Malakoff', slug: 'malakoff' },
  { code: '92049', cp: '92120', nom: 'Montrouge', slug: 'montrouge' },
  { code: '92051', cp: '92200', nom: 'Neuilly-sur-Seine', slug: 'neuilly-sur-seine' },
  { code: '92044', cp: '92300', nom: 'Levallois-Perret', slug: 'levallois-perret' },
  { code: '92024', cp: '92110', nom: 'Clichy', slug: 'clichy' },
  { code: '92026', cp: '92400', nom: 'Courbevoie', slug: 'courbevoie' },
  { code: '92062', cp: '92800', nom: 'Puteaux', slug: 'puteaux' },
  { code: '94080', cp: '94300', nom: 'Vincennes', slug: 'vincennes' },
  { code: '94067', cp: '94160', nom: 'Saint-Mandé', slug: 'saint-mande' },
];

/** Lieu d'après un code postal (75015 → Paris 15e ; 75116 → Paris 16e). */
export function lieuDuCodePostal(cp) {
  const c = String(cp || '').trim() === '75116' ? '75016' : String(cp || '').trim();
  return LIEUX.find((l) => l.cp === c) || null;
}

export const lieuDuSlug = (slug) => LIEUX.find((l) => l.slug === slug) || null;
