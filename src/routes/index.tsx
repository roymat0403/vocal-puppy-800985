import { createFileRoute } from '@tanstack/react-router'
import { AuthError, login, signup } from '@netlify/identity'
import {
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  CircleDot,
  ExternalLink,
  LogOut,
  Menu,
  Search,
  Sparkles,
  Target,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useIdentity } from '../lib/identity-context'

export const Route = createFileRoute('/')({ component: GexciteApp })

type Profile = {
  fullName: string
  businessType: string
  offer: string
  idealCustomer: string
  geography: string
  monthlyGoal: string
  onboardingComplete: boolean
  trialSearchesRemaining: number
}

type Lead = {
  id: number
  companyName: string
  contactName: string
  title: string
  website: string
  location: string
  fitReason: string
  outreachAngle: string
  sourceUrl: string
  status: string
}

type Subscription = { status: string; plan: string }

function GexciteApp() {
  const { user, ready, logout } = useIdentity()
  const [authOpen, setAuthOpen] = useState(false)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [leads, setLeads] = useState<Lead[]>([])
  const [loadingData, setLoadingData] = useState(false)

  useEffect(() => {
    if (!user) {
      setProfile(null)
      setLeads([])
      return
    }
    setLoadingData(true)
    fetch('/api/profile')
      .then(async (response) => {
        if (!response.ok) throw new Error('Unable to load your workspace.')
        return response.json()
      })
      .then((data) => {
        setProfile(data.profile)
        setSubscription(data.subscription)
        setLeads(data.leads ?? [])
      })
      .finally(() => setLoadingData(false))
  }, [user])

  if (!ready) return <LoadingScreen />
  if (!user) return <LandingPage openAuth={() => setAuthOpen(true)} authOpen={authOpen} closeAuth={() => setAuthOpen(false)} />
  if (loadingData) return <LoadingScreen />
  if (!profile?.onboardingComplete) {
    return <Onboarding onComplete={setProfile} onLogout={logout} />
  }
  return (
    <Workspace
      profile={profile}
      subscription={subscription}
      leads={leads}
      setLeads={setLeads}
      setProfile={setProfile}
      onLogout={logout}
    />
  )
}

function Brand() {
  return (
    <a className="brand" href="/" aria-label="Gexcite home">
      Gexcite<span className="brand-mark">*</span>
    </a>
  )
}

