import { useEffect, useMemo, useState } from 'react'
import { ChartLine, DownloadSimple, Globe, MagnifyingGlass } from '@phosphor-icons/react'
import { dicts, getText, loadLang, saveLang, type Lang } from './i18n'

type RangeKey = '7' | '30' | '90'
type Product = { id: number; nameEn: string; nameAr: string; categoryEn: string; categoryAr: string; price: number; orders: number; region: string }

const DAILY: Record<RangeKey, number[]> = {
  '7': [1240.37, 1583.91, 1421.58, 1874.26, 1692.83, 2148.49, 1983.12],
  '30': [1240.37, 1583.91, 1421.58, 1874.26, 1692.83, 2148.49, 1983.12, 1731.44, 2012.67, 1894.23, 2241.58, 1765.92, 1938.31, 2104.76, 1682.15, 1957.48, 2314.82, 2087.19, 1846.53, 2173.94, 1998.27, 2261.38, 1879.64, 2043.71, 2198.46, 1931.28, 2156.93, 2412.57, 2064.18, 2289.74],
  '90': Array.from({ length: 90 }, (_, i) => 1200 + ((i * 37) % 900) + (i % 7) * 41.37),
}
const PRODUCTS: Product[] = [
  { id: 1, nameEn: 'Ceramic pour over set', nameAr: 'طقم تقطير سيراميك', categoryEn: 'Kitchen', categoryAr: 'مطبخ', price: 42.73, orders: 214, region: 'Europe' },
  { id: 2, nameEn: 'Linen throw blanket', nameAr: 'بطانية كتان', categoryEn: 'Home', categoryAr: 'منزل', price: 67.49, orders: 187, region: 'North America' },
  { id: 3, nameEn: 'Leather desk mat', nameAr: 'حصيرة مكتب جلد', categoryEn: 'Office', categoryAr: 'مكتب', price: 38.91, orders: 163, region: 'Europe' },
  { id: 4, nameEn: 'Brass desk lamp', nameAr: 'مصباح مكتب نحاسي', categoryEn: 'Home', categoryAr: 'منزل', price: 89.17, orders: 142, region: 'Middle East' },
  { id: 5, nameEn: 'Wool scarf', nameAr: 'وشاح صوف', categoryEn: 'Apparel', categoryAr: 'ملابس', price: 29.63, orders: 128, region: 'North America' },
  { id: 6, nameEn: 'Glass water carafe', nameAr: 'إبريق ماء زجاجي', categoryEn: 'Kitchen', categoryAr: 'مطبخ', price: 24.58, orders: 117, region: 'Middle East' },
  { id: 7, nameEn: 'Canvas weekender bag', nameAr: 'حقيبة سفر قماشية', categoryEn: 'Apparel', categoryAr: 'ملابس', price: 74.29, orders: 96, region: 'Europe' },
]
const CHANNELS = [
  { id: 'organic', value: 38.4, color: '#7c3aed' },
  { id: 'paid', value: 27.9, color: '#2563eb' },
  { id: 'social', value: 16.2, color: '#0891b2' },
  { id: 'email', value: 11.3, color: '#059669' },
  { id: 'referral', value: 6.2, color: '#d97706' },
]
const REGIONS = ['Europe', 'North America', 'Middle East']

