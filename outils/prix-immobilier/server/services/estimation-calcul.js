// Calcul de l'estimation, sans accès au réseau ni au disque : utilisé par le CRM (services/estimation.js) et par
// l'aperçu du site (scripts/apercu-site), pour que les deux donnent exactement le même prix.
// Ventes comparables → prix au m² ramené au marché du jour et à la surface du bien → médiane → corrections.

export const stripAccents = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function numeroEtage(etage) {
  const s = String(etage ?? '').trim();
  if (!s) return null;
  if (/^(rdc|rez)/i.test(s)) return 0;
  const m = /-?\d+/.exec(s);
  return m ? Number(m[0]) : null;
}
const plat = (s) => stripAccents(String(s || '')).toLowerCase();
const arrondi = (n, pas) => Math.round(n / pas) * pas;
/** Prix arrondi comme on l'annonce : au millier (à 5 000 € au-delà de 500 000 €). */
export const prixRond = (n) => arrondi(n, n >= 500000 ? 5000 : 1000);

/** Famille DVF du bien : « Appartement » ou « Maison ». */
export function familleDVF(type) {
  const t = plat(type);
  if (/maison|villa|pavillon|longere|ferme|mas\b|chalet/.test(t)) return 'Maison';
  return 'Appartement';
}

export const distance = (a, b) => {
  if (!a?.lat || !b?.lat) return null;
  const R = 6371000;
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
function quantile(triees, q) {
  if (!triees.length) return null;
  const pos = (triees.length - 1) * q;
  const bas = Math.floor(pos);
  return triees[bas] + (triees[Math.min(bas + 1, triees.length - 1)] - triees[bas]) * (pos - bas);
}
/** Médiane et quarts, sans les 5 % de ventes les plus basses et les plus hautes (successions, ventes entre proches…). */
export function statistiques(valeurs) {
  const t = [...valeurs].sort((a, b) => a - b);
  const coupe = t.length >= 20 ? Math.floor(t.length * 0.05) : 0;
  const u = coupe ? t.slice(coupe, t.length - coupe) : t;
  return { n: valeurs.length, mediane: quantile(u, 0.5), q1: quantile(u, 0.25), q3: quantile(u, 0.75) };
}

const mois = (d) => Number(String(d).slice(0, 4)) * 12 + Number(String(d).slice(5, 7)) - 1;

/**
 * Évolution des prix du secteur, tirée des ventes elles-mêmes (médiane glissante sur 6 mois) : renvoie une fonction
 * date → coefficient qui ramène une vente au niveau du dernier mois connu (une vente de 2023, quand les prix ont baissé
 * depuis, compte à son prix d'aujourd'hui). Sans assez de ventes : 1 (pas de correction). Borné à ±15 %.
 */
export function indicePrix(ventes, famille) {
  const par = new Map();
  for (const v of ventes) {
    if (v.type !== famille || !v.date) continue;
    const k = mois(v.date);
    if (!par.has(k)) par.set(k, []);
    par.get(k).push(Math.log(v.prix_m2));
  }
  const ks = [...par.keys()].sort((a, b) => a - b);
  const val = new Map();
  for (let k = ks[0]; ks.length && k <= ks.at(-1); k++) {
    const a = [];
    for (let j = k - 3; j <= k + 2; j++) if (par.has(j)) a.push(...par.get(j));
    if (a.length >= 30) val.set(k, statistiques(a).mediane);
  }
  const vk = [...val.keys()];
  if (vk.length < 6) return () => 1;
  const fin = val.get(vk.at(-1));
  return (date) => {
    let k = Math.min(Math.max(mois(date), vk[0]), vk.at(-1));
    while (!val.has(k)) k--;
    return Math.min(1.15, Math.max(0.85, Math.exp(fin - val.get(k))));
  };
}

/**
 * Effet de la taille : à quartier égal, un petit appartement se vend plus cher au m² qu'un grand. Pente mesurée sur les
 * ventes retenues (log du prix au m² selon log de la surface), bornée ; peu de ventes : pente habituelle.
 */
export function penteSurface(points) {
  if (points.length < 15) return -0.08;
  const mx = points.reduce((a, p) => a + p[0], 0) / points.length;
  const my = points.reduce((a, p) => a + p[1], 0) / points.length;
  const sxx = points.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
  const sxy = points.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0);
  return sxx > 0 ? Math.max(-0.3, Math.min(0.1, sxy / sxx)) : 0;
}

