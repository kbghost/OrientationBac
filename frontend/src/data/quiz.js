// src/data/quiz.js
// Petit test de personnalité/intérêts (6 questions) qui oriente vers un
// secteur (parmi SECTEURS de filieres.js). Vocabulaire volontairement
// simple, sans jargon, pensé pour de nouveaux bacheliers.

export const QUESTIONS = [
  {
    id: 'q1',
    texte: "Après les cours, quelle activité vous attire le plus ?",
    options: [
      { texte: 'Réparer ou construire quelque chose', secteurs: ['Numérique & Ingénierie', 'Architecture & BTP'] },
      { texte: 'Aider une personne malade ou en difficulté', secteurs: ['Santé'] },
      { texte: 'Débattre d’un sujet de société ou de justice', secteurs: ['Droit & Administration'] },
      { texte: 'Gérer un petit commerce ou un budget', secteurs: ['Économie, Gestion & Finance'] },
      { texte: 'Écrire, lire ou raconter des histoires', secteurs: ['Lettres, Langues & Communication'] },
    ],
  },
  {
    id: 'q2',
    texte: "Dans un travail de groupe, quel rôle prenez-vous naturellement ?",
    options: [
      { texte: 'Celui qui règle les problèmes techniques', secteurs: ['Numérique & Ingénierie'] },
      { texte: 'Celui qui organise et planifie tout', secteurs: ['Droit & Administration', 'Économie, Gestion & Finance'] },
      { texte: 'Celui qui explique et reformule pour les autres', secteurs: ['Sciences & Enseignement'] },
      { texte: 'Celui qui prend soin de l’ambiance du groupe', secteurs: ['Santé'] },
      { texte: 'Celui qui a des idées créatives à proposer', secteurs: ['Lettres, Langues & Communication'] },
    ],
  },
  {
    id: 'q3',
    texte: "Quelle matière préférez-vous étudier ?",
    options: [
      { texte: 'Mathématiques et Physique-Chimie', secteurs: ['Numérique & Ingénierie', 'Architecture & BTP'] },
      { texte: 'Sciences de la Vie et de la Terre', secteurs: ['Santé', 'Agriculture & Agronomie'] },
      { texte: 'Français, Anglais ou Philosophie', secteurs: ['Lettres, Langues & Communication'] },
      { texte: 'Histoire-Géographie ou Économie', secteurs: ['Droit & Administration', 'Économie, Gestion & Finance'] },
    ],
  },
  {
    id: 'q4',
    texte: "Un reportage à la télévision retient votre attention. Sur quel sujet ?",
    options: [
      { texte: 'Une nouvelle invention ou technologie', secteurs: ['Numérique & Ingénierie'] },
      { texte: 'La protection de la nature ou de l’eau', secteurs: ['Environnement & Eau', 'Agriculture & Agronomie'] },
      { texte: 'Un hôpital ou une avancée médicale', secteurs: ['Santé'] },
      { texte: 'Un procès ou une décision du gouvernement', secteurs: ['Droit & Administration'] },
      { texte: 'La construction d’un grand bâtiment', secteurs: ['Architecture & BTP'] },
    ],
  },
  {
    id: 'q5',
    texte: "Plus tard, vous aimeriez surtout...",
    options: [
      { texte: 'Créer votre propre entreprise', secteurs: ['Économie, Gestion & Finance'] },
      { texte: 'Soigner ou accompagner les gens', secteurs: ['Santé'] },
      { texte: 'Enseigner ou transmettre un savoir', secteurs: ['Sciences & Enseignement'] },
      { texte: 'Construire ou concevoir des infrastructures', secteurs: ['Architecture & BTP'] },
      { texte: 'Travailler dans l’administration ou la justice', secteurs: ['Droit & Administration'] },
    ],
  },
  {
    id: 'q6',
    texte: "Un week-end idéal pour vous, c'est plutôt...",
    options: [
      { texte: 'Bricoler un projet ou coder quelque chose', secteurs: ['Numérique & Ingénierie'] },
      { texte: 'Être au grand air, dans la nature ou au champ', secteurs: ['Agriculture & Agronomie', 'Environnement & Eau'] },
      { texte: 'Lire, écrire ou regarder des films', secteurs: ['Lettres, Langues & Communication'] },
      { texte: 'Discuter affaires ou suivre l’actualité économique', secteurs: ['Économie, Gestion & Finance'] },
    ],
  },
]
