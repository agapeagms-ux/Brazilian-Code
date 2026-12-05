import { CircleHelp, Server } from 'lucide-react'
import type { TranslationSet } from '../i18n/translations'

interface SupportPageProps {
  t: TranslationSet
}

export function SupportPage({ t }: SupportPageProps) {
  const roadmap = [
    { id: 1, title: t.stage1Title, desc: t.stage1Desc, badge: t.stageDone, state: 'current' },
    { id: 2, title: t.stage2Title, desc: t.stage2Desc, badge: t.stageNext, state: 'next' },
    { id: 3, title: t.stage3Title, desc: t.stage3Desc, badge: t.stagePlanned, state: 'planned' },
    { id: 4, title: t.stage4Title, desc: t.stage4Desc, badge: t.stagePlanned, state: 'planned' },
    { id: 5, title: t.stage5Title, desc: t.stage5Desc, badge: t.stagePlanned, state: 'planned' },
  ]

  const faqs = [
    { q: t.faq1Q, a: t.faq1A },
    { q: t.faq2Q, a: t.faq2A },
    { q: t.faq3Q, a: t.faq3A },
  ]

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

        <section className="section-card">
          <div className="section-title">
            <div>
              <h2>{t.faqTitle}</h2>
              <p>{t.faqEyebrow}</p>
            </div>
            <CircleHelp size={18} className="muted-icon" />
          </div>

          <div className="faq-list">
            {faqs.map((item) => (
              <article key={item.q} className="faq-item">
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