function LandingPage({
  openAuth,
  authOpen,
  closeAuth,
}: {
  openAuth: () => void
  authOpen: boolean
  closeAuth: () => void
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <main className="landing-shell">
      <nav className="site-nav">
        <Brand />
        <div className="nav-links">
          <a href="#method">How it works</a>
          <a href="#pricing">Pricing</a>
          <a href="#questions">Questions</a>
        </div>
        <button className="button button-dark nav-cta" onClick={openAuth}>Start free <ArrowRight size={15} /></button>
        <button className="icon-button mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Open menu">
          {mobileOpen ? <X /> : <Menu />}
        </button>
        {mobileOpen && (
          <div className="mobile-panel">
            <a href="#method">How it works</a>
            <a href="#pricing">Pricing</a>
            <button className="button button-dark" onClick={openAuth}>Start free</button>
          </div>
        )}
      </nav>

      <section className="hero-section">
        <div className="eyebrow"><CircleDot size={13} /> AI prospect research for growing businesses</div>
        <h1>Stop searching.<br /><em>Start selling.</em></h1>
        <p className="hero-copy">Tell Gexcite what you sell. Get a researched list of real companies and decision-makers with a reason to buy.</p>
        <div className="hero-actions">
          <button className="button button-dark button-large" onClick={openAuth}>Find my first leads <ArrowRight size={17} /></button>
          <span>No card required · 3 free searches</span>
        </div>
        <div className="hero-proof">
          <span>Built for</span>
          <strong>CONSULTANTS</strong><strong>AGENCIES</strong><strong>FOUNDERS</strong><strong>SALES TEAMS</strong>
        </div>
      </section>

      <section className="result-preview" aria-label="Example Gexcite lead result">
        <div className="preview-topbar">
          <div><span className="preview-dot" /> Gexcite research desk</div>
          <span>Search complete — 8 matches</span>
        </div>
        <div className="preview-body">
          <div className="preview-query">
            <span className="tiny-label">YOUR SEARCH</span>
            <h3>Independent retail brands expanding their ecommerce operation</h3>
            <div className="query-tags"><span>United States</span><span>10–100 employees</span><span>Recent growth signal</span></div>
          </div>
          <div className="preview-leads">
            <PreviewLead index="01" name="Field & Foundry" signal="Opened a second fulfillment hub" fit="Strong fit" />
            <PreviewLead index="02" name="Northline Goods" signal="Hiring an ecommerce director" fit="Strong fit" />
            <PreviewLead index="03" name="Common Standard" signal="Launched wholesale partnerships" fit="Good fit" />
          </div>
        </div>
      </section>

      <section id="method" className="method-section section-pad">
        <div className="section-heading">
          <span className="tiny-label">A CLEARER PIPELINE</span>
          <h2>Research that starts with<br /><em>your business.</em></h2>
        </div>
        <div className="steps-grid">
          <Step number="01" icon={<Building2 />} title="Describe your business" text="Answer a few plain-English questions about your offer, market, and ideal customer." />
          <Step number="02" icon={<Search />} title="Gexcite researches" text="AI searches public web sources for real organizations, decision makers, and buying signals." />
          <Step number="03" icon={<Target />} title="You get the angle" text="Every prospect comes with evidence, fit reasoning, and a tailored reason to start a conversation." />
        </div>
      </section>

      <section className="manifesto section-pad">
        <p>“A lead list should not be a spreadsheet of strangers. It should be a shortlist of businesses you can genuinely help.”</p>
        <span>THE GEXCITE PRINCIPLE</span>
      </section>

      <section id="pricing" className="pricing-section section-pad">
        <div className="pricing-intro">
          <span className="tiny-label">SIMPLE PRICING</span>
          <h2>A month of leads.<br />Less than one cold list.</h2>
          <p>Start with three free searches. Upgrade when Gexcite earns a place in your sales routine.</p>
        </div>
        <div className="price-card">
          <div className="price-card-head"><span>GROWTH</span><span>MONTHLY</span></div>
          <div className="price"><sup>$</sup>49<small>/month</small></div>
          <p>For businesses building a dependable outbound pipeline.</p>
          <ul>
            <li><Check size={16} /> Unlimited lead searches</li>
            <li><Check size={16} /> Public-source company research</li>
            <li><Check size={16} /> Fit reasoning and outreach angles</li>
            <li><Check size={16} /> Saved prospect workspace</li>
          </ul>
          <button className="button button-light button-large" onClick={openAuth}>Start free, upgrade later <ArrowRight size={17} /></button>
        </div>
      </section>

      <section id="questions" className="faq-section section-pad">
        <span className="tiny-label">GOOD TO KNOW</span>
        <details><summary>Are these real leads?<ChevronRight /></summary><p>Gexcite searches public web sources and requires a supporting source for each result. It never needs access to private databases.</p></details>
        <details><summary>Does Gexcite send outreach for me?<ChevronRight /></summary><p>Not yet. Gexcite gives you the prospect, context, evidence, and a strong conversation angle so you stay in control.</p></details>
        <details><summary>Can I cancel monthly?<ChevronRight /></summary><p>Yes. The Growth plan is month-to-month with no long-term commitment.</p></details>
      </section>

      <footer className="site-footer"><Brand /><p>Prospect with context. Sell with confidence.</p><span>© 2026 Gexcite</span></footer>
      {authOpen && <AuthModal close={closeAuth} />}
    </main>
  )
}

function PreviewLead({ index, name, signal, fit }: { index: string; name: string; signal: string; fit: string }) {
  return <div className="preview-lead"><span>{index}</span><div><strong>{name}</strong><small>{signal}</small></div><em>{fit}</em><ArrowRight size={17} /></div>
}

function Step({ number, icon, title, text }: { number: string; icon: React.ReactNode; title: string; text: string }) {
  return <article className="step-card"><div className="step-meta"><span>{number}</span>{icon}</div><h3>{title}</h3><p>{text}</p></article>
}

