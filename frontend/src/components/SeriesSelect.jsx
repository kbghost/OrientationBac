import React from 'react'
import { SERIES } from '../data/bacSeries.js'

export default function SeriesSelect({ value, onChange }) {
  return (
    <select
      className="input-field"
      value={value || ''}
      onChange={e => onChange(e.target.value)}
    >
      <option value="" disabled>Sélectionnez votre série du BAC</option>
      {SERIES.map(s => (
        <option key={s.code} value={s.code}>{s.label}</option>
      ))}
    </select>
  )
}
