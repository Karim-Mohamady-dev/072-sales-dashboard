import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, ArrowUp, Check, Globe, List, X } from '@phosphor-icons/react'
import { dicts, getList, getText, loadLang, saveLang, type Lang } from './i18n'

type Column = { name: string; deals: number; value: string }
type Deal = { name: string; owner: string; value: string; close: string; risk: string }
type Item = { title: string; text: string }
type Step = { title: string; text: string; photo: string; alt: string }
type Tier = { name: string; desc: string; priceMonthly: string; priceYearly: string; period: string; features: string[]; cta: string }
type Quote = { quote: string; name: string; role: string; avatar: string }
type Stat = { value: string; label: string }

const KEY = '072-lang'
const COOKIE = '072-cookie'

const riskTone: Record<string, string> = {
  'on track': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'at risk': 'bg-amber-50 text-amber-800 border-amber-200',
  slipping: 'bg-rose-50 text-rose-800 border-rose-200',
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => loadLang(KEY))
  const dict = dicts[lang]
  const t = (k: string) => getText(dict, k)
  const list = <T,>(k: string) => getList<T>(dict, k)
  const [menuOpen, setMenuOpen] = useState(false)
  const [yearly, setYearly] = useState(true)
  const [legal, setLegal] = useState<'' | 'privacy' | 'terms'>('')
  const [cookieOpen, setCookieOpen] = useState(() => { try { return !localStorage.getItem(COOKIE) } catch { return true } })
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    saveLang(KEY, lang)
  }, [lang])

  function submit(e: FormEvent) {
    e.preventDefault()
    const v = email.trim()
    if (!v) { setError(t('form.errorRequired')); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setError(t('form.errorEmail')); return }
    setError(''); setSent(true)
  }
  function closeCookie(c: string) { try { localStorage.setItem(COOKIE, c) } catch { /* ignore */ } setCookieOpen(false) }

  const columns = list<Column>('board.columns')
  const deals = list<Deal>('board.deals')
  const problems = list<Item>('problem.items')
  const features = list<Item>('features.items')
  const steps = list<Step>('steps.items')
  const stats = list<Stat>('stats.items')
  const quotes = list<Quote>('social.items')
  const tiers = list<Tier>('pricing.tiers')
  const faqs = list<{ q: string; a: string }>('faq.items')

  const nav = [
    { href: '#board', label: t('nav.product') },
    { href: '#features', label: t('nav.features') },
    { href: '#how', label: t('nav.how') },
    { href: '#pricing', label: t('nav.pricing') },
    { href: '#faq', label: t('nav.faq') },
  ]

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:bg-wine focus:px-4 focus:py-2 focus:text-white">{t('nav.skip')}</a>

      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center px-5 py-4">
          <a href="#top" className="flex items-baseline gap-2">
            <span className="font-serif text-2xl font-semibold tracking-tight text-wine">Quota</span>
            <span className="hidden text-[11px] uppercase tracking-[0.14em] text-muted sm:inline">forecasting</span>
          </a>
          <nav className="mx-auto hidden items-center gap-7 text-sm text-muted md:flex">
            {nav.map((n) => <a key={n.href} href={n.href} className="hover:text-ink">{n.label}</a>)}
          </nav>
          <div className="ms-auto flex items-center gap-3 md:ms-0">
            <button type="button" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="flex items-center gap-1.5 text-xs text-muted hover:text-ink">
              <Globe size={14} /> {t('nav.lang')}
            </button>
            <a href="#start" className="hidden bg-wine px-4 py-2 text-sm font-medium text-white hover:bg-wine/90 md:inline-block">{t('nav.cta')}</a>
            <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={t('nav.menu')} className="md:hidden">
              {menuOpen ? <X size={20} /> : <List size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="border-t border-line px-5 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm">
              {nav.map((n) => <a key={n.href} href={n.href} onClick={() => setMenuOpen(false)} className="text-muted">{n.label}</a>)}
              <a href="#start" onClick={() => setMenuOpen(false)} className="bg-wine px-4 py-2 text-center text-white">{t('nav.cta')}</a>
            </div>
          </div>
        )}
      </header>

      <main id="main">
        <section className="mx-auto max-w-6xl px-5 pt-14 pb-10 text-center lg:pt-20">
          <p className="eyebrow">{t('hero.eyebrow')}</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl leading-[1.05] font-semibold sm:text-5xl lg:text-6xl">{t('hero.title')}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{t('hero.subtitle')}</p>
          <form onSubmit={submit} className="mx-auto mt-8 flex max-w-xl flex-col gap-2 sm:flex-row" noValidate>
            <label className="sr-only" htmlFor="email-top">{t('form.label')}</label>
            <input id="email-top" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); setSent(false) }} placeholder={t('form.placeholder')}
              className="w-full border border-line bg-white px-4 py-3 text-sm placeholder:text-muted/70 focus:border-wine focus:outline-none" />
            <button type="submit" className="whitespace-nowrap bg-wine px-5 py-3 text-sm font-medium text-white">{t('form.button')}</button>
          </form>
          {error && <p className="mt-2 text-sm text-rose-700">{error}</p>}
          {sent && <p className="mt-2 text-sm text-emerald-700">{t('form.success')}</p>}
          <p className="mt-2 text-xs text-muted">{t('hero.proof')}</p>
        </section>

        <section className="relative mx-auto max-w-6xl px-5">
          <img src="/photos/hero-sales.jpg" alt={t('hero.photoAlt')} className="h-[280px] w-full object-cover sm:h-[380px]" loading="lazy" />
          <div className="relative mx-auto -mt-24 w-[92%] border border-line bg-white p-5 shadow-[0_20px_60px_-30px_rgba(29,26,23,0.5)] sm:w-[80%] lg:-mt-28">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
              <div>
                <p className="eyebrow">{t('board.label')}</p>
                <p className="mt-1 font-serif text-2xl font-semibold">{t('board.value')} <span className="text-sm font-normal text-muted">/ {t('board.target')}</span></p>
              </div>
              <div className="text-end">
                <p className="text-xs text-muted">{t('board.stage')}</p>
                <p className="font-serif text-xl text-emerald-700">{t('board.attainment')}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {columns.map((c) => (
                <div key={c.name} className="bg-paper2 p-3">
                  <p className="text-[11px] uppercase tracking-wide text-muted">{c.name}</p>
                  <p className="mt-1 text-sm font-medium">{c.value}</p>
                  <p className="text-[11px] text-muted">{c.deals}</p>
                </div>
              ))}
            </div>
            <ul className="mt-4 divide-y divide-line">
              {deals.map((d) => (
                <li key={d.name} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm">
                  <span className="font-medium">{d.name}</span>
                  <span className="text-xs text-muted">{d.owner}</span>
                  <span className="ms-auto font-medium">{d.value}</span>
                  <span className="text-xs text-muted">{d.close}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] ${riskTone[d.risk] ?? 'border-line text-muted'}`}>{d.risk}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[10px] text-muted">{t('board.updated')}</p>
          </div>
          <p className="mt-3 text-center text-xs text-muted">{t('hero.caption')}</p>
        </section>

        <section className="mx-auto mt-14 max-w-6xl px-5">
          <div className="rule flex flex-wrap items-center justify-center gap-x-10 gap-y-3 py-6">
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted">{t('hero.trust')}</span>
            {['Cobalt', 'Kaya Health', 'Northwind', 'Orbit Labs', 'Vantage', 'Lumen'].map((b) => <span key={b} className="font-serif text-lg text-ink/60">{b}</span>)}
          </div>
        </section>

        <section className="bg-paper2 py-16 lg:py-20">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="eyebrow">{t('problem.eyebrow')}</p>
              <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">{t('problem.title')}</h2>
              <p className="mt-4 text-muted">{t('problem.text')}</p>
              <img src="/photos/problem-desk.jpg" alt="" className="mt-6 h-48 w-full object-cover" loading="lazy" />
            </div>
            <ol className="space-y-6 lg:pt-12">
              {problems.map((p, i) => (
                <li key={p.title} className="rule pt-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-serif text-sm text-wine">0{i + 1}</span>
                    <h3 className="text-xl font-semibold">{p.title}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow">{t('features.eyebrow')}</p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">{t('features.title')}</h2>
          </div>
          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            {features.map((f) => (
              <div key={f.title} className="rule pt-5">
                <h3 className="text-xl font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="how" className="border-y border-line bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-5">
            <p className="eyebrow">{t('steps.eyebrow')}</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold sm:text-4xl">{t('steps.title')}</h2>
            <div className="mt-10 space-y-10">
              {steps.map((s, i) => (
                <div key={s.title} className={`grid items-center gap-6 md:grid-cols-2 ${i % 2 === 1 ? 'md:[&>figure]:order-2' : ''}`}>
                  <figure>
                    <img src={`/photos/${s.photo}`} alt={s.alt} className="h-56 w-full object-cover" loading="lazy" />
                  </figure>
                  <div>
                    <p className="font-serif text-sm text-wine">0{i + 1}</p>
                    <h3 className="mt-1 text-2xl font-semibold">{s.title}</h3>
                    <p className="mt-2 text-muted">{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-ink py-14 text-paper">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="font-serif text-4xl text-white">{s.value}</p>
                <p className="mt-1 text-sm text-paper/70">{s.label}</p>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-6 max-w-6xl px-5 text-[11px] text-paper/50">{t('stats.note')}</p>
        </section>

        <section id="board" className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
          <p className="eyebrow">{t('social.eyebrow')}</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold sm:text-4xl">{t('social.title')}</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {quotes.map((q) => (
              <figure key={q.name} className="rule pt-5">
                <blockquote className="font-serif text-xl leading-snug">“{q.quote}”</blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  <img src={`/photos/${q.avatar}`} alt="" className="size-11 rounded-full object-cover" loading="lazy" />
                  <div>
                    <p className="text-sm font-medium">{q.name}</p>
                    <p className="text-xs text-muted">{q.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="pricing" className="bg-paper2 py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-5">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-xl">
                <p className="eyebrow">{t('pricing.eyebrow')}</p>
                <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">{t('pricing.title')}</h2>
                <p className="mt-2 text-muted">{t('pricing.subtitle')}</p>
              </div>
              <div className="flex items-center gap-1 border border-line bg-white p-1 text-xs">
                <button type="button" onClick={() => setYearly(false)} className={`px-3 py-1.5 ${!yearly ? 'bg-ink text-white' : 'text-muted'}`}>{t('pricing.monthly')}</button>
                <button type="button" onClick={() => setYearly(true)} className={`px-3 py-1.5 ${yearly ? 'bg-ink text-white' : 'text-muted'}`}>{t('pricing.yearly')} · {t('pricing.yearlyNote')}</button>
              </div>
            </div>
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {tiers.map((tier, i) => (
                <div key={tier.name} className={`bg-white p-6 ${i === 1 ? 'ring-2 ring-wine' : 'border border-line'}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-semibold">{tier.name}</h3>
                    {i === 1 && <span className="rounded-full bg-wine px-2 py-0.5 text-[10px] text-white">{t('pricing.popular')}</span>}
                  </div>
                  <p className="mt-1 text-sm text-muted">{tier.desc}</p>
                  <p className="mt-5 font-serif text-3xl">{yearly ? tier.priceYearly : tier.priceMonthly}</p>
                  <p className="text-[11px] uppercase tracking-wide text-muted">{tier.period}</p>
                  <ul className="mt-5 space-y-2 text-sm">
                    {tier.features.map((f) => <li key={f} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-wine" />{f}</li>)}
                  </ul>
                  <a href="#start" className={`mt-6 block px-4 py-2.5 text-center text-sm font-medium ${i === 1 ? 'bg-wine text-white' : 'border border-ink/20 hover:border-wine'}`}>{tier.cta}</a>
                </div>
              ))}
            </div>
            <p className="mt-5 text-[11px] text-muted">{t('pricing.note')}</p>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className="eyebrow">{t('faq.eyebrow')}</p>
              <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">{t('faq.title')}</h2>
            </div>
            <div>
              {faqs.map((f) => (
                <details key={f.q} className="rule group py-4">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-lg font-medium">
                    {f.q}<span className="font-serif text-wine transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="start" className="relative overflow-hidden border-t border-line">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:py-20">
            <div>
              <h2 className="text-3xl font-semibold sm:text-4xl">{t('final.title')}</h2>
              <p className="mt-4 text-muted">{t('final.text')}</p>
              <form onSubmit={submit} className="mt-6 flex max-w-lg flex-col gap-2 sm:flex-row" noValidate>
                <label className="sr-only" htmlFor="email-final">{t('form.label')}</label>
                <input id="email-final" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); setSent(false) }} placeholder={t('form.placeholder')}
                  className="w-full border border-line bg-white px-4 py-3 text-sm placeholder:text-muted/70 focus:border-wine focus:outline-none" />
                <button type="submit" className="whitespace-nowrap bg-wine px-5 py-3 text-sm font-medium text-white">{t('final.cta')}</button>
              </form>
              {error && <p className="mt-2 text-sm text-rose-700">{error}</p>}
              {sent && <p className="mt-2 text-sm text-emerald-700">{t('form.success')}</p>}
              <p className="mt-2 text-xs text-muted">{t('final.note')}</p>
            </div>
            <img src="/photos/cta-team.jpg" alt={t('final.photoAlt')} className="h-72 w-full object-cover" loading="lazy" />
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-paper py-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <p className="font-serif text-2xl font-semibold text-wine">Quota</p>
            <p className="mt-2 max-w-sm text-sm text-muted">{t('footer.tagline')}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted">{t('footer.product')}</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><a href="#features" className="hover:text-wine">{t('nav.features')}</a></li>
              <li><a href="#pricing" className="hover:text-wine">{t('nav.pricing')}</a></li>
              <li><a href="#faq" className="hover:text-wine">{t('nav.faq')}</a></li>
            </ul>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted">{t('footer.company')}</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><button type="button" onClick={() => setLegal('privacy')} className="hover:text-wine">{t('footer.privacy')}</button></li>
              <li><button type="button" onClick={() => setLegal('terms')} className="hover:text-wine">{t('footer.terms')}</button></li>
              <li><a href="#top" className="inline-flex items-center gap-1 hover:text-wine"><ArrowUp size={13} />{t('misc.backTop')}</a></li>
            </ul>
          </div>
        </div>
        <p className="mx-auto mt-10 max-w-6xl border-t border-line px-5 pt-5 text-[11px] text-muted">© 2026 Quota · {t('footer.rights')} · {t('misc.demo')}</p>
      </footer>

      {legal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[80vh] w-full max-w-lg overflow-auto bg-white p-6">
            <div className="flex items-start justify-between">
              <h3 className="font-serif text-xl font-semibold">{legal === 'privacy' ? t('footer.privacy') : t('footer.terms')}</h3>
              <button type="button" onClick={() => setLegal('')} aria-label={t('nav.close')}><X size={18} /></button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">{legal === 'privacy' ? t('footer.privacyText') : t('footer.termsText')}</p>
          </div>
        </div>
      )}

      {cookieOpen && (
        <div className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-2xl flex-col gap-3 border border-line bg-white p-4 text-sm sm:flex-row sm:items-center">
          <p className="flex-1 text-muted">{t('cookie.text')}</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => closeCookie('accepted')} className="bg-wine px-4 py-2 text-xs font-medium text-white">{t('cookie.accept')}</button>
            <button type="button" onClick={() => closeCookie('declined')} className="border border-line px-4 py-2 text-xs text-muted">{t('cookie.decline')}</button>
          </div>
        </div>
      )}
      <span className="hidden"><ArrowRight size={1} /></span>
    </div>
  )
}