function AuthModal({ close }: { close: () => void }) {
  const [mode, setMode] = useState<'signup' | 'login'>('signup')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')
    try {
      if (mode === 'signup') {
        await signup(form.email, form.password, { full_name: form.name })
        setMessage(`We sent a confirmation link to ${form.email}. Open it to enter Gexcite.`)
      } else {
        await login(form.email, form.password)
        close()
      }
    } catch (error) {
      setMessage(error instanceof AuthError ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <div className="auth-modal">
        <button className="modal-close" onClick={close} aria-label="Close"><X /></button>
        <Brand />
        <span className="tiny-label">{mode === 'signup' ? 'YOUR FREE TRIAL' : 'WELCOME BACK'}</span>
        <h2>{mode === 'signup' ? 'Find prospects worth calling.' : 'Return to your pipeline.'}</h2>
        <p>{mode === 'signup' ? 'Create your account and run three complete lead searches for free.' : 'Sign in to continue researching and saving leads.'}</p>
        <form onSubmit={submit}>
          {mode === 'signup' && <label>Full name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>}
          <label>Work email<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
          <label>Password<input required minLength={8} type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
          {message && <div className="form-message">{message}</div>}
          <button className="button button-dark button-large" disabled={submitting}>{submitting ? 'Please wait…' : mode === 'signup' ? 'Create free account' : 'Sign in'} <ArrowRight size={17} /></button>
        </form>
        <button className="auth-switch" onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setMessage('') }}>
          {mode === 'signup' ? 'Already have an account? Sign in' : 'New to Gexcite? Start free'}
        </button>
      </div>
    </div>
  )
}

