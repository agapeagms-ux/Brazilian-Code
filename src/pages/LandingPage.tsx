import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Globe2,
  Layers,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react'
import { Brand } from '../components/Brand'
import { LanguageToggle } from '../components/LanguageToggle'
import type { TranslationSet } from '../i18n/translations'
import type { Language } from '../types/database'

interface LandingPageProps {
  language: Language
  onChangeLanguage: (language: Language) => void
  isAuthenticated: boolean
  isSupabaseConfigured: boolean
  onGoLogin: () => void
  onGoSignup: () => void
  onOpenDashboard: () => void
  t: TranslationSet
}

export function LandingPage({
  language,
  onChangeLanguage,
  isAuthenticated,
  isSupabaseConfigured,
  onGoLogin,
  onGoSignup,
  onOpenDashboard,
  t,
}: LandingPageProps) {
  const features = [
    { icon: Zap, title: t.landingFeat1Title, desc: t.landingFeat1Desc },
    { icon: Smartphone, title: t.landingFeat2Title, desc: t.landingFeat2Desc },
    { icon: ShieldCheck, title: t.landingFeat3Title, desc: t.landingFeat3Desc },
    { icon: Globe2, title: t.landingFeat4Title, desc: t.landingFeat4Desc },
  ]

  const steps = [
    { num: '01', title: t.landingStep1Title, desc: t.landingStep1Desc },
    { num: '02', title: t.landingStep2Title, desc: t.landingStep2Desc },
    { num: '03', title: t.landingStep3Title, desc: t.landingStep3Desc },
  ]

  function scrollToSection(sectionId: string) {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="landing-shell">
      <div className="landing-glow landing-glow-a" aria-hidden="true" />
      <div className="landing-glow landing-glow-b" aria-hidden="true" />

      <header className="landing-header">
        <div className="landing-container landing-header-inner">
          <Brand tagline={t.brandTagline} />

          <nav className="landing-nav" aria-label="Landing">
            <button type="button" onClick={() => scrollToSection('features')}>
              {t.landingNavFeatures}
            </button>
            <button type="button" onClick={() => scrollToSection('how-it-works')}>
              {t.landingNavHow}
            </button>
            <button type="button" onClick={() => scrollToSection('roadmap-preview')}>
              {t.landingNavRoadmap}
            </button>
          </nav>

          <div className="landing-header-actions">
            <LanguageToggle language={language} onChange={onChangeLanguage} ariaLabel={t.language} />
            {isAuthenticated ? (
              <button type="button" className="button button-primary" onClick={onOpenDashboard}>
                {t.landingCtaDashboard}
                <ArrowRight size={15} />
              </button>
            ) : isSupabaseConfigured ? (
              <>
                <button type="button" className="button button-ghost" onClick={onGoLogin}>
                  {t.login}
                </button>
                <button type="button" className="button button-primary" onClick={onGoSignup}>
                  {t.signup}
                </button>
              </>
            ) : (
              <button type="button" className="button button-primary" onClick={onOpenDashboard}>
                {t.landingCtaDemo}
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-container landing-hero-grid">
            <div className="landing-hero-copy">
              <span className="landing-pill">
                <Sparkles size={14} />
                {t.landingBadge}
              </span>
              <h1>{t.landingHeroTitle}</h1>
              <p>{t.landingHeroSubtitle}</p>

              <div className="landing-cta-row">
                {isAuthenticated ? (
                  <button
                    type="button"
                    className="button button-primary button-lg"
                    onClick={onOpenDashboard}
                  >
                    {t.landingCtaDashboard}
                    <ArrowRight size={17} />
                  </button>
                ) : isSupabaseConfigured ? (
                  <>
                    <button
                      type="button"
                      className="button button-primary button-lg"
                      onClick={onGoSignup}
                    >
                      {t.landingCtaPrimary}
                      <ArrowRight size={17} />
                    </button>
                    <button
                      type="button"
                      className="button button-ghost button-lg"
                      onClick={onGoLogin}
                    >
                      {t.landingCtaSecondary}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="button button-primary button-lg"
                    onClick={onOpenDashboard}
                  >
                    {t.landingCtaDemo}
                    <ArrowRight size={17} />
                  </button>
                )}
              </div>
            </div>

            <div className="landing-preview-card" aria-label={t.landingMockTitle}>
              <div className="landing-preview-head">
                <div>
                  <span className="eyebrow">{t.landingMockEyebrow}</span>
                  <strong>{t.landingMockTitle}</strong>
                </div>
                <span className="plan-badge plan-badge-accent">{t.landingMockTag}</span>
              </div>

              <div className="landing-preview-list">
                <div className="landing-preview-item">
                  <div className="device-symbol">
                    <Smartphone size={18} />
                  </div>
                  <div>
                    <strong>{t.landingMockRow1Title}</strong>
                    <small>{t.landingMockRow1Sub}</small>
                  </div>
                </div>
                <div className="landing-preview-item">
                  <div className="device-symbol">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <strong>{t.landingMockRow2Title}</strong>
                    <small>{t.landingMockRow2Sub}</small>
                  </div>
                </div>
                <div className="landing-preview-item">
                  <div className="device-symbol">
                    <Cloud size={18} />
                  </div>
                  <div>
                    <strong>{t.landingMockRow3Title}</strong>
                    <small>{t.landingMockRow3Sub}</small>
                  </div>
                </div>
              </div>

              <div className="security-foot">
                <CheckCircle2 size={14} />
                {t.securityFoot}
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="landing-section">
          <div className="landing-container">
            <div className="landing-section-head">
              <span className="eyebrow">{t.landingFeaturesEyebrow}</span>
              <h2>{t.landingFeaturesTitle}</h2>
              <p>{t.landingFeaturesSub}</p>
            </div>

            <div className="landing-features-grid">
              {features.map((feat) => {
                const Icon = feat.icon
                return (
                  <article key={feat.title} className="section-card landing-feature-card">
                    <div className="security-icon">
                      <Icon size={20} />
                    </div>
                    <h3>{feat.title}</h3>
                    <p>{feat.desc}</p>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="landing-section">
          <div className="landing-container">
            <div className="landing-section-head">
              <span className="eyebrow">{t.landingHowEyebrow}</span>
              <h2>{t.landingHowTitle}</h2>
            </div>

            <div className="landing-steps-grid">
              {steps.map((step) => (
                <article key={step.num} className="section-card landing-step-card">
                  <span className="landing-step-num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="roadmap-preview" className="landing-section">
          <div className="landing-container">
            <div className="landing-cta-banner">
              <div className="landing-cta-banner-copy">
                <span className="eyebrow">
                  <Layers size={13} /> {t.roadmapEyebrow}
                </span>
                <h2>{t.landingFinalTitle}</h2>
                <p>{t.landingFinalSub}</p>
              </div>
              <button
                type="button"
                className="button button-primary button-lg"
                onClick={
                  isAuthenticated || !isSupabaseConfigured ? onOpenDashboard : onGoSignup
                }
              >
                {isAuthenticated
                  ? t.landingCtaDashboard
                  : isSupabaseConfigured
                    ? t.landingCtaPrimary
                    : t.landingCtaDemo}
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <span>© {new Date().getFullYear()} Brazilian Cloud</span>
          <span>{t.footerNote}</span>
        </div>
      </footer>
    </div>
  )
}
