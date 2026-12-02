import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, CalendarDays, Check, ChevronRight, HelpCircle,
  CircleDollarSign, ClipboardList, Download, Languages, LayoutDashboard, Link2, LogOut, Menu, Plus, MessageSquare, Star,
  Search, Settings, ShoppingBag, SlidersHorizontal, Sparkles, Store, TrendingUp,
  UserRound, Wallet, X, BarChart3, Zap
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from 'recharts'
import { languageOptions, translate, type Language, type TranslationKey } from './i18n/translations'

type Page = 'dashboard' | 'planner' | 'reverse-planner' | 'loans' | 'repayments' | 'sales' | 'calendar' | 'reports' | 'notifications' | 'profile' | 'admin' | 'feedback' | 'help'
type LoanStatus = 'active' | 'completed' | 'overdue'
type PaymentMethod = 'Cash' | 'UPI' | 'Bank Transfer' | 'Card' | 'Other'
type Loan = { id: string; loanId: string; lender: string; principal: number; interest: number; total: number; start: string; due: string; frequency: string; duration: number; status: LoanStatus; notes: string }
type Repayment = { id: string; loanId: string; amount: number; date: string; method: PaymentMethod; reference: string; notes: string }
type Sale = { id: string; date: string; category: string; amount: number; customers: number; method: PaymentMethod; expenses: number; notes: string }
type Notification = { id: string; title: string; message: string; type: 'success' | 'warning' | 'info'; read: boolean; date: string }
type Data = { loans: Loan[]; repayments: Repayment[]; sales: Sale[]; notifications: Notification[] }
type VendorProfile = { name: string; business: string; type: string; phone: string; email: string; location: string }
type AdminVendor = { id: string; profile: VendorProfile; data: Data }
type FeedbackCategory = 'bug' | 'feature' | 'general'
type VendorFeedback = { id: string; vendorName: string; businessType: string; rating: number; category: FeedbackCategory; comments: string; createdAt: string }

const today = new Date()
const APP_BUILD = '2026-12-02-vendorsaathi-feedback'
const getSavedLanguage = (): Language => {
  const saved = localStorage.getItem('vendorsaathi_lang')
  return saved === 'hi' || saved === 'kn' ? saved : 'en'
}
const readFeedback = (): VendorFeedback[] => {
  try {
    const stored = localStorage.getItem('vendorsaathi_feedback')
    return stored ? JSON.parse(stored) as VendorFeedback[] : []
  } catch {
    return []
  }
}
const iso = (date: Date) => date.toISOString().slice(0, 10)
const dayOffset = (amount: number) => { const d = new Date(); d.setDate(d.getDate() + amount); return iso(d) }
const demoData: Data = {
  loans: [
    { id: 'l1', loanId: 'LN-001', lender: 'Jan Dhan Microfinance', principal: 50000, interest: 10, total: 55000, start: dayOffset(-82), due: dayOffset(7), frequency: 'Monthly', duration: 12, status: 'active', notes: 'Working capital for fresh produce stock.' },
    { id: 'l2', loanId: 'LN-002', lender: 'Sahyog Capital', principal: 25000, interest: 8, total: 27000, start: dayOffset(-140), due: dayOffset(-3), frequency: 'Weekly', duration: 24, status: 'overdue', notes: 'Market stall equipment.' }
  ],
  repayments: [
    { id: 'r1', loanId: 'l1', amount: 15000, date: dayOffset(-54), method: 'UPI', reference: 'UPI-38492', notes: '' },
    { id: 'r2', loanId: 'l1', amount: 15000, date: dayOffset(-24), method: 'Bank Transfer', reference: 'NEFT-1120', notes: '' },
    { id: 'r3', loanId: 'l2', amount: 18000, date: dayOffset(-28), method: 'Cash', reference: '', notes: '' }
  ],
  sales: [-1, -2, -3, -4, -5, -6, 0].map((offset, i) => ({ id: `s${i}`, date: dayOffset(offset), category: i % 2 ? 'Vegetables' : 'Fruits', amount: [104.8387, 99.5238, 110, 96.6038, 95.7895, 99.5652, 97.25][i], customers: [31, 42, 26, 53, 38, 46, 40][i], method: i % 3 ? 'UPI' : 'Cash', expenses: [800, 920, 620, 1100, 740, 950, 780][i], notes: '' })),
  notifications: [
    { id: 'n1', title: 'Upcoming repayment', message: 'Your next repayment is due soon. Review the repayment calendar for the current amount.', type: 'info', read: false, date: dayOffset(-1) },
    { id: 'n2', title: 'Overdue repayment', message: 'LN-002 has an overdue repayment. Review your calendar.', type: 'warning', read: false, date: dayOffset(-2) },
    { id: 'n3', title: 'Great sales day', message: 'You crossed ₹4,000 in sales yesterday.', type: 'success', read: true, date: dayOffset(-1) }
  ]
}
const adminDemoVendors: AdminVendor[] = [
  {
    id: 'vendor-amina',
    profile: { name: 'Amina Khan', business: 'Amina Home Foods', type: 'Home catering', phone: '+91 98220 44551', email: 'amina@example.com', location: 'Mumbai, Maharashtra' },
    data: {
      loans: [{ id: 'am-l1', loanId: 'AM-101', lender: 'Sahyog Capital', principal: 40000, interest: 9, total: 43600, start: dayOffset(-120), due: dayOffset(12), frequency: 'Monthly', duration: 12, status: 'active', notes: 'Kitchen equipment.' }],
      repayments: [{ id: 'am-r1', loanId: 'am-l1', amount: 12000, date: dayOffset(-35), method: 'UPI', reference: 'AM-1201', notes: '' }],
      sales: [-2, -1, 0].map((offset, i) => ({ id: `am-s${i}`, date: dayOffset(offset), category: 'Catering', amount: [850, 920, 780][i], customers: [8, 10, 7][i], method: 'UPI' as PaymentMethod, expenses: [1400, 1550, 1200][i], notes: '' })),
      notifications: []
    }
  },
  {
    id: 'vendor-prakash',
    profile: { name: 'Prakash More', business: 'More Mobile Repairs', type: 'Mobile repair', phone: '+91 97644 11882', email: 'prakash@example.com', location: 'Nashik, Maharashtra' },
    data: {
      loans: [{ id: 'pm-l1', loanId: 'PM-201', lender: 'Jan Dhan Microfinance', principal: 30000, interest: 12, total: 33600, start: dayOffset(-75), due: dayOffset(20), frequency: 'Weekly', duration: 24, status: 'active', notes: 'Repair inventory.' }],
      repayments: [{ id: 'pm-r1', loanId: 'pm-l1', amount: 8400, date: dayOffset(-14), method: 'Cash', reference: '', notes: '' }],
      sales: [-2, -1, 0].map((offset, i) => ({ id: `pm-s${i}`, date: dayOffset(offset), category: 'Repairs', amount: [650, 720, 580][i], customers: [6, 8, 5][i], method: 'Cash' as PaymentMethod, expenses: [500, 620, 380][i], notes: '' })),
      notifications: []
    }
  }
]

const money = (value: number) => `${value < 0 ? '-' : ''}₹${Math.abs(Math.round(value)).toLocaleString('en-IN')}`
const dateLabel = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const cls = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')
const finiteNumber = (value: number, fallback = 0) => Number.isFinite(value) ? value : fallback
const saleTotal = (sale: Sale) => Math.max(0, finiteNumber(sale.amount) * Math.max(0, finiteNumber(sale.customers)))
const loanInterestAmount = (loan: Loan) => Math.max(0, finiteNumber(loan.principal) * Math.max(0, finiteNumber(loan.interest)) / 100)
const loanTotal = (loan: Loan) => Math.max(0, finiteNumber(loan.principal) + loanInterestAmount(loan))
function interestForOutstanding(loan: Loan, outstanding: number) {
  const total = loanTotal(loan)
  return total > 0 ? Math.min(loanInterestAmount(loan), loanInterestAmount(loan) * Math.max(0, outstanding) / total) : 0
}
function remainingInterest(loan: Loan, repayments: Repayment[]) {
  return interestForOutstanding(loan, loanOutstanding(loan, repayments))
}
function paidInterest(loan: Loan, repayments: Repayment[]) {
  return Math.max(0, loanInterestAmount(loan) - remainingInterest(loan, repayments))
}
function readData(): Data { try { const stored = localStorage.getItem('microloan-data'); return stored ? JSON.parse(stored) : demoData } catch { return demoData } }
function loanPaid(loan: Loan, repayments: Repayment[]) { return Math.min(loanTotal(loan), Math.max(0, repayments.filter(r => r.loanId === loan.id).reduce((sum, r) => sum + Math.max(0, finiteNumber(r.amount)), 0))) }
function loanOutstanding(loan: Loan, repayments: Repayment[]) { return Math.max(0, loanTotal(loan) - loanPaid(loan, repayments)) }
function loanProgress(loan: Loan, repayments: Repayment[]) { const total = loanTotal(loan); return total > 0 ? Math.min(100, Math.round((loanPaid(loan, repayments) / total) * 100)) : 0 }
function scheduledRepayment(loan: Loan) {
  const duration = Math.max(1, loan.duration || 1)
  const periods = loan.frequency === 'Daily' ? duration * 30 : loan.frequency === 'Weekly' ? duration * 52 / 12 : duration
  return loanTotal(loan) / periods
}
function effectiveLoanStatus(loan: Loan, repayments: Repayment[]): LoanStatus {
  if (loanOutstanding(loan, repayments) === 0) return 'completed'
  if (loan.status === 'overdue' || loan.due < iso(today)) return 'overdue'
  return 'active'
}

