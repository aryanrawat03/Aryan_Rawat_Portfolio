import { Fragment, lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  Menu,
  Phone,
  Sun as SunIcon,
  X,
} from 'lucide-react'
import portfolio from './data/portfolio'
import { scrollProgress as sharedScrollProgress } from './lib/scrollProgress'

const WorldCanvas = lazy(() => import('./components/three/WorldCanvas'))

const navItems = [
  ['01', 'Hero', 'hero'],
  ['02', 'About', 'about'],
  ['03', 'Skills', 'skills'],
  ['04', 'Experience', 'experience'],
  ['05', 'Projects', 'projects'],
  ['06', 'Resume', 'resume'],
  ['07', 'Contact', 'contact'],
]

function Button({ href, children, variant = 'primary', download, onClick, type }) {
  const className = `button button-${variant}`
  if (href) {
    return (
      <a className={className} href={href} download={download} onClick={onClick} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
        {children}
      </a>
    )
  }
  return (
    <button className={className} type={type || 'button'} onClick={onClick}>
      {children}
    </button>
  )
}

function Navbar({ menuOpen, setMenuOpen, activeSection }) {
  const scrollTo = (id) => {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <nav className="navbar" aria-label="Primary navigation">
        <button className="brand" type="button" onClick={() => scrollTo('hero')} aria-label="Aryan Rawat — back to top">
          <span className="brand-name">Aryan Rawat</span>
          <SunIcon className="brand-sun" size={16} aria-hidden="true" />
        </button>
        <div className="nav-links">
          {navItems.slice(1).map(([, label, id]) => (
            <button key={id} type="button" className={activeSection === id ? 'active' : ''} aria-current={activeSection === id ? 'location' : undefined} onClick={() => scrollTo(id)}>{label}</button>
          ))}
        </div>
        <Button href="#contact" variant="hire" onClick={(event) => { event.preventDefault(); scrollTo('contact') }}>
          Hire me
        </Button>
        <button className="menu-button" type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}>
          <Menu size={22} />
        </button>
      </nav>
      {menuOpen && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button className="mobile-menu-close" type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <X />
          </button>
          <div className="mobile-menu-links">
            {navItems.map(([number, label, id]) => (
              <button key={id} type="button" onClick={() => scrollTo(id)}>
                <span>{number}</span>{label}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

function Modal({ open, title, onClose, children, className = '' }) {
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
      previous?.focus()
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <div className={`modal ${className}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close modal"><X /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Hero() {
  const [taglineIndex, setTaglineIndex] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setTaglineIndex((index) => (index + 1) % portfolio.identity.taglines.length)
    }, 2600)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <section id="hero" className="hero section" aria-labelledby="hero-title">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="hero-grid" />
      <div className="hero-content glass-panel">
        <div className="status"><span />{portfolio.identity.availability}</div>
        <p className="eyebrow">Full Stack Developer / India</p>
        <h1 id="hero-title">
          <span>{portfolio.identity.name.split(' ')[0]}</span>
          <span>{portfolio.identity.name.split(' ')[1]}</span>
        </h1>
        <p className="hero-tagline" key={taglineIndex}>
          {portfolio.identity.taglines[taglineIndex]}
        </p>
        <div className="hero-actions">
          <Button href="#projects" onClick={(event) => { event.preventDefault(); document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }) }}>
            View Projects <ArrowDown size={17} />
          </Button>
          <Button href={portfolio.resume.path} download="Aryan_Rawat_Resume0.pdf" variant="secondary">
            Download Resume <Download size={17} />
          </Button>
          <Button href="#contact" variant="tertiary" onClick={(event) => { event.preventDefault(); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }) }}>
            Contact
          </Button>
        </div>
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="section-heading">
        <p>About</p>
        <h2 id="about-title">Building useful products across the stack.</h2>
      </div>
      <div className="about-grid">
        <div className="terminal-card">
          <div className="terminal-bar"><span /><span /><span /></div>
          <pre>{`const developer = {
  name: "Aryan Rawat",
  role: "MERN Developer",
  location: "Uttarakhand",
  focus: ["React", "AWS", "AI"],
};`}</pre>
        </div>
        <div className="about-copy">
          <p>{portfolio.summary}</p>
          <div className="stats-grid">
            {portfolio.stats.map((stat) => (
              <div className="stat" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Skills() {
  const [activeCategory, setActiveCategory] = useState('All')
  const visible = activeCategory === 'All'
    ? portfolio.skills
    : portfolio.skills.filter((group) => group.category === activeCategory)

  return (
    <section id="skills" className="section skills" aria-labelledby="skills-title">
      <div className="section-heading">
        <p>Skills</p>
        <h2 id="skills-title">Tools across frontend, backend, cloud and AI.</h2>
      </div>
      <div className="filter-chips" aria-label="Skill categories">
        {['All', ...portfolio.skills.map((group) => group.category)].map((category) => (
          <button key={category} type="button" className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)}>
            {category}
          </button>
        ))}
      </div>
      <div className="skill-grid">
        {visible.map((group) => (
          <Fragment key={group.category}>
            <article className="glass-card skill-card">
              <div className="skill-card-head">
                <h3>{group.category}</h3>
                <span>{group.level}</span>
              </div>
              <div className="tag-list">
                {group.items.map((item) => <span key={item}>{item}</span>)}
              </div>
            </article>
            {group.category === 'Concepts' && (
              <article className="glass-card skill-card learning-skill-card">
                <div className="skill-card-head">
                  <h3>Currently Learning</h3>
                  <span>Learning</span>
                </div>
                <div className="tag-list">
                  {portfolio.currentlyLearning.map((item) => <span key={item}>{item}</span>)}
                </div>
              </article>
            )}
          </Fragment>
        ))}
      </div>
    </section>
  )
}

function Experience() {
  const experience = portfolio.experience
  const pipeline = ['React', 'API Gateway', 'Lambda', 'S3', 'Textract', 'RDS']
  return (
    <section id="experience" className="section experience" aria-labelledby="experience-title">
      <div className="section-heading">
        <p>Experience &amp; Education</p>
        <h2 id="experience-title">From interface to infrastructure.</h2>
      </div>
      <div className="timeline">
        <article className="timeline-item glass-card">
          <div className="timeline-node" />
          {(experience.startDate || experience.endDate) && (
            <p className="eyebrow">{experience.startDate ? `${experience.startDate} / ` : ''}{experience.endDate}</p>
          )}
          <h3>{experience.role}</h3>
          <p className="timeline-meta">{experience.company} · {experience.employment}</p>
          <p className="timeline-project">{experience.project}</p>
          <ul>{experience.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
          <div className="pipeline" aria-label="AWS processing pipeline">
            {pipeline.map((node, index) => (
              <div key={node}>
                <span>{node}</span>
                {index < pipeline.length - 1 && <i />}
              </div>
            ))}
          </div>
        </article>
        {portfolio.education.map((item) => (
          <article className="timeline-item glass-card education-card" key={item.degree}>
            <div className="timeline-node" />
            <p className="eyebrow">{item.period}</p>
            <h3>{item.degree}</h3>
            <p className="timeline-meta">{item.institution}{item.location ? `, ${item.location}` : ''}</p>
            <p>CGPA {item.cgpa}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function ProjectArt({ project }) {
  const [active, setActive] = useState(false)
  const [rotated, setRotated] = useState(false)

  const resetTilt = () => {
    setActive(false)
  }

  return (
    <div className={`project-art ${active ? 'is-active' : ''}`}>
      <span>{project.category}</span>
      <button
        className={`project-art-mark ${active ? 'is-active' : ''} ${rotated ? 'is-rotated' : ''}`}
        type="button"
        aria-label={`Rotate ${project.title} preview`}
        aria-pressed={rotated}
        onPointerEnter={() => setActive(true)}
        onPointerLeave={resetTilt}
        onClick={() => setRotated((current) => !current)}
      >
        {project.title.charAt(0)}
      </button>
    </div>
  )
}

function Projects() {
  const [filter, setFilter] = useState('All')
  const [selectedProject, setSelectedProject] = useState(null)
  const visible = useMemo(
    () => filter === 'All' ? portfolio.projects : portfolio.projects.filter((project) => project.filter === filter),
    [filter],
  )

  return (
    <section id="projects" className="section projects" aria-labelledby="projects-title">
      <div className="section-heading project-heading">
        <div>
          <p>Projects</p>
          <h2 id="projects-title">Selected work.</h2>
        </div>
        <div className="filter-chips">
          {['All', 'AI', 'Full Stack', 'Frontend'].map((item) => (
            <button key={item} type="button" className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>{item}</button>
          ))}
        </div>
      </div>
      <div className="project-track">
        {visible.map((project, index) => (
          <article className={`project-card glass-card ${project.flagship ? 'flagship' : ''}`} key={project.title}>
            <div className="project-index">{String(index + 1).padStart(2, '0')}</div>
            <ProjectArt project={project} />
            <div className="project-body">
              {project.flagship && <p className="project-label">Flagship</p>}
              {project.clientProject && <p className="project-label">{project.note}</p>}
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <div className="tag-list">{project.stack.map((item) => <span key={item}>{item}</span>)}</div>
              <div className="project-actions">
                {project.liveUrl && <Button href={project.liveUrl} variant="small">Live <ExternalLink size={14} /></Button>}
                {project.githubUrl && <Button href={project.githubUrl} variant="small-secondary">GitHub <Github size={14} /></Button>}
                <button className="details-button" type="button" onClick={() => setSelectedProject(project)}>Details</button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <Modal open={Boolean(selectedProject)} title={selectedProject?.title || 'Project details'} onClose={() => setSelectedProject(null)}>
        {selectedProject && (
          <div className="project-modal">
            <p>{selectedProject.summary}</p>
            <ul>{selectedProject.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
            <div className="tag-list">{selectedProject.stack.map((item) => <span key={item}>{item}</span>)}</div>
          </div>
        )}
      </Modal>
    </section>
  )
}

function Resume() {
  const [resumeOpen, setResumeOpen] = useState(false)
  return (
    <section id="resume" className="section resume" aria-labelledby="resume-title">
      <div className="section-heading">
        <p>Resume</p>
        <h2 id="resume-title">Quick view, or take it with you.</h2>
      </div>
      <div className="resume-grid">
        <div className="resume-document" aria-hidden="true">
          <div className="resume-page">
            <span>ARYAN RAWAT</span>
            <strong>Full Stack Developer</strong>
            <i />
            <i />
            <i />
          </div>
        </div>
        <article className="resume-card glass-card">
          <p className="eyebrow">Resume at a glance</p>
          <h3>{portfolio.identity.role}</h3>
          <dl>
            <div><dt>Education</dt><dd>MCA · 2025–2027</dd></div>
            <div><dt>Top skills</dt><dd>React, MERN, AWS, RAG</dd></div>
            <div><dt>Location</dt><dd>{portfolio.identity.location}</dd></div>
          </dl>
          <div className="resume-actions">
            <Button onClick={() => setResumeOpen(true)}>View Resume</Button>
            <Button href={portfolio.resume.path} download="Aryan_Rawat_Resume0.pdf" variant="secondary">
              Download <Download size={16} />
            </Button>
          </div>
        </article>
      </div>
      <Modal open={resumeOpen} title="Aryan Rawat — Resume" onClose={() => setResumeOpen(false)} className="resume-modal">
        <iframe src={portfolio.resume.path} title="Aryan Rawat resume" />
        <div className="resume-fallback">
          <span>PDF not displaying?</span>
          <a href={portfolio.resume.path} target="_blank" rel="noreferrer">Open in new tab</a>
          <a href={portfolio.resume.path} download="Aryan_Rawat_Resume0.pdf">Download</a>
        </div>
      </Modal>
    </section>
  )
}

function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState('')
  const [toast, setToast] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!form.name || !form.email || !form.subject || !form.message) {
      setStatus('Please complete all fields.')
      return
    }
    const text = `Name: ${form.name}%0AEmail: ${form.email}%0ASubject: ${form.subject}%0AMessage: ${form.message}`
    window.open(`https://wa.me/${portfolio.identity.phoneInternational}?text=${text}`, '_blank')
    setStatus('WhatsApp opened with your message.')
  }

  const copyEmail = async () => {
    await navigator.clipboard.writeText(portfolio.identity.email)
    setToast('Email copied')
    window.setTimeout(() => setToast(''), 2200)
  }

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="section-heading">
        <p>Contact</p>
        <h2 id="contact-title">Have a project in mind? Let’s talk.</h2>
      </div>
      <div className="contact-grid">
        <div className="contact-links">
          <a href={`mailto:${portfolio.identity.email}`}><Mail /><span><small>Email</small>{portfolio.identity.email}</span></a>
          <a href={`tel:+91${portfolio.identity.phone}`}><Phone /><span><small>Phone</small>+91 {portfolio.identity.phone}</span></a>
          <a href={portfolio.identity.linkedin} target="_blank" rel="noreferrer"><Linkedin /><span><small>LinkedIn</small>aryan-rawat-a4b957268</span></a>
          <a href={portfolio.identity.github} target="_blank" rel="noreferrer"><Github /><span><small>GitHub</small>luckyrawat75</span></a>
          <button type="button" onClick={copyEmail}><Copy /><span><small>Copy email</small>{portfolio.identity.email}</span></button>
        </div>
        <form className="contact-form glass-card" onSubmit={submit}>
          <div className="form-row">
            <label>Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} autoComplete="name" /></label>
            <label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} autoComplete="email" /></label>
          </div>
          <label>Subject<input value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} /></label>
          <label>Message<textarea rows="5" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} /></label>
          <Button type="submit">Send via WhatsApp <ExternalLink size={16} /></Button>
          {status && <p className="form-status" role="status">{status}</p>}
        </form>
      </div>
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
    </section>
  )
}

