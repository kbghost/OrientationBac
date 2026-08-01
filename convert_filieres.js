// convert_filieres.js
// Converts raw JSON data from Guide d'Orientation 2024-2025 to filieres.js format

const fs = require('fs');
const path = require('path');

// =============================================
// MATIÈRES MAPPING
// =============================================
function parseMatieres(matStr, serie) {
  if (!matStr) return ['Maths', 'Francais', 'Anglais'];
  const raw = matStr.toLowerCase();
  const matieres = [];
  
  if (raw.includes('maths') || raw.includes('mathématiques')) matieres.push('Maths');
  if (raw.includes('spct') || raw.includes('pct') || raw.includes('physique')) matieres.push('PCT');
  if (raw.includes('svt') || raw.includes('biologie')) matieres.push('SVT');
  if (raw.includes('français') || raw.includes('francais') || raw.includes('français')) matieres.push('Francais');
  if (raw.includes('anglais')) matieres.push('Anglais');
  if (raw.includes('hist') || raw.includes('géo') || raw.includes('geo')) matieres.push('HistGeo');
  if (raw.includes('philo')) matieres.push('Philo');
  if (raw.includes('économie') || raw.includes('economie')) matieres.push('Economie');
  if (raw.includes('étude de cas') || raw.includes('etude de cas')) matieres.push('EtudeDeCas');
  if (raw.includes('allemand')) matieres.push('Allemand');
  if (raw.includes('espagnol')) matieres.push('Espagnol');
  
  // Deduplicate and return top 3
  const unique = [...new Set(matieres)];
  return unique.slice(0, 3).length > 0 ? unique.slice(0, 3) : ['Maths', 'Francais', 'Anglais'];
}

// =============================================
// BAC SERIES MAPPING
// =============================================
function parseBacSeries(bacStr) {
  if (!bacStr) return ['C', 'D'];
  // Split by comma, clean up whitespace
  return bacStr.split(',')
    .map(s => s.trim())
    .filter(s => s.length > 0)
    .map(s => {
      // Normalize known variants
      if (s === 'DEAT/(toutes options)' || s === 'DEAT (Toutes les options)' || s === 'DEAT/(Toutes les options)') return 'DEAT';
      if (s.startsWith('DT/') || s.startsWith('DT ')) return 'DT';
      if (s === 'F' ) return 'F';
      if (s === 'EA') return 'DEAT';
      if (s === 'DEAT/AER') return 'DEAT';
      if (s.startsWith('DEAT/')) return 'DEAT';
      return s;
    })
    .filter((v, i, a) => a.indexOf(v) === i); // deduplicate
}

// =============================================
// DEBOUCHES MAPPING
// =============================================
function parseDebouches(debStr) {
  if (!debStr) return [];
  // Split by semicolons or periods, filter empty
  return debStr.split(/[;.]/)
    .map(s => s.trim())
    .filter(s => s.length > 2)
    .slice(0, 5);
}