const navItems: { id: Page; label: TranslationKey; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'overview', icon: LayoutDashboard }, { id: 'loans', label: 'microloans', icon: Wallet }, { id: 'repayments', label: 'repayments', icon: ClipboardList }, { id: 'sales', label: 'dailySales', icon: ShoppingBag },
  { id: 'planner', label: 'smartPlanner', icon: Sparkles }, { id: 'reverse-planner', label: 'reversePlanner', icon: TrendingUp },
  { id: 'calendar', label: 'calendar', icon: CalendarDays }, { id: 'reports', label: 'reports', icon: BarChart3 },
  { id: 'help', label: 'helpAwareness', icon: HelpCircle }
]
const pageFeatureHighlights: Partial<Record<Page, TranslationKey>> = {
  loans: 'loansFeatureBadge',
  sales: 'salesFeatureBadge',
  planner: 'plannersFeatureBadge',
  'reverse-planner': 'plannersFeatureBadge'
}

export default function App() {
  const [showIntro, setShowIntro] = useState(() => localStorage.getItem('microloan-intro-seen') !== 'true')
  const [data, setData] = useState<Data>(readData)
  const [page, setPage] = useState<Page>('dashboard')
  const [sidebar, setSidebar] = useState(false)
  const [modal, setModal] = useState<'loan' | 'repayment' | 'sale' | null>(null)
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState('')
  const [language, setLanguage] = useState<Language>(getSavedLanguage)
  const [feedback, setFeedback] = useState<VendorFeedback[]>(readFeedback)
  const [profile, setProfile] = useState({ name: 'Rahul Sharma', business: 'Rahul Fresh Fruits', type: 'Fruits & Vegetables', phone: '+91 98765 43210', email: 'rahul@example.com', location: 'Pune, Maharashtra' })
  useEffect(() => { localStorage.setItem('microloan-data', JSON.stringify(data)) }, [data])
  useEffect(() => { localStorage.setItem('vendorsaathi_lang', language); document.documentElement.lang = language }, [language])
  useEffect(() => { localStorage.setItem('vendorsaathi_feedback', JSON.stringify(feedback)) }, [feedback])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2800); return () => clearTimeout(t) }, [toast])
  const add = (key: 'loans' | 'repayments' | 'sales' | 'notifications', item: never) => setData(d => ({ ...d, [key]: [...d[key], item] }))
  const updateData = (next: Data) => setData(next)
  const unread = data.notifications.filter(n => !n.read).length
  const tr = (key: TranslationKey) => translate(language, key)
  const titles: Partial<Record<Page, TranslationKey>> = { dashboard: 'dashboardTitle', loans: 'microloans', repayments: 'repayments', sales: 'dailySales', calendar: 'calendar', planner: 'smartPlanner', 'reverse-planner': 'reversePlanner', admin: 'adminView', feedback: 'feedback', help: 'helpAwareness' }
  const title = titles[page] ? tr(titles[page]!) : page[0].toUpperCase() + page.slice(1)
  if (showIntro) return <IntroPage lang={language} onLanguageChange={setLanguage} onEnter={() => { localStorage.setItem('microloan-intro-seen', 'true'); setShowIntro(false) }} />
  return <div className="app-shell" data-build={APP_BUILD}>
    <aside className={cls('sidebar', sidebar && 'open')}>
      <div className="brand"><div className="brand-mark"><Store size={19} /></div><div><strong>VendorSaathi</strong><span>{tr('tagline')}</span></div><button className="icon-btn mobile-close" onClick={() => setSidebar(false)}><X size={18} /></button></div>
      <div className="workspace-label">{tr('workspace')}</div>
      <nav>{navItems.map(item => <button key={item.id} className={cls('nav-item', page === item.id && 'active')} onClick={() => { setPage(item.id); setSidebar(false) }}><item.icon size={18} /><span>{tr(item.label)}</span></button>)}</nav>
      <div className="sidebar-divider" /><div className="workspace-label">{tr('account')}</div>
      <button className={cls('nav-item', page === 'notifications' && 'active')} onClick={() => { setPage('notifications'); setSidebar(false) }}><Bell size={18} /><span>{tr('notifications')}</span>{unread > 0 && <b className="notification-count">{unread}</b>}</button>
      <button className={cls('nav-item', page === 'profile' && 'active')} onClick={() => { setPage('profile'); setSidebar(false) }}><UserRound size={18} /><span>{tr('profile')}</span></button>
      <button className={cls('nav-item', page === 'admin' && 'active')} onClick={() => { setPage('admin'); setSidebar(false) }}><Settings size={18} /><span>{tr('adminView')}</span></button>
      <button className={cls('nav-item', page === 'feedback' && 'active')} onClick={() => { setPage('feedback'); setSidebar(false) }}><MessageSquare size={18} /><span>{tr('feedback')}</span></button>
      <div className="sidebar-bottom"><div className="user-mini"><div className="avatar">RS</div><div><strong>{profile.name}</strong><small>{tr('profile')}</small></div><Settings size={16} /></div><button className="logout"><LogOut size={16} /> {tr('signOut')}</button></div>
    </aside>
    {sidebar && <div className="backdrop" onClick={() => setSidebar(false)} />}
    <main className="main">
      <header className="topbar"><button className="icon-btn menu-btn" onClick={() => setSidebar(true)}><Menu size={21} /></button><div className="breadcrumb">{tr('workspace')} <ChevronRight size={14} /> <span>{tr(page === 'dashboard' ? 'overview' : page === 'feedback' ? 'feedback' : titles[page] ?? 'overview')}</span></div><div className="top-actions"><div className="search-wrap"><Search size={17} /><input aria-label="Search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search anything..." /></div><LanguageSwitcher language={language} onChange={setLanguage} /><button className="icon-btn notification-button" aria-label={tr('notifications')} onClick={() => setPage('notifications')}><Bell size={19} />{unread > 0 && <i />}</button><div className="avatar avatar-top">RS</div></div></header>
      <div className="content"><div className="page-heading"><div><p className="eyebrow">{page === 'dashboard' ? tr('dailyWorkspace') : 'VendorSaathi'}</p><h1>{title}</h1>{pageFeatureHighlights[page] && <span className="feature-highlight"><Sparkles size={14} />{tr(pageFeatureHighlights[page]!)}</span>}{page === 'dashboard' && <p className="subtitle">{tr('vendorEncouragement')}</p>}{(page === 'planner' || page === 'reverse-planner') && <p className="subtitle">{tr('plannerEncouragement')}</p>}</div>{page === 'dashboard' && <div className="heading-actions"><button className="button button-secondary" onClick={() => setModal('sale')}><Plus size={17} /> {tr('recordDailySale')}</button><button className="button button-primary" onClick={() => setModal('loan')}><Plus size={17} /> {tr('addMicroloan')}</button></div>}</div>
        {page === 'dashboard' && <Dashboard data={data} onNavigate={setPage} lang={language} />}
        {page === 'planner' && <SmartPlanner data={data} />}
        {page === 'reverse-planner' && <ReverseLoanPlanner data={data} lang={language} />}
        {page === 'loans' && <Loans data={data} setModal={setModal} search={search} />}
        {page === 'repayments' && <Repayments data={data} setModal={setModal} />}
        {page === 'sales' && <Sales data={data} setModal={setModal} />}
        {page === 'calendar' && <Calendar data={data} />}
        {page === 'reports' && <Reports data={data} />}
        {page === 'notifications' && <Notifications data={data} updateData={updateData} />}
        {page === 'profile' && <Profile profile={profile} setProfile={setProfile} />}
        {page === 'admin' && <Admin data={data} profile={profile} />}
        {page === 'feedback' && <FeedbackPage feedback={feedback} setFeedback={setFeedback} profile={profile} lang={language} onSubmit={() => setToast(tr('feedbackThanks'))} />}
        {page === 'help' && <HelpAwareness lang={language} />}
      </div>
      <footer className="app-footer">{tr('footerTagline')}</footer>
    </main>
    {modal === 'loan' && <LoanModal close={() => setModal(null)} save={item => { add('loans', item as never); setModal(null); setToast('Loan added successfully') }} lang={language} />}
    {modal === 'repayment' && <RepaymentModal data={data} close={() => setModal(null)} save={item => { add('repayments', item as never); setModal(null); setToast('Repayment recorded') }} lang={language} />}
    {modal === 'sale' && <SaleModal close={() => setModal(null)} save={item => { add('sales', item as never); setModal(null); setToast('Sale recorded successfully') }} lang={language} />}
    {toast && <div className="toast"><Check size={18} />{toast}</div>}
  </div>
}

function LanguageSwitcher({ language, onChange }: { language: Language; onChange: (language: Language) => void }) {
  return <label className="language-control"><span>{translate(language, 'language')}</span><select value={language} aria-label={translate(language, 'language')} onChange={event => onChange(event.target.value as Language)}>{languageOptions.map(option => <option key={option.code} value={option.code}>{option.label}</option>)}</select></label>
}

