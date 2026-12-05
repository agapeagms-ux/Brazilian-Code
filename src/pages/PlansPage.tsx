import { CheckCircle2, Cpu, HardDrive, Info, Smartphone, Wifi } from 'lucide-react'
import type { TranslationSet } from '../i18n/translations'

interface PlansPageProps {
  t: TranslationSet
}

export function PlansPage({ t }: PlansPageProps) {
  const tiers = [
    {
      id: 'free',
      name: t.planFreeName,
      price: t.planFreePrice,
      description: t.planFreeDesc,
      badge: t.planBadgeSoon,
      highlighted: false,
      devices: '1',
      memory: '2 GB / 2 vCPU',
      storage: '16 GB',
      afk: t.planSpecAfkLimited,
      priority: t.plansStandard,
    },
    {
      id: 'starter',
      name: t.planStarterName,
      price: t.planStarterPrice,
      description: t.planStarterDesc,
      badge: t.planBadgeSoon,
      highlighted: false,
      devices: '1',
      memory: '4 GB / 4 vCPU',
      storage: '32 GB',
      afk: t.planSpecAfkVal,
      priority: t.plansStandard,
    },
    {
      id: 'gamer',
      name: t.planGamerName,
      price: t.planGamerPrice,
      description: t.planGamerDesc,
      badge: t.planBadgePopular,
      highlighted: true,
      devices: '1 – 2',
      memory: '6 GB / 4 vCPU',
      storage: '64 GB',
      afk: t.planSpecAfkVal,
      priority: t.plansHigh,
    },
    {
      id: 'pro',
      name: t.planProName,
      price: t.planProPrice,
      description: t.planProDesc,
      badge: t.planBadgeSoon,
      highlighted: false,
      devices: '5+',
      memory: '8 GB / 6 vCPU',
      storage: '128 GB',
      afk: t.planSpecAfkVal,
      priority: t.plansDedicated,
    },
  ]

  return (
    <>
      <section className="page-heading">
        <div>
          <span className="eyebrow">{t.plansEyebrow}</span>
          <h1>{t.plansTitle}</h1>
          <p>{t.plansSubtitle}</p>
        </div>
      </section>

      <div className="info-banner">
        <Info size={18} />
        <div>
          <strong>{t.plansNoticeTitle}</strong>
          <span>{t.plansNoticeText}</span>
        </div>
      </div>

      <section className="plans-grid">
        {tiers.map((tier) => (
          <article
            key={tier.id}
            className={`plan-card ${tier.highlighted ? 'plan-card-featured' : ''}`}
          >
            <div className="plan-card-head">
              <span className={`plan-badge ${tier.highlighted ? 'plan-badge-accent' : ''}`}>
                {tier.badge}
              </span>
              <h2>{tier.name}</h2>
              <div className="plan-price">{tier.price}</div>
              <p>{tier.description}</p>
            </div>

            <ul className="plan-specs">
              <li>
                <Smartphone size={15} />
                <span>
                  {t.planSpecDevices}: <strong>{tier.devices}</strong>
                </span>
              </li>
              <li>
                <Cpu size={15} />
                <span>
                  {t.planSpecMemory}: <strong>{tier.memory}</strong>
                </span>
              </li>
              <li>
                <HardDrive size={15} />
                <span>
                  {t.planSpecStorage}: <strong>{tier.storage}</strong>
                </span>
              </li>
              <li>
                <Wifi size={15} />
                <span>
                  {t.planSpecAfk}: <strong>{tier.afk}</strong>
                </span>
              </li>
            </ul>

            <button type="button" className="button button-ghost full" disabled>
              {t.planCtaDisabled}
            </button>
          </article>
        ))}
      </section>

      <section className="section-card plans-compare-card">
        <div className="section-title">
          <div>
            <h2>{t.plansCompareTitle}</h2>
            <p>{t.plansCompareEyebrow}</p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t.plansCompareFeature}</th>
                {tiers.map((tier) => (
                  <th key={tier.id}>{tier.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{t.planSpecDevices}</td>
                {tiers.map((tier) => (
                  <td key={tier.id}>
                    <strong>{tier.devices}</strong>
                  </td>
                ))}
              </tr>
              <tr>
                <td>{t.planSpecMemory}</td>
                {tiers.map((tier) => (
                  <td key={tier.id}>{tier.memory}</td>
                ))}
              </tr>
              <tr>
                <td>{t.planSpecStorage}</td>
                {tiers.map((tier) => (
                  <td key={tier.id}>{tier.storage}</td>
                ))}
              </tr>
              <tr>
                <td>{t.plansCompareWebAccess}</td>
                {tiers.map((tier) => (
                  <td key={tier.id}>
                    <span className="compare-check">
                      <CheckCircle2 size={14} /> {t.plansYes}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td>{t.plansCompareRls}</td>
                {tiers.map((tier) => (
                  <td key={tier.id}>
                    <span className="compare-check">
                      <CheckCircle2 size={14} /> {t.plansYes}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td>{t.plansComparePriority}</td>
                {tiers.map((tier) => (
                  <td key={tier.id}>{tier.priority}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