// =============================================
// SECTEUR MAPPING
// =============================================
function getSecteur(filiere, etablissement, debouches) {
  const text = (filiere + ' ' + etablissement + ' ' + debouches).toLowerCase();
  
  if (/médecin|santé|infirmier|pharmacie|kinési|obstétric|nutrition|biomédical|radiolog|soins|chirurgi|sage-femme|vétérin|biomédicale|analyse biomédicale|surveillance épidémio/.test(text)) return 'Santé';
  if (/hydraulique|eau|hydrologie|assainissement|hydrogéo|écohydro|ecohydro|ressources en eau/.test(text)) return 'Environnement & Eau';
  if (/environnement|cadre de vie|forêt|reboisement|climatique|géomatique|écosystème|aires protégées/.test(text)) return 'Environnement & Eau';
  if (/informatique|numérique|génie logiciel|réseaux|télécoms|intelligence artificielle|internet|multimédia|sécurité informatique|iot|embarqué|électrotechnique|électronique|froid|climatisation|énergie|électrique|mécanique|chimique|civil|btp|machinisme|fabrication mécanique|mécanique automobile|topographie/.test(text)) {
    if (/civil|btp|bâtiment|travaux publics|architecture|urbanisme|topograph/.test(text)) return 'Architecture & BTP';
    return 'Numérique & Ingénierie';
  }
  if (/architecture|urbanisme|bâtiment|travaux publics/.test(text)) return 'Architecture & BTP';
  if (/droit|magistrat|judiciaire|justice|sciences politiques|diplomate|relations internationales|administration générale|finances publiques|secrétariat|archivi|documentar/.test(text)) return 'Droit & Administration';
  if (/économi|finance|comptab|banque|marketing|gestion|assurance|transport|logistique|ressources humaines|planification|statistique|démograph|négoce|commerce|entrepreneuriat|coopératives|développement local/.test(text)) return 'Économie, Gestion & Finance';
  if (/agricol|agronomie|végétale|animale|élevage|aquaculture|pêche|forêt|alimentaire|agroalimentaire|semencière|piscicult|horticulture|foresterie|rural/.test(text)) return 'Agriculture & Agronomie';
  if (/lettres|langue|anglais|français|espagnol|allemand|chinois|journalisme|communication|audiovisuel|arts|musique|cinéma|dramatique|philosophie|socio|anthropologie|histoire|géographie|psychologie|éducation|patrimoine culturel/.test(text)) return 'Lettres, Langues & Communication';
  if (/enseignement|professeur|lycée|collège|normale supérieure|eps|sport|maths|physique-chimie|svt|physique chimie|mathématiques/.test(text)) return 'Sciences & Enseignement';
  
  return 'Sciences & Enseignement';
}

