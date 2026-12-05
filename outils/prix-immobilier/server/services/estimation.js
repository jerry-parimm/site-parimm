// Estimation d'un bien d'après les vraies ventes : la base publique « Demandes de valeurs foncières » (DVF,
// publiée par l'État sur data.gouv.fr, ventes des 5 dernières années, mise à jour deux fois par an).
// 1. L'adresse est situé sur la carte (Base Adresse Nationale, IGN).
// 2. Les ventes de la commune (ou de l'arrondissement) sont téléchargées une fois, puis gardées en cache.
// 3. On garde les ventes comparables : même type de bien, surface proche, les plus proches de l'adresse, 3 dernières années.
// 4. Prix au m² médian de ces ventes, corrigé selon l'état, l'étage, l'extérieur et le DPE ; fourchette = la moitié
//    centrale des ventes (du 1er au 3e quart).
// Si la base publique ne répond pas, les biens de l'agence (prix affichés) servent d'indication, en le disant.
import fs from 'node:fs';
import path from 'node:path';
import { familleDVF, statistiques, corrections as listeCorrections, calculerDVF, prixFinal } from './estimation-calcul.js';

export { familleDVF, prixRond, statistiques, ajustements, indicePrix } from './estimation-calcul.js';

const URL_DVF = 'https://files.data.gouv.fr/geo-dvf/latest/csv';
const GEOCODEURS = ['https://data.geopf.fr/geocodage/search', 'https://api-adresse.data.gouv.fr/search/'];
const JOUR = 864e5;

// « RUE DE LA CONVENTION » → « Rue de la Convention » ; « Paris 15e Arrondissement » → « Paris 15e ».
const PETITS = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'l', 'd', 'et', 'en', 'sur', 'sous', 'aux', 'au']);
const casse = (s) => String(s || '').toLowerCase().replace(/[a-zà-ÿ]+/g, (m, i) => (i && PETITS.has(m) ? m : m.charAt(0).toUpperCase() + m.slice(1)));
const commune = (s) => String(s || '').replace(/\s+Arrondissement$/i, '');

// ---------------------------------------------------------------- lecture du fichier des ventes (CSV)