function Footer() {
  return (
    <footer>
      <p>Designed &amp; built by Aryan Rawat · Uttarakhand, India</p>
      <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        Back to top <ArrowUp size={15} />
      </button>
    </footer>
  )
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('hero')
  const progressBarRef = useRef(null)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let lenis
    let gsapInstance
    let ticker
    let sectionTriggers = []
    let cancelled = false

    const updateProgress = (scroll = window.scrollY, limit = document.documentElement.scrollHeight - window.innerHeight) => {
      const progress = limit > 0 ? Math.min(1, Math.max(0, scroll / limit)) : 0
      sharedScrollProgress.current = progress
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`
      }
    }

    updateProgress()
    const onNativeScroll = () => updateProgress()
    window.addEventListener('scroll', onNativeScroll, { passive: true })

    if (!reducedMotion) {
      Promise.all([import('lenis'), import('gsap'), import('gsap/ScrollTrigger')]).then(([{ default: Lenis }, { gsap }, { ScrollTrigger }]) => {
        if (cancelled) return
        lenis = new Lenis({ lerp: 0.12, smoothWheel: true, smoothTouch: false, syncTouch: false })
        gsapInstance = gsap
        gsap.registerPlugin(ScrollTrigger)
        sectionTriggers = navItems.map(([, , id]) => ScrollTrigger.create({
          trigger: `#${id}`,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id),
        }))
        lenis.on('scroll', ({ scroll, limit }) => {
          updateProgress(scroll, limit)
          ScrollTrigger.update()
        })
        ticker = (time) => lenis?.raf(time * 1000)
        gsap.ticker.add(ticker)
        gsap.ticker.lagSmoothing(0)
      })
    }

    return () => {
      cancelled = true
      window.removeEventListener('scroll', onNativeScroll)
      if (ticker && gsapInstance) gsapInstance.ticker.remove(ticker)
      if (lenis) lenis.destroy()
      sectionTriggers.forEach((trigger) => trigger.kill())
    }
  }, [])

  return (
    <>
      <div ref={progressBarRef} className="scroll-progress" style={{ transform: 'scaleX(0)' }} aria-hidden="true" />
      <Navbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} activeSection={activeSection} />
      <Suspense fallback={null}>
        <WorldCanvas name={portfolio.identity.name.split(' ')[0]} />
      </Suspense>
      <main id="main-content">
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Resume />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
