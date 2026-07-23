import React from 'react'
import { Landmark, Building } from 'lucide-react'

export default function FaculteBadge({ type }) {
  const isClassique = type === 'classique'
  return (
    <span
      className={`chip border-transparent ${
        isClassique
          ? 'bg-royal-100 dark:bg-royal-800 text-royal-700 dark:text-royal-200'
          : 'bg-slate-100 dark:bg-royal-700 text-slate-600 dark:text-slate-300'
      }`}
    >
      {isClassique ? <Landmark size={12} /> : <Building size={12} />}
      {isClassique ? 'Faculté Classique' : 'Institut / Grande École'}
    </span>
  )
}
