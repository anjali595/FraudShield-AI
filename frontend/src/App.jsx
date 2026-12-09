import { useEffect, useState } from 'react'
import axios from 'axios'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import {
  Activity, BadgeAlert, BarChart3, Bot, ChevronLeft, ChevronRight,
  IndianRupee, FileUp, LayoutDashboard, Menu, Search, ShieldCheck,
  Trash2, UploadCloud, X, ArrowRight, LogOut, LockKeyhole, UserPlus,
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'

const API = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '')}/api`
  : '/api'
const COLORS = ['#EF4444', '#10B981', '#3B82F6', '#F59E0B', '#6366F1']

const initialForm = {
  category: 'grocery_pos', merchant: '', job: '', amt: '', amount_log: '',
  transaction_hour: '', transaction_date: '', transaction_day: '', transaction_month: '',
  transaction_dayofweek: 'Wednesday', is_weekend: 0, distance_km: '', city_pop: '',
  customer_avg_amount: '', customer_transaction_count: '', amount_vs_customer_avg: '',
}

function Card({ title, value, icon: Icon, accent = 'blue', foot }) {
  return (
    <div className={`glass card stat-card ${accent === 'red' || accent === 'amber' ? 'kpi-emphasis' : ''}`}>
      <div className={`stat-icon ${accent}`}><Icon size={19} /></div>
      <div><p className="eyebrow">{title}</p><h3>{value}</h3>{foot && <p className="stat-foot">{foot}</p>}</div>
    </div>
  )
}

function EmptyChart({ text = 'No transaction data yet' }) {
  return <div className="empty-chart"><BarChart3 size={28} /><p>{text}</p></div>
}

function HomePage({ onAuth }) {
  return (
    <div className="public-page">
      <header className="public-nav">
        <div className="brand"><div className="brand-mark"><ShieldCheck size={20} /></div><span>FraudShield <b>AI</b></span></div>
        <div className="public-actions"><button className="text-button" onClick={() => onAuth('login')}>Sign in</button><button className="primary-button" onClick={() => onAuth('signup')}>Create account<ArrowRight size={16} /></button></div>
      </header>
      <main className="hero-home">
        <section className="hero-copy">
          <div className="hero-badge"><span />XGBoost fraud intelligence</div>
          <h1>Know the risk before the transaction becomes a loss.</h1>
          <p>Analyze card transactions, review structured explanations, and monitor real prediction history from one focused security workspace.</p>
          <div className="hero-actions"><button className="primary-button hero-primary" onClick={() => onAuth('signup')}>Start analyzing<ArrowRight size={17} /></button><button className="secondary-button" onClick={() => onAuth('login')}>View dashboard</button></div>
          <div className="hero-trust"><div><b>15</b><span>Model features</span></div><div><b>84.00%</b><span>Validation precision</span></div><div><b>Recent</b><span>Transaction analysis</span></div></div>
        </section>
        <section className="hero-visual" aria-label="FraudShield transaction preview">
          <div className="visual-grid" />
          <div className="hero-risk glass"><div className="risk-head"><span>Transaction risk</span><b>Protected</b></div><div className="hero-gauge"><div className="gauge-ring"><ShieldCheck size={30} /></div><div><strong>Decision support</strong><p>Human review remains essential</p></div></div></div>
          <div className="hero-event glass"><div className="event-icon"><IndianRupee size={18} /></div><div><p>Recent analysis</p><b>Model probability</b></div><span>Ready</span></div>
          <div className="hero-metric glass"><p>Stored validation</p><strong>84.00%</strong><span>Precision</span></div>
        </section>
      </main>
    </div>
  )
}

function AuthPage({ mode, onMode, onSuccess }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError('')
    try {
      const endpoint = mode === 'signup' ? '/auth/signup' : '/auth/login'
      const r = await axios.post(`${API}${endpoint}`, form)
      onSuccess(r.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to continue')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <section className="auth-brand"><button className="brand auth-logo" onClick={() => onMode('home')}><div className="brand-mark"><ShieldCheck size={20} /></div><span>FraudShield <b>AI</b></span></button><div className="auth-brand-copy"><div className="hero-badge"><span />Fraud intelligence workspace</div><h1>{mode === 'signup' ? 'Create your fraud review workspace.' : 'Welcome back to FraudShield.'}</h1><p>Review transaction risk with transparent model output and persistent investigation history.</p></div></section>
      <section className="auth-form-wrap"><form className="glass auth-form" onSubmit={submit}><div className="auth-heading"><div className="stat-icon violet">{mode === 'signup' ? <UserPlus size={19} /> : <LockKeyhole size={19} />}</div><div><p className="eyebrow">Secure account</p><h2>{mode === 'signup' ? 'Create account' : 'Sign in'}</h2></div></div>
        {mode === 'signup' && <label>Full name<input required minLength="2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></label>}
        <label>Email address<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" /></label>
        <label>Password<input required type="password" minLength="8" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Minimum 8 characters" /></label>
        {error && <p className="form-error">{error}</p>}<button className="primary-button auth-submit" disabled={loading}>{loading ? 'Please wait...' : mode === 'signup' ? 'Create account' : 'Sign in'}<ArrowRight size={16} /></button>
        <p className="auth-switch">{mode === 'signup' ? 'Already have an account?' : 'New to FraudShield?' } <button type="button" onClick={() => onMode(mode === 'signup' ? 'login' : 'signup')}>{mode === 'signup' ? 'Sign in' : 'Create account'}</button></p>
      </form></section>
    </div>
  )
}

function App() {
  const [page, setPage] = useState('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [authView, setAuthView] = useState('home')
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem('fraudshield_session')) }
    catch { return null }
  })

  if (!session) {
    if (authView === 'home') return <HomePage onAuth={(view) => setAuthView(view)} />
    return <AuthPage mode={authView} onMode={setAuthView} onSuccess={(user) => {
      localStorage.setItem('fraudshield_session', JSON.stringify(user))
      setSession(user)
    }} />
  }

  const nav = [
    ['dashboard', LayoutDashboard, 'Dashboard'], ['analyze', Activity, 'Analyze'],
    ['batch', UploadCloud, 'Batch upload'], ['history', Search, 'History'],
    ['analytics', BarChart3, 'Analytics'], ['copilot', Bot, 'Copilot'], ['model', ShieldCheck, 'Model'],
  ]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark"><ShieldCheck size={20} /></div><span>FraudShield <b>AI</b></span></div>
        <nav>
          {nav.map(([id, Icon, label]) => (
            <button key={id} className={page === id ? 'active' : ''} onClick={() => { setPage(id); setMobileOpen(false) }}>
              <Icon size={18} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-user"><div><p>{session.name}</p><span>{session.email}</span></div><button aria-label="Sign out" onClick={() => { localStorage.removeItem('fraudshield_session'); setSession(null); setAuthView('home') }}><LogOut size={16} /></button></div>
        <div className="system-status"><span className="status-dot" />Model service online</div>
      </aside>
      {mobileOpen && <button className="sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <main>
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
          <div><p className="eyebrow">FraudShield AI</p><h1>{nav.find((item) => item[0] === page)?.[2]}</h1></div>
          <div className="live-pill"><span />Live workspace</div>
        </header>
        {page === 'dashboard' && <Dashboard />}
        {page === 'analyze' && <Analyze />}
        {page === 'batch' && <Batch />}
        {page === 'history' && <History />}
        {page === 'analytics' && <Analytics />}
        {page === 'copilot' && <Copilot />}
        {page === 'model' && <Model />}
      </main>
    </div>
  )
}

function Dashboard() {
  const [data, setData] = useState(null)
  useEffect(() => { axios.get(`${API}/analytics`).then((r) => setData(r.data)).catch(() => setData(null)) }, [])
  if (!data) return <div className="loading">Loading analytics...</div>
  const s = data.summary
  return (
    <div className="page">
      <div className="stats-grid">
        <Card title="Transactions analyzed" value={s.total.toLocaleString()} icon={Activity} />
        <Card title="Fraud detected" value={s.fraud.toLocaleString()} icon={BadgeAlert} accent="red" />
        <Card title="Genuine" value={s.genuine.toLocaleString()} icon={ShieldCheck} accent="green" />
        <Card title="Fraud percentage" value={`${s.fraud_percentage}%`} icon={BarChart3} accent="blue" />
        <Card title="Flagged amount" value={`₹${Number(s.flagged_amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`} icon={IndianRupee} accent="amber" />
      </div>
      <div className="chart-grid">
        <section className="glass chart-panel"><PanelTitle title="Fraud vs genuine" subtitle="Stored prediction distribution" />
          {data.fraud_genuine?.length ? <div className="donut-chart"><ResponsiveContainer height={260}><PieChart><Pie data={data.fraud_genuine} dataKey="value" nameKey="name" innerRadius={72} outerRadius={88} paddingAngle={3} cornerRadius={4} stroke="none">{data.fraud_genuine.map((_, i) => <Cell key={i} fill={i ? '#10B981' : '#EF4444'} />)}</Pie><Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,.10)', borderRadius: 8 }} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{s.total.toLocaleString()}</strong><span>Total</span></div></div> : <EmptyChart />}
        </section>
        <section className="glass chart-panel wide"><PanelTitle title="Transaction activity" subtitle="Daily stored transactions" />
          {data.activity?.length ? <ResponsiveContainer height={260}><AreaChart data={data.activity}><defs><linearGradient id="activity" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#5b8cff" stopOpacity={0.35}/><stop offset="95%" stopColor="#5b8cff" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" /><XAxis dataKey="date" stroke="#7C8799" tick={{ fontSize: 11 }} /><YAxis stroke="#7C8799" tick={{ fontSize: 11 }} /><Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,.10)', borderRadius: 8 }} /><Area type="monotone" dataKey="count" stroke="#5b8cff" fill="url(#activity)" /></AreaChart></ResponsiveContainer> : <EmptyChart />}
        </section>
        <section className="glass chart-panel wide"><PanelTitle title="Fraud trend" subtitle="Fraud predictions over time" />
          {data.fraud_trends?.length ? <ResponsiveContainer height={260}><LineChart data={data.fraud_trends}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" /><XAxis dataKey="date" stroke="#7C8799" tick={{ fontSize: 11 }} /><YAxis stroke="#7C8799" tick={{ fontSize: 11 }} /><Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,.10)', borderRadius: 8 }} /><Line type="monotone" dataKey="fraud" stroke="#ef6685" strokeWidth={2} /></LineChart></ResponsiveContainer> : <EmptyChart />}
        </section>
        <section className="glass chart-panel"><PanelTitle title="Risk distribution" subtitle="Stored risk categories" />
          {data.risk_distribution?.length ? <ResponsiveContainer height={260}><BarChart data={data.risk_distribution}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" /><XAxis dataKey="risk_category" stroke="#7C8799" /><YAxis stroke="#7C8799" /><Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,.10)', borderRadius: 8 }} /><Bar dataKey="count" fill="#6366F1" radius={[5,5,0,0]} /></BarChart></ResponsiveContainer> : <EmptyChart />}
        </section>
      </div>
    </div>
  )
}

function PanelTitle({ title, subtitle }) {
  return <div className="panel-title"><div><h2>{title}</h2><p>{subtitle}</p></div></div>
}

function Gauge({ probability }) {
  const percent = Math.max(0, Math.min(100, probability * 100))
  const color = probability >= 0.23353128135204315 ? '#EF4444' : '#10B981'
  const thresholdPosition = 23.35
  const progress = percent >= 99.9 ? 251 : 251 * percent / 100
  const thresholdX = 120 - 100 * Math.cos(Math.PI * thresholdPosition / 100)
  const thresholdY = 118 - 100 * Math.sin(Math.PI * thresholdPosition / 100)

  return (
    <div className="risk-gauge" aria-label={`Fraud probability ${percent.toFixed(2)} percent`}>
      <svg className="gauge-svg" viewBox="0 0 240 138" role="img">
        <path d="M 20 118 A 100 100 0 0 1 220 118" fill="none" stroke="#26354d" strokeWidth="18" strokeLinecap="round" />
        <path d="M 20 118 A 100 100 0 0 1 220 118" fill="none" stroke={color} strokeWidth="18" strokeLinecap="round" pathLength="251" strokeDasharray={`${progress} 251`} />
        <circle cx={thresholdX} cy={thresholdY} r="5" fill="#e9eef8" stroke="#101c2d" strokeWidth="3" />
        <text x="120" y="92" textAnchor="middle" className="gauge-value">{percent.toFixed(percent >= 10 ? 1 : 2)}%</text>
        <text x="120" y="112" textAnchor="middle" className="gauge-label">FRAUD PROBABILITY</text>
      </svg>
      <div className="gauge-scale"><span>0% Low risk</span><span title="Exact threshold: 0.23353128135204315">23.4% threshold</span><span>100% High risk</span></div>
    </div>
  )
}

function Analyze() {
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [activePreset, setActivePreset] = useState('')
  const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  const presets = {
    'Genuine - Grocery': { category: 'grocery_pos', merchant: 'Neighborhood Grocery', job: 'Engineer', amt: 125.50, amount_log: 4.84, transaction_hour: 14, transaction_date: '2026-12-09', transaction_day: 9, transaction_month: 12, transaction_dayofweek: 'Wednesday', is_weekend: 0, distance_km: 12.5, city_pop: 50000, customer_avg_amount: 110, customer_transaction_count: 25, amount_vs_customer_avg: 1.14 },
    'Genuine - Restaurant': { category: 'food_dining', merchant: 'Family Restaurant', job: 'Teacher', amt: 42.75, amount_log: 3.77, transaction_hour: 19, transaction_date: '2026-12-09', transaction_day: 9, transaction_month: 12, transaction_dayofweek: 'Wednesday', is_weekend: 0, distance_km: 4.2, city_pop: 85000, customer_avg_amount: 48.50, customer_transaction_count: 18, amount_vs_customer_avg: 0.88 },
    'Genuine - Travel': { category: 'travel', merchant: 'Local Cab Service', job: 'Accountant', amt: 18.20, amount_log: 2.96, transaction_hour: 8, transaction_date: '2026-12-09', transaction_day: 9, transaction_month: 12, transaction_dayofweek: 'Wednesday', is_weekend: 0, distance_km: 6.8, city_pop: 240000, customer_avg_amount: 22.40, customer_transaction_count: 31, amount_vs_customer_avg: 0.81 },
    'Fraud - Online Shopping': { category: 'shopping_net', merchant: 'Unknown Online Store', job: 'Doctor', amt: 800, amount_log: 6.685, transaction_hour: 23, transaction_date: '2026-12-09', transaction_day: 9, transaction_month: 12, transaction_dayofweek: 'Wednesday', is_weekend: 0, distance_km: 400, city_pop: 120000, customer_avg_amount: 220, customer_transaction_count: 40, amount_vs_customer_avg: 3.64 },
    'Fraud - Electronics': { category: 'shopping_net', merchant: 'Unverified Electronics', job: 'Student', amt: 1500, amount_log: 7.31, transaction_hour: 2, transaction_date: '2026-12-09', transaction_day: 9, transaction_month: 12, transaction_dayofweek: 'Wednesday', is_weekend: 0, distance_km: 680, city_pop: 950000, customer_avg_amount: 75, customer_transaction_count: 8, amount_vs_customer_avg: 20 },
    'Fraud - Wire Transfer': { category: 'misc_net', merchant: 'International Transfer', job: 'Freelancer', amt: 2400, amount_log: 7.78, transaction_hour: 1, transaction_date: '2026-12-09', transaction_day: 9, transaction_month: 12, transaction_dayofweek: 'Wednesday', is_weekend: 0, distance_km: 1200, city_pop: 1800000, customer_avg_amount: 180, customer_transaction_count: 12, amount_vs_customer_avg: 13.33 },
  }

  const loadPreset = (name) => {
    setForm({ ...initialForm, ...presets[name] })
    setActivePreset(name)
    setResult(null); setError('')
  }

  const setValue = (name, value) => setForm((old) => {
    if (name === 'transaction_date' && value) {
      const date = new Date(`${value}T00:00:00`)
      return { ...old, transaction_date: value, transaction_day: date.getDate(), transaction_month: date.getMonth() + 1, transaction_dayofweek: weekdays[date.getDay() === 0 ? 6 : date.getDay() - 1] }
    }
    if (name === 'transaction_dayofweek') return { ...old, transaction_dayofweek: value, is_weekend: value === 'Saturday' || value === 'Sunday' ? 1 : 0 }
    return { ...old, [name]: value }
  })

  const runPrediction = async (event) => {
    event.preventDefault(); setLoading(true); setError(''); setResult(null)
    const payload = { ...form }
    delete payload.transaction_date
    payload.transaction_dayofweek = weekdays.indexOf(payload.transaction_dayofweek)
    for (const name of Object.keys(payload)) {
      if (!['category', 'merchant', 'job', 'transaction_dayofweek'].includes(name)) payload[name] = Number(payload[name])
    }
    try { const r = await axios.post(`${API}/predict`, payload); setResult({ ...r.data, submitted: form }) }
    catch (err) { setError(err.response?.data?.error || 'Prediction failed') }
    finally { setLoading(false) }
  }

  const transactionFields = [
    ['category','Category','text','e.g. grocery_pos'], ['merchant','Merchant','text','e.g. merchant name'], ['amt','Amount','number','0.00'], ['amount_log','Amount log','number','0.00'],
  ]
  const contextFields = [
    ['job','Job','text','e.g. Engineer'], ['customer_avg_amount','Customer average','number','0.00'], ['customer_transaction_count','Transaction count','number','0'], ['amount_vs_customer_avg','Amount vs customer average','number','0.00'],
  ]
  const timeLocationFields = [
    ['transaction_hour','Hour','number','0-23'], ['transaction_date','Date','date',''], ['transaction_month','Month','number','1-12'], ['distance_km','Distance (km)','number','0.00'], ['city_pop','City population','number','0'],
  ]

  const explanation = result ? (() => {
    const submitted = result.submitted
    const reasons = []
    const isFraud = result.prediction === 'fraud'

    if (Number(submitted.amount_vs_customer_avg) > 3) {
      reasons.push({ impact: 'High risk', title: 'Transaction amount is far above the customer average', detail: `The amount is ${Number(submitted.amount_vs_customer_avg).toFixed(2)} times the customer's usual transaction amount. This larger-than-normal difference increases the fraud score.`, tone: 'high' })
    } else if (Number(submitted.amount_vs_customer_avg) >= 1.5) {
      reasons.push({ impact: 'Moderate risk', title: 'Transaction amount is above the usual amount', detail: `This transaction is ${Number(submitted.amount_vs_customer_avg).toFixed(2)} times the customer's average, which is worth reviewer attention.`, tone: 'medium' })
    } else {
      reasons.push({ impact: 'Lower risk', title: 'Transaction amount is close to the customer average', detail: `This transaction is ${Number(submitted.amount_vs_customer_avg).toFixed(2)} times the customer's average, which does not show a major amount anomaly.`, tone: 'low' })
    }

    if (Number(submitted.transaction_hour) <= 5 || Number(submitted.transaction_hour) >= 22) {
      reasons.push({ impact: 'High risk', title: 'Transaction occurred during unusual hours', detail: `The transaction was submitted at ${submitted.transaction_hour}:00. Activity during very late or early hours is less typical and may indicate account misuse.`, tone: 'high' })
    } else {
      reasons.push({ impact: 'Lower risk', title: 'Transaction occurred during normal daytime hours', detail: `The transaction time is ${submitted.transaction_hour}:00, which does not add a strong unusual-hour risk signal.`, tone: 'low' })
    }

    if (Number(submitted.distance_km) > 100) {
      reasons.push({ impact: 'High risk', title: 'Large distance from the customer normal location', detail: `The supplied distance is ${Number(submitted.distance_km).toLocaleString('en-IN')} km. This may indicate card use in an unexpected location.`, tone: 'high' })
    } else {
      reasons.push({ impact: 'Lower risk', title: 'Transaction location appears geographically consistent', detail: `The supplied distance is ${Number(submitted.distance_km).toLocaleString('en-IN')} km, which does not show a strong distance anomaly.`, tone: 'low' })
    }

    if (Number(submitted.customer_transaction_count) < 10) {
      reasons.push({ impact: 'Moderate risk', title: 'Limited transaction history is available', detail: `The customer has only ${submitted.customer_transaction_count} recorded transactions, so the model has less behavioral history to compare with.`, tone: 'medium' })
    } else {
      reasons.push({ impact: 'Lower risk', title: 'Customer has enough recent transaction history', detail: `The customer has ${submitted.customer_transaction_count} recorded transactions, providing a stronger basis for recognizing normal behavior.`, tone: 'low' })
    }

    if (Number(submitted.is_weekend) === 1) {
      reasons.push({ impact: 'Context signal', title: 'Transaction occurred on a weekend', detail: 'Weekend activity is recorded as an additional behavioral context and may influence the model differently.', tone: 'medium' })
    }

    reasons.unshift({
      impact: isFraud ? 'Fraud classification' : 'Genuine classification',
      title: isFraud ? 'The saved threshold was exceeded' : 'The saved threshold was not exceeded',
      detail: `The model estimated a fraud probability of ${(result.fraud_probability * 100).toFixed(2)}% against a classification threshold of ${(result.threshold * 100).toFixed(2)}%. This probability determines the final classification.`,
      tone: isFraud ? 'high' : 'low',
    })

    return reasons
  })() : []

  const exportPdf = () => {
    if (!result) return
    const doc = new jsPDF()
    doc.setFillColor(8, 17, 31); doc.rect(0, 0, 210, 28, 'F')
    doc.setTextColor(238, 244, 255); doc.setFontSize(18); doc.text('FraudShield AI - Transaction Report', 14, 18)
    doc.setTextColor(35, 45, 62); doc.setFontSize(12); doc.text('Prediction Summary', 14, 38)
    doc.setFontSize(10)
    doc.text(`Result: ${result.prediction.toUpperCase()}`, 14, 47)
    doc.text(`Fraud probability: ${(result.fraud_probability * 100).toFixed(2)}%`, 14, 54)
    doc.text(`Risk category: ${result.risk_category}`, 14, 61)
    doc.text(`Saved threshold: ${result.threshold}`, 14, 68)
    doc.text(`Amount: INR ${Number(result.amt).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, 14, 75)
    autoTable(doc, { startY: 82, head: [['Transaction field', 'Submitted value']], body: Object.entries(result.submitted).map(([key, value]) => [key.replaceAll('_', ' '), String(value)]), styles: { fontSize: 8 }, headStyles: { fillColor: [77, 121, 212] } })
    const explanationStart = doc.lastAutoTable.finalY + 10
    doc.setFontSize(12); doc.text('Structured explanation', 14, explanationStart)
    let y = explanationStart + 8
    explanation.forEach((reason, index) => { doc.setFontSize(10); doc.text(`${index + 1}. ${reason.title}`, 14, y); doc.setFontSize(8); doc.text(doc.splitTextToSize(reason.detail, 180), 14, y + 5); y += 16 })
    doc.setFontSize(8); doc.setTextColor(100); doc.text('Limitation: Probabilistic model output. False positives and false negatives are possible.', 14, 286)
    const pdfBlob = doc.output('blob')
    const url = URL.createObjectURL(pdfBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `fraudshield-report-${result.id || 'analysis'}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="page analyze-layout">
      <section className="glass form-panel"><PanelTitle title="Transaction analysis" subtitle="All 15 saved model features" />
        <div className="preset-section"><p>Preset scenarios</p><div className="preset-buttons">{Object.keys(presets).map((name) => <button key={name} type="button" className={`${name.startsWith('Fraud') ? 'preset-button fraud' : 'preset-button genuine'} ${activePreset === name ? 'active' : ''}`} onClick={() => loadPreset(name)}>{name}</button>)}</div></div>
        <form onSubmit={runPrediction}>
          <div className="input-section"><div className="input-section-head"><span>01</span><div><h3>Transaction Details</h3><p>Core transaction amount and merchant information</p></div></div><div className="form-grid">{transactionFields.map(([name, label, type, placeholder]) => <label key={name}>{label}<input required type={type} step="any" value={form[name]} placeholder={placeholder} onChange={(e) => setValue(name, e.target.value)} /></label>)}</div></div>
          <div className="input-section"><div className="input-section-head"><span>02</span><div><h3>Customer &amp; Merchant Context</h3><p>Behavioral history and customer baseline metrics</p></div></div><div className="form-grid">{contextFields.map(([name, label, type, placeholder]) => <label key={name}>{label}<input required type={type} step="any" value={form[name]} placeholder={placeholder} onChange={(e) => setValue(name, e.target.value)} /></label>)}</div></div>
          <div className="input-section"><div className="input-section-head"><span>03</span><div><h3>Time &amp; Location Metrics</h3><p>Transaction timing and geographic context</p></div></div><div className="form-grid">{timeLocationFields.map(([name, label, type, placeholder]) => <label key={name}>{label}<input required type={type} step="any" value={form[name]} placeholder={placeholder} onChange={(e) => setValue(name, e.target.value)} /></label>)}<label>Day<select value={form.transaction_dayofweek} onChange={(e) => setValue('transaction_dayofweek', e.target.value)}>{weekdays.map((day) => <option key={day} value={day}>{day}</option>)}</select></label><label>Weekend<select value={form.is_weekend} onChange={(e) => setValue('is_weekend', Number(e.target.value))}><option value={0}>No</option><option value={1}>Yes</option></select></label></div></div>
          {error && <p className="form-error">{error}</p>}<button className="primary-button" disabled={loading}>{loading ? 'Analyzing...' : 'Analyze transaction'}<Activity size={17} /></button>
        </form>
      </section>
      <aside className="glass result-panel"><PanelTitle title="Prediction" subtitle="Saved threshold: 0.234" />
        {!result ? <div className="result-placeholder"><ShieldCheck size={40}/><p>Submit a transaction to calculate fraud risk.</p></div> : <div>
          <div className={`prediction-badge ${result.prediction}`}><span>{result.prediction}</span></div>
          <Gauge probability={result.fraud_probability} />
          <div className="probability"><p>Fraud probability</p><strong>{(result.fraud_probability * 100).toFixed(2)}%</strong></div>
          <div className="result-grid"><div><p>Risk</p><b>{result.risk_category}</b></div><div><p>Amount</p><b>₹{Number(result.amt).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b></div></div>
          <div className="explanation"><div className="explanation-heading"><p>Decision explanation</p><h3>{result.prediction === 'fraud' ? 'Why this transaction was flagged as fraud' : 'Why this transaction was classified as genuine'}</h3></div><div className="reason-grid">{explanation.map((reason, index) => <article className={`reason-card ${reason.tone}`} key={reason.title}><div className="reason-number">{String(index + 1).padStart(2, '0')}</div><div className="reason-content"><span className="impact-label">{reason.impact}</span><h4>{reason.title}</h4><p>{reason.detail}</p></div></article>)}</div></div>
          <button className="secondary-button pdf-button" onClick={exportPdf}>Export PDF report<FileUp size={16} /></button>
          <p className="limitation">Probabilistic model output. These reasons are transparent rule-based checks, not a claim of exact XGBoost feature attribution.</p>
        </div>}
      </aside>
    </div>
  )
}

function Batch() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState([])
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const selectFile = (event) => {
    const selected = event.target.files?.[0]; setFile(selected); setResult(null); setError('')
    if (!selected) return
    const reader = new FileReader(); reader.onload = () => {
      const lines = String(reader.result).split(/\r?\n/).filter(Boolean)
      const headers = lines[0]?.split(',').map((item) => item.trim()) || []
      setPreview(lines.slice(1, 6).map((line) => line.split(',').reduce((obj, value, i) => ({...obj, [headers[i] || `column_${i}`]: value}), {})))
    }; reader.readAsText(selected)
  }
  const upload = async () => {
    if (!file) return setError('Select a CSV file first')
    const form = new FormData(); form.append('file', file)
    try { const r = await axios.post(`${API}/predict/batch`, form, { headers: { 'Content-Type': 'multipart/form-data' } }); setResult(r.data); setError('') }
    catch (err) { setError(err.response?.data?.error || 'Batch prediction failed'); setResult(null) }
  }
  const download = () => {
    if (!result?.predictions?.length) return
    const headers = Object.keys(result.predictions[0]); const escape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`
    const csv = [headers.join(','), ...result.predictions.map((row) => headers.map((key) => escape(row[key])).join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = 'fraudshield_predictions.csv'; link.click(); URL.revokeObjectURL(url)
  }

  return <div className="page">
    <section className="glass upload-panel"><PanelTitle title="Batch prediction" subtitle="Upload a CSV containing the 15 model features" />
      <label className="dropzone"><input type="file" accept=".csv,text/csv" onChange={selectFile}/><UploadCloud size={34}/><strong>{file ? file.name : 'Choose or drop a CSV'}</strong><span>CSV format required</span></label>
      {error && <p className="form-error">{error}</p>}
      <button className="primary-button" onClick={upload}><FileUp size={17}/>Run batch analysis</button>
    </section>
    {preview.length > 0 && <section className="glass table-panel"><PanelTitle title="Transaction preview" subtitle="First rows before analysis" /><div className="table-wrap"><table><thead><tr>{Object.keys(preview[0]).map((key) => <th key={key}>{key}</th>)}</tr></thead><tbody>{preview.map((row, i) => <tr key={i}>{Object.keys(row).map((key) => <td key={key}>{row[key]}</td>)}</tr>)}</tbody></table></div></section>}
    {result && <section className="glass batch-result"><PanelTitle title="Batch summary" subtitle={`${result.processed_rows} valid rows processed`} /><div className="batch-stats"><div><p>Total</p><b>{result.total_rows}</b></div><div><p>Fraud</p><b className="red-text">{result.fraud_count}</b></div><div><p>Genuine</p><b className="green-text">{result.genuine_count}</b></div><div><p>Invalid</p><b>{result.error_rows}</b></div></div><button className="secondary-button" onClick={download}>Download prediction results</button>{result.errors?.length > 0 && <div className="error-list">{result.errors.map((item, i) => <p key={i}>Row {item.row}: {item.error}</p>)}</div>}</section>}
  </div>
}

function History() {
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 })
  const [filters, setFilters] = useState({ search: '', status: 'all', from: '', to: '', sort: 'created_at', direction: 'desc', page: 1 })
  const [detail, setDetail] = useState(null)
  const load = () => axios.get(`${API}/transactions`, { params: { ...filters, page_size: 20 } }).then((r) => setData(r.data)).catch(() => setData({ items: [], total: 0, page: 1, pages: 1 }))
  useEffect(() => { load() }, [filters])
  const remove = async (id) => { if (!window.confirm('Delete this transaction?')) return; await axios.delete(`${API}/transactions/${id}`); load() }
  const exportCsv = async () => { const r = await axios.get(`${API}/transactions`, { params: { page_size: 100, search: filters.search, status: filters.status } }); const rows = r.data.items; if (!rows.length) return; const keys = Object.keys(rows[0]); const csv = [keys.join(','), ...rows.map((row) => keys.map((key) => `"${String(row[key] ?? '').replaceAll('"','""')}"`).join(','))].join('\n'); const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); const a = document.createElement('a'); a.href=url; a.download='fraudshield_history.csv'; a.click(); URL.revokeObjectURL(url) }

  return <div className="page"><section className="glass table-panel"><PanelTitle title="Transaction history" subtitle={`${data.total} stored records`} />
    <div className="toolbar"><div className="search-box"><Search size={16}/><input value={filters.search} placeholder="Search merchant, category, job" onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}/></div><select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}><option value="all">All results</option><option value="fraud">Fraud</option><option value="genuine">Genuine</option></select><select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value, page: 1 })}><option value="created_at">Newest/oldest</option><option value="amt">Amount</option><option value="fraud_probability">Probability</option><option value="merchant">Merchant</option></select><input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value, page: 1 })}/><input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value, page: 1 })}/><button className="secondary-button" onClick={exportCsv}>Export CSV</button></div>
    <div className="table-wrap"><table><thead><tr><th>ID</th><th>Merchant</th><th>Category</th><th>Amount</th><th>Probability</th><th>Result</th><th>Risk</th><th>Date</th><th></th></tr></thead><tbody>{data.items.map((row) => <tr key={row.id} onClick={() => setDetail(row)}><td>#{row.id}</td><td>{row.merchant}</td><td>{row.category}</td><td>₹{Number(row.amt).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td><td>{(row.fraud_probability * 100).toFixed(2)}%</td><td><span className={`status ${row.prediction}`}>{row.prediction}</span></td><td>{row.risk_category}</td><td>{new Date(row.created_at).toLocaleString()}</td><td><button className="icon-button danger" onClick={(e) => { e.stopPropagation(); remove(row.id) }}><Trash2 size={16}/></button></td></tr>)}</tbody></table></div>
    {data.items.length === 0 && <div className="table-empty"><Search size={28}/><p>No matching transactions</p></div>}
    <div className="pagination"><button disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}><ChevronLeft size={16}/></button><span>Page {data.page} of {data.pages}</span><button disabled={filters.page >= data.pages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}><ChevronRight size={16}/></button></div>
  </section>{detail && <div className="modal-backdrop" onClick={() => setDetail(null)}><section className="glass detail-modal" onClick={(e) => e.stopPropagation()}><button className="icon-button modal-close" onClick={() => setDetail(null)}><X size={18}/></button><PanelTitle title={`Transaction #${detail.id}`} subtitle={detail.created_at}/><div className="detail-grid">{Object.entries(detail).map(([key, value]) => <div key={key}><p>{key.replaceAll('_',' ')}</p><b>{typeof value === 'number' ? String(value) : value}</b></div>)}</div></section></div>}</div>
}