/** Corrections appliquées au prix au m², chacune affichée (rien de caché). */
export function ajustements(e) {
  const out = [];
  const etat = plat(e.etat);
  if (/renover|travaux/.test(etat)) out.push(['À rénover', -12]);
  else if (/rafraichir/.test(etat)) out.push(['À rafraîchir', -5]);
  else if (/refait|renove|neuf/.test(etat)) out.push(['Refait à neuf', 4]);
  if (familleDVF(e.type) === 'Appartement' && e.etage !== '' && e.etage != null) {
    const et = /rdc|rez/.test(plat(e.etage)) ? 0 : (numeroEtage(e.etage) ?? 0);
    const asc = plat(e.ascenseur);
    if (et === 0) out.push(['Rez-de-chaussée', -7]);
    else if (et >= 4 && asc === 'non') out.push([`${et}e étage sans ascenseur`, et >= 6 ? -10 : et === 5 ? -8 : -5]);
    else if (et >= 4 && asc === 'oui') out.push([`Étage élevé avec ascenseur (${et}e)`, 2]);
  }
  // Extérieurs : saisis avec leur surface (formulaire), sinon lus dans le texte (« balcon 5 m² », demande à Aura).
  const ext = plat(e.exterieur);
  const lu = (mot) => { const m = new RegExp(`(?:${mot})[^0-9,;]{0,12}(\\d+(?:[.,]\\d+)?)\\s*m`).exec(ext); return m ? Number(m[1].replace(',', '.')) : 0; };
  const surf = (champ, mot) => (e[champ] != null ? Number(e[champ]) || 0 : new RegExp(mot).test(ext) ? lu(mot) : null);
  const m2 = (v) => (v ? ` (${String(v).replace('.', ',')} m²)` : '');
  const balcon = surf('balcon_m2', 'balcon|loggia');
  const terrasse = surf('terrasse_m2', 'terrasse');
  const jardin = surf('jardin_m2', 'jardin');
  if (terrasse != null) out.push([`Terrasse${m2(terrasse)}`, terrasse ? Math.min(8, Math.round(2 + terrasse / 4)) : 4]);
  if (balcon != null) out.push([`Balcon${m2(balcon)}`, balcon ? Math.min(3, Math.round(1 + balcon / 5)) : 1.5]);
  // Maison : le jardin est déjà dans les ventes comparables (terrain) ; appartement : c'est un vrai plus.
  if (jardin != null && familleDVF(e.type) === 'Appartement') out.push([`Jardin${m2(jardin)}`, jardin ? Math.min(8, Math.round(2 + jardin / 12)) : 4]);
  const places = Number(e.parking) || (/parking|garage|box/.test(ext) ? 1 : 0);
  if (places) out.push([`Parking (${places} place${places > 1 ? 's' : ''})`, Math.min(2, places) * 2.5]);
  // Cave : la plupart des ventes comparables en ont une (prix au m² identique avec ou sans dans les ventes publiées) : rien.
  const dpe = String(e.dpe || '').toUpperCase();
  if (dpe === 'G') out.push(['DPE G (passoire thermique)', -8]);
  else if (dpe === 'F') out.push(['DPE F', -5]);
  else if (dpe === 'A' || dpe === 'B') out.push([`DPE ${dpe}`, 2]);
  return out.map(([libelle, pct]) => ({ libelle, pct }));
}

/** Ventes comparables : même famille, surface proche, les plus proches ; on élargit tant qu'il y en a trop peu. */
export function choisirComparables(ventes, cible, { lieu, depuis }) {
  const famille = familleDVF(cible.type);
  let base = ventes.filter((v) => v.type === famille && v.date >= depuis);
  const s = Number(cible.surface) || 0;
  const procheSurface = base.filter((v) => !s || (v.surface >= s * 0.6 && v.surface <= s * 1.6));
  if (procheSurface.length >= 8) base = procheSurface;
  base = base.map((v) => ({ ...v, distance_m: lieu ? distance(lieu, v) : null }));
  let rayon = null;
  let choisies = base;
  if (lieu?.lat) {
    for (const r of [300, 500, 800, 1200, 2000, 3500]) {
      choisies = base.filter((v) => v.distance_m != null && v.distance_m <= r);
      rayon = r;
      if (choisies.length >= 12) break;
    }
    if (choisies.length < 5) { choisies = base; rayon = null; }
  }
  return { comparables: choisies, rayon };
}