function money(n: number) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => loadLang('072-lang'))
  const dict = dicts[lang]
  const t = (k: string) => getText(dict, k)
  const [range, setRange] = useState<RangeKey>('30')
  const [region, setRegion] = useState('all')
  const [category, setCategory] = useState('all')
  const [q, setQ] = useState('')
  const [sortKey, setSortKey] = useState<'revenue' | 'orders'>('revenue')
  const [view, setView] = useState<'overview' | 'products' | 'reports'>('overview')
  const [loading, setLoading] = useState(false)

  useEffect(() => { saveLang('072-lang', lang); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr' }, [lang])
  useEffect(() => { setLoading(true); const id = setTimeout(() => setLoading(false), 400); return () => clearTimeout(id) }, [range, region])

  const data = DAILY[range]
  const revenue = data.reduce((s, v) => s + v, 0)
  const orders = Math.round(revenue / 61.37)
  const conversion = 3.27 + (range === '7' ? 0.18 : range === '90' ? -0.11 : 0)
  const growth = range === '7' ? 4.83 : range === '30' ? 8.17 : 12.46
  const bestIdx = data.indexOf(Math.max(...data))
  const max = Math.max(...data)
  const min = Math.min(...data)

  const points = useMemo(() => {
    const w = 720, h = 220, pad = 16
    return data.map((v, i) => {
      const px = pad + (i / Math.max(data.length - 1, 1)) * (w - pad * 2)
      const py = h - pad - ((v - min) / Math.max(max - min, 1)) * (h - pad * 2)
      return `${px},${py}`
    }).join(' ')
  }, [data, max, min])

  const filtered = useMemo(() => {
    const list = PRODUCTS.filter(p =>
      (region === 'all' || p.region === region) &&
      (category === 'all' || p.categoryEn === category) &&
      (!q.trim() || p.nameEn.toLowerCase().includes(q.toLowerCase()) || p.nameAr.includes(q.trim())))
    const rev = (p: Product) => p.price * p.orders
    return [...list].sort((a, b) => sortKey === 'revenue' ? rev(b) - rev(a) : b.orders - a.orders)
  }, [region, category, q, sortKey])
  const categories = [...new Set(PRODUCTS.map(p => p.categoryEn))]

  const exportCsv = () => {
    const rows = [['Product', 'Category', 'Region', 'Price', 'Orders', 'Revenue'].join(',')]
    filtered.forEach(p => rows.push([`"${p.nameEn}"`, p.categoryEn, p.region, p.price.toFixed(2), String(p.orders), (p.price * p.orders).toFixed(2)].join(',')))
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `sales-${range}days.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  const kpis = [
    { label: t('kpi.revenue'), value: money(revenue), delta: `+${growth.toFixed(2)}%` },
    { label: t('kpi.orders'), value: orders.toLocaleString('en-US'), delta: '+5.41%' },
    { label: t('kpi.conversion'), value: `${conversion.toFixed(2)}%`, delta: '+0.18%' },
    { label: t('kpi.growth'), value: `+${growth.toFixed(2)}%`, delta: lang === 'ar' ? 'مقارنة بالفترة السابقة' : 'vs previous period' },
  ]

  return (
    <div className="min-h-screen bg-[#f5f5f5]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <header className="sticky top-4 z-40 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e3e3e3] bg-white/90 px-4 py-2 shadow-sm backdrop-blur">
        <a href="#" className="flex items-center gap-2 font-semibold"><ChartLine size={22} className="text-[#7c3aed]" /><span className="title-2">{t('brand')}</span></a>
        <nav className="flex gap-2" aria-label="Main">
          {(['overview', 'products', 'reports'] as const).map(v => (
            <button key={v} onClick={() => setView(v)} aria-current={view === v ? 'page' : undefined} className={`button-sm motion-hover rounded-lg px-3 py-2 active:scale-[0.98] ${view === v ? 'bg-[#181818] text-white' : 'hover:bg-[#f5f5f5]'}`}>{t(`nav.${v}`)}</button>
          ))}
        </nav>
        <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="button-sm motion-hover flex items-center gap-2 rounded-lg border border-[#e3e3e3] px-3 py-2 hover:bg-[#f5f5f5] active:scale-[0.98]"><Globe size={16} /> {t('lang')}</button>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="heading-3">{t('topbar.title')}</h1>
            <p className="caption-2 mt-2 text-[#6b6b6b]">{t('demo')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="flex rounded-lg border border-[#e3e3e3] bg-white" role="group" aria-label={t('range.label')}>
              {(['7', '30', '90'] as RangeKey[]).map(r => (
                <button key={r} onClick={() => setRange(r)} aria-pressed={range === r} className={`button-sm motion-hover px-3 py-2 active:scale-[0.98] ${range === r ? 'bg-[#7c3aed] text-white rounded-lg' : ''}`}>{t(`range.${r}`)}</button>
              ))}
            </div>
            <select value={region} onChange={e => setRegion(e.target.value)} className="rounded-lg border border-[#e3e3e3] bg-white px-3 py-2 body-3" aria-label={t('regions.title')}>
              <option value="all">{t('regions.all')}</option>
              {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <button onClick={exportCsv} className="button-sm motion-hover flex items-center gap-2 rounded-lg bg-[#181818] px-3 py-2 text-white hover:bg-[#272727] active:scale-[0.98]"><DownloadSimple size={16} /> {t('export')}</button>
          </div>
        </div>

        {loading ? (
          <div className="mt-8 space-y-4" aria-label="Loading">
            <div className="h-24 animate-pulse rounded-2xl bg-white" />
            <div className="h-64 animate-pulse rounded-2xl bg-white" />
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {kpis.map(k => (
                <div key={k.label} className="rounded-2xl border border-[#e3e3e3] bg-white p-4">
                  <p className="caption-2 text-[#6b6b6b]">{k.label}</p>
                  <p className="heading-5 mt-2">{k.value}</p>
                  <p className="caption-4 mt-2 text-green-700">{k.delta}</p>
                </div>
              ))}
            </div>

            <section className="mt-8 rounded-2xl border border-[#e3e3e3] bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="title-2">{t('kpi.revenue')} · {t(`range.${range}`)}</h2>
                <p className="caption-2 text-[#6b6b6b]">{t('summary.bestDay')}: {lang === 'ar' ? `اليوم ${bestIdx + 1}` : `Day ${bestIdx + 1}`} · {money(data[bestIdx])}</p>
              </div>
              <svg viewBox="0 0 720 220" className="mt-4 w-full" role="img" aria-label={`${t('kpi.revenue')} chart`}>
                <polyline points={points} fill="none" stroke="#7c3aed" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
                {data.map((v, i) => {
                  const px = 16 + (i / Math.max(data.length - 1, 1)) * 688
                  const py = 220 - 16 - ((v - min) / Math.max(max - min, 1)) * 188
                  return <circle key={i} cx={px} cy={py} r={i === bestIdx ? 5 : 2.5} fill={i === bestIdx ? '#7c3aed' : '#c4b5fd'} />
                })}
              </svg>
              <div className="mt-4 flex items-end gap-1" role="img" aria-label="Daily revenue bars">
                {data.map((v, i) => (
                  <div key={i} className="flex-1 rounded-t bg-[#c4b5fd] hover:bg-[#7c3aed] motion-hover transition-colors duration-300" style={{ height: `${Math.max((v / max) * 80, 4)}px` }} title={money(v)} />
                ))}
              </div>
              <p className="caption-2 mt-4 text-[#6b6b6b]">{t('summary.bestDayHint')}</p>
            </section>

            <div className="mt-8 grid gap-8 lg:grid-cols-2">
              <section className="rounded-2xl border border-[#e3e3e3] bg-white p-4">
                <h2 className="title-2">{t('channels.title')}</h2>
                <ul className="mt-8 space-y-4">
                  {CHANNELS.map(c => (
                    <li key={c.id}>
                      <div className="flex justify-between body-5"><span>{t(`channels.${c.id}`)}</span><span>{c.value.toFixed(1)}%</span></div>
                      <div className="mt-2 h-2 rounded-full bg-[#f0f0f0]"><div className="h-2 rounded-full motion-base transition-all duration-500" style={{ width: `${c.value}%`, backgroundColor: c.color }} /></div>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-[#e3e3e3] bg-white p-4">
                <h2 className="title-2">{t('products.title')}</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  <label className="flex flex-1 items-center gap-2 rounded-lg border border-[#e3e3e3] px-3 py-2">
                    <MagnifyingGlass size={18} /><span className="sr-only">{t('products.search')}</span>
                    <input value={q} onChange={e => setQ(e.target.value)} placeholder={t('products.search')} className="w-full bg-transparent outline-none body-3" />
                  </label>
                  <select value={category} onChange={e => setCategory(e.target.value)} className="rounded-lg border border-[#e3e3e3] bg-white px-3 py-2 body-3" aria-label={t('products.category')}>
                    <option value="all">{t('products.category')}</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select value={sortKey} onChange={e => setSortKey(e.target.value as 'revenue' | 'orders')} className="rounded-lg border border-[#e3e3e3] bg-white px-3 py-2 body-3" aria-label={lang === 'ar' ? 'ترتيب حسب' : 'Sort by'}>
                    <option value="revenue">{t('products.revenue')}</option>
                    <option value="orders">{t('products.orders')}</option>
                  </select>
                </div>
                {filtered.length === 0 ? (
                  <p className="body-6 mt-8 rounded-lg bg-[#f5f5f5] p-8 text-center text-[#6b6b6b]">{t('products.empty')}</p>
                ) : (
                  <ul className="mt-4 space-y-4">
                    {filtered.map(p => (
                      <li key={p.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f0f0f0] pb-4 last:border-0 last:pb-0">
                        <div><p className="body-5">{lang === 'ar' ? p.nameAr : p.nameEn}</p><p className="caption-2 text-[#6b6b6b]">{lang === 'ar' ? p.categoryAr : p.categoryEn} · {p.region}</p></div>
                        <div className="text-end"><p className="body-5">{money(p.price * p.orders)}</p><p className="caption-2 text-[#6b6b6b]">{p.orders} {t('products.orders')}</p></div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        )}
      </main>
      <footer className="mx-auto max-w-6xl px-4 py-8">
        <p className="caption-2 text-[#6b6b6b]">{t('brand')} · {t('demo')} · <a href="#" className="hover:underline">{t('footer.privacy')}</a> · <a href="#" className="hover:underline">{t('footer.terms')}</a></p>
      </footer>
    </div>
  )
}