function Analytics() {
  const [data, setData] = useState(null)
  useEffect(() => { axios.get(`${API}/analytics`).then((r) => setData(r.data)).catch(() => setData(null)) }, [])
  if (!data) return <div className="loading">Loading analytics...</div>
  return <div className="page"><div className="stats-grid"><Card title="Average flagged amount" value={`₹${Number(data.summary.average_flagged_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} icon={IndianRupee} accent="amber"/><Card title="Highest-risk score" value={`${(data.highest_risk?.[0]?.fraud_probability ? data.highest_risk[0].fraud_probability * 100 : 0).toFixed(2)}%`} icon={BadgeAlert} accent="red"/></div><div className="chart-grid">
    <section className="glass chart-panel wide"><PanelTitle title="Fraud trends" subtitle="Daily fraud and transaction volume" />{data.fraud_trends?.length ? <ResponsiveContainer height={280}><LineChart data={data.fraud_trends}><defs><linearGradient id="fraudTrendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#EF4444" stopOpacity={0.24}/><stop offset="95%" stopColor="#EF4444" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)"/><XAxis dataKey="date" stroke="#7C8799"/><YAxis stroke="#7C8799"/><Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,.10)', borderRadius: 8 }}/><Line dataKey="fraud" stroke="#ef6685" strokeWidth={2}/><Line dataKey="transactions" stroke="#5b8cff"/></LineChart></ResponsiveContainer>:<EmptyChart/>}</section>
    <section className="glass chart-panel"><PanelTitle title="Merchant category" subtitle="Stored category counts" />{data.merchant_categories?.length ? <ResponsiveContainer height={280}><BarChart data={data.merchant_categories.slice(0,8)} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)"/><XAxis type="number" stroke="#7C8799"/><YAxis type="category" dataKey="category" width={110} stroke="#7C8799"/><Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,.10)', borderRadius: 8 }}/><Bar dataKey="fraud_count" fill="#ef6685"/><Bar dataKey="count" fill="#5b8cff"/></BarChart></ResponsiveContainer>:<EmptyChart/>}</section>
    <section className="glass chart-panel"><PanelTitle title="Amount distribution" subtitle="All stored transactions" />{data.amount_distribution?.some((item) => item.count) ? <ResponsiveContainer height={280}><BarChart data={data.amount_distribution}><defs><linearGradient id="amountFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366F1" stopOpacity={1}/><stop offset="100%" stopColor="#3B82F6" stopOpacity={0.72}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)"/><XAxis dataKey="range" stroke="#7C8799"/><YAxis stroke="#7C8799"/><Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,.10)', borderRadius: 8 }}/><Bar dataKey="count" fill="url(#amountFill)" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer>:<EmptyChart/>}</section>
    <section className="glass chart-panel wide"><PanelTitle title="Highest-risk transactions" subtitle="Ranked by stored fraud probability" /><div className="risk-list">{data.highest_risk?.length ? data.highest_risk.map((row) => <div key={row.id}><div><p>#{row.id} · {row.merchant}</p><span>{row.category}</span></div><b>{(row.fraud_probability*100).toFixed(2)}%</b></div>):<div className="table-empty"><p>No flagged records</p></div>}</div></section>
  </div></div>
}

function Copilot() {
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Ask about fraud detection, model performance, precision and recall, or false positives.' }])
  const [input, setInput] = useState('')
  const send = async (event) => { event.preventDefault(); if (!input.trim()) return; const message=input.trim(); setMessages((old)=>[...old,{role:'user',text:message}]); setInput(''); try { const r=await axios.post(`${API}/copilot`,{message}); setMessages((old)=>[...old,{role:'assistant',text:r.data.answer}]) } catch { setMessages((old)=>[...old,{role:'assistant',text:'The assistant is unavailable. Please try again.'}]) } }
  return <div className="page copilot-layout"><section className="glass chat-panel"><div className="chat-head"><div className="stat-icon violet"><Bot size={20}/></div><div><h2>FraudShield Copilot</h2><p>Rule-based educational assistant</p></div></div><div className="messages">{messages.map((message,i)=><div key={i} className={`message ${message.role}`}>{message.text}</div>)}</div><form className="chat-form" onSubmit={send}><input value={input} onChange={(e)=>setInput(e.target.value)} placeholder="Ask about fraud detection..."/><button className="primary-button">Send</button></form></section><aside className="glass copilot-info"><PanelTitle title="Transparent by design" subtitle="No LLM or live AI claim"/><p>This assistant uses predefined rules and the actual validation values shown in the model report.</p><div className="suggestions">{['Explain precision and recall','What is a false positive?','How does the detection workflow work?','What prevention practices should I use?'].map((text)=><button key={text} onClick={()=>setInput(text)}>{text}</button>)}</div></aside></div>
}

function Model() {
  const [data, setData] = useState(null)
  useEffect(() => { axios.get(`${API}/model-info`).then((r) => setData(r.data)).catch(() => setData(null)) }, [])
  if (!data) return <div className="loading">Loading model information...</div>
  const metrics=data.validation_metrics
  return <div className="page"><div className="validation-banner"><ShieldCheck size={22}/><div><b>Validation results only</b><p>These values are historical validation metrics, not live production performance.</p></div></div><div className="stats-grid model-metrics">{[['Accuracy',metrics.accuracy,'blue'],['Precision',metrics.precision,'violet'],['Recall',metrics.recall,'green'],['F1 score',metrics.f1_score,'amber'],['Threshold',0.234,'red']].map(([label,value,accent])=><Card key={label} title={label} value={label==='Threshold'?value:`${value}%`} icon={Activity} accent={accent}/>)}</div><div className="chart-grid"><section className="glass chart-panel"><PanelTitle title="Confusion matrix" subtitle="Validation data"/><div className="confusion-grid"><div className="tn"><p>True negative</p><b>{metrics.confusion_matrix.true_negative}</b></div><div className="fp"><p>False positive</p><b>{metrics.confusion_matrix.false_positive}</b></div><div className="fn"><p>False negative</p><b>{metrics.confusion_matrix.false_negative}</b></div><div className="tp"><p>True positive</p><b>{metrics.confusion_matrix.true_positive}</b></div></div></section><section className="glass chart-panel wide"><PanelTitle title="Model contract" subtitle="Saved pipeline details"/><div className="model-details"><div><p>Pipeline</p><b>{data.pipeline_type}</b></div><div><p>Feature count</p><b>{data.feature_columns.length}</b></div><div><p>Saved threshold</p><b title="Exact threshold: 0.23353128135204315">0.234</b></div></div><div className="feature-list">{data.feature_columns.map((feature)=><span key={feature}>{feature}</span>)}</div><p className="limitation">{data.limitations}</p></section></div></div>
}

export default App
