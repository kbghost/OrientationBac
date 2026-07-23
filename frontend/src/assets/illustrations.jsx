// src/assets/illustrations.jsx
// Illustrations SVG originales, dessinées sur mesure pour Orientation Bénin,
// plutôt que des photos externes hotlinkées (fragiles, lourdes, et à
// licence incertaine). Avantages pour une PWA visant un public à connexion
// parfois limitée : poids quasi nul, netteté à toute résolution, couleurs
// alignées à 100% sur la charte (vert/jaune/rouge), et zéro dépendance
// réseau externe pour l'affichage.

export function IllustrationGraduation({ className }) {
  return (
    <svg viewBox="0 0 400 300" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="200" cy="150" r="140" fill="#064b2a" fillOpacity="0.4" />
      <circle cx="290" cy="70" r="26" fill="#fcd116" fillOpacity="0.85" />
      {/* Sol */}
      <ellipse cx="200" cy="255" rx="150" ry="14" fill="#042b18" fillOpacity="0.5" />
      {/* Personnage 1 */}
      <g>
        <rect x="120" y="150" width="46" height="80" rx="14" fill="#0a6b3d" />
        <circle cx="143" cy="128" r="24" fill="#8a5a3b" />
        <path d="M119 122 q24 -30 48 0 l4 -8 q-28 -26 -56 0 z" fill="#1b1b1b" />
        <rect x="121" y="112" width="44" height="10" rx="2" fill="#042b18" />
        <path d="M117 114 l26 -14 l26 14 l-26 8 z" fill="#fcd116" />
        <rect x="141" y="122" width="4" height="18" fill="#fcd116" />
      </g>
      {/* Personnage 2 (bras levé, diplôme) */}
      <g>
        <rect x="210" y="140" width="48" height="90" rx="14" fill="#e8112d" />
        <circle cx="234" cy="118" r="25" fill="#5b3a25" />
        <path d="M209 112 q25 -30 50 0 l4 -8 q-29 -26 -58 0 z" fill="#1b1b1b" />
        <rect x="211" y="102" width="46" height="10" rx="2" fill="#3b0a10" />
        <path d="M207 104 l27 -14 l27 14 l-27 8 z" fill="#fcd116" />
        <rect x="232" y="112" width="4" height="18" fill="#fcd116" />
        <rect x="255" y="90" width="34" height="10" rx="3" fill="#fff" transform="rotate(-25 255 90)" />
      </g>
      {/* Confettis */}
      <rect x="95" y="70" width="8" height="8" fill="#fcd116" transform="rotate(20 95 70)" />
      <rect x="300" y="140" width="8" height="8" fill="#e8112d" transform="rotate(35 300 140)" />
      <circle cx="330" cy="90" r="5" fill="#0a6b3d" />
      <circle cx="70" cy="160" r="5" fill="#fcd116" />
      <rect x="270" y="55" width="7" height="7" fill="#0a6b3d" transform="rotate(-10 270 55)" />
    </svg>
  )
}

