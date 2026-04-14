import React from 'react'

const BADGE_CONFIG = {
  'High Potential': 'bg-green-100 text-green-800 border border-green-300',
  'Needs Review': 'bg-yellow-100 text-yellow-800 border border-yellow-300',
  'High Risk': 'bg-red-100 text-red-800 border border-red-300',
}

export default function RiskBadge({ risk_label }) {
  const cls = BADGE_CONFIG[risk_label] ?? 'bg-gray-100 text-gray-800 border border-gray-300'
  return (
    <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${cls}`}>
      {risk_label ?? 'Unknown'}
    </span>
  )
}