function IntroPage({ lang, onLanguageChange, onEnter }: { lang: Language; onLanguageChange: (language: Language) => void; onEnter: () => void }) {
  const tr = (key: TranslationKey) => translate(lang, key)
  const differentiators: { title: TranslationKey; body: TranslationKey; icon: typeof Link2 }[] = [
    { title: 'whySalesLoansTitle', body: 'whySalesLoansBody', icon: Link2 },
    { title: 'whyPlannerTitle', body: 'whyPlannerBody', icon: SlidersHorizontal },
    { title: 'whySimpleTitle', body: 'whySimpleBody', icon: Store },
    { title: 'whyLanguageTitle', body: 'whyLanguageBody', icon: Languages },
    { title: 'whyStartTitle', body: 'whyStartBody', icon: Zap }
  ]
  return <div className="intro-page">
    <header className="intro-nav">
      <div className="intro-brand"><div className="brand-mark"><Store size={19} /></div><div><strong>VendorSaathi</strong><span>{tr('tagline')}</span></div></div>
      <div className="intro-nav-actions"><LanguageSwitcher language={lang} onChange={onLanguageChange} /><span className="intro-nav-note">{tr('tagline')}</span><button className="intro-login" onClick={onEnter}>{tr('introExplore')} <ChevronRight size={15} /></button></div>
    </header>
    <main>
      <section className="intro-hero">
        <div className="intro-copy">
          <div className="intro-kicker"><span><Store size={13} /> {tr('introKicker')}</span></div>
              <h1>{tr('introTitle')}<br /><em>{tr('introSubtitle')}</em></h1>
              <p className="intro-lede">{tr('introLede')}</p>
          <div className="intro-cta-row"><button className="intro-cta" onClick={onEnter}>{tr('introExplore')} <ArrowUpRight size={17} /></button><span className="intro-cta-note"><Check size={14} /> {tr('introCtaNote')}</span></div>
          <div className="intro-trust"><div className="trust-avatars"><span>RS</span><span>AM</span><span>PK</span></div><div><strong>{tr('introTrustTitle')}</strong><small>{tr('introTrustCopy')}</small></div></div>
        </div>
        <div className="intro-visual">
          <div className="visual-glow" />
          <div className="floating-card floating-card-top"><div className="floating-icon green"><TrendingUp size={15} /></div><div><small>{tr('introSalesLabel')}</small><strong>₹3,890</strong></div><ArrowUpRight size={15} className="positive" /></div>
          <div className="dashboard-preview">
            <div className="preview-top"><div className="preview-logo"><div className="brand-mark"><Store size={10} /></div><b>VendorSaathi</b></div><div className="preview-user">RS</div></div>
            <div className="preview-content"><small>{tr('introFinancialOverview')}</small><h3>{tr('introGreeting')}</h3><div className="preview-stats"><div><span>{tr('introOutstanding')}</span><b>₹25,000</b><i className="purple-line" /></div><div><span>{tr('introTotalRepaid')}</span><b>₹33,000</b><i className="green-line" /></div></div><div className="preview-chart"><div className="preview-chart-head"><span>{tr('introSalesOverview')}</span><b>{tr('introLast7Days')}</b></div><svg viewBox="0 0 330 95" preserveAspectRatio="none" aria-label={tr('introSalesOverview')}><defs><linearGradient id="introFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7667ee" stopOpacity=".3" /><stop offset="1" stopColor="#7667ee" stopOpacity="0" /></linearGradient></defs><path d="M0 78 C25 69 29 73 52 62 S91 66 111 42 S146 50 168 54 S199 28 218 37 S251 18 276 27 S307 11 330 5 V95 H0Z" fill="url(#introFill)" /><path d="M0 78 C25 69 29 73 52 62 S91 66 111 42 S146 50 168 54 S199 28 218 37 S251 18 276 27 S307 11 330 5" fill="none" stroke="#7667ee" strokeWidth="2.5" /></svg><div className="preview-days"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div><div className="preview-bottom"><div><span>{tr('introNextRepayment')}</span><b>₹4,583</b><small>{tr('introDueIn7Days')}</small></div><div className="preview-progress"><span>{tr('introLoanProgress')}</span><b>55%</b><i><em /></i></div></div></div>
          </div>
          <div className="floating-card floating-card-bottom"><div className="floating-icon purple"><Wallet size={15} /></div><div><small>{tr('introLoanBalance')}</small><strong>₹25,000</strong></div><span className="mini-badge">{tr('introOnTrack')}</span></div>
        </div>
      </section>
      <section className="why-section">
        <div className="why-heading"><div className="section-label">{tr('whyKicker')}</div><h2>{tr('whyTitle')}</h2><p>{tr('whyIntro')}</p></div>
        <div className="why-grid">{differentiators.map(feature => {
          const Icon = feature.icon
          return <article className="why-card" key={feature.title}><div className="why-icon"><Icon size={18} /></div><h3>{tr(feature.title)}</h3><p>{tr(feature.body)}</p></article>
        })}</div>
      </section>
      <section className="intro-features"><div className="section-label">{tr('introFeaturesLabel')}</div><div className="feature-grid"><div className="intro-feature"><div className="feature-icon purple"><Wallet size={19} /></div><h3>{tr('introLoansTitle')}</h3><p>{tr('introLoansCopy')}</p></div><div className="intro-feature"><div className="feature-icon green"><ClipboardList size={19} /></div><h3>{tr('introRepaymentsTitle')}</h3><p>{tr('introRepaymentsCopy')}</p></div><div className="intro-feature"><div className="feature-icon orange"><ShoppingBag size={19} /></div><h3>{tr('introSalesTitle')}</h3><p>{tr('introSalesCopy')}</p></div></div></section>
      <section className="intro-sdg"><div className="sdg-mark">8</div><div><div className="section-label">{tr('introPurposeLabel')}</div><h2>{tr('introPurposeTitle')}</h2><p>{tr('introPurposeCopy')}</p></div><button className="intro-text-link" onClick={onEnter}>{tr('introHowItWorks')} <ArrowUpRight size={16} /></button></section>
    </main>
    <footer className="intro-footer"><span>© 2026 VendorSaathi</span><span>{tr('footerTagline')}</span></footer>
  </div>
}

function StatCard({ label, value, meta, tone, icon: Icon }: { label: string; value: string; meta: string; tone: string; icon: typeof Wallet }) { return <div className="stat-card"><div className={cls('stat-icon', tone)}><Icon size={19} /></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{meta}</small></div></div> }
function Dashboard({ data, onNavigate, lang }: { data: Data; onNavigate: (p: Page) => void; lang: Language }) {
  const tr = (key: TranslationKey) => translate(lang, key)
  const totalBorrowed = data.loans.reduce((s, l) => s + Math.max(0, finiteNumber(l.principal)), 0), totalRepaid = data.repayments.reduce((s, r) => s + Math.max(0, finiteNumber(r.amount)), 0), outstanding = data.loans.reduce((s, l) => s + loanOutstanding(l, data.repayments), 0)
  const totalRepayment = data.loans.reduce((s, l) => s + loanTotal(l), 0)
  const activeLoanCount = data.loans.filter(l => effectiveLoanStatus(l, data.repayments) !== 'completed').length
  const todaySales = data.sales.filter(s => s.date === iso(today)).reduce((s, x) => s + saleTotal(x), 0)
  const chart = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); const key = iso(d); return { name: d.toLocaleDateString('en-IN', { weekday: 'short' }), amount: data.sales.filter(s => s.date === key).reduce((sum, x) => sum + saleTotal(x), 0) } })
  const active = data.loans.find(l => effectiveLoanStatus(l, data.repayments) !== 'completed')
  return <><div className="stats-grid"><StatCard label={tr('totalBorrowed')} value={money(totalBorrowed)} meta={`${data.loans.length} ${tr('loansInTotal')}`} tone="purple" icon={Wallet} /><StatCard label={tr('totalRepaid')} value={money(totalRepaid)} meta={`${totalRepayment ? Math.min(100, Math.round(totalRepaid / totalRepayment * 100)) : 0}% ${tr('totalRepayment').toLowerCase()}`} tone="green" icon={ArrowUpRight} /><StatCard label={tr('outstandingBalance')} value={money(outstanding)} meta={`${activeLoanCount} ${tr('activeLoans')}`} tone="orange" icon={CircleDollarSign} /><StatCard label={tr('todaysSales')} value={money(todaySales)} meta={tr('grossSales')} tone="blue" icon={TrendingUp} /></div>
    <PlannerSummary data={data} onOpen={() => onNavigate('planner')} lang={lang} />
    <div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-heading"><div><h2>{tr('salesOverview')}</h2><p>{tr('revenueLast7Days')}</p></div><button className="select-button">Last 7 days <ChevronRight size={15} /></button></div><div className="chart-legend"><span><i className="dot purple-dot" /> {tr('salesRevenue')}</span><strong>{money(data.sales.filter(s => s.date >= dayOffset(-6)).reduce((sum, sale) => sum + saleTotal(sale), 0))}</strong></div><ResponsiveContainer width="100%" height={238}><AreaChart data={chart}><defs><linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7667ee" stopOpacity=".28" /><stop offset="100%" stopColor="#7667ee" stopOpacity="0" /></linearGradient></defs><CartesianGrid stroke="#edf0f5" vertical={false} /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#98a1b2', fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#98a1b2', fontSize: 12 }} tickFormatter={v => `₹${v / 1000}k`} /><Tooltip formatter={(v: number) => [money(v), tr('salesRevenue')]} contentStyle={{ border: 0, borderRadius: 10, boxShadow: '0 5px 20px #20294320' }} /><Area type="monotone" dataKey="amount" stroke="#7667ee" strokeWidth={2.5} fill="url(#salesGradient)" /></AreaChart></ResponsiveContainer></section>
      <section className="panel progress-panel"><div className="panel-heading"><div><h2>{tr('loanProgress')}</h2><p>{tr('overallRepaymentStatus')}</p></div><button className="icon-btn" onClick={() => onNavigate('loans')}><ChevronRight size={18} /></button></div>{data.loans.length === 0 ? <Empty text="No loans yet." /> : data.loans.slice(0, 3).map(l => <div className="loan-progress" key={l.id}><div className="row-between"><div><strong>{l.loanId}</strong><span>{l.lender}</span></div><b>{loanProgress(l, data.repayments)}%</b></div><div className="progress-track"><div style={{ width: `${loanProgress(l, data.repayments)}%` }} /></div><div className="row-between muted"><span>{money(loanPaid(l, data.repayments))} {tr('totalRepaid').toLowerCase()}</span><span>{money(loanOutstanding(l, data.repayments))} {tr('outstandingBalance').toLowerCase()}</span></div></div>)}</section></div>
    <div className="lower-grid"><section className="panel"><div className="panel-heading"><div><h2>{tr('upcomingRepayment')}</h2><p>{tr('keepSchedule')}</p></div><button className="text-button" onClick={() => onNavigate('calendar')}>{tr('viewCalendar')} <ChevronRight size={15} /></button></div>{active ? <div className="upcoming-card"><div className="date-tile"><strong>{new Date(`${active.due}T00:00:00`).getDate()}</strong><span>{new Date(`${active.due}T00:00:00`).toLocaleDateString(lang === 'hi' ? 'hi-IN' : lang === 'kn' ? 'kn-IN' : 'en-IN', { month: 'short' })}</span></div><div><strong>{active.lender}</strong><span>{active.loanId} · {active.frequency} repayment</span></div><div className="upcoming-amount"><strong>{money(Math.min(scheduledRepayment(active), loanOutstanding(active, data.repayments)))}</strong><span>{tr('firstDueDate')} {dateLabel(active.due)}</span></div></div> : <Empty text="No upcoming repayments." />}</section><section className="panel activity-panel"><div className="panel-heading"><div><h2>{tr('recentActivity')}</h2><p>{tr('latestTransactions')}</p></div><button className="text-button" onClick={() => onNavigate('repayments')}>{tr('seeAll')} <ChevronRight size={15} /></button></div><div className="activity-list">{[...data.sales.map(s => ({ date: s.date, title: `${s.category} sales`, meta: s.method, amount: saleTotal(s), positive: true })), ...data.repayments.map(r => ({ date: r.date, title: `Repayment · ${data.loans.find(l => l.id === r.loanId)?.loanId ?? ''}`, meta: r.method, amount: r.amount, positive: false }))].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4).map((x, i) => <div className="activity-item" key={i}><div className={cls('activity-icon', x.positive ? 'sales-icon' : 'repay-icon')}>{x.positive ? <ShoppingBag size={16} /> : <ArrowDownRight size={16} />}</div><div><strong>{x.title}</strong><span>{x.meta} · {dateLabel(x.date)}</span></div><b className={x.positive ? 'positive' : ''}>{x.positive ? '+' : '-'}{money(x.amount)}</b></div>)}</div></section></div></>
}

