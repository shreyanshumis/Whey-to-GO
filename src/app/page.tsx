import { Logo } from "@/components/brand/logo";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { BENEFITS, HOW_IT_WORKS_STEPS, PLAN_PREVIEWS, PROGRESS_METRICS } from "@/lib/constants";

function HeroSmartPanel() {
  return (
    <aside className="hero-smart-panel" aria-label="WTG daily workout preview">
      <div className="hero-smart-panel__topline">
        <span>Today</span>
        <span>18 min</span>
      </div>
      <div className="hero-smart-panel__stage">
        <div className="hero-smart-card hero-smart-card--primary">
          <p className="text-xs font-black uppercase tracking-[0.12em] text-[var(--muted)]">Recommended</p>
          <h2 className="mt-2 text-2xl font-black">Full Body Basics</h2>
          <div className="mt-4 h-3 bg-[var(--border)]">
            <span className="hero-smart-meter" />
          </div>
        </div>
        <div className="hero-smart-card hero-smart-card--mini hero-smart-card--streak">
          <span className="text-3xl font-black">+1</span>
          <span className="text-xs font-black uppercase tracking-[0.12em] text-[var(--muted)]">habit day</span>
        </div>
        <div className="hero-smart-card hero-smart-card--mini hero-smart-card--reset">
          <span className="text-xl font-black">7 min</span>
          <span className="text-xs font-black uppercase tracking-[0.12em] text-[var(--muted)]">low-energy reset</span>
        </div>
        <div className="hero-smart-toggle" aria-hidden="true">
          <span>Regular</span>
          <span>Gentle</span>
          <i />
        </div>
      </div>
      <p className="mt-6 max-w-md text-sm font-bold leading-6 text-[var(--muted)]">
        WTG keeps the next step obvious: one plan for normal days, one gentle option for tired days, and progress that still counts.
      </p>
    </aside>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="landing-with-art bg-[var(--page)] text-[var(--ink)]">
        <div className="relative z-10">
          <section id="get-started" className="px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
            <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.92fr_1.08fr]">
              <div className="max-w-4xl">
                <Badge>No equipment required to begin.</Badge>
                <p className="brand-wordmark mt-6" data-text="Whey-to-GO">
                  Whey-to-GO
                </p>
                <h1 className="mt-6 max-w-3xl text-5xl font-black leading-[0.98] tracking-normal sm:text-6xl lg:text-7xl">
                  Home workouts that fit real life.
                </h1>
                <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--muted)]">
                  For beginners who feel busy, unsure, or overwhelmed. WTG gives you one clear workout, safe guidance, and a low-pressure way to keep going.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button href="/sign-up">Start your first workout</Button>
                  <Button href="#plans" variant="secondary">
                    Explore plans
                  </Button>
                </div>
              </div>
              <HeroSmartPanel />
            </div>
          </section>

          <section className="px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <SectionHeading eyebrow="Benefits" title="Simple support for starting at home.">
                A focused app for deciding, moving, and returning tomorrow.
              </SectionHeading>
              <div className="benefit-scroll mt-8 grid gap-4 md:grid-cols-3">
                {BENEFITS.map((benefit) => (
                  <Card key={benefit.title} className="benefit-card">
                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--soft-lime)] text-xl font-black text-[var(--ink)]">
                      +
                    </div>
                    <h3 className="text-2xl font-black tracking-normal">{benefit.title}</h3>
                    <p className="mt-3 leading-7 text-[var(--muted)]">{benefit.description}</p>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          <section id="how-it-works" className="px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <SectionHeading eyebrow="How it works" title="Three steps, no confusion." />
              <div className="mt-8 grid gap-4 lg:grid-cols-3">
                {HOW_IT_WORKS_STEPS.map((step) => (
                  <Card key={step.step}>
                    <span className="text-sm font-black text-[var(--lime)]">{step.step}</span>
                    <h3 className="mt-4 text-2xl font-black">{step.title}</h3>
                    <p className="mt-3 leading-7 text-[var(--muted)]">{step.description}</p>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          <section id="plans" className="px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <SectionHeading eyebrow="Plans" title="Beginner programs with room to adjust." />
              <div className="mt-8 grid gap-4 lg:grid-cols-3">
                {PLAN_PREVIEWS.map((plan) => (
                  <Card key={plan.title} className="flex min-h-64 flex-col justify-between">
                    <div>
                      <Badge>{plan.meta}</Badge>
                      <h3 className="mt-5 text-3xl font-black">{plan.title}</h3>
                      <p className="mt-4 leading-7 text-[var(--muted)]">{plan.description}</p>
                    </div>
                    <Button href="/sign-up" variant="secondary" className="mt-8 w-full">
                      Preview plan
                    </Button>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          <section className="px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-7xl gap-6 rounded-[2rem] bg-[var(--logo-charcoal)] p-6 text-white sm:p-8 lg:grid-cols-[0.8fr_1.2fr] lg:p-10">
              <div className="max-w-xs">
                <Logo />
              </div>
              <div>
                <Badge className="border-white/10 bg-white/10 text-[var(--accessible-lime-text-on-dark)]">Low-energy mode</Badge>
                <h2 className="mt-5 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
                  Not every day has to be intense. Move for seven minutes instead.
                </h2>
                <p className="mt-5 max-w-2xl leading-7 text-white/75">
                  A short reset helps users keep the habit alive on tired, busy, or comeback days.
                </p>
              </div>
            </div>
          </section>

          <section id="progress" className="px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <SectionHeading eyebrow="Progress" title="Small wins are enough to continue." />
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {PROGRESS_METRICS.map((metric) => (
                  <Card key={metric.label} className="text-center">
                    <p className="text-4xl font-black">{metric.value}</p>
                    <p className="mt-2 text-sm font-bold text-[var(--muted)]">{metric.label}</p>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          <section className="px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl rounded-[2rem] border border-[var(--border)] bg-[var(--soft-lime)] p-6 text-center sm:p-8">
              <Badge>Beginner safety</Badge>
              <p className="mt-5 text-lg font-bold leading-8 text-[var(--ink)]">
                Stop if you feel sharp pain, dizziness, chest pain, or unusual shortness of breath. This website provides general fitness information, not medical
                advice.
              </p>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
