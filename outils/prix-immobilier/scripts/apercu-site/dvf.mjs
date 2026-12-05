// Ventes publiques (DVF) pour l'aperçu du site : l'estimation y fait le vrai calcul du CRM, dans le navigateur.
//
//   node scripts/apercu-site/dvf.mjs <dossier de sortie> [dossier de cache]
//
// Pour chaque commune couverte (Paris et communes proches), écrit <code>.json : les ventes retenues par le CRM
// (même lecture, services/estimation.js) et un petit index des rues (numéro → position) pour situer l'adresse
// sans service extérieur. Données publiques de l'État (data.gouv.fr), aucune donnée de l'agence.
import fs from 'node:fs';
import path from 'node:path';
import { ventesDuCSV } from '../../server/services/estimation.js';

const URL_DVF = 'https://files.data.gouv.fr/geo-dvf/latest/csv';
// Code postal → code commune (Paris : arrondissements).
export const COMMUNES = {
  ...Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`750${String(i + 1).padStart(2, '0')}`, `751${String(i + 1).padStart(2, '0')}`])),
  75116: '75116',
  92100: '92012', 92130: '92040', 92170: '92075', 92240: '92046', 92120: '92049', 92200: '92051', 92300: '92044',
  92400: '92026', 92800: '92062', 92110: '92024', 94300: '94080', 94160: '94067',
};

const champs = (ligne) => {
  const out = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < ligne.length; i++) {
    const ch = ligne[i];
    if (q) { if (ch === '"') { if (ligne[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; } else if (ch === '"') q = true; else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out;
};

export async function telecharger(code, annee, cache) {
  const fichier = path.join(cache, `${code}-${annee}.csv`);
  if (fs.existsSync(fichier)) return fs.readFileSync(fichier, 'utf8');
  const res = await fetch(`${URL_DVF}/${annee}/communes/${code.slice(0, 2)}/${code}.csv`);
  if (res.status === 404) return '';
  if (!res.ok) throw new Error(`${code} ${annee} : HTTP ${res.status}`);
  const texte = await res.text();
  fs.writeFileSync(fichier, texte);
  return texte;
}

/** Rues de la commune : « rue du docteur roux » → [[numéro, lat×1e5, lon×1e5], …] (une position par numéro). */
function rues(textes) {
  const index = {};
  for (const texte of textes) {
    const lignes = texte.split(/\r?\n/);
    const col = Object.fromEntries(champs(lignes.shift() || '').map((h, i) => [h, i]));
    for (const l of lignes) {
      if (!l) continue;
      const c = champs(l);
      const voie = (c[col.adresse_nom_voie] || '').trim();
      const lat = Number(c[col.latitude]);
      const lon = Number(c[col.longitude]);
      if (!voie || !lat || !lon) continue;
      const num = Number.parseInt(c[col.adresse_numero], 10) || 0;
      const r = (index[voie.toLowerCase()] ||= new Map());
      if (!r.has(num)) r.set(num, [num, Math.round(lat * 1e5), Math.round(lon * 1e5)]);
    }
  }
  return Object.fromEntries(Object.entries(index).map(([k, m]) => [k, [...m.values()].sort((a, b) => a[0] - b[0])]));
}

export async function preparer(sortie, cache) {
  fs.mkdirSync(sortie, { recursive: true });
  fs.mkdirSync(cache, { recursive: true });
  const annee = new Date().getFullYear();
  const annees = [annee, annee - 1, annee - 2, annee - 3];
  const ecrits = [];
  for (const code of [...new Set(Object.values(COMMUNES))]) {
    const textes = [];
    for (const a of annees) textes.push(await telecharger(code, a, cache));
    const jour0 = Date.UTC(2000, 0, 1);
    // Une vente : [jours depuis 2000, prix, surface, pièces, 0 appartement / 1 maison, lat×1e5, lon×1e5]
    const ventes = textes.flatMap((t) => ventesDuCSV(t)).filter((v) => v.lat && v.lon).map((v) => [
      Math.round((Date.parse(v.date) - jour0) / 864e5), Math.round(v.prix), v.surface, v.pieces || 0, v.type === 'Maison' ? 1 : 0, Math.round(v.lat * 1e5), Math.round(v.lon * 1e5),
    ]);
    const nom = `${code}.json`;
    fs.writeFileSync(path.join(sortie, nom), JSON.stringify({ code, ventes, rues: rues(textes) }));
    ecrits.push(nom);
  }
  return ecrits;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [sortie, cache = path.join(process.env.TMPDIR || '/tmp', 'dvf-apercu')] = process.argv.slice(2);
  if (!sortie) { console.error('usage : node scripts/apercu-site/dvf.mjs <sortie> [cache]'); process.exit(1); }
  const ecrits = await preparer(sortie, cache);
  console.log(JSON.stringify({ communes: Object.fromEntries(Object.entries(COMMUNES)), fichiers: ecrits }));
}
