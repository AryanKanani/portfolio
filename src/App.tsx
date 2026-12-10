import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  FileText,
  FolderOpen,
} from 'lucide-react'
import { portfolio as p, assetUrl } from './config/portfolio'
import { Badge } from './lanyard/Badge'
import { Navigation, useTheme } from './components/Navigation'
import {
  Contact,
  Entries,
  ProjectCard,
  Section,
  Skills,
} from './components/Content'
export function App() {
  const { dark, toggle } = useTheme()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    document.title = p.seo.title
    const scroll = () => setScrolled(window.scrollY > 720)
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.classList.add('entered')
          observer.unobserve(e.target)
        }
    })
    document
      .querySelectorAll('.section,.project')
      .forEach((s) => observer.observe(s))
    return () => {
      window.removeEventListener('scroll', scroll)
      observer.disconnect()
    }
  }, [])
  return (
    <div className="shell" id="top">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Navigation dark={dark} toggle={toggle} />
      <main id="main" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-name" id="hero">
          <div className="hero-copy">
            <p className="kicker">
              <span aria-hidden="true" /> Personal portfolio
            </p>
            <h1 id="hero-name">
              {p.name.split(' ').map((part, i) => (
                <span key={i}>
                  {part}
                  {i === p.name.split(' ').length - 1 && (
                    <i aria-hidden="true">.</i>
                  )}
                </span>
              ))}
            </h1>
            <p className="position">{p.title}</p>
            <p className="intro">{p.intro}</p>
            <div className="hero-actions">
              <a
                className="button primary"
                href={p.resume ? assetUrl(p.resume) : '#projects'}
              >
                {p.resume ? <FileText /> : <FolderOpen />}
                {p.resume ? 'View resume' : 'View projects'}
              </a>
              <a className="link" href={p.github}>
                GitHub <ArrowUpRight />
              </a>
              {p.linkedin && (
                <a className="link" href={p.linkedin}>
                  LinkedIn <ArrowUpRight />
                </a>
              )}
            </div>
          </div>
          <Badge dark={dark} />
        </section>
        <div className="hero-foot">
          <span>
            <span className="cross" aria-hidden="true">
              +
            </span>{' '}
            AI &amp; MACHINE LEARNING
          </span>
          <a href="#about">
            Explore portfolio <ArrowDown size={14} />
          </a>
        </div>
        <Section title="About">
          <p className="about-copy">{p.about}</p>
        </Section>
        <Section title="Projects">
          {p.projects.length ? (
            <div className="projects">
              {p.projects.map((project, i) => (
                <ProjectCard key={project.name} project={project} index={i} />
              ))}
            </div>
          ) : (
            <p>Project details will appear here.</p>
          )}
        </Section>
        <Section title="Skills">
          <Skills />
        </Section>
        <Entries title="Experience" items={p.experience} />
        <Entries title="Education" items={p.education} />
        <Entries title="Leadership & Activities" items={p.activities} />
        <Contact />
      </main>
      <footer>
        <a href="#top">{p.name}</a>
        <span>© {new Date().getFullYear()}</span>
      </footer>
      {scrolled && (
        <a className="to-top" href="#top" aria-label="Back to top">
          <ArrowUp />
        </a>
      )}
    </div>
  )
}
