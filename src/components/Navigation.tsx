import { useEffect, useRef, useState } from 'react'
import { Menu, X, Sun, Moon, FileText } from 'lucide-react'
import { portfolio as p, assetUrl } from '../config/portfolio'
import { Monogram } from './Mark'
import { sections } from './Content'
export function useTheme() {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const system = matchMedia('(prefers-color-scheme: dark)')
    const sync = () => {
      let choice = null
      try {
        choice = localStorage.getItem('portfolio-theme')
      } catch {
        /* Storage may be unavailable. */
      }
      const next = choice === 'dark' || (choice !== 'light' && system.matches)
      document.documentElement.dataset.theme = next ? 'dark' : 'light'
      setDark(next)
    }
    sync()
    system.addEventListener('change', sync)
    window.addEventListener('storage', sync)
    return () => {
      system.removeEventListener('change', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  function toggle() {
    const value = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = value
    setDark(!dark)
    try {
      localStorage.setItem('portfolio-theme', value)
    } catch {
      /* In-memory selection still works. */
    }
  }
  return { dark, toggle }
}
export function Navigation({
  dark,
  toggle,
}: {
  dark: boolean
  toggle: () => void
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const menu = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id)
        }
      },
      { rootMargin: '-10% 0px -56% 0px' },
    )
    document
      .querySelectorAll('main section[id]')
      .forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menu.current?.focus()
      }
    }
    const close = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', key)
    window.addEventListener('pointerdown', close)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('pointerdown', close)
    }
  }, [open])
  return (
    <header className="nav" ref={header}>
      <a className="identity" href="#top" onClick={() => setOpen(false)}>
        <Monogram initials={p.initials} />
        <span>{p.name}</span>
      </a>
      <nav aria-label="Primary" className="desktop-nav">
        {['About', 'Projects', 'Contact'].map((s) => (
          <a
            key={s}
            aria-current={active === s.toLowerCase() ? 'location' : undefined}
            href={'#' + s.toLowerCase()}
          >
            {s}
          </a>
        ))}
      </nav>
      <div className="nav-actions">
        {p.resume && (
          <a className="nav-resume" href={assetUrl(p.resume)}>
            <FileText size={16} /> Resume
          </a>
        )}
        <button
          className="theme-button"
          onClick={toggle}
          aria-label={'Switch to ' + (dark ? 'light' : 'dark') + ' theme'}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
        <button
          className="menu-button"
          ref={menu}
          aria-controls="mobile-menu"
          aria-expanded={open}
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <nav id="mobile-menu" aria-label="All sections" hidden={!open}>
        {sections.map((s) => (
          <a
            href={'#' + s.toLowerCase()}
            key={s}
            onClick={() => {
              setOpen(false)
              requestAnimationFrame(() => {
                const section = document.getElementById(s.toLowerCase())
                section?.setAttribute('tabindex', '-1')
                section?.focus({ preventScroll: true })
              })
            }}
          >
            {s}
          </a>
        ))}
      </nav>
    </header>
  )
}