// =============================================
// ID GENERATOR
// =============================================
const usedIds = new Set();
function generateId(u, e, f) {
  const uClean = (u || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
  const eWords = (e || '').toLowerCase().split(/[\s\(\)\/,]+/).filter(w => w.length > 2 && !['les','des','de','du','et','en','au','aux','la','le','un','une','pour'].includes(w));
  const eKey = eWords.slice(0, 2).join('-').replace(/[^a-z0-9-]/g, '').slice(0, 12);
  const fWords = (f || '').toLowerCase().split(/[\s\(\)\/,]+/).filter(w => w.length > 2 && !['les','des','de','du','et','en','au','aux','la','le','un','une'].includes(w));
  const fKey = fWords.slice(0, 3).join('-').replace(/[^a-z0-9-]/g, '').slice(0, 20);
  
  let base = `${uClean}-${eKey}-${fKey}`.replace(/-+/g, '-').replace(/^-|-$/g, '');
  let id = base;
  let counter = 2;
  while (usedIds.has(id)) {
    id = `${base}-${counter++}`;
  }
  usedIds.add(id);
  return id;
}

// =============================================
// UNIVERSITY NAME NORMALIZER
// =============================================
function normalizeUniversite(u) {
  const map = {
    'UAC': 'UAC',
    'Université d\'Abomey-Calavi': 'UAC',
    'UP': 'UP',
    'Université de Parakou': 'UP',
    'UNSTIM': 'UNSTIM',
    'UNA': 'UNA',
    'UADC': 'UADC',
    'Inter-Etats': 'Inter-Etats',
    'Sèmè City': 'Sèmè City',
  };
  return map[u] || u;
}

// =============================================
// MAIN CONVERTER
// =============================================
function convert(rawData) {
  const filieres = [];
  
  for (const item of rawData) {
    if (!item.f || !item.e) continue;
    
    const universite = normalizeUniversite(item.u);
    const etablissement = item.e;
    const filiere = item.f;
    const quotaBourse = (item.b === null || item.b === undefined) ? 0 : item.b;
    const quotaAide = (item.a === null || item.a === undefined) ? 0 : item.a;
    const modeEntree = item.m || 'Classement';
    const bacArr = parseBacSeries(item.r || item.bac || '');
    const matieres = parseMatieres(item.s || item.mat || '');
    const debouches = parseDebouches(item.d || '');
    const secteur = getSecteur(filiere, etablissement, item.d || '');
    const id = generateId(universite, etablissement, filiere);
    
    // Build matieresParSerie for mixed series
    const matStr = item.s || item.mat;
    let matieresParSerie = null;
    if (matStr && matStr.includes('/')) {
      // Has variant matieres per series
      matieresParSerie = buildMatieresParSerie(matStr, bacArr);
    }
    
    const entry = {
      id,
      universite,
      etablissement,
      typeEtablissement: detectType(etablissement, modeEntree),
      filiere,
      quotaBourse,
      quotaAide,
      modeEntree,
      bacRecommande: bacArr.length > 0 ? bacArr : ['C', 'D'],
      matieres,
      secteur,
      debouches,
    };
    
    if (matieresParSerie) {
      entry.matieresParSerie = matieresParSerie;
    }
    
    filieres.push(entry);
  }
  
  return filieres;
}

function detectType(etablissement, mode) {
  const e = etablissement.toLowerCase();
  if (e.includes('faculté') || e.includes('fast') || e.includes('faseg') || e.includes('fadesp') || e.includes('fashs') || e.includes('fllac') || e.includes('flash') || e.includes('fdsp') || e.includes('fa ') || e.includes('fm ') || e.includes('faseg')) return 'classique';
  if (mode === 'Concours') return 'professionnelle';
  if (e.includes('école') || e.includes('ecole') || e.includes('institut') || e.includes('iut') || e.includes('eneam') || e.includes('epac') || e.includes('ifri') || e.includes('inmes') || e.includes('ine') || e.includes('irsp') || e.includes('injeps') || e.includes('enset') || e.includes('insti') || e.includes('inspei') || e.includes('ensbba') || e.includes('enstp') || e.includes('cifred') || e.includes('igate') || e.includes('ceforp') || e.includes('herci') || e.includes('enam') || e.includes('enstic') || e.includes('enatse') || e.includes('ifsio') || e.includes('enspd') || e.includes('epa') || e.includes('inmaac')) return 'professionnelle';
  return 'professionnelle';
}

function buildMatieresParSerie(matStr, bacArr) {
  // Try to build series-specific matieres from the notation "X, Y/Z (serie)"
  const result = {};
  
  // Handle common patterns like "Maths ou Etude de Cas (G)"
  if (matStr.includes('Etude de Cas') || matStr.includes('Etude de cas')) {
    const gSeries = bacArr.filter(b => ['G1', 'G2', 'G3'].includes(b));
    const otherSeries = bacArr.filter(b => !['G1', 'G2', 'G3'].includes(b));
    
    if (gSeries.length > 0 && otherSeries.length > 0) {
      const baseMats = parseMatieres(matStr.replace(/ou Etude de Cas.*?(\)|,)/g, ''));
      const gMats = parseMatieres(matStr.replace(/Maths/gi, 'EtudeDeCas'));
      
      for (const s of gSeries) {
        result[s] = ['EtudeDeCas', 'Francais', 'Anglais'];
      }
    }
  }
  
  return Object.keys(result).length > 0 ? result : null;
}

// Load the raw JSON data
const rawDataPath = path.join(__dirname, 'raw_filieres.json');
if (!fs.existsSync(rawDataPath)) {
  console.error('raw_filieres.json not found! Please create it first.');
  process.exit(1);
}

const rawData = JSON.parse(fs.readFileSync(rawDataPath, 'utf8'));
console.log(`Processing ${rawData.length} filières...`);

const filieres = convert(rawData);
console.log(`Generated ${filieres.length} filières entries.`);