function plannerMetrics(data: Data, reserve: number, selectedLoanId?: string) {
  const todayRecords = data.sales.filter(s => s.date === iso(today))
  const sales = todayRecords.reduce((sum, sale) => sum + saleTotal(sale), 0)
  const expenses = todayRecords.reduce((sum, sale) => sum + Math.max(0, finiteNumber(sale.expenses)), 0)
  const availableCash = Math.max(0, sales - expenses - reserve)
  const outstanding = data.loans.reduce((sum, loan) => sum + loanOutstanding(loan, data.repayments), 0)
  const availableLoans = data.loans.filter(loan => loanOutstanding(loan, data.repayments) > 0).sort((a, b) => a.due.localeCompare(b.due))
  const upcoming = availableLoans.find(loan => loan.id === selectedLoanId) ?? availableLoans[0]
  const upcomingAmount = upcoming ? Math.min(scheduledRepayment(upcoming), loanOutstanding(upcoming, data.repayments)) : 0
  return { sales, expenses, reserve, availableCash, outstanding, upcoming, upcomingAmount }
}

function PlannerSummary({ data, onOpen, lang }: { data: Data; onOpen: () => void; lang: Language }) {
  const tr = (key: TranslationKey) => translate(lang, key)
  const availableLoans = data.loans.filter(loan => loanOutstanding(loan, data.repayments) > 0).sort((a, b) => a.due.localeCompare(b.due))
  const [selectedLoanId, setSelectedLoanId] = useState(availableLoans[0]?.id ?? '')
  const metrics = plannerMetrics(data, 500, selectedLoanId)
  return <section className="planner-summary"><div className="planner-summary-heading"><div className="planner-badge"><Sparkles size={16} /></div><div><h2>Smart Repayment Planner</h2><p>{tr('plannerEncouragement')}</p></div><div className="planner-summary-actions"><button className="planner-action secondary" onClick={onOpen}>What If I Pay?</button><button className="planner-action" onClick={onOpen}>Run Stress Test</button><button className="planner-open" onClick={onOpen}>Open planner <ChevronRight size={15} /></button></div></div><div className="planner-summary-loan"><label><span>Today's repayment picture for</span><select value={selectedLoanId} onChange={e => setSelectedLoanId(e.target.value)}>{availableLoans.length ? availableLoans.map(loan => <option key={loan.id} value={loan.id}>{loan.loanId} · {money(loanOutstanding(loan, data.repayments))} outstanding</option>) : <option value="">No ongoing loans</option>}</select></label>{metrics.upcoming && <small>Next due {dateLabel(metrics.upcoming.due)} · Interest rate {metrics.upcoming.interest}%</small>}</div><div className="planner-summary-values"><div><span>Today's sales</span><strong>{money(metrics.sales)}</strong></div><div><span>Today's expenses</span><strong>{money(metrics.expenses)}</strong></div><div><span>Cash reserve</span><strong>{money(metrics.reserve)}</strong></div><div className="allocation-value"><span>Suggested allocation</span><strong>{money(metrics.availableCash)}</strong></div></div><p className="planner-disclaimer">Planning estimate based on your recorded data — not financial advice.</p></section>
}

function SmartPlanner({ data }: { data: Data }) {
  const [reserve, setReserve] = useState('500')
  const [proposed, setProposed] = useState('2000')
  const availableLoans = data.loans.filter(loan => loanOutstanding(loan, data.repayments) > 0).sort((a, b) => a.due.localeCompare(b.due))
  const [selectedLoanId, setSelectedLoanId] = useState(availableLoans[0]?.id ?? '')
  const metrics = plannerMetrics(data, Math.max(0, Number(reserve) || 0), selectedLoanId)
  const payment = Math.max(0, Number(proposed) || 0)
  const selectedLoan = metrics.upcoming
  const selectedOutstanding = selectedLoan ? loanOutstanding(selectedLoan, data.repayments) : metrics.outstanding
  const appliedPayment = Math.min(payment, selectedOutstanding)
  const newOutstanding = Math.max(0, selectedOutstanding - appliedPayment)
  const currentInterest = selectedLoan ? interestForOutstanding(selectedLoan, selectedOutstanding) : 0
  const newInterest = selectedLoan ? interestForOutstanding(selectedLoan, newOutstanding) : 0
  const newProgress = selectedLoan ? Math.min(100, Math.round((loanPaid(selectedLoan, data.repayments) + appliedPayment) / loanTotal(selectedLoan) * 100)) : 0
  const stress = [0, 10, 20, 40].map(reduction => {
    const adjustedSales = metrics.sales * (1 - reduction / 100)
    const available = Math.max(0, adjustedSales - metrics.expenses - metrics.reserve)
    return { reduction, sales: adjustedSales, available, difference: available - metrics.upcomingAmount }
  })
  return <div className="planner-page"><div className="planner-intro"><div><div className="eyebrow planner-eyebrow"><Sparkles size={13} /> PLANNING TOOL</div><h2>Make a repayment plan<br /><em>that fits today's numbers.</em></h2><p>Connect your recorded sales, expenses, upcoming repayments, outstanding loans, and a cash reserve in one view.</p></div><div className="planner-note"><CircleDollarSign size={18} /><span><strong>Informational only</strong>Use this to explore scenarios — never as a prediction or financial advice.</span></div></div>
    <div className="planner-layout"><section className="panel planner-calculator"><div className="panel-heading"><div><h2>Today's repayment picture</h2><p>Based on your recorded financial data</p></div><span className="live-pill"><i /> Live</span></div><div className="planner-input"><label className="field"><span>Loan to plan for</span><select value={selectedLoanId} onChange={e => setSelectedLoanId(e.target.value)}>{availableLoans.length ? availableLoans.map(loan => <option key={loan.id} value={loan.id}>{loan.loanId} · {money(loanOutstanding(loan, data.repayments))} outstanding</option>) : <option value="">No ongoing loans</option>}</select></label><label className="field"><span>Cash reserve you want to keep</span><div className="currency-input"><b>₹</b><input type="number" min="0" value={reserve} onChange={e => setReserve(e.target.value)} /></div></label><small>A buffer kept aside before suggesting any allocation.</small></div><div className="planner-breakdown"><div><span>Today's sales</span><strong>{money(metrics.sales)}</strong></div><div className="minus">−</div><div><span>Today's expenses</span><strong>{money(metrics.expenses)}</strong></div><div className="minus">−</div><div><span>Cash reserve</span><strong>{money(metrics.reserve)}</strong></div><div className="equals">=</div><div className="suggested-box"><span>Suggested allocation</span><strong>{money(metrics.availableCash)}</strong></div></div>{metrics.upcoming && <div className="loan-reconciliation"><div><span>Selected loan</span><strong>{metrics.upcoming.loanId}</strong></div><div><span>Interest rate</span><strong>{metrics.upcoming.interest}%</strong></div><div><span>Total repayment</span>    <strong>{money(loanTotal(metrics.upcoming))}</strong></div><div><span>Already repaid</span><strong>{money(loanPaid(metrics.upcoming, data.repayments))}</strong></div><div><span>Outstanding now</span><strong>{money(selectedOutstanding)}</strong></div><div><span>Planned installment</span><strong>{money(metrics.upcomingAmount)}</strong></div></div>}<div className="planner-upcoming"><CalendarDays size={17} /><div><span>Next scheduled repayment</span><strong>{metrics.upcoming ? `${money(metrics.upcomingAmount)} for ${metrics.upcoming.loanId}` : 'No ongoing loan recorded'}</strong></div>{metrics.upcoming && <small>Due {dateLabel(metrics.upcoming.due)}</small>}</div><p className="planner-disclaimer">Planning estimate based on your recorded data — not financial advice.</p></section>
      <section className="panel what-if-card"><div className="panel-heading"><div><h2>What if I pay?</h2><p>Simulate a proposed repayment</p></div><div className="simulator-icon"><SlidersHorizontal size={16} /></div></div><label className="field"><span>Proposed repayment amount</span><div className="currency-input"><b>₹</b><input type="number" min="0" value={proposed} onChange={e => setProposed(e.target.value)} /></div></label><div className="what-if-results"><div><span>Current outstanding</span><strong>{money(selectedOutstanding)}</strong></div><div><span>Proposed payment</span><strong>{money(payment)}</strong></div><div><span>Outstanding after payment</span><strong>{money(newOutstanding)}</strong></div><div><span>Cash remaining today</span><strong className={payment > metrics.availableCash ? 'negative' : 'positive'}>{money(metrics.availableCash - payment)}</strong></div><div><span>Repayment progress after payment</span><strong>{newProgress}%</strong></div><div><span>Modelled interest remaining</span><strong>{money(newInterest)}</strong></div></div><div className={cls('cash-message', payment > metrics.availableCash || payment > selectedOutstanding ? 'warning-message' : 'ok-message')}>{payment > metrics.availableCash ? '⚠️ This payment is higher than your recorded available cash today.' : payment > selectedOutstanding ? '⚠️ This payment is higher than the selected loan outstanding balance.' : '✓ Within your recorded cash flow and loan balance.'}</div><p className="planner-disclaimer">Simulation only. Modelled interest uses proportional allocation of the recorded flat-interest total ({money(currentInterest)} before this payment); it is not a lender quote.</p></section></div>
    <section className="panel stress-panel"><div className="panel-heading"><div><h2>Repayment stress test</h2><p>Explore how lower recorded sales could change today's planning estimate.</p></div><span className="test-label"><Activity size={15} /> Scenario view</span></div><div className="stress-chart"><ResponsiveContainer width="100%" height={215}><BarChart data={stress} barCategoryGap="25%"><CartesianGrid stroke="#edf0f5" vertical={false} /><XAxis dataKey="reduction" tickFormatter={v => v === 0 ? 'Normal' : `-${v}%`} axisLine={false} tickLine={false} tick={{ fill: '#8993a5', fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#8993a5', fontSize: 10 }} tickFormatter={v => `₹${v / 1000}k`} /><Tooltip formatter={(v: number) => [money(v), 'Available after reserve']} contentStyle={{ border: 0, borderRadius: 9 }} /><Bar dataKey="available" radius={[5, 5, 0, 0]}>{stress.map((entry, index) => <Cell key={entry.reduction} fill={index === 0 ? '#7667ee' : '#b9b3f7'} />)}</Bar></BarChart></ResponsiveContainer></div><div className="stress-table"><div className="stress-row stress-head"><span>Scenario</span><span>Adjusted sales</span><span>Available after reserve</span><span>Compared with next repayment</span></div>{stress.map(scenario => <div className="stress-row" key={scenario.reduction}><strong>{scenario.reduction === 0 ? 'Normal sales' : `${scenario.reduction}% lower sales`}</strong><span>{money(scenario.sales)}</span><span>{money(scenario.available)}</span><span className={scenario.difference >= 0 ? 'positive' : 'negative'}>{scenario.difference >= 0 ? 'Within recorded cash flow' : 'Above recorded cash flow'}</span></div>)}</div><p className="planner-disclaimer">Stress test scenarios are simulations based on recorded numbers. They do not predict default or whether you will be able to repay.</p></section>
  </div>
}

