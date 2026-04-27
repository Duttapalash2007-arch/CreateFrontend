import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import ReactLenis from 'lenis/react'

const projects = [
  {
    title: 'AI-assisted consultation',
    src: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Digital health dashboard',
    src: 'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Guided symptom form',
    src: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Report review session',
    src: 'https://images.unsplash.com/photo-1666214280391-8ff5bd3c0bf0?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Responsive patient experience',
    src: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80'
  }
]

function StickyCard({ i, title, src, progress, range, targetScale }) {
  const container = useRef(null)
  const scale = useTransform(progress, range, [1, targetScale])

  return (
    <div ref={container} className="sticky-stack__item">
      <motion.div
        style={{
          scale,
          top: `calc(clamp(72px, 10vh, 120px) + ${i * 18}px)`
        }}
        className="sticky-stack__card"
      >
        <img src={src} alt={title} className="sticky-stack__image" loading="lazy" />
        <div className="sticky-stack__overlay">
          <span>0{i + 1}</span>
          <strong>{title}</strong>
        </div>
      </motion.div>
    </div>
  )
}

export default function StickyCardStack() {
  const container = useRef(null)
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ['start start', 'end end']
  })

  return (
    <section className="sticky-stack-band" id="gallery">
      <div className="sticky-stack-band__inner">
        <div className="sticky-stack-band__intro">
          <span className="eyebrow">Features</span>
          <h2>Scroll to explore the visual story after the video section.</h2>
          <p>
            This replaces the previous photo grid with a stacked motion layout that stays full
            width and adjusts smoothly on smaller screens.
          </p>
        </div>

        <ReactLenis root options={{ lerp: 0.08, smoothWheel: true }}>
          <main ref={container} className="sticky-stack">
            {/* <div className="sticky-stack__cue">
              <span>Scroll down to see card stack</span>
            </div> */}

            {projects.map((project, i) => {
              const targetScale = Math.max(0.56, 1 - (projects.length - i - 1) * 0.1)

              return (
                <StickyCard
                  key={`project_${i}`}
                  i={i}
                  {...project}
                  progress={scrollYProgress}
                  range={[i * 0.22, 1]}
                  targetScale={targetScale}
                />
              )
            })}
          </main>
        </ReactLenis>
      </div>
    </section>
  )
}
