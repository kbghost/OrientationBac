import React, { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  IllustrationGraduation, IllustrationEtude, IllustrationChoix, IllustrationSucces,
} from '../assets/illustrations.jsx'

const SLIDES = [
  {
    Illustration: IllustrationGraduation,
    title: 'Décrochez la bourse que vous méritez',
    text: "Calculez votre moyenne de classement officielle et estimez vos vraies chances de bourse ou d'aide universitaire.",
    accent: 'bg-benin-gold text-royal-900',
  },
  {
    Illustration: IllustrationEtude,
    title: 'Comparez vos filières en quelques clics',
    text: "Notes, quotas, débouchés : toutes les infos essentielles réunies pour faire le bon choix, sans stress.",
    accent: 'bg-benin-green text-white',
  },
  {
    Illustration: IllustrationChoix,
    title: '3 choix, une stratégie gagnante',
    text: "Notre algorithme vous aide à hiérarchiser vos 3 choix comme un pro : un sûr, un équilibré, un ambitieux.",
    accent: 'bg-benin-red text-white',
  },
  {
    Illustration: IllustrationSucces,
    title: 'Rejoignez des milliers de bacheliers',
    text: "Une orientation réussie commence par les bonnes informations, au bon moment.",
    accent: 'bg-benin-gold text-royal-900',
  },
]

const AUTOPLAY_MS = 5000

export default function HeroSlider() {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [paused, setPaused] = useState(false)
  const timerRef = useRef(null)

  const goTo = useCallback((next) => {
    setDirection(next > index || (index === SLIDES.length - 1 && next === 0) ? 1 : -1)
    setIndex(((next % SLIDES.length) + SLIDES.length) % SLIDES.length)
  }, [index])

  useEffect(() => {
    if (paused) return undefined
    timerRef.current = setInterval(() => {
      setDirection(1)
      setIndex(i => (i + 1) % SLIDES.length)
    }, AUTOPLAY_MS)
    return () => clearInterval(timerRef.current)
  }, [paused])

  const slide = SLIDES[index]
  const Illu = slide.Illustration

  return (
    <div
      className="relative rounded-3xl overflow-hidden card !border-white/10 !bg-white/5 backdrop-blur-md p-2"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-[340px] sm:h-[380px]">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={index}
            custom={direction}
            initial={{ opacity: 0, x: direction * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 60 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(e, info) => {
              if (info.offset.x < -80) goTo(index + 1)
              else if (info.offset.x > 80) goTo(index - 1)
            }}
            className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 cursor-grab active:cursor-grabbing"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="w-full max-w-xs sm:max-w-sm animate-float"
            >
              <Illu className="w-full h-auto drop-shadow-2xl" />
            </motion.div>

            <motion.span
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className={`chip mt-3 border-transparent ${slide.accent}`}
            >
              Bénin • Orientation 2026–2027
            </motion.span>
            <motion.h3
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.28 }}
              className="font-display font-extrabold text-xl sm:text-2xl text-white mt-3 max-w-md"
            >
              {slide.title}
            </motion.h3>
            <motion.p
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.34 }}
              className="text-sm text-slate-200 mt-2 max-w-sm"
            >
              {slide.text}
            </motion.p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Contrôles */}
      <button
        onClick={() => goTo(index - 1)}
        aria-label="Précédent"
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center backdrop-blur transition"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        onClick={() => goTo(index + 1)}
        aria-label="Suivant"
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center backdrop-blur transition"
      >
        <ChevronRight size={18} />
      </button>

      <div className="flex justify-center gap-2 pb-3">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className="relative h-1.5 rounded-full bg-white/25 overflow-hidden transition-all"
            style={{ width: i === index ? 32 : 8 }}
          >
            {i === index && !paused && (
              <motion.span
                key={`progress-${index}`}
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: AUTOPLAY_MS / 1000, ease: 'linear' }}
                className="absolute inset-y-0 left-0 bg-benin-gold rounded-full"
              />
            )}
            {i === index && paused && <span className="absolute inset-0 bg-benin-gold rounded-full" />}
          </button>
        ))}
      </div>
    </div>
  )
}
