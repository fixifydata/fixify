import { CSSProperties, ReactNode, useEffect, useMemo, useRef, useState } from 'react'

/*
 * Dependency-free ports of Magic UI patterns (magicui.design):
 * Marquee, BorderBeam, NumberTicker, Meteors, AnimatedGridPattern,
 * BlurFade (scroll reveal), MagicCard (cursor spotlight), ScrollProgress.
 * Animations live in styles.css and honour prefers-reduced-motion.
 */

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Marquee ---------- */
export function Marquee({ children, reverse = false, pauseOnHover = true, repeat = 3, duration = 38 }: { children: ReactNode; reverse?: boolean; pauseOnHover?: boolean; repeat?: number; duration?: number }) {
  return (
    <div className={`marquee ${pauseOnHover ? 'marquee--pausable' : ''}`} style={{ '--marquee-duration': `${duration}s` } as CSSProperties}>
      {Array.from({ length: repeat }).map((_, index) => (
        <div className={`marquee__track ${reverse ? 'is-reverse' : ''}`} key={index} aria-hidden={index > 0 ? 'true' : undefined}>{children}</div>
      ))}
    </div>
  )
}

/* ---------- Border Beam ---------- */
export function BorderBeam({ size = 90, duration = 9, delay = 0, colorFrom = '#ffb41f', colorTo = '#ff7a00', reverse = false, borderWidth = 1.5 }: { size?: number; duration?: number; delay?: number; colorFrom?: string; colorTo?: string; reverse?: boolean; borderWidth?: number }) {
  return (
    <span className="border-beam" aria-hidden="true" style={{ '--beam-width': `${borderWidth}px` } as CSSProperties}>
      <span className={`border-beam__spark ${reverse ? 'is-reverse' : ''}`} style={{ '--beam-size': `${size}px`, '--beam-duration': `${duration}s`, '--beam-delay': `${-delay}s`, '--beam-from': colorFrom, '--beam-to': colorTo } as CSSProperties} />
    </span>
  )
}

/* ---------- Number Ticker ---------- */
export function NumberTicker({ value, delay = 0, duration = 1800, className }: { value: number; delay?: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (prefersReducedMotion()) { setDisplay(value); return }
    let frame = 0
    let timer = 0
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return
      observer.disconnect()
      timer = window.setTimeout(() => {
        const start = performance.now()
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / duration)
          const eased = 1 - Math.pow(1 - progress, 3)
          setDisplay(Math.round(value * eased))
          if (progress < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      }, delay)
    }, { threshold: 0.3 })
    observer.observe(node)
    return () => { observer.disconnect(); window.clearTimeout(timer); cancelAnimationFrame(frame) }
  }, [value, delay, duration])
  return <span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>{new Intl.NumberFormat('en-US').format(display)}</span>
}

/* ---------- Meteors ---------- */
export function Meteors({ number = 14 }: { number?: number }) {
  const meteors = useMemo(() => Array.from({ length: number }).map((_, index) => ({
    left: `${Math.round(((index * 53) % 100) + (index % 3) * 4)}%`,
    delay: `${((index * 0.97) % 6).toFixed(2)}s`,
    duration: `${(5 + ((index * 1.7) % 6)).toFixed(1)}s`,
  })), [number])
  return <div className="meteors" aria-hidden="true">{meteors.map((m, index) => <span key={index} style={{ left: m.left, animationDelay: m.delay, animationDuration: m.duration }} />)}</div>
}

/* ---------- Animated Grid Pattern ---------- */
export function AnimatedGridPattern({ squares = 18, size = 64 }: { squares?: number; size?: number }) {
  const cells = useMemo(() => Array.from({ length: squares }).map((_, index) => ({
    x: 10 + ((index * 7 + (index % 5) * 3) % 10),
    y: (index * 11 + (index % 4) * 2) % 12,
    delay: ((index * 0.73) % 7).toFixed(2),
    duration: (3.4 + ((index * 0.9) % 3.2)).toFixed(2),
  })), [squares])
  return (
    <svg className="grid-pattern" aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id="fx-grid" width={size} height={size} patternUnits="userSpaceOnUse"><path d={`M ${size} 0 L 0 0 0 ${size}`} fill="none" stroke="currentColor" strokeWidth="1" /></pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#fx-grid)" />
      {cells.map((cell, index) => <rect key={index} className="grid-pattern__cell" x={cell.x * size + 1} y={cell.y * size + 1} width={size - 1} height={size - 1} style={{ animationDelay: `${cell.delay}s`, animationDuration: `${cell.duration}s` }} />)}
    </svg>
  )
}

/* ---------- ScrollProgress ---------- */
export function ScrollProgress() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const value = max > 0 ? Math.min(1, window.scrollY / max) : 0
      if (ref.current) ref.current.style.transform = `scaleX(${value})`
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame) }
  }, [])
  return <span className="scroll-progress" aria-hidden="true"><span ref={ref} /></span>
}

/* ---------- Site-wide behaviours: BlurFade reveal, MagicCard spotlight, sticky-header state ---------- */
const revealSelectors = [
  '.section-heading-row', '.problem-card', '.engagement-card', '.chain-card', '.pillar-card', '.deliverable-item', '.proof-card',
  '.audience-card', '.process-six > article', '.faq-list', '.quick-contact-form', '.contact-card', '.pricing-card', '.principles-grid > article',
  '.case-study-grid > article', '.resource-card', '.pillar-services > article', '.approach-stage', '.service-detail-layout > article',
  '.detail-sidebar', '.solution-layout > article', '.lead-form', '.what-next', '.legacy-links > a', '.additional-grid > a', '.logo-strip',
].join(',')
const spotlightSelectors = '.problem-card, .engagement-card, .chain-card, .pillar-card, .proof-card, .audience-card, .process-six > article, .pricing-card, .principles-grid > article, .case-study-grid > article, .resource-card, .pillar-services > article, .sidebar-card, .approach-stage, .additional-grid > a, .legacy-links > a'

export function useSiteEffects() {
  useEffect(() => {
    const header = document.querySelector('.site-header')
    const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const targets = Array.from(document.querySelectorAll<HTMLElement>(revealSelectors))
    targets.forEach((el) => {
      el.setAttribute('data-reveal', '')
      const siblings = Array.from(el.parentElement?.children ?? []).filter((child) => child.matches(revealSelectors))
      const index = Math.max(0, siblings.indexOf(el))
      el.style.setProperty('--reveal-delay', `${Math.min(index, 7) * 70}ms`)
    })
    document.querySelectorAll<HTMLElement>(spotlightSelectors).forEach((el) => el.classList.add('magic'))

    let observer: IntersectionObserver | null = null
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'))
    } else {
      observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer?.unobserve(entry.target) }
      }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
      targets.forEach((el) => observer!.observe(el))
    }

    const onPointer = (event: PointerEvent) => {
      const card = (event.target as HTMLElement).closest<HTMLElement>('.magic')
      if (!card) return
      const box = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${event.clientX - box.left}px`)
      card.style.setProperty('--my', `${event.clientY - box.top}px`)
    }
    document.addEventListener('pointermove', onPointer, { passive: true })

    return () => { window.removeEventListener('scroll', onScroll); document.removeEventListener('pointermove', onPointer); observer?.disconnect() }
  }, [])
}
