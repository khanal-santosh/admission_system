import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

// ── Inline SVG icons ────────────────────────────────────────────────────────
const BrainIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
)
const ChartIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
)
const ShieldIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
)
const ClipboardIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
  </svg>
)
const UserGroupIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
)
const BoltIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
)
const SearchIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
)
const MenuIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
)
const CloseIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
)
const GitHubIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
  </svg>
)
const MailIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
)
const AcademicIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
  </svg>
)
const CheckIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
)

// ── Data ────────────────────────────────────────────────────────────────────
const STATS = [
  { value: '77%', label: 'Prediction Accuracy', icon: <ChartIcon /> },
  { value: '0.90', label: 'ROC AUC Score', icon: <BrainIcon /> },
  { value: '<3s', label: 'Processing Time', icon: <BoltIcon /> },
  { value: '36', label: 'Features Analysed', icon: <SearchIcon /> },
]

const STEPS = [
  {
    n: '01',
    title: 'Register & Apply',
    desc: 'Applicant creates an account and submits a structured form covering academic history, demographics, and financial indicators.',
    icon: <UserGroupIcon />,
  },
  {
    n: '02',
    title: 'Automatic Validation',
    desc: 'All 36 input fields are validated server-side by FastAPI and Pydantic: type checks, range checks, and schema enforcement.',
    icon: <CheckIcon />,
  },
  {
    n: '03',
    title: 'ML Scoring',
    desc: 'A trained Random Forest model scores the application and predicts one of three outcomes: Graduate, Enrolled, or Dropout.',
    icon: <BrainIcon />,
  },
  {
    n: '04',
    title: 'Admin Review',
    desc: 'The administrator sees the risk score, predicted class, probability breakdown, and the top features that influenced the result.',
    icon: <SearchIcon />,
  },
  {
    n: '05',
    title: 'Decision & Notification',
    desc: 'The admin accepts or overrides the prediction. The decision is logged with a full audit trail and the applicant is notified.',
    icon: <ClipboardIcon />,
  },
]

const FEATURES = [
  {
    icon: <BrainIcon />,
    title: 'ML-Powered Predictions',
    desc: 'Random Forest classifier trained on 4 424 real student records achieves 77% accuracy and a 0.90 weighted ROC AUC.',
  },
  {
    icon: <ChartIcon />,
    title: 'Feature Importance',
    desc: 'Every prediction comes with a ranked breakdown of the 10 features that most influenced the outcome, with no black box.',
  },
  {
    icon: <ShieldIcon />,
    title: 'Human in the Loop',
    desc: 'Administrators review every ML prediction before a final decision is made, keeping human judgement central to the process.',
  },
  {
    icon: <ClipboardIcon />,
    title: 'Full Audit Trail',
    desc: 'Every accept or override is stored with a timestamp, admin ID, and optional notes, meeting compliance and accountability needs.',
  },
  {
    icon: <UserGroupIcon />,
    title: 'Role-Based Access',
    desc: 'Applicants and admins see entirely different interfaces. Protected routes and JWT authentication enforce access at every layer.',
  },
  {
    icon: <BoltIcon />,
    title: 'Fast Processing',
    desc: 'From form submission to ML prediction takes under 3 seconds. The model is loaded once at startup for zero cold-start delay.',
  },
]

const GITHUB = 'https://github.com/khanal-santosh/admission_system'

