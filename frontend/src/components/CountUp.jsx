import React, { useEffect, useRef, useState } from 'react'
import { useInView, motion } from 'framer-motion'

export default function CountUp({ value, duration = 1.2, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    let start = null
    const target = Number(value) || 0
    const step = (ts) => {
      if (!start) start = ts
      const progress = Math.min((ts - start) / (duration * 1000), 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(eased * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [inView, value, duration])

  return (
    <motion.span ref={ref} className="tabular-nums">
      {display}{suffix}
    </motion.span>
  )
}
