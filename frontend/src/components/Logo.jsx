import React from 'react'

/**
 * Monogramme "OB" dessiné sur mesure — un badge circulaire tricolore
 * (vert/or/rouge) plutôt qu'une icône générique dans un carré, pour une
 * identité de marque plus distinctive et professionnelle.
 */
export default function Logo({ size = 36, className = '' }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 40 40"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="20" cy="20" r="19" fill="#0a6b3d" stroke="#fcd116" strokeWidth="1.4" />
      <path d="M20 2 A18 18 0 0 1 35.6 11 L20 20 Z" fill="#fcd116" opacity="0.9" />
      <path d="M20 2 A18 18 0 0 0 4.4 11 L20 20 Z" fill="#e8112d" opacity="0.85" />
      <circle cx="20" cy="20" r="12.5" fill="#042b18" />
      <text
        x="20" y="25.5" textAnchor="middle"
        fontFamily="'Plus Jakarta Sans', sans-serif" fontWeight="800" fontSize="13"
        fill="#fcd116"
      >OB</text>
    </svg>
  )
}
