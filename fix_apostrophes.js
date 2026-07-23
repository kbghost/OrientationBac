const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'frontend', 'src', 'data', 'filieres.js');
let content = fs.readFileSync(filePath, 'utf8');

// Fix all single-quoted strings containing French apostrophes
// The issue: 'text l'Autrechose' or 'text d'Autrechose'
// Strategy: regex to find single-quoted strings that contain apostrophes before uppercase letters
// and replace the outer single quotes with double quotes

// Step 1: Fix etablissement fields with "l'" inside single quotes
// e.g., 'École Normale Supérieure de l'Enseignement Technique (ENSET Lokossa)'
// becomes "École Normale Supérieure de l'Enseignement Technique (ENSET Lokossa)"

// We'll do a character-by-character parser approach
// Actually, simpler: use specific string replacements for known bad strings

const replacements = [
  // Etablissements with apostrophes (currently single-quoted)
  [
    "etablissement: 'École Normale Supérieure de l'Enseignement Technique (ENSET Lokossa)'",
    "etablissement: \"École Normale Supérieure de l'Enseignement Technique (ENSET Lokossa)\""
  ],
  [
    "etablissement: 'École Nationale d'Administration (ENAM)'",
    "etablissement: \"École Nationale d'Administration (ENAM)\""
  ],
  [
    "etablissement: 'Université Africaine de Développement Coopératif (UADC)'",
    "etablissement: \"Université Africaine de Développement Coopératif (UADC)\""
  ],
  // debouches with apostrophes in single-quoted strings
  [
    "'Attaché des services financiers de l'État'",
    "\"Attaché des services financiers de l'État\""
  ],
  [
    "'Infirmier diplômé d'État'",
    "\"Infirmier diplômé d'État\""
  ],
  [
    "'Sage-Femme diplômée d'État'",
    "\"Sage-Femme diplômée d'État\""
  ],
  [
    "'Technicien supérieur de l'action sociale'",
    "\"Technicien supérieur de l'action sociale\""
  ],
  [
    "'Gestion de l'environnement urbain'",
    "\"Gestion de l'environnement urbain\""
  ],
  [
    "'Gestion de l'environnement'",
    "\"Gestion de l'environnement\""
  ],
  [
    "'Sociétés d'électricité et usines industrielles'",
    "\"Sociétés d'électricité et usines industrielles\""
  ],
  [
    "'Cabinets d'experts électriques'",
    "\"Cabinets d'experts électriques\""
  ],
  [
    "'Cabinets d'experts IT'",
    "\"Cabinets d'experts IT\""
  ],
  [
    "'Technicien d'étude BTP'",
    "\"Technicien d'étude BTP\""
  ],
  [
    "'Développeur d'applications'",
    "\"Développeur d'applications\""
  ],
  [
    "'Développeur d'applications métier'",
    "\"Développeur d'applications métier\""
  ],
  [
    "'Agent d'hygiène et d'assainissement'",
    "\"Agent d'hygiène et d'assainissement\""
  ],
  [
    "'Juriste d'affaires'",
    "\"Juriste d'affaires\""
  ],
  [
    "'Inspecteur d'action sanitaire'",
    "\"Inspecteur d'action sanitaire\""
  ],
  [
    "'Responsable d'exploitation aquacole'",
    "\"Responsable d'exploitation aquacole\""
  ],
  [
    "'Économiste de l'environnement'",
    "\"Économiste de l'environnement\""
  ],
  [
    "'Inspecteur d'éducation'",
    "\"Inspecteur d'éducation\""
  ],
  [
    "'École Nationale Supérieure de l'Enseignement Technique (ENSET)'",
    "\"École Nationale Supérieure de l'Enseignement Technique (ENSET)\""
  ],
  // filiere field
  [
    "filiere: 'Sciences et Techniques de l'Ingénieur",
    "filiere: \"Sciences et Techniques de l'Ingénieur"
  ],
];

let fixCount = 0;
for (const [from, to] of replacements) {
  if (content.includes(from)) {
    content = content.split(from).join(to);
    fixCount++;
    console.log('Fixed: ' + from.substring(0, 60));
  }
}

// Now use a regex to catch any remaining apostrophe-in-single-quote patterns
// Pattern: a single quote, some text, then [word]'[Uppercase], then closing single quote
// This is tricky to do generically; let's try a targeted approach

// Find remaining issues by looking for ' followed by a word containing l' or d' 
const lines = content.split('\n');
let remainingIssues = [];
lines.forEach((line, i) => {
  // Look for patterns like 'something l'Something' or 'something d'Something'
  // in JS string context (not at the start of object keys)
  const matches = line.match(/'[^'"]+[ld]'[A-ZÀ-ÿ][^'"]*'/g);
  if (matches) {
    remainingIssues.push({ line: i + 1, text: line.trim().substring(0, 120), matches });
  }
});

fs.writeFileSync(filePath, content, 'utf8');
console.log('\nTotal fixes applied:', fixCount);
if (remainingIssues.length > 0) {
  console.log('\nRemaining potential issues:');
  remainingIssues.forEach(issue => {
    console.log('  Line ' + issue.line + ': ' + issue.text);
    issue.matches.forEach(m => console.log('    Match: ' + m));
  });
} else {
  console.log('No remaining issues detected!');
}
