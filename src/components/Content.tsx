import { useRef, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Users,
  Database,
  Copy,
  Check,
  Mail,
} from 'lucide-react'
import {
  siPython,
  siNumpy,
  siPandas,
  siPytorch,
  siScikitlearn,
  siPostgresql,
  siFastapi,
  siC,
  siCplusplus,
  siTensorflow,
} from 'simple-icons'
import { portfolio as p, assetUrl } from '../config/portfolio'
import type { Entry, Project } from '../config/portfolio'
import type { ReactNode } from 'react'
export const sections = [
  'About',
  'Projects',
  'Skills',
  'Experience',
  'Education',
  'Leadership & Activities',
  'Contact',
] as const
type Title = (typeof sections)[number]
export function sectionId(title: Title) {
  return title === 'Leadership & Activities' ? 'activities' : title.toLowerCase()
}
export function Section({
  title,
  children,
}: {
  title: Title
  children: ReactNode
}) {
  const id = sectionId(title)
  return (
    <section id={id} className="section" aria-labelledby={id + '-title'}>
      <div className="section-heading">
        <span className="section-no">
          {String(sections.indexOf(title) + 1).padStart(2, '0')} /
        </span>
        <h2 id={id + '-title'}>{title}</h2>
        <span className="rule" />
      </div>
      {children}
    </section>
  )
}
export function ProjectCard({
  project,
  index,
}: {
  project: Project
  index: number
}) {
  return (
    <article className="project">
      <div className="project-index">
        P / {String(index + 1).padStart(2, '0')}
        {project.sample && <span>Placeholder</span>}
      </div>
      {project.image && (
        <img src={assetUrl(project.image)} alt="" loading="lazy" />
      )}
      <h3>{project.name}</h3>
      <p>{project.summary}</p>
      <div className="tags">
        {project.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      {(project.source || project.demo) && (
        <div className="project-links">
          {project.source && (
            <a href={project.source}>
              Source code <ArrowUpRight />
            </a>
          )}
          {project.demo && (
            <a href={project.demo}>
              Live demo <ArrowUpRight />
            </a>
          )}
        </div>
      )}
    </article>
  )
}
const icons = {
  python: siPython,
  numpy: siNumpy,
  pandas: siPandas,
  pytorch: siPytorch,
  scikitlearn: siScikitlearn,
  postgresql: siPostgresql,
  fastapi: siFastapi,
  c: siC,
  cplusplus: siCplusplus,
  tensorflow: siTensorflow,
}
export function Skills() {
  const [selected, setSelected] = useState('')
  return (
    <>
      {p.sampleSkills && <p className="secondary">Sample technologies</p>}
      <div className="skills">
        {p.skills.map((s) => (
          <button
            type="button"
            className="skill"
            aria-label={s.name}
            key={s.name}
            aria-pressed={selected === s.name}
            onBlur={() => setSelected('')}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setSelected('')
            }}
            onClick={() => setSelected(selected === s.name ? '' : s.name)}
          >
            {s.icon === 'sql' ? (
              <Database aria-hidden="true" />
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={icons[s.icon].path} />
              </svg>
            )}
            <span aria-hidden="true">{s.name}</span>
          </button>
        ))}
      </div>
    </>
  )
}
const entryIcons = {
  Experience: BriefcaseBusiness,
  Education: BookOpen,
  'Leadership & Activities': Users,
}
export function Entries({
  title,
  items,
}: {
  title: keyof typeof entryIcons
  items: Entry[]
}) {
  const Icon = entryIcons[title]
  return (
    <Section title={title}>
      {items.length ? (
        items.map((e) => (
          <article className="entry" key={e.title + e.organization}>
            {e.logo ? <img alt="" src={assetUrl(e.logo)} /> : <Icon />}
            <div>
              <h3>{e.title}</h3>
              <p>{e.organization}</p>
              {e.description && <p>{e.description}</p>}
              {e.url && (
                <a href={e.url}>
                  View details <ArrowUpRight size={14} />
                </a>
              )}
            </div>
            <span>{e.dates}</span>
          </article>
        ))
      ) : (
        <div className="entry empty">
          <Icon />
          <p>
            {title === 'Education'
              ? 'Education details'
              : title === 'Experience'
                ? 'Experience details'
                : 'Leadership and activities'}{' '}
            will appear here.
          </p>
        </div>
      )}
    </Section>
  )
}
export function Contact({ email = p.email }: { email?: string }) {
  const [feedback, setFeedback] = useState('')
  const address = useRef<HTMLAnchorElement>(null)
  async function copy() {
    if (!email) return
    try {
      await navigator.clipboard.writeText(email)
      setFeedback('Email copied.')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(address.current!)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      setFeedback('Select and copy the email address.')
    }
  }
  return (
    <Section title="Contact">
      <div className="contact-row">
        <div>
          {email ? (
            <div className="email-line">
              <a ref={address} href={'mailto:' + email}>
                {email}
              </a>
              <button aria-label="Copy email address" onClick={copy}>
                {feedback === 'Email copied.' ? <Check /> : <Copy />}
              </button>
            </div>
          ) : (
            <p className="pending-email">
              <Mail size={19} /> Email address coming soon
            </p>
          )}
          <span role="status">{feedback}</span>
        </div>
        <div className="contact-links">
          <a href={p.github}>
            GitHub <ArrowUpRight />
          </a>
          {p.linkedin && (
            <a href={p.linkedin}>
              LinkedIn <ArrowUpRight />
            </a>
          )}
        </div>
      </div>
    </Section>
  )
}