// Generate the JS file content
const header = `// src/data/filieres.js
// Référentiel COMPLET des filières du "Guide d'Orientation Universitaire 2024-2025"
// (MESRS / DGES, République du Bénin) — données officielles ligne par ligne.

export const SECTEURS = [
  'Santé', 'Numérique & Ingénierie', 'Droit & Administration',
  'Économie, Gestion & Finance', 'Agriculture & Agronomie',
  'Lettres, Langues & Communication', 'Sciences & Enseignement',
  'Architecture & BTP', 'Environnement & Eau',
]

export const UNIVERSITES = [
  { code: 'UAC', nom: "Université d'Abomey-Calavi", ville: 'Abomey-Calavi', description: "Première université publique du Bénin avec de nombreuses entités de formation (FSS, EPAC, IFRI, IMSP, ENEAM, FADESP, FASEG, FAST, FLLAC, FASHS, INE, CIFRED, ENSTIC, ENAM, INJEPS...)." },
  { code: 'UP', nom: 'Université de Parakou', ville: 'Parakou', description: "Université publique majeure du Nord Bénin (FM, FA, IUT, FASEG, FDSP, FLASH, ENSET, ENSPD, ENATSE, IFSIO)." },
  { code: 'UNSTIM', nom: 'Université Nationale des Sciences, Technologies, Ingénierie et Mathématiques', ville: 'Abomey', description: "Pôle national d'excellence en ingénierie et technologies appliquées (INSTI, INSPEI, ENSET, ENSTP, ENSBBA, FAST-Natitingou)." },
  { code: 'UNA', nom: "Université Nationale d'Agriculture", ville: 'Kétou', description: "Université spécialisée dans les sciences agronomiques et halieutiques (EAq, EHAEV, EGPVS, ESTCTPA, EGR, EGESE, EAPA, ESRVA, EForT)." },
]

export const FILIERES = [
`;

const footer = `]

export function getMatieresPourSerie(filiere, serie) {
  if (filiere.matieresParSerie && filiere.matieresParSerie[serie]) {
    return filiere.matieresParSerie[serie]
  }
  return filiere.matieres
}
`;

function jsStringify(val) {
  if (Array.isArray(val)) {
    return '[' + val.map(v => JSON.stringify(v)).join(', ') + ']';
  }
  if (val === null || val === undefined) return 'null';
  if (typeof val === 'number') return String(val);
  if (typeof val === 'object') {
    const pairs = Object.entries(val).map(([k, v]) => `${k}: ${jsStringify(v)}`);
    return '{ ' + pairs.join(', ') + ' }';
  }
  return JSON.stringify(val);
}

const lines = filieres.map(f => {
  const parts = [
    `id: ${JSON.stringify(f.id)}`,
    `universite: ${JSON.stringify(f.universite)}`,
    `etablissement: ${JSON.stringify(f.etablissement)}`,
    `typeEtablissement: ${JSON.stringify(f.typeEtablissement)}`,
    `filiere: ${JSON.stringify(f.filiere)}`,
    `quotaBourse: ${f.quotaBourse}`,
    `quotaAide: ${f.quotaAide}`,
    `modeEntree: ${JSON.stringify(f.modeEntree)}`,
    `bacRecommande: ${jsStringify(f.bacRecommande)}`,
    `matieres: ${jsStringify(f.matieres)}`,
    `secteur: ${JSON.stringify(f.secteur)}`,
    `debouches: ${jsStringify(f.debouches)}`,
  ];
  if (f.matieresParSerie) {
    parts.push(`matieresParSerie: ${jsStringify(f.matieresParSerie)}`);
  }
  return `  { ${parts.join(', ')} },`;
});

const output = header + lines.join('\n') + '\n' + footer;

const outPath = path.join(__dirname, 'frontend', 'src', 'data', 'filieres.js');
fs.writeFileSync(outPath, output, 'utf8');
console.log(`\nWritten to: ${outPath}`);
console.log(`File size: ${(output.length / 1024).toFixed(1)} KB`);

// Count by university
const counts = {};
for (const f of filieres) {
  counts[f.universite] = (counts[f.universite] || 0) + 1;
}
console.log('\nFilières per university:');
for (const [u, c] of Object.entries(counts)) {
  console.log(`  ${u}: ${c}`);
}