function Onboarding({ onComplete, onLogout }: { onComplete: (profile: Profile) => void; onLogout: () => Promise<void> }) {
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ businessType: '', offer: '', idealCustomer: '', geography: 'United States', monthlyGoal: '' })
  const questions = [
    { key: 'businessType', label: 'What type of business do you have?', hint: 'Example: A boutique brand strategy agency', placeholder: 'Describe your business in one sentence' },
    { key: 'offer', label: 'What do you sell?', hint: 'Be specific about the result or service customers buy.', placeholder: 'Example: Brand positioning and visual identity packages' },
    { key: 'idealCustomer', label: 'Who are you looking to sell to?', hint: 'Include industry, company size, role, or a common situation.', placeholder: 'Example: Consumer startups preparing for a Series A' },
    { key: 'geography', label: 'Where should we look?', hint: 'Choose a city, region, country, or broader market.', placeholder: 'United States' },
    { key: 'monthlyGoal', label: 'What would make this month a win?', hint: 'This helps Gexcite tune the volume and quality of recommendations.', placeholder: 'Example: Book 6 qualified discovery calls' },
  ] as const
  const question = questions[step]
  const value = form[question.key]

  async function next(event: FormEvent) {
    event.preventDefault()
    if (!value.trim()) return
    if (step < questions.length - 1) return setStep(step + 1)
    setSaving(true)
    setError('')
    try {
      const response = await fetch('/api/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error ?? 'Unable to save your business profile.')
      onComplete(data.profile)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save your business profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="onboarding-shell">
      <header><Brand /><button className="text-button" onClick={onLogout}>Sign out</button></header>
      <div className="onboarding-progress"><span style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div>
      <section className="onboarding-card">
        <span className="tiny-label">QUESTION {step + 1} OF {questions.length}</span>
        <h1>{question.label}</h1>
        <p>{question.hint}</p>
        <form onSubmit={next}>
          <textarea autoFocus value={value} placeholder={question.placeholder} onChange={(event) => setForm({ ...form, [question.key]: event.target.value })} />
          {error && <div className="form-message">{error}</div>}
          <div className="onboarding-actions">
            <button type="button" className="text-button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
            <button className="button button-dark button-large" disabled={!value.trim() || saving}>{saving ? 'Building workspace…' : step === questions.length - 1 ? 'Open my lead desk' : 'Continue'} <ArrowRight size={17} /></button>
          </div>
        </form>
      </section>
    </main>
  )
}

function Workspace({ profile, subscription, leads, setLeads, setProfile, onLogout }: { profile: Profile; subscription: Subscription | null; leads: Lead[]; setLeads: React.Dispatch<React.SetStateAction<Lead[]>>; setProfile: React.Dispatch<React.SetStateAction<Profile | null>>; onLogout: () => Promise<void> }) {
  const [focus, setFocus] = useState('')
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const paid = subscription?.plan === 'growth' && ['active', 'trialing'].includes(subscription.status)
  const remaining = profile.trialSearchesRemaining ?? 3

  async function findLeads(event: FormEvent) {
    event.preventDefault()
    setSearching(true)
    setError('')
    try {
      const response = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ focus }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error ?? 'Unable to complete this search.')
      setLeads((current) => [...data.leads, ...current])
      if (typeof data.trialSearchesRemaining === 'number') {
        setProfile((current) => current ? { ...current, trialSearchesRemaining: data.trialSearchesRemaining } : current)
      }
      setFocus('')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to complete this search.')
    } finally {
      setSearching(false)
    }
  }

  async function upgrade() {
    setError('')
    const response = await fetch('/api/checkout', { method: 'POST' })
    const data = await response.json()
    if (response.ok && data.url) window.location.href = data.url
    else setError(data.error ?? 'Billing is unavailable right now.')
  }

  const uniqueLeads = useMemo(() => {
    const seen = new Set<string>()
    return leads.filter((lead) => {
      const key = `${lead.companyName}-${lead.sourceUrl}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [leads])

  return (
    <main className="workspace-shell">
      <aside className="workspace-sidebar">
        <Brand />
        <nav><a className="active" href="#find"><Search size={17} /> Find leads</a><a href="#saved"><Target size={17} /> Saved prospects <span>{uniqueLeads.length}</span></a></nav>
        <div className="sidebar-bottom">
          <div className="trial-card"><span className="tiny-label">{paid ? 'GROWTH PLAN' : 'FREE TRIAL'}</span><strong>{paid ? 'Unlimited research' : `${remaining} searches left`}</strong>{!paid && <button onClick={upgrade}>Upgrade — $49/mo</button>}</div>
          <button className="logout-button" onClick={onLogout}><LogOut size={16} /> Sign out</button>
        </div>
      </aside>
      <section className="workspace-main">
        <header className="workspace-header"><div><span className="tiny-label">LEAD RESEARCH DESK</span><h1>Good morning, {profile.fullName?.split(' ')[0] || 'there'}.</h1></div><span className="status-pill"><span /> Research engine online</span></header>
        <section id="find" className="search-panel">
          <div className="search-panel-copy"><Sparkles size={20} /><div><h2>Who should Gexcite find today?</h2><p>Your saved profile: <strong>{profile.offer}</strong> for <strong>{profile.idealCustomer}</strong>.</p></div></div>
          <form onSubmit={findLeads}>
            <textarea value={focus} onChange={(event) => setFocus(event.target.value)} placeholder="Optional: Add a buying signal, niche, location, or campaign focus…" />
            <button className="button button-dark" disabled={searching || (!paid && remaining <= 0)}>{searching ? 'Researching the live web…' : 'Find qualified leads'} <Search size={16} /></button>
          </form>
          {error && <div className="workspace-error">{error}</div>}
          {searching && <ResearchProgress />}
        </section>
        <section id="saved" className="leads-section">
          <div className="leads-heading"><div><span className="tiny-label">YOUR PIPELINE</span><h2>{uniqueLeads.length ? `${uniqueLeads.length} researched prospects` : 'No prospects yet'}</h2></div><span>Sources open in a new tab</span></div>
          {uniqueLeads.length ? <div className="lead-list">{uniqueLeads.map((lead, index) => <LeadCard key={`${lead.id}-${lead.sourceUrl}`} lead={lead} index={index + 1} />)}</div> : <div className="empty-state"><Search /><h3>Your next customer is still out there.</h3><p>Run a search above. Gexcite returns real prospects with public evidence and a useful reason to reach out.</p></div>}
        </section>
      </section>
    </main>
  )
}

function ResearchProgress() {
  return <div className="research-progress"><span className="research-line" /><div><strong>Researching public sources</strong><small>Checking company sites, announcements, hiring signals, and market context…</small></div></div>
}

function LeadCard({ lead, index }: { lead: Lead; index: number }) {
  return (
    <article className="lead-card">
      <div className="lead-index">{String(index).padStart(2, '0')}</div>
      <div className="lead-company"><span className="tiny-label">{lead.location || 'LOCATION UNLISTED'}</span><h3>{lead.companyName}</h3><a href={lead.website || lead.sourceUrl} target="_blank" rel="noreferrer">{lead.website || 'View company'} <ExternalLink size={13} /></a></div>
      <div className="lead-context"><span className="tiny-label">WHY IT FITS</span><p>{lead.fitReason}</p><span className="tiny-label angle-label">CONVERSATION ANGLE</span><p>{lead.outreachAngle}</p></div>
      <div className="lead-contact"><span className="tiny-label">BEST CONTACT</span><strong>{lead.contactName || 'Research contact'}</strong><small>{lead.title || 'Decision maker not publicly verified'}</small><a className="source-link" href={lead.sourceUrl} target="_blank" rel="noreferrer">View evidence <ExternalLink size={13} /></a></div>
    </article>
  )
}

function LoadingScreen() {
  return <div className="loading-screen"><Brand /><span /></div>
}