/** Découpe une ligne CSV (champs éventuellement entre guillemets). */
function champsCSV(ligne) {
  const out = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < ligne.length; i++) {
    const ch = ligne[i];
    if (q) {
      if (ch === '"') { if (ligne[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out;
}

/**
 * Ventes d'un fichier DVF géolocalisé (une ligne par local ; une vente = un « id_mutation »).
 * Ne garde que les ventes simples d'un seul logement (appartement ou maison), avec ou sans dépendances (cave, parking),
 * pour que le prix au m² soit juste. Renvoie [{ date, prix, surface, pieces, type, adresse, lat, lon, prix_m2 }].
 */
export function ventesDuCSV(texte) {
  const lignes = String(texte || '').split(/\r?\n/);
  const entetes = champsCSV(lignes.shift() || '');
  const col = Object.fromEntries(entetes.map((h, i) => [h.trim(), i]));
  if (col.id_mutation == null || col.valeur_fonciere == null) return [];
  const mutations = new Map();
  for (const l of lignes) {
    if (!l) continue;
    const c = champsCSV(l);
    const v = (k) => (col[k] == null ? '' : c[col[k]] ?? '');
    const id = v('id_mutation');
    let m = mutations.get(id);
    if (!m) {
      m = { id, date: v('date_mutation'), nature: v('nature_mutation'), prix: Number(v('valeur_fonciere')) || 0, locaux: new Map(), autres: 0,
        adresse: casse([v('adresse_numero'), v('adresse_suffixe'), v('adresse_nom_voie')].filter(Boolean).join(' ')), code_postal: v('code_postal'), commune: commune(v('nom_commune')),
        lat: Number(v('latitude')) || null, lon: Number(v('longitude')) || null };
      mutations.set(id, m);
    }
    const type = v('type_local');
    if (type === 'Appartement' || type === 'Maison') {
      // Une même vente peut répéter le logement (plusieurs parcelles) : compté une fois.
      const cle = `${type}|${v('surface_reelle_bati')}|${v('lot1_numero')}`;
      // Surface « loi Carrez » des lots (celle des annonces et des actes) quand elle est donnée : plus juste que la
      // surface bâtie du cadastre, souvent arrondie ou mesurée autrement.
      let carrez = 0;
      for (let k = 1; k <= 5; k++) carrez += Number(String(v(`lot${k}_surface_carrez`)).replace(',', '.')) || 0;
      m.locaux.set(cle, { type, surface: Number(v('surface_reelle_bati')) || 0, carrez, pieces: Number(v('nombre_pieces_principales')) || null });
    } else if (type && type !== 'Dépendance') m.autres++;
    if (!m.lat && v('latitude')) { m.lat = Number(v('latitude')) || null; m.lon = Number(v('longitude')) || null; }
  }
  const ventes = [];
  for (const m of mutations.values()) {
    if (m.nature !== 'Vente' || m.locaux.size !== 1 || m.autres || m.prix < 5000) continue;
    const [local] = m.locaux.values();
    const ratio = local.surface ? local.carrez / local.surface : 0;
    const surface = local.type === 'Appartement' && ratio > 0.8 && ratio < 1.25 ? local.carrez : local.surface;
    if (surface < 9) continue;
    const prix_m2 = m.prix / surface;
    if (prix_m2 < 300 || prix_m2 > 60000) continue;
    ventes.push({ date: m.date, prix: m.prix, surface: Math.round(surface * 100) / 100, pieces: local.pieces, type: local.type, adresse: [m.adresse, m.code_postal, m.commune].filter(Boolean).join(' '),
      lat: m.lat, lon: m.lon, prix_m2 });
  }
  return ventes;
}

// ---------------------------------------------------------------- données publiques (avec cache)

async function lireURL(fetchFn, url, { json = false, delai = 30000 } = {}) {
  const ctrl = new AbortController();
  const minuterie = setTimeout(() => ctrl.abort(), delai);
  try {
    const res = await fetchFn(url, { signal: ctrl.signal, headers: { Accept: json ? 'application/json' : 'text/csv, text/plain, */*' } });
    if (res.status === 404) return { absent: true };
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { contenu: json ? await res.json() : await res.text() };
  } finally { clearTimeout(minuterie); }
}

/** Situe une adresse : { label, citycode, postcode, city, lat, lon, score } ou null. */
export async function geocoder(fetchFn, adresse) {
  const q = String(adresse || '').trim();
  if (q.length < 3) return null;
  for (const base of GEOCODEURS) {
    try {
      const { contenu } = await lireURL(fetchFn, `${base}?q=${encodeURIComponent(q)}&limit=1`, { json: true, delai: 10000 });
      const f = contenu?.features?.[0];
      if (!f) return null;
      const [lon, lat] = f.geometry?.coordinates || [];
      const p = f.properties || {};
      return { label: p.label || q, citycode: p.citycode || '', postcode: p.postcode || '', city: p.city || '', lat: Number(lat) || null, lon: Number(lon) || null, score: p.score ?? null, type: p.type || '' };
    } catch { /* service suivant */ }
  }
  throw new Error('service des adresses injoignable');
}

const departement = (code) => (/^97/.test(code) ? code.slice(0, 3) : code.slice(0, 2));

/** Ventes d'une commune pour une année, depuis le cache (renouvelé chaque mois) ou data.gouv.fr. */
async function ventesCommune({ config, fetchFn }, code, annee) {
  const dossier = path.join(config.dataDir, 'dvf', String(annee));
  const fichier = path.join(dossier, `${code}.csv`);
  const absent = `${fichier}.absent`;
  const age = (f) => (fs.existsSync(f) ? Date.now() - fs.statSync(f).mtimeMs : Infinity);
  const recent = annee >= new Date().getFullYear() - 1;
  const duree = recent ? 30 * JOUR : 365 * JOUR;
  if (age(fichier) < duree) return ventesDuCSV(fs.readFileSync(fichier, 'utf8'));
  if (age(absent) < 7 * JOUR) return [];
  try {
    const r = await lireURL(fetchFn, `${URL_DVF}/${annee}/communes/${departement(code)}/${code}.csv`, { delai: 60000 });
    fs.mkdirSync(dossier, { recursive: true });
    if (r.absent) { fs.writeFileSync(absent, ''); return []; }
    fs.writeFileSync(fichier, r.contenu);
    return ventesDuCSV(r.contenu);
  } catch (e) {
    if (fs.existsSync(fichier)) return ventesDuCSV(fs.readFileSync(fichier, 'utf8'));
    throw e;
  }
}

// ---------------------------------------------------------------- calcul

/**
 * Estimation d'un bien. entree : { adresse, code_postal, ville, type, surface, pieces, etage, ascenseur, etat, exterieur, dpe }.
 * Renvoie { prix, prix_m2, fourchette, ajustements, source, ventes, rayon_m, periode, comparables, lieu, notes, biens_agence }.
 */
export async function estimerBien({ db, config }, entree, { fetchFn = config.fetchExterne || globalThis.fetch } = {}) {
  const e = { ...entree };
  const surface = Number(String(e.surface ?? '').replace(',', '.'));
  if (!(surface > 5)) { const err = new Error('Indique la surface du bien (en m²).'); err.status = 400; throw err; }
  const adresseComplete = [e.adresse, e.code_postal, e.ville].filter(Boolean).join(' ').trim();
  if (!adresseComplete) { const err = new Error('Indique l\'adresse du bien (au moins le code postal et la ville).'); err.status = 400; throw err; }
  const notes = [];
  // Corrections de base, puis celles tirées des « autres éléments » analysés par Aura (marquées « aura »).
  const corrections = listeCorrections(e);
  const famille = familleDVF(e.type);

  let lieu = null;
  let ventes = [];
  let erreurPublique = '';
  try {
    lieu = await geocoder(fetchFn, adresseComplete);
    if (!lieu?.citycode) throw new Error('adresse introuvable');
    if (lieu.score != null && lieu.score < 0.5) notes.push(`Adresse comprise comme « ${lieu.label} » : vérifie-la.`);
    if (/^(municipality|locality)$/.test(lieu.type) || !e.adresse) notes.push('Sans numéro ni rue, les ventes de toute la commune sont prises en compte.');
    const annee = new Date().getFullYear();
    const annees = [annee, annee - 1, annee - 2, annee - 3];
    const parAnnee = await Promise.all(annees.map((a) => ventesCommune({ config, fetchFn }, lieu.citycode, a).catch((err) => { erreurPublique = err.message; return []; })));
    ventes = parAnnee.flat();
  } catch (err) { erreurPublique = err.message || String(err); }

  const dvf = calculerDVF({ ventes, lieu, entree: e, surface, corrections });

  // Biens de l'agence (prix affichés, pas des ventes) : même code postal et même famille.
  const cp = lieu?.postcode || e.code_postal || '';
  const biensAgence = db ? db.all(`SELECT id, titre, reference, type, prix, surface, pieces, statut, adresse, code_postal, ville FROM biens
    WHERE transaction_type = 'vente' AND prix > 0 AND surface > 0 AND code_postal = ? ORDER BY updated_at DESC LIMIT 200`, cp)
    .filter((b) => familleDVF(b.type) === famille)
    .map((b) => ({ ...b, prix_m2: b.prix / b.surface })) : [];

  let res;
  if (dvf) {
    const { stats, notes: n2, ...reste } = dvf;
    notes.push(...n2);
    res = { ...reste, source: 'dvf' };
  } else if (biensAgence.length >= 3) {
    notes.push(erreurPublique
      ? `La base publique des ventes n'a pas répondu (${erreurPublique}) : indication d'après les prix affichés des biens de l'agence, à confirmer.`
      : 'Trop peu de ventes publiques comparables : indication d\'après les prix affichés des biens de l\'agence, à confirmer.');
    res = { ...prixFinal(statistiques(biensAgence.map((b) => b.prix_m2)), corrections, surface), source: 'agence', evolution: null, ventes: biensAgence.length, rayon_m: null, periode: null, comparables: [] };
  } else {
    const err = new Error(erreurPublique
      ? `Je n'arrive pas à joindre la base publique des ventes (${erreurPublique}). Réessaie dans un moment.`
      : 'Pas assez de ventes comparables à cette adresse pour donner un prix fiable.');
    err.status = 502;
    throw err;
  }
  return {
    ...res,
    ajustements: corrections,
    lieu: lieu ? { label: lieu.label, code_postal: lieu.postcode, ville: lieu.city, lat: lieu.lat, lon: lieu.lon, code_commune: lieu.citycode } : null,
    famille,
    surface,
    biens_agence: biensAgence.slice(0, 6).map((b) => ({ id: b.id, titre: b.titre, reference: b.reference, prix: b.prix, surface: b.surface, prix_m2: Math.round(b.prix_m2) })),
    notes,
  };
}