function recordedDailyMetrics(data: Data) {
  const days = new Set(data.sales.map(s => s.date))
  const sales = data.sales.reduce((sum, sale) => sum + saleTotal(sale), 0)
  const expenses = data.sales.reduce((sum, sale) => sum + Math.max(0, finiteNumber(sale.expenses)), 0)
  const dayCount = Math.max(1, days.size)
  return { salesPerDay: sales / dayCount, expensesPerDay: expenses / dayCount, netPerDay: (sales - expenses) / dayCount }
}

function ReverseLoanPlanner({ data, lang }: { data: Data; lang: Language }) {
  const tr = (key: TranslationKey) => translate(lang, key)
  const loans = data.loans.filter(loan => loanOutstanding(loan, data.repayments) > 0)
  const [loanId, setLoanId] = useState(loans[0]?.id ?? '')
  const [months, setMonths] = useState('4')
  const [earlyPayment, setEarlyPayment] = useState(() => loans[0] ? String(Math.round(loanOutstanding(loans[0], data.repayments))) : '')
  const loan = loans.find(item => item.id === loanId) ?? loans[0]
  useEffect(() => { setEarlyPayment(loan ? String(Math.round(loanOutstanding(loan, data.repayments))) : '') }, [loan?.id])
  const targetMonths = Math.max(1, Number(months) || 1)
  const outstanding = loan ? loanOutstanding(loan, data.repayments) : 0
  const daily = outstanding / (targetMonths * 30)
  const weekly = daily * 7
  const monthly = outstanding / targetMonths
  const historicalNet = recordedDailyMetrics(data).netPerDay
  const percentage = historicalNet > 0 ? daily / historicalNet * 100 : 0
  const interest = loan ? loanInterestAmount(loan) : 0
  const alreadyPaidInterest = loan ? paidInterest(loan, data.repayments) : 0
  const remainingLoanInterest = loan ? remainingInterest(loan, data.repayments) : 0
  const targetInterestPerMonth = remainingLoanInterest / targetMonths
  const earlyPaymentAmount = Math.min(outstanding, Math.max(0, Number(earlyPayment) || 0))
  const estimatedInterestSaved = outstanding > 0 ? remainingLoanInterest * earlyPaymentAmount / outstanding : 0
  return <div className="feature-page"><div className="feature-hero reverse-hero"><div><div className="eyebrow feature-eyebrow"><TrendingUp size={13} /> WORK BACKWARDS FROM A GOAL</div><h2>Set a target.<br /><em>See the maths.</em></h2><p>Explore hypothetical repayment amounts for a target timeline and compare them with your recorded historical cash flow.</p></div><div className="simulation-label"><CalendarDays size={17} /><strong>Mathematical planning tool</strong><span>It does not say whether you can afford a payment.</span></div></div><div className="feature-grid-2"><section className="panel control-panel"><div className="panel-heading"><div><h2>Reverse loan planner</h2><p>Choose a balance and target</p></div></div><label className="field"><span>Loan</span><select value={loan?.id ?? ''} onChange={e => setLoanId(e.target.value)}>{loans.map(item => <option key={item.id} value={item.id}>{item.loanId} · {money(loanOutstanding(item, data.repayments))} outstanding</option>)}</select></label><Field label="Finish loan in (months)" value={months} onChange={setMonths} type="number" /><div className="goal-balance"><span>Current outstanding loan</span><strong>{money(outstanding)}</strong>{loan && <small>Interest rate {loan.interest}% · Total loan interest {money(interest)} · Interest already represented by repayments {money(alreadyPaidInterest)}</small>}</div><label className="field"><span>Hypothetical early payment</span><div className="currency-input"><b>₹</b><input type="number" min="0" max={outstanding} value={earlyPayment} placeholder={String(Math.round(outstanding))} onChange={e => setEarlyPayment(e.target.value)} /></div></label></section><section className="panel reverse-results"><div className="panel-heading"><div><h2>Hypothetical repayment target</h2><p>{targetMonths} months · assumes 30 days per month</p></div></div><div className="repayment-target-grid"><div><span>Daily hypothetical repayment</span><strong>{money(daily)}</strong></div><div><span>Weekly hypothetical repayment</span><strong>{money(weekly)}</strong></div><div><span>Monthly hypothetical repayment</span><strong>{money(monthly)}</strong></div></div><div className="historical-compare"><CircleDollarSign size={17} /><div><span>Remaining interest in current balance</span><strong>{money(remainingLoanInterest)}</strong><p>Total recorded interest {money(interest)} − interest represented by recorded repayments {money(alreadyPaidInterest)}. Approximately {money(targetInterestPerMonth)} per target month.</p></div></div><div className="historical-compare"><Activity size={17} /><div><span>Historical average daily net cash flow</span><strong>{money(historicalNet)}</strong><p>Based on your recorded sales and expenses, the required daily repayment represents <b>{historicalNet > 0 ? `${Math.round(percentage)}%` : 'N/A'}</b> of average daily net cash flow.</p></div></div><div className="historical-compare"><Wallet size={17} /><div><span>Estimated interest saved by paying early</span><strong>{money(estimatedInterestSaved)}</strong><p>Based on the recorded flat-interest model and the hypothetical early payment of {money(earlyPaymentAmount)}.</p></div></div></section></div><p className="feature-disclaimer">Hypothetical calculations only — based on your existing loan balance and historical records. Interest is allocated proportionally because the tracker records total repayments, not a lender-specific principal/interest schedule. The target duration does not change total recorded interest. Early-payment savings are an estimate, not a lender quote or financial advice.</p></div>
}

