import React from 'react'

export default function PageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10 animate-pulse">
      <div className="skeleton h-8 w-64 mb-3" />
      <div className="skeleton h-4 w-96 max-w-full mb-10" />
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {[1, 2, 3].map(i => <div key={i} className="skeleton h-20" />)}
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-40" />)}
      </div>
    </div>
  )
}