/**
 * Corrections (formulaire + éléments de la description) avec le plafond des plus : les ventes comparables ont déjà,
 * en moyenne, leurs qualités (lumière, calme, bon état…). Au-delà de +6 %, chaque point de plus ne compte qu'à
 * moitié, et +12 % au plus.
 */
export function corrections(e) {
  const liste = [...ajustements(e), ...(Array.isArray(e.ajustements_supp) ? e.ajustements_supp : []).map((x) => ({ libelle: x.libelle, pct: x.pct, explication: x.explication || '', aura: true }))];
  const brut = liste.reduce((s, a) => s + a.pct, 0);
  const borne = brut > 6 ? Math.min(12, 6 + (brut - 6) / 2) : Math.max(-35, brut);
  if (Math.abs(borne - brut) >= 0.5) liste.push({ libelle: brut > 0 ? 'Plus non cumulables entièrement (prudence)' : 'Moins plafonnés (prudence)', pct: Math.round((borne - brut) * 2) / 2, plafond: true });
  return liste;
}

/**
 * Prix d'après les ventes publiques : null s'il y a moins de 5 ventes comparables.
 * ventes : [{ date, prix, surface, pieces, type, adresse, lat, lon, prix_m2 }] ; lieu : { lat, lon } ou null.
 */
export function calculerDVF({ ventes, lieu, entree, surface, corrections: liste }) {
  const famille = familleDVF(entree.type);
  const notes = [];
  // Fenêtre de 3 ans avant la vente la plus récente publiée (les données ont quelques mois de retard).
  const derniere = ventes.reduce((m, v) => (v.date > m ? v.date : m), '');
  const depuis = derniere ? `${Number(derniere.slice(0, 4)) - 3}${derniere.slice(4)}` : '';
  const { comparables, rayon } = ventes.length ? choisirComparables(ventes, { ...entree, surface }, { lieu, depuis }) : { comparables: [], rayon: null };
  if (comparables.length < 5) return null;
  // Chaque vente ramenée au marché d'aujourd'hui, puis à la surface du bien : c'est ce qui rend l'estimation juste.
  const idx = indicePrix(ventes.filter((v) => !depuis || v.date >= `${Number(depuis.slice(0, 4)) - 1}${depuis.slice(4)}`), famille);
  const pente = famille === 'Appartement' ? penteSurface(comparables.map((v) => [Math.log(v.surface), Math.log(v.prix_m2 * idx(v.date))])) : 0;
  const stats = statistiques(comparables.map((v) => v.prix_m2 * idx(v.date) * (surface / v.surface) ** pente));
  const debut = comparables.reduce((m, v) => (v.date < m ? v.date : m), comparables[0].date);
  const pct = Math.round((idx(debut) - 1) * 100);
  if (comparables.length < 12) notes.push(`Seulement ${comparables.length} ventes comparables : estimation à confirmer par une visite.`);
  const tri = (v) => (v.distance_m ?? 0) / 300 + Math.abs(v.surface - surface) / Math.max(10, surface * 0.25) + (derniere && v.date < `${Number(derniere.slice(0, 4)) - 1}${derniere.slice(4)}` ? 0.5 : 0);
  return {
    stats,
    notes,
    evolution: Math.abs(pct) >= 2 ? { pct, depuis: debut.slice(0, 4) } : null,
    ventes: comparables.length,
    rayon_m: rayon,
    periode: { du: debut, au: comparables.reduce((m, v) => (v.date > m ? v.date : m), '') },
    comparables: [...comparables].sort((a, b) => tri(a) - tri(b)).slice(0, 8).map((v) => ({
      date: v.date, adresse: v.adresse, surface: v.surface, pieces: v.pieces, prix: v.prix, prix_m2: Math.round(v.prix_m2), distance_m: v.distance_m == null ? null : Math.round(v.distance_m),
    })),
    ...prixFinal(stats, liste, surface),
  };
}

/** Prix, prix au m² et fourchette, une fois les corrections appliquées. */
export function prixFinal(stats, liste, surface) {
  const coef = 1 + liste.reduce((s, a) => s + a.pct, 0) / 100;
  const m2 = stats.mediane * coef;
  return {
    prix: prixRond(m2 * surface),
    prix_m2: Math.round(m2),
    prix_m2_marche: Math.round(stats.mediane),
    fourchette: { bas: prixRond(stats.q1 * coef * surface), haut: prixRond(stats.q3 * coef * surface) },
    fourchette_m2: { bas: Math.round(stats.q1), haut: Math.round(stats.q3) },
  };
}