function Empty({ text }: { text: string }) { return <div className="empty"><Sparkles size={21} /><strong>{text}</strong><span>Records you add will appear here.</span></div> }
function PageToolbar({ action, onAction, placeholder = 'Search...' }: { action: string; onAction: () => void; placeholder?: string }) { return <div className="page-toolbar"><div className="filter-search"><Search size={17} /><input placeholder={placeholder} /></div><button className="button button-primary" onClick={onAction}><Plus size={17} /> {action}</button></div> }
function Status({ status }: { status: string }) { return <span className={cls('status', status.toLowerCase())}><i />{status[0].toUpperCase() + status.slice(1)}</span> }
function Loans({ data, setModal, search }: { data: Data; setModal: (m: 'loan' | 'repayment' | 'sale' | null) => void; search: string }) { const loans = data.loans.filter(l => !search || `${l.loanId} ${l.lender}`.toLowerCase().includes(search.toLowerCase())); return <><PageToolbar action="Add loan" onAction={() => setModal('loan')} placeholder="Search loans..." /><section className="panel table-panel"><div className="panel-heading"><div><h2>Loan portfolio</h2><p>{loans.length} loans · values are calculated from your records</p></div><button className="filter-button"><SlidersHorizontal size={16} /> Filter</button></div>{loans.length ? <div className="table-wrap"><table><thead><tr><th>Loan</th><th>Principal</th><th>Repaid</th><th>Outstanding</th><th>Next due</th><th>Status</th><th>Progress</th></tr></thead><tbody>{loans.map(l => <tr key={l.id}><td><strong>{l.loanId}</strong><small>{l.lender}</small></td><td>{money(l.principal)}</td><td>{money(loanPaid(l, data.repayments))}</td><td><strong>{money(loanOutstanding(l, data.repayments))}</strong></td><td>{dateLabel(l.due)}</td><td><Status status={effectiveLoanStatus(l, data.repayments)} /></td><td><div className="mini-progress"><div style={{ width: `${loanProgress(l, data.repayments)}%` }} /></div><small>{loanProgress(l, data.repayments)}%</small></td></tr>)}</tbody></table></div> : <Empty text="No loans yet. Add your first loan to start tracking repayments." />}</section></> }
function Repayments({ data, setModal }: { data: Data; setModal: (m: 'loan' | 'repayment' | 'sale' | null) => void }) { return <><PageToolbar action="Record repayment" onAction={() => setModal('repayment')} /><section className="panel table-panel"><div className="panel-heading"><div><h2>Repayment history</h2><p>All payments made towards your loans</p></div></div>{data.repayments.length ? <div className="table-wrap"><table><thead><tr><th>Date</th><th>Loan</th><th>Amount</th><th>Payment method</th><th>Reference</th><th>Status</th></tr></thead><tbody>{[...data.repayments].sort((a, b) => b.date.localeCompare(a.date)).map(r => <tr key={r.id}><td>{dateLabel(r.date)}</td><td><strong>{data.loans.find(l => l.id === r.loanId)?.loanId ?? 'Unknown'}</strong></td><td><strong>{money(r.amount)}</strong></td><td>{r.method}</td><td className="muted">{r.reference || '—'}</td><td><span className="status completed"><i />Successful</span></td></tr>)}</tbody></table></div> : <Empty text="No repayments recorded yet." />}</section></> }
function Sales({ data, setModal }: { data: Data; setModal: (m: 'loan' | 'repayment' | 'sale' | null) => void }) { const total = data.sales.reduce((s, x) => s + saleTotal(x), 0), expenses = data.sales.reduce((s, x) => s + Math.max(0, finiteNumber(x.expenses)), 0); return <><PageToolbar action="Record sale" onAction={() => setModal('sale')} /><div className="stats-grid compact"><StatCard label="Total sales" value={money(total)} meta={`${data.sales.length} records`} tone="purple" icon={TrendingUp} /><StatCard label="Total expenses" value={money(expenses)} meta="Recorded expenses" tone="orange" icon={ArrowDownRight} /><StatCard label="Estimated net" value={money(total - expenses)} meta="Sales less expenses" tone="green" icon={Activity} /><StatCard label="Average daily sales" value={money(data.sales.length ? total / Math.max(1, new Set(data.sales.map(s => s.date)).size) : 0)} meta="Based on records" tone="blue" icon={BarChart3} /></div><section className="panel table-panel"><div className="panel-heading"><div><h2>Sales records</h2><p>Sales amount is per customer; gross sales = amount × customers</p></div><button className="filter-button"><SlidersHorizontal size={16} /> Date filter</button></div>{data.sales.length ? <div className="table-wrap"><table><thead><tr><th>Date</th><th>Category</th><th>Per-customer sale</th><th>Customers</th><th>Gross sales</th><th>Payment method</th><th>Expenses</th><th>Net amount</th></tr></thead><tbody>{data.sales.sort((a, b) => b.date.localeCompare(a.date)).map(s => <tr key={s.id}><td>{dateLabel(s.date)}</td><td><strong>{s.category}</strong></td><td>{money(s.amount)}</td><td>{s.customers}</td><td><strong>{money(saleTotal(s))}</strong></td><td>{s.method}</td><td>{money(s.expenses)}</td><td><strong className="positive">{money(saleTotal(s) - s.expenses)}</strong></td></tr>)}</tbody></table></div> : <Empty text="No sales recorded yet." />}</section></> }
function Calendar({ data }: { data: Data }) { const entries = data.loans.filter(l => effectiveLoanStatus(l, data.repayments) !== 'completed').map(l => ({ ...l, amount: Math.min(scheduledRepayment(l), loanOutstanding(l, data.repayments)), effectiveStatus: effectiveLoanStatus(l, data.repayments) })).sort((a, b) => a.due.localeCompare(b.due)); return <section className="panel calendar-panel"><div className="panel-heading"><div><h2>Repayment calendar</h2><p>Stay ahead of your upcoming payments</p></div><div className="calendar-filters"><button className="active">All</button><button>Upcoming</button><button>Overdue</button></div></div>{entries.length ? <div className="schedule-list">{entries.map(l => <div className="schedule-row" key={l.id}><div className="date-tile"><strong>{new Date(`${l.due}T00:00:00`).getDate()}</strong><span>{new Date(`${l.due}T00:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</span></div><div className="schedule-main"><strong>{l.loanId} · {l.lender}</strong><span>{l.frequency} repayment · {dateLabel(l.due)}</span></div><div><strong>{money(l.amount)}</strong><Status status={l.effectiveStatus === 'overdue' ? 'overdue' : 'upcoming'} /></div><ChevronRight size={18} className="muted" /></div>)}</div> : <Empty text="No upcoming repayments." />}</section> }
function Reports({ data }: { data: Data }) { const sales = data.sales.reduce((sum, sale) => sum + saleTotal(sale), 0), expenses = data.sales.reduce((s, x) => s + x.expenses, 0), borrowed = data.loans.reduce((s, x) => s + x.principal, 0), repaid = data.repayments.reduce((s, x) => s + x.amount, 0); return <><div className="report-actions"><button className="button button-secondary"><Download size={16} /> Export CSV</button><button className="select-button">Last 30 days <ChevronRight size={15} /></button></div><div className="report-grid"><section className="panel report-card"><div className="report-title"><div className="report-icon purple"><BarChart3 size={19} /></div><div><h2>Sales report</h2><p>Gross sales = per-customer amount × customers</p></div></div><div className="report-lines"><div><span>Total sales</span><strong>{money(sales)}</strong></div><div><span>Total expenses</span><strong>{money(expenses)}</strong></div><div><span>Estimated net</span><strong className="positive">{money(sales - expenses)}</strong></div></div></section><section className="panel report-card"><div className="report-title"><div className="report-icon green"><Wallet size={19} /></div><div><h2>Loan report</h2><p>Borrowing at a glance</p></div></div><div className="report-lines"><div><span>Total borrowed</span><strong>{money(borrowed)}</strong></div><div><span>Total repaid</span><strong>{money(repaid)}</strong></div><div><span>Outstanding</span><strong>{money(data.loans.reduce((s, l) => s + loanOutstanding(l, data.repayments), 0))}</strong></div></div></section><section className="panel report-card"><div className="report-title"><div className="report-icon orange"><CalendarDays size={19} /></div><div><h2>Repayment report</h2><p>Schedule health</p></div></div><div className="report-lines"><div><span>Number of repayments</span><strong>{data.repayments.length}</strong></div><div><span>Upcoming payments</span><strong>{data.loans.filter(l => l.status === 'active').length}</strong></div><div><span>Overdue payments</span><strong>{data.loans.filter(l => l.status === 'overdue').length}</strong></div></div></section></div></> }
function Notifications({ data, updateData }: { data: Data; updateData: (d: Data) => void }) { return <section className="panel notifications-panel"><div className="panel-heading"><div><h2>Notifications</h2><p>Stay informed about your business activity</p></div><button className="text-button" onClick={() => updateData({ ...data, notifications: data.notifications.map(n => ({ ...n, read: true })) })}>Mark all as read</button></div>{data.notifications.length ? data.notifications.map(n => <div className={cls('notification-row', !n.read && 'unread')} key={n.id}><div className={cls('notification-icon', n.type)}>{n.type === 'warning' ? <CircleDollarSign size={17} /> : n.type === 'success' ? <Check size={17} /> : <Bell size={17} />}</div><div><strong>{n.title}</strong><p>{n.message}</p><small>{dateLabel(n.date)}</small></div>{!n.read && <span className="unread-dot" />}</div>) : <Empty text="You're all caught up." />}</section> }
function Profile({ profile, setProfile }: { profile: typeof demoData extends never ? never : { name: string; business: string; type: string; phone: string; email: string; location: string }; setProfile: (p: { name: string; business: string; type: string; phone: string; email: string; location: string }) => void }) { const [draft, setDraft] = useState(profile); return <div className="profile-grid"><section className="panel profile-card"><div className="profile-avatar">RS</div><h2>{profile.name}</h2><p>{profile.business}</p><span className="role-pill">Vendor account</span><div className="about-project"><Sparkles size={17} /><div><strong>About VendorSaathi</strong><p>Helping small vendors organize loans, repayments, sales and everyday financial records. Aligned conceptually with UN Sustainable Development Goal 8: Decent Work and Economic Growth.</p></div></div></section><section className="panel form-panel"><div className="panel-heading"><div><h2>Profile details</h2><p>Keep your business information up to date</p></div></div><div className="form-grid"><Field label="Full name" value={draft.name} onChange={v => setDraft({ ...draft, name: v })} /><Field label="Business name" value={draft.business} onChange={v => setDraft({ ...draft, business: v })} /><Field label="Business type" value={draft.type} onChange={v => setDraft({ ...draft, type: v })} /><Field label="Phone" value={draft.phone} onChange={v => setDraft({ ...draft, phone: v })} /><Field label="Email" value={draft.email} onChange={v => setDraft({ ...draft, email: v })} /><Field label="Location" value={draft.location} onChange={v => setDraft({ ...draft, location: v })} /></div><button className="button button-primary save-profile" onClick={() => { setProfile(draft); alert('Profile saved') }}>Save changes</button></section></div> }
function Admin({ data, profile }: { data: Data; profile: VendorProfile }) {
  const [vendorId, setVendorId] = useState('current')
  const vendors: AdminVendor[] = [{ id: 'current', profile, data }, ...adminDemoVendors]
  const selected = vendors.find(vendor => vendor.id === vendorId) ?? vendors[0]
  const vendorData = selected.data
  const borrowed = vendorData.loans.reduce((sum, loan) => sum + Math.max(0, finiteNumber(loan.principal)), 0)
  const totalRepayment = vendorData.loans.reduce((sum, loan) => sum + loanTotal(loan), 0)
  const repaid = vendorData.repayments.reduce((sum, repayment) => sum + Math.max(0, finiteNumber(repayment.amount)), 0)
  const sales = vendorData.sales.reduce((sum, sale) => sum + saleTotal(sale), 0)
  const expenses = vendorData.sales.reduce((sum, sale) => sum + Math.max(0, finiteNumber(sale.expenses)), 0)
  const activeLoans = vendorData.loans.filter(loan => effectiveLoanStatus(loan, vendorData.repayments) !== 'completed').length
  return <><section className="panel admin-vendor-selector"><div><h2>Vendor portfolio</h2><p>Switch vendors to inspect their complete financial records.</p></div><label className="field"><span>Select vendor</span><select value={vendorId} onChange={e => setVendorId(e.target.value)}>{vendors.map(vendor => <option key={vendor.id} value={vendor.id}>{vendor.profile.name} · {vendor.profile.business}{vendor.id === 'current' ? '' : ' · Sample'}</option>)}</select></label></section><div className="stats-grid"><StatCard label="Vendors available" value={String(vendors.length)} meta="Portfolio records" tone="purple" icon={Store} /><StatCard label="Total borrowed" value={money(borrowed)} meta={`${vendorData.loans.length} microloans`} tone="blue" icon={Wallet} /><StatCard label="Total repaid" value={money(repaid)} meta={`${totalRepayment ? Math.min(100, Math.round(repaid / totalRepayment * 100)) : 0}% of repayment total`} tone="green" icon={ClipboardList} /><StatCard label="Outstanding" value={money(vendorData.loans.reduce((sum, loan) => sum + loanOutstanding(loan, vendorData.repayments), 0))} meta={`${activeLoans} active loans`} tone="orange" icon={CircleDollarSign} /></div><section className="panel admin-vendor-profile"><div className="panel-heading"><div><h2>Vendor details</h2><p>Complete vendor profile and financial overview</p></div><Status status={activeLoans ? 'active' : 'completed'} /></div><div className="admin-profile-grid"><div><span>Vendor name</span><strong>{selected.profile.name}</strong></div><div><span>Business</span><strong>{selected.profile.business}</strong></div><div><span>Business type</span><strong>{selected.profile.type}</strong></div><div><span>Phone</span><strong>{selected.profile.phone}</strong></div><div><span>Email</span><strong>{selected.profile.email}</strong></div><div><span>Location</span><strong>{selected.profile.location}</strong></div><div><span>Daily sales recorded</span><strong>{vendorData.sales.length} records · {money(sales)} gross</strong></div><div><span>Recorded expenses</span><strong>{money(expenses)} · Net {money(sales - expenses)}</strong></div></div></section><section className="panel table-panel"><div className="panel-heading"><div><h2>Borrowed loans and repayment status</h2><p>Every loan, repayment total, outstanding amount, and due date</p></div></div>{vendorData.loans.length ? <div className="table-wrap"><table><thead><tr><th>Loan</th><th>Lender</th><th>Principal</th><th>Interest</th><th>Total repayment</th><th>Repaid</th><th>Outstanding</th><th>Due</th><th>Status</th></tr></thead><tbody>{vendorData.loans.map(loan => <tr key={loan.id}><td><strong>{loan.loanId}</strong><small>{loan.frequency} · {loan.duration} months</small></td><td>{loan.lender}</td><td>{money(loan.principal)}</td><td>{loan.interest}% · {money(loanInterestAmount(loan))}</td>  <td>{money(loanTotal(loan))}</td><td>{money(loanPaid(loan, vendorData.repayments))}</td><td><strong>{money(loanOutstanding(loan, vendorData.repayments))}</strong></td><td>{dateLabel(loan.due)}</td><td><Status status={effectiveLoanStatus(loan, vendorData.repayments)} /></td></tr>)}</tbody></table></div> : <Empty text="No loans recorded yet." />}</section><section className="panel table-panel"><div className="panel-heading"><div><h2>Repayment records</h2><p>Payments made by this vendor across all microloans</p></div></div>{vendorData.repayments.length ? <div className="table-wrap"><table><thead><tr><th>Date</th><th>Loan</th><th>Amount</th><th>Method</th><th>Reference</th></tr></thead><tbody>{[...vendorData.repayments].sort((a, b) => b.date.localeCompare(a.date)).map(repayment => <tr key={repayment.id}><td>{dateLabel(repayment.date)}</td><td>{vendorData.loans.find(loan => loan.id === repayment.loanId)?.loanId ?? 'Unknown'}</td><td><strong>{money(repayment.amount)}</strong></td><td>{repayment.method}</td><td>{repayment.reference || '—'}</td></tr>)}</tbody></table></div> : <Empty text="No repayments recorded yet." />}</section></>
}

function HelpAwareness({ lang }: { lang: Language }) {
  const tr = (key: TranslationKey) => translate(lang, key)
  const steps: { title: TranslationKey; body: TranslationKey }[] = [
    { title: 'guideStep1Title', body: 'guideStep1Body' },
    { title: 'guideStep2Title', body: 'guideStep2Body' },
    { title: 'guideStep3Title', body: 'guideStep3Body' },
    { title: 'guideStep4Title', body: 'guideStep4Body' }
  ]
  const awarenessCards: { title: TranslationKey; body: TranslationKey; icon: typeof Wallet }[] = [
    { title: 'awarenessBorrowingTitle', body: 'awarenessBorrowingBody', icon: CircleDollarSign },
    { title: 'awarenessCashTitle', body: 'awarenessCashBody', icon: ShoppingBag },
    { title: 'awarenessReserveTitle', body: 'awarenessReserveBody', icon: Wallet },
    { title: 'awarenessRecordsTitle', body: 'awarenessRecordsBody', icon: ClipboardList }
  ]
  const faqs: { question: TranslationKey; answer: TranslationKey }[] = [
    { question: 'faqOutstandingQuestion', answer: 'faqOutstandingAnswer' },
    { question: 'faqPlannerQuestion', answer: 'faqPlannerAnswer' },
    { question: 'faqStorageQuestion', answer: 'faqStorageAnswer' },
    { question: 'faqInterestQuestion', answer: 'faqInterestAnswer' }
  ]
  return <div className="help-page">
    <section className="panel help-intro">
      <div className="help-icon"><HelpCircle size={21} /></div>
      <div><h2>{tr('helpTitle')}</h2><p>{tr('helpIntro')}</p></div>
    </section>
    <section className="help-section">
      <h2>{tr('quickGuide')}</h2>
      <div className="help-steps">{steps.map((step, index) => <article className="panel help-step" key={step.title}>
        <span className="help-step-number">{index + 1}</span><div><h3>{tr(step.title)}</h3><p>{tr(step.body)}</p></div>
      </article>)}</div>
    </section>
    <section className="help-section">
      <h2>{tr('financialAwareness')}</h2>
      <div className="help-awareness-grid">{awarenessCards.map(card => {
        const Icon = card.icon
        return <article className="panel awareness-card" key={card.title}>
          <div className="awareness-icon"><Icon size={18} /></div><div><h3>{tr(card.title)}</h3><p>{tr(card.body)}</p></div>
        </article>
      })}</div>
    </section>
    <section className="help-section">
      <h2>{tr('quickFaq')}</h2>
      <div className="panel help-faq-list">{faqs.map(faq => <details className="help-faq-item" key={faq.question}>
        <summary>{tr(faq.question)}<ChevronRight size={17} /></summary><p>{tr(faq.answer)}</p>
      </details>)}</div>
    </section>
  </div>
}

function Field({ label, value, onChange, type = 'text', required = true, readOnly = false }: { label: string; value: string | number; onChange: (v: string) => void; type?: string; required?: boolean; readOnly?: boolean }) { return <label className="field"><span>{label}{required && <em>*</em>}</span><input required={required} readOnly={readOnly} type={type} value={value} onChange={e => onChange(e.target.value)} /></label> }
function FeedbackPage({ feedback, setFeedback, profile, lang, onSubmit }: { feedback: VendorFeedback[]; setFeedback: React.Dispatch<React.SetStateAction<VendorFeedback[]>>; profile: VendorProfile; lang: Language; onSubmit: () => void }) {
  const tr = (key: TranslationKey) => translate(lang, key)
  const [vendorName, setVendorName] = useState(profile.name)
  const [businessType, setBusinessType] = useState('')
  const [rating, setRating] = useState(0)
  const [ratingError, setRatingError] = useState(false)
  const [category, setCategory] = useState<FeedbackCategory>('general')
  const [comments, setComments] = useState('')
  const businessTypes: { value: string; label: TranslationKey }[] = [
    { value: 'food', label: 'foodSeller' }, { value: 'market', label: 'marketStall' },
    { value: 'repair', label: 'repairShop' }, { value: 'home', label: 'homeBusiness' }, { value: 'other', label: 'other' }
  ]
  const categories: { value: FeedbackCategory; label: TranslationKey }[] = [
    { value: 'bug', label: 'bugReport' }, { value: 'feature', label: 'featureRequest' }, { value: 'general', label: 'generalExperience' }
  ]
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!comments.trim()) return
    if (rating === 0) {
      setRatingError(true)
      return
    }
    const entry: VendorFeedback = { id: crypto.randomUUID(), vendorName: vendorName.trim(), businessType, rating, category, comments: comments.trim(), createdAt: new Date().toISOString() }
    setFeedback(current => [entry, ...current])
    setVendorName(profile.name)
    setBusinessType('')
    setRating(0)
    setCategory('general')
    setComments('')
    onSubmit()
  }
  const categoryLabel = (value: FeedbackCategory) => tr(value === 'bug' ? 'bugReport' : value === 'feature' ? 'featureRequest' : 'generalExperience')
  const average = feedback.length ? feedback.reduce((sum, item) => sum + item.rating, 0) / feedback.length : 0
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'kn' ? 'kn-IN' : 'en-IN'
  return <div className="feedback-layout">
    <section className="panel feedback-form-panel">
      <div className="panel-heading"><div><h2>{tr('feedbackTitle')}</h2><p>{tr('feedbackIntro')}</p></div></div>
      <form onSubmit={submit}>
        <div className="form-grid">
          <label className="field"><span>{tr('vendorName')}</span><input value={vendorName} placeholder={tr('vendorNamePlaceholder')} onChange={event => setVendorName(event.target.value)} /></label>
          <label className="field"><span>{tr('businessType')}</span><select value={businessType} onChange={event => setBusinessType(event.target.value)}><option value="">{tr('selectBusinessType')}</option>{businessTypes.map(option => <option key={option.value} value={option.value}>{tr(option.label)}</option>)}</select></label>
        </div>
        <fieldset className="rating-field"><legend>{tr('easeRating')}</legend><div className="rating-stars" role="group" aria-label={tr('easeRating')}>{[1, 2, 3, 4, 5].map(value => <button key={value} type="button" className={cls('rating-star', value <= rating && 'selected')} aria-label={`${value} ${tr('ratingValue')}`} aria-pressed={rating === value} onClick={() => { setRating(value); setRatingError(false) }}><Star size={24} fill={value <= rating ? 'currentColor' : 'none'} /></button>)}</div><span className={cls('rating-caption', ratingError && 'rating-error')}>{ratingError ? tr('ratingRequired') : rating ? `${rating}/5` : tr('chooseRating')}</span></fieldset>
        <label className="field"><span>{tr('categoryLabel')}</span><select value={category} onChange={event => setCategory(event.target.value as FeedbackCategory)}>{categories.map(option => <option key={option.value} value={option.value}>{tr(option.label)}</option>)}</select></label>
        <label className="field"><span>{tr('comments')}<em>*</em></span><textarea required value={comments} placeholder={tr('commentsPlaceholder')} onChange={event => setComments(event.target.value)} rows={5} /></label>
        <button className="button button-primary" type="submit"><MessageSquare size={16} /> {tr('submitFeedback')}</button>
      </form>
    </section>
    <section className="panel recent-feedback-panel">
      <div className="panel-heading"><div><h2>{tr('recentFeedback')}</h2><p>{feedback.length} · {tr('averageRating')}: {average.toFixed(1)}/5</p></div></div>
      {feedback.length ? <div className="recent-feedback-list">{feedback.slice(0, 10).map(item => <article className="feedback-entry" key={item.id}><div className="feedback-entry-heading"><strong>{item.vendorName || tr('vendorName')}</strong><time>{tr('submittedOn')} · {new Date(item.createdAt).toLocaleDateString(locale)}</time></div><div className="feedback-entry-meta"><span>{item.businessType ? tr(businessTypes.find(type => type.value === item.businessType)?.label ?? 'other') : tr('other')}</span><span>{categoryLabel(item.category)}</span><span className="feedback-entry-rating">{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)} {item.rating}/5</span></div><p>{item.comments}</p></article>)}</div> : <div className="feedback-empty">{tr('noFeedback')}</div>}
    </section>
  </div>
}

function Modal({ title, subtitle, close, children }: { title: string; subtitle: string; close: () => void; children: React.ReactNode }) { return <div className="modal-backdrop"><div className="modal"><button className="modal-close" onClick={close}><X size={19} /></button><div className="modal-heading"><h2>{title}</h2><p>{subtitle}</p></div>{children}</div></div> }
function LoanModal({ close, save, lang }: { close: () => void; save: (item: Loan) => void; lang: Language }) {
  const tr = (key: TranslationKey) => translate(lang, key)
  const [form, setForm] = useState({ loanId: '', lender: '', principal: '', interest: '0', start: iso(today), due: dayOffset(30), frequency: 'Monthly', duration: '12', notes: '' })
  const update = (key: string, value: string) => setForm({ ...form, [key]: value })
  const principal = Number(form.principal) || 0
  const interestRate = Number(form.interest) || 0
  const interestAmount = principal * interestRate / 100
  const total = principal + interestAmount
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (principal <= 0 || interestRate < 0 || Number(form.duration) <= 0 || !form.start || !form.due) return
    save({ id: crypto.randomUUID(), loanId: form.loanId || `LN-${Date.now().toString().slice(-4)}`, lender: form.lender, principal, interest: interestRate, total, start: form.start, due: form.due, frequency: form.frequency, duration: Number(form.duration), status: 'active', notes: form.notes })
  }
  return <Modal title={tr('addLoan')} subtitle={`${tr('interestAmount')} and ${tr('totalRepayment').toLowerCase()} are calculated automatically from the ${tr('principal').toLowerCase()}.`} close={close}><form onSubmit={submit}><div className="form-grid">
    <Field label={tr('loanId')} value={form.loanId} onChange={v => update('loanId', v)} required={false} />
    <Field label={tr('lenderName')} value={form.lender} onChange={v => update('lender', v)} />
    <Field label={tr('principal')} value={form.principal} onChange={v => update('principal', v)} type="number" />
    <Field label={`${tr('interestRate')} (%)`} value={form.interest} onChange={v => update('interest', v)} type="number" />
    <Field label={tr('interestAmount')} value={interestAmount.toFixed(2)} onChange={() => undefined} readOnly />
    <Field label={tr('totalRepayment')} value={total.toFixed(2)} onChange={() => undefined} readOnly />
    <Field label={tr('durationMonths')} value={form.duration} onChange={v => update('duration', v)} type="number" />
    <Field label={tr('startDate')} value={form.start} onChange={v => update('start', v)} type="date" />
    <Field label={tr('firstDueDate')} value={form.due} onChange={v => update('due', v)} type="date" />
  </div><label className="field"><span>{tr('repaymentFrequency')}</span><select value={form.frequency} onChange={e => update('frequency', e.target.value)}><option>Daily</option><option>Weekly</option><option>Monthly</option></select></label><label className="field"><span>{tr('notes')}</span><textarea value={form.notes} onChange={e => update('notes', e.target.value)} /></label><div className="modal-actions"><button type="button" className="button button-secondary" onClick={close}>{tr('cancel')}</button><button className="button button-primary">{tr('saveLoan')}</button></div></form></Modal>
}
function RepaymentModal({ data, close, save, lang }: { data: Data; close: () => void; save: (item: Repayment) => void; lang: Language }) { const tr = (key: TranslationKey) => translate(lang, key); const [form, setForm] = useState({ loanId: data.loans[0]?.id ?? '', amount: '', date: iso(today), method: 'UPI' as PaymentMethod, reference: '', notes: '' }); const submit = (e: React.FormEvent) => { e.preventDefault(); const loan = data.loans.find(l => l.id === form.loanId), amount = Number(form.amount); if (!loan || effectiveLoanStatus(loan, data.repayments) === 'completed' || amount <= 0 || amount > loanOutstanding(loan, data.repayments) || !form.date) return; save({ ...form, id: crypto.randomUUID(), amount }) }; return <Modal title={tr('recordRepayment')} subtitle={`${tr('recordRepayment')} ${tr('loan').toLowerCase()}.`} close={close}><form onSubmit={submit}><label className="field"><span>{tr('loan')}<em>*</em></span><select value={form.loanId} onChange={e => setForm({ ...form, loanId: e.target.value })}>{data.loans.filter(l => effectiveLoanStatus(l, data.repayments) !== 'completed').map(l => <option key={l.id} value={l.id}>{l.loanId} · {money(loanOutstanding(l, data.repayments))} {tr('outstandingBalance').toLowerCase()}</option>)}</select></label><div className="form-grid"><Field label={tr('amount')} value={form.amount} onChange={v => setForm({ ...form, amount: v })} type="number" /><Field label={tr('paymentDate')} value={form.date} onChange={v => setForm({ ...form, date: v })} type="date" /><Field label={tr('referenceId')} value={form.reference} onChange={v => setForm({ ...form, reference: v })} required={false} /></div><label className="field"><span>{tr('paymentMethod')}</span><select value={form.method} onChange={e => setForm({ ...form, method: e.target.value as PaymentMethod })}>{['Cash', 'UPI', 'Bank Transfer', 'Other'].map(x => <option key={x}>{x}</option>)}</select></label><div className="modal-actions"><button type="button" className="button button-secondary" onClick={close}>{tr('cancel')}</button><button className="button button-primary">{tr('saveRepayment')}</button></div></form></Modal> }
function SaleModal({ close, save, lang }: { close: () => void; save: (item: Sale) => void; lang: Language }) { const tr = (key: TranslationKey) => translate(lang, key); const [form, setForm] = useState({ date: iso(today), category: 'Fruits', amount: '', customers: '', method: 'UPI' as PaymentMethod, expenses: '0', notes: '' }); const submit = (e: React.FormEvent) => { e.preventDefault(); const amount = Number(form.amount), customers = Number(form.customers), expenses = Number(form.expenses); if (amount <= 0 || customers <= 0 || expenses < 0 || !form.date || !form.category.trim()) return; save({ ...form, id: crypto.randomUUID(), amount, expenses, customers }) }; return <Modal title={tr('recordSale')} subtitle={`${tr('salePerCustomer')}; ${tr('grossSales')} = amount × ${tr('customerCount').toLowerCase()}; ${tr('expenses').toLowerCase()} are deducted.`} close={close}><form onSubmit={submit}><div className="form-grid"><Field label={tr('startDate')} value={form.date} onChange={v => setForm({ ...form, date: v })} type="date" /><Field label={tr('category')} value={form.category} onChange={v => setForm({ ...form, category: v })} /><Field label={tr('salePerCustomer')} value={form.amount} onChange={v => setForm({ ...form, amount: v })} type="number" /><Field label={tr('customerCount')} value={form.customers} onChange={v => setForm({ ...form, customers: v })} type="number" /><Field label={tr('expenses')} value={form.expenses} onChange={v => setForm({ ...form, expenses: v })} type="number" /></div><label className="field"><span>{tr('paymentMethod')}</span><select value={form.method} onChange={e => setForm({ ...form, method: e.target.value as PaymentMethod })}>{['Cash', 'UPI', 'Card', 'Bank Transfer', 'Other'].map(x => <option key={x}>{x}</option>)}</select></label><label className="field"><span>{tr('notes')}</span><textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></label><div className="modal-actions"><button type="button" className="button button-secondary" onClick={close}>{tr('cancel')}</button><button className="button button-primary">{tr('saveSale')}</button></div></form></Modal> }
