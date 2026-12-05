import { useMemo, useState } from 'react'
import { CircleHelp, Search, Server } from 'lucide-react'
import type { TranslationSet } from '../i18n/translations'

interface SupportPageProps {
  t: TranslationSet
}

type FaqCategory = 'all' | 'platform' | 'afk' | 'security'

export function SupportPage({ t }: SupportPageProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<FaqCategory>('all')

  const roadmap = [
    { id: 1, title: t.stage1Title, desc: t.stage1Desc, badge: t.stageDone, state: 'current' },
    { id: 2, title: t.stage2Title, desc: t.stage2Desc, badge: t.stageNext, state: 'next' },
    { id: 3, title: t.stage3Title, desc: t.stage3Desc, badge: t.stagePlanned, state: 'planned' },
    { id: 4, title: t.stage4Title, desc: t.stage4Desc, badge: t.stagePlanned, state: 'planned' },
    { id: 5, title: t.stage5Title, desc: t.stage5Desc, badge: t.stagePlanned, state: 'planned' },
  ]

  const faqs: Array<{ q: string; a: string; category: Exclude<FaqCategory, 'all'> }> = [
    { q: t.faq1Q, a: t.faq1A, category: 'platform' },
    { q: t.faq2Q, a: t.faq2A, category: 'afk' },
    { q: t.faq4Q, a: t.faq4A, category: 'platform' },
    { q: t.faq3Q, a: t.faq3A, category: 'security' },
    { q: t.faq5Q, a: t.faq5A, category: 'security' },
  ]

  const categories: Array<{ id: FaqCategory; label: string }> = [
    { id: 'all', label: t.faqCategoryAll },
    { id: 'platform', label: t.faqCategoryPlatform },
    { id: 'afk', label: t.faqCategoryAfk },
    { id: 'security', label: t.faqCategorySecurity },
  ]

  const filteredFaqs = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return faqs.filter((item) => {
      const matchesCat = category === 'all' || item.category === category
      const matchesText =
        !normalized ||
        item.q.toLowerCase().includes(normalized) ||
        item.a.toLowerCase().includes(normalized)
      return matchesCat && matchesText
    })
  }, [faqs, query, category])

  return (
    <>
      <section className="page-heading">
        <div>
          <span className="eyebrow">{t.supportEyebrow}</span>
          <h1>{t.supportTitle}</h1>
          <p>{t.supportSubtitle}</p>
        </div>
      </section>

      <div className="support-grid">
        <section className="section-card">
          <div className="section-title">
            <div>
              <h2>{t.faqTitle}</h2>
              <p>{t.faqEyebrow}</p>
            </div>
            <CircleHelp size={18} className="muted-icon" />
          </div>

          <div className="support-controls">
            <div className="search-field search-field-full">
              <Search size={16} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t.faqSearchPlaceholder}
                aria-label={t.faqSearchPlaceholder}
              />
            </div>

            <div className="filter-pills" role="group">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`filter-pill ${category === cat.id ? 'active' : ''}`}
                  onClick={() => setCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {filteredFaqs.length === 0 ? (
            <p className="muted-copy">{t.faqNoMatches}</p>
          ) : (
            <div className="faq-list">
              {filteredFaqs.map((item) => (
                <article key={item.q} className="faq-item">
                  <h3>{item.q}</h3>
                  <p>{item.a}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="section-card">
          <div className="section-title">
            <div>
              <h2>{t.roadmapTitle}</h2>
              <p>{t.roadmapEyebrow}</p>
            </div>
            <Server size={18} className="muted-icon" />
          </div>

          <div className="roadmap-list">
            {roadmap.map((stage) => (
              <div key={stage.id} className={`roadmap-item roadmap-${stage.state}`}>
                <div className="roadmap-head">
                  <strong>{stage.title}</strong>
                  <span className={`roadmap-badge roadmap-badge-${stage.state}`}>{stage.badge}</span>
                </div>
                <p>{stage.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