// ── Component ───────────────────────────────────────────────────────────────
export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function scrollTo(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  const navLinks = [
    { label: 'Home', action: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
    { label: 'About', action: () => scrollTo('about') },
    { label: 'How It Works', action: () => scrollTo('how-it-works') },
    { label: 'Contact', action: () => scrollTo('contact') },
  ]

  return (
    <div className="font-sans text-gray-900 antialiased">

      {/* ── NAVBAR ─────────────────────────────────────────────────────── */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-white shadow-md' : 'bg-white/90 backdrop-blur'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-2 text-indigo-700 font-extrabold text-xl tracking-tight"
            >
              <span className="bg-indigo-700 text-white rounded-lg px-2 py-0.5 text-sm font-bold">AI</span>
              AdmissionAI
            </button>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
              {navLinks.map(({ label, action }) => (
                <button
                  key={label}
                  onClick={action}
                  className="hover:text-indigo-700 transition-colors"
                >
                  {label}
                </button>
              ))}
            </nav>

            {/* Desktop CTA buttons */}
            <div className="hidden md:flex items-center gap-3">
              <Link
                to="/login"
                className="border border-indigo-600 text-indigo-600 px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-indigo-50 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors"
              >
                Register
              </Link>
            </div>

            {/* Mobile hamburger */}
            <button
              className="md:hidden text-gray-600 hover:text-indigo-700"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-3 shadow-lg">
            {navLinks.map(({ label, action }) => (
              <button
                key={label}
                onClick={action}
                className="block w-full text-left text-sm font-medium text-gray-700 hover:text-indigo-700 py-1"
              >
                {label}
              </button>
            ))}
            <div className="flex gap-3 pt-2">
              <Link
                to="/login"
                className="flex-1 text-center border border-indigo-600 text-indigo-600 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-50 transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="flex-1 text-center bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                Register
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ── HERO ───────────────────────────────────────────────────────── */}
      <section className="pt-32 pb-20 bg-gradient-to-br from-indigo-50 via-white to-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full mb-6 tracking-wide uppercase">
            MSc Dissertation Project · UWS
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
            Smarter Admissions,{' '}
            <span className="text-indigo-700">Powered by Machine Learning</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Stop reviewing applications manually. Our AI predicts student outcomes and flags dropout
            risk before enrolment, so your team can focus on the decisions that matter.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="bg-indigo-600 text-white px-8 py-3 rounded-xl text-base font-semibold hover:bg-indigo-700 transition-colors shadow-md hover:shadow-lg"
            >
              Get Started
            </Link>
            <button
              onClick={() => scrollTo('how-it-works')}
              className="border border-gray-300 text-gray-700 px-8 py-3 rounded-xl text-base font-semibold hover:border-indigo-400 hover:text-indigo-700 transition-colors"
            >
              See How It Works ↓
            </button>
          </div>
        </div>
      </section>

      {/* ── STATS STRIP ────────────────────────────────────────────────── */}
      <section className="bg-indigo-700 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map(({ value, label, icon }) => (
            <div
              key={label}
              className="flex flex-col items-center text-center bg-indigo-600 rounded-2xl p-6 hover:bg-indigo-500 transition-colors"
            >
              <span className="text-indigo-200 mb-3">{icon}</span>
              <span className="text-3xl font-extrabold text-white mb-1">{value}</span>
              <span className="text-indigo-200 text-sm font-medium">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ───────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 bg-gray-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">
              How the System Works
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Five clear steps from application submission to final decision.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map(({ n, title, desc, icon }, i) => (
              <div
                key={n}
                className={`bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-indigo-100 transition-all ${
                  i === 4 ? 'sm:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700">
                    {icon}
                  </span>
                  <span className="text-2xl font-black text-indigo-200">{n}</span>
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────────────────────── */}
      <section className="py-20 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">
              Why Use This System
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Designed for higher education institutions that want data-driven admissions without sacrificing human oversight.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon, title, desc }) => (
              <div
                key={title}
                className="group bg-gray-50 rounded-2xl p-6 border border-gray-100 hover:bg-indigo-50 hover:border-indigo-200 transition-all"
              >
                <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-indigo-100 text-indigo-700 mb-4 group-hover:bg-indigo-200 transition-colors">
                  {icon}
                </span>
                <h3 className="text-base font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT ──────────────────────────────────────────────────────── */}
      <section id="about" className="py-20 bg-gray-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-6">
            About This Project
          </h2>
          <p className="text-gray-600 leading-relaxed mb-6">
            AdmissionAI is a proof-of-concept prototype developed as part of an{' '}
            <span className="font-semibold text-gray-800">MSc Information Technology dissertation</span>{' '}
            at the{' '}
            <span className="font-semibold text-gray-800">University of the West of Scotland (UWS)</span>.
            The goal is to demonstrate how machine learning can assist (not replace) human decision-making
            in higher education admissions.
          </p>
          <p className="text-gray-600 leading-relaxed mb-8">
            The ML model is trained on the{' '}
            <span className="font-semibold text-gray-800">UCI Student Dropout and Academic Success Dataset</span>{' '}
            (4 424 records, 36 features). The full stack is built with{' '}
            <span className="font-semibold text-indigo-700">React&nbsp;+ Vite</span> on the frontend,{' '}
            <span className="font-semibold text-indigo-700">FastAPI</span> on the backend, and{' '}
            <span className="font-semibold text-indigo-700">PostgreSQL</span> for persistence.
          </p>

          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {['ReactJS', 'FastAPI', 'PostgreSQL', 'scikit-learn', 'Tailwind CSS', 'Python'].map((tech) => (
              <span
                key={tech}
                className="bg-white border border-indigo-100 text-indigo-700 text-sm font-medium px-4 py-1.5 rounded-full shadow-sm"
              >
                {tech}
              </span>
            ))}
          </div>

          <a
            href={GITHUB}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-gray-700 transition-colors"
          >
            <GitHubIcon />
            View on GitHub
          </a>
        </div>
      </section>

      {/* ── CONTACT ────────────────────────────────────────────────────── */}
      <section id="contact" className="py-20 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-10">
            Get in Touch
          </h2>

          <div className="bg-gray-50 border border-gray-100 rounded-2xl p-8 shadow-sm text-left space-y-5">
            <InfoRow
              icon={<UserGroupIcon />}
              label="Developer"
              value="Santosh Khanal"
            />
            <InfoRow
              icon={<AcademicIcon />}
              label="University"
              value="University of the West of Scotland"
            />
            <InfoRow
              icon={<MailIcon />}
              label="Programme"
              value="MSc Information Technology"
            />
            <div className="flex items-start gap-4">
              <span className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                <GitHubIcon />
              </span>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">GitHub</p>
                <a
                  href={GITHUB}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 text-sm font-medium hover:underline break-all"
                >
                  {GITHUB}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────────────── */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Brand */}
            <div className="text-center md:text-left">
              <p className="text-white font-bold text-lg mb-1">AdmissionAI</p>
              <p className="text-sm">
                &copy; 2026 AdmissionAI. Built by Santosh Khanal, UWS MSc IT.
              </p>
            </div>

            {/* Quick links */}
            <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
              {[
                { label: 'Home', action: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
                { label: 'About', action: () => scrollTo('about') },
                { label: 'How It Works', action: () => scrollTo('how-it-works') },
                { label: 'Contact', action: () => scrollTo('contact') },
              ].map(({ label, action }) => (
                <button
                  key={label}
                  onClick={action}
                  className="hover:text-white transition-colors"
                >
                  {label}
                </button>
              ))}
            </nav>

            {/* GitHub */}
            <a
              href={GITHUB}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm hover:text-white transition-colors"
            >
              <GitHubIcon />
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

// ── Helper ──────────────────────────────────────────────────────────────────
function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-4">
      <span className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
        {icon}
      </span>
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">{label}</p>
        <p className="text-sm font-medium text-gray-800">{value}</p>
      </div>
    </div>
  )
}