export function IllustrationEtude({ className }) {
  return (
    <svg viewBox="0 0 400 300" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="200" cy="150" r="140" fill="#064b2a" fillOpacity="0.4" />
      <ellipse cx="200" cy="255" rx="150" ry="14" fill="#042b18" fillOpacity="0.5" />
      {/* Table */}
      <rect x="110" y="200" width="180" height="14" rx="4" fill="#0a6b3d" />
      <rect x="120" y="214" width="10" height="34" fill="#064b2a" />
      <rect x="270" y="214" width="10" height="34" fill="#064b2a" />
      {/* Laptop */}
      <rect x="165" y="165" width="70" height="46" rx="4" fill="#042b18" />
      <rect x="170" y="170" width="60" height="34" rx="2" fill="#fcd116" fillOpacity="0.9" />
      <rect x="150" y="200" width="100" height="8" rx="3" fill="#0a6b3d" />
      {/* Personnage assis */}
      <circle cx="200" cy="120" r="26" fill="#6b4226" />
      <path d="M172 116 q28 -32 56 0 l4 -8 q-32 -28 -64 0 z" fill="#101010" />
      <rect x="176" y="145" width="48" height="60" rx="16" fill="#e8112d" />
      <rect x="150" y="150" width="30" height="10" rx="5" fill="#e8112d" transform="rotate(20 150 150)" />
      <rect x="220" y="150" width="30" height="10" rx="5" fill="#e8112d" transform="rotate(-20 220 150)" />
      {/* Livres empilés */}
      <rect x="70" y="230" width="60" height="12" rx="2" fill="#fcd116" />
      <rect x="75" y="218" width="50" height="12" rx="2" fill="#0a6b3d" />
      <rect x="80" y="206" width="40" height="12" rx="2" fill="#e8112d" />
      {/* Ampoule idée */}
      <circle cx="310" cy="90" r="18" fill="#fcd116" fillOpacity="0.9" />
      <rect x="304" y="106" width="12" height="10" rx="2" fill="#d1a800" />
      <path d="M310 68 v10 M292 90 h-10 M328 90 h10 M296 74 l7 7 M324 74 l-7 7" stroke="#fcd116" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function IllustrationChoix({ className }) {
  return (
    <svg viewBox="0 0 400 300" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="200" cy="150" r="140" fill="#064b2a" fillOpacity="0.4" />
      <ellipse cx="200" cy="255" rx="150" ry="14" fill="#042b18" fillOpacity="0.5" />
      {/* Chemin en fourche */}
      <path d="M200 240 L200 170" stroke="#fcd116" strokeWidth="10" strokeLinecap="round" />
      <path d="M200 170 L120 90" stroke="#0a6b3d" strokeWidth="10" strokeLinecap="round" />
      <path d="M200 170 L280 90" stroke="#e8112d" strokeWidth="10" strokeLinecap="round" />
      {/* Bâtiments (universités) */}
      <g>
        <rect x="95" y="55" width="50" height="40" rx="3" fill="#0a6b3d" />
        <polygon points="90,55 120,35 150,55" fill="#064b2a" />
        <rect x="112" y="70" width="16" height="25" fill="#fcd116" />
      </g>
      <g>
        <rect x="255" y="55" width="50" height="40" rx="3" fill="#e8112d" />
        <polygon points="250,55 280,35 310,55" fill="#b50d22" />
        <rect x="272" y="70" width="16" height="25" fill="#fcd116" />
      </g>
      {/* Personnage à la croisée */}
      <circle cx="200" cy="215" r="20" fill="#7a4a2b" />
      <path d="M180 210 q20 -24 40 0 l3 -6 q-23 -21 -46 0 z" fill="#101010" />
      <rect x="182" y="234" width="36" height="46" rx="12" fill="#fcd116" />
      {/* Point d'interrogation */}
      <text x="188" y="205" fontSize="26" fontWeight="bold" fill="#fff">?</text>
    </svg>
  )
}

export function IllustrationSucces({ className }) {
  return (
    <svg viewBox="0 0 400 300" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="200" cy="150" r="140" fill="#064b2a" fillOpacity="0.4" />
      <ellipse cx="200" cy="255" rx="150" ry="14" fill="#042b18" fillOpacity="0.5" />
      {/* Podium */}
      <rect x="150" y="190" width="100" height="55" rx="6" fill="#fcd116" />
      <rect x="90" y="210" width="60" height="35" rx="6" fill="#0a6b3d" />
      <rect x="250" y="215" width="60" height="30" rx="6" fill="#e8112d" />
      <text x="188" y="228" fontSize="22" fontWeight="bold" fill="#042b18">1</text>
      {/* Personnage sur podium avec trophée */}
      <circle cx="200" cy="140" r="24" fill="#5b3a25" />
      <path d="M176 134 q24 -28 48 0 l3 -6 q-27 -24 -54 0 z" fill="#101010" />
      <rect x="178" y="163" width="44" height="30" rx="12" fill="#0a6b3d" />
      <path d="M200 100 l8 16 h-16 z" fill="#fcd116" />
      <circle cx="200" cy="95" r="10" fill="#fcd116" />
      {/* Étoiles */}
      <path d="M100 100 l4 10 l10 1 l-8 7 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -7 l10 -1 z" fill="#fcd116" />
      <path d="M320 130 l3 8 l8 1 l-6 6 l2 8 l-7 -5 l-7 5 l2 -8 l-6 -6 l8 -1 z" fill="#e8112d" />
    </svg>
  )
}
