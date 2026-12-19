import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Code2,
  Coins,
  Compass,
  Dumbbell,
  Globe2,
  LayoutGrid,
  Menu,
  Music,
  Palette,
  Play,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  getMemberById,
  getOfferRatingSummary,
  getOpenSlotsForOffer,
} from '@/engine/rules.ts';
import type { SkillCategory, SkillSwapState } from '@/engine/types.ts';
import { useScrollReveal } from '@/hooks/useScrollReveal.ts';
import type { SkillSwapTheme } from '@/hooks/useTheme.ts';
import { LearningCompanion } from './SkillSwapIllustrations.tsx';
import { ThemeSwitcher } from './ThemeSwitcher.tsx';
import { TechAtmosphere } from './TechAtmosphere';

export interface AppLaunchOptions {
  view?: 'marketplace' | 'wallet' | 'sessions' | 'mentor' | undefined;
  category?: string | undefined;
  search?: string | undefined;
}

interface LandingPageProps {
  state: SkillSwapState;
  now: number;
  theme: SkillSwapTheme;
  onChangeTheme: (theme: SkillSwapTheme) => void;
  onEnterApp: (options?: AppLaunchOptions) => void;
}

interface ExploreCategoryCard {
  name: string;
  mappedCategory?: SkillCategory;
  searchHint?: string;
  icon: typeof Code2;
  tone: 'lavender' | 'cream' | 'blue' | 'lilac' | 'peach' | 'sky' | 'plain';
}

const EXPLORE_CATEGORIES: ExploreCategoryCard[] = [
  { name: 'Programming & Development', mappedCategory: 'Coding', icon: Code2, tone: 'lavender' },
  { name: 'Design & Creativity', mappedCategory: 'Design', icon: Palette, tone: 'cream' },
  { name: 'Business & Marketing', mappedCategory: 'Career & Writing', searchHint: 'Career', icon: TrendingUp, tone: 'blue' },
  { name: 'Languages', mappedCategory: 'Languages', icon: Globe2, tone: 'lilac' },
  { name: 'Health & Fitness', mappedCategory: 'Math & Data', searchHint: 'SQL', icon: Dumbbell, tone: 'peach' },
  { name: 'Music & Arts', mappedCategory: 'Music & Arts', icon: Music, tone: 'sky' },
  { name: 'More Categories', icon: LayoutGrid, tone: 'plain' },
];

const FEATURES = [
  { label: ['Join a Thriving', 'Community'], icon: Users },
  { label: ['Exchange Skills &', 'Earn Credits'], icon: Zap },
  { label: ['Secure & Trusted', 'Platform'], icon: ShieldCheck },
  { label: ['Grow Together'], icon: Rocket },
];

const HOW_IT_WORKS_STEPS: {
  number: string;
  title: string;
  description: string;
  icon: typeof Search;
}[] = [
  {
    number: '1',
    title: 'Discover',
    description: 'Browse skills or find what you want to learn.',
    icon: Search,
  },
  {
    number: '2',
    title: 'Exchange',
    description: 'Teach or learn through bookings and credits.',
    icon: CalendarDays,
  },
  {
    number: '3',
    title: 'Grow',
    description: 'Build new skills and expand your network.',
    icon: BarChart3,
  },
];

const WHY_PILLARS = [
  {
    title: 'Learn without traditional money payments.',
    description: 'Time credits keep the exchange simple, fair, and accessible.',
    icon: Coins,
  },
  {
    title: 'Earn credits by teaching.',
    description: 'Turn the skills you already have into new learning opportunities.',
    icon: Sparkles,
  },
  {
    title: 'Learn directly from fellow students.',
    description: 'Get relatable explanations from someone who recently learned it too.',
    icon: BookOpen,
  },
  {
    title: 'Build meaningful student connections.',
    description: 'Meet study partners and collaborators beyond your usual circle.',
    icon: Users,
  },
  {
    title: 'Exchange practical knowledge.',
    description: 'Spend focused time on real projects, portfolios, and conversations.',
    icon: Compass,
  },
];

export function LandingPage({
  state,
  now,
  theme,
  onChangeTheme,
  onEnterApp,
}: LandingPageProps) {
  useScrollReveal();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const featuredOffers = useMemo(
    () =>
      state.offers
        .filter((offer) => getOpenSlotsForOffer(offer, now).length > 0)
        .slice(0, 3),
    [now, state.offers],
  );

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="ss-futuristic ss-landing ss-landing-ref relative isolate min-h-screen overflow-hidden bg-background text-foreground">
      <TechAtmosphere rich />

      <header className="ss-ref-header absolute inset-x-0 top-0 z-40">
        <div className="relative mx-auto flex h-[90px] max-w-[1308px] items-center justify-between gap-4 px-5 sm:px-6">
          <a href="#top" className="inline-flex items-center gap-2.5" aria-label="SkillSwap home">
            <span className="ss-ref-logo-mark flex h-[46px] w-[46px] items-center justify-center">
              <Sparkles className="h-[1.25rem] w-[1.25rem]" />
            </span>
            <span>
              <span className="ss-ref-logo-title block text-[1.2rem] font-extrabold leading-none tracking-[-0.02em]">
                SkillSwap
              </span>
              <span className="ss-ref-logo-sub mt-1 block text-[0.6rem] font-bold leading-none tracking-[0.09em]">
                LEARN. TEACH. GROW.
              </span>
            </span>
          </a>

          <nav aria-label="Landing navigation" className="ss-ref-nav hidden items-center gap-9 lg:flex">
            <a href="#how-it-works" className="transition hover:text-[#6c3fd6]">
              How It Works
            </a>
            <a href="#explore-skills" className="transition hover:text-[#6c3fd6]">
              Explore Skills
            </a>
            <a href="#why-skillswap" className="transition hover:text-[#6c3fd6]">
              Why SkillSwap
            </a>
          </nav>

          <div className="hidden items-center gap-4 md:flex">
            <ThemeSwitcher theme={theme} onChange={onChangeTheme} />
            <button
              type="button"
              onClick={() => onEnterApp({ view: 'marketplace' })}
              className="ss-ref-signin text-[0.9rem] font-bold transition"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onEnterApp({ view: 'marketplace' })}
              className="ss-ref-cta-btn"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeSwitcher theme={theme} onChange={onChangeTheme} />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="ss-ref-logo-title inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/60"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="mx-4 rounded-2xl border border-white/70 bg-white/80 p-4 shadow-lg backdrop-blur-xl md:hidden">
            <nav aria-label="Mobile landing navigation" className="mx-auto flex max-w-lg flex-col gap-1">
              {[
                ['How It Works', '#how-it-works'],
                ['Explore Skills', '#explore-skills'],
                ['Why SkillSwap', '#why-skillswap'],
              ].map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  onClick={closeMobileMenu}
                  className="ss-ref-logo-title rounded-xl px-3 py-3 text-sm font-bold transition hover:bg-white/70"
                >
                  {label}
                </a>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-purple-200/60 pt-4">
                <button
                  type="button"
                  onClick={() => onEnterApp({ view: 'marketplace' })}
                  className="ss-ref-secondary-btn h-11 justify-center"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => onEnterApp({ view: 'marketplace' })}
                  className="ss-ref-cta-btn h-11 justify-center"
                >
                  Get Started
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="relative z-10">
        <section id="top" className="ss-ref-hero relative isolate">
          <div className="ss-ref-hero-art" aria-hidden="true">
            <img src="/landing/hero-students.png" alt="" width={870} height={430} />
          </div>

          <div className="relative mx-auto max-w-[1308px] px-5 pt-[96px] sm:px-6 lg:pt-[100px]">
            <div className="relative grid items-start gap-8 lg:grid-cols-[minmax(0,640px)_1fr]">
              <div className="relative z-10 max-w-[37rem]">
                <div className="ss-ref-badge inline-flex items-center gap-2 rounded-full px-4 py-[0.45rem]">
                  <span className="ss-ref-badge-dot h-[0.55rem] w-[0.55rem] rounded-full" />
                  <span className="text-[0.68rem] font-extrabold tracking-[0.09em]">
                    THE STUDENT SKILL EXCHANGE
                  </span>
                </div>

                <h1 className="ss-ref-headline mt-4 text-[2.7rem] font-extrabold leading-[0.94] tracking-[-0.045em] sm:text-[3.6rem] lg:text-[4.45rem]">
                  <span className="block">Learn</span>
                  <span className="block">Something New.</span>
                </h1>
                <p className="ss-ref-serif mt-1 text-[2.6rem] font-semibold leading-[1] tracking-[-0.02em] sm:text-[3.4rem] lg:text-[4.1rem]">
                  <span className="block">Teach Something</span>
                  <span className="block">You Love.</span>
                </p>

                <p className="ss-ref-copy mt-4 max-w-[28rem] text-[15.5px] leading-[1.5]">
                  Your skills have value. Share what you know, learn what you love, and grow
                  together through a community-powered skill exchange.
                </p>

                <div
                  className="ss-ref-roll mt-3 inline-flex items-center gap-2 rounded-full px-3.5 py-[0.35rem] text-[0.8rem] font-bold"
                  aria-label="Roll No: 2601030117"
                >
                  <span className="ss-ref-roll-label">Roll No:</span>
                  <span className="ss-ref-roll-value tabular-nums">2601030117</span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onEnterApp({ view: 'marketplace' })}
                    className="ss-ref-cta-btn ss-ref-cta-lg"
                  >
                    Explore Skills
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <a href="#how-it-works" className="ss-ref-secondary-btn ss-ref-cta-lg">
                    <Play className="h-[0.8rem] w-[0.8rem] fill-current" />
                    How It Works
                  </a>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-[34rem] lg:hidden">
                <img
                  src="/landing/hero-students.png"
                  alt="Two students sharing programming and creative skills across a laptop"
                  width={870}
                  height={430}
                  className="ss-ref-hero-img-mobile h-auto w-full"
                />
              </div>
            </div>

            <div className="ss-ref-features ss-reveal relative z-10 mt-6 grid grid-cols-2 rounded-[1.4rem] px-2 py-1 lg:mt-[1.1rem] lg:grid-cols-4 lg:rounded-[1.6rem]">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.label.join(' ')}
                    className={`ss-ref-feature flex items-center gap-4 px-4 py-4 sm:px-6 ${
                      index > 0 ? 'lg:border-l lg:border-white/70' : ''
                    } ${index % 2 === 1 ? 'border-l border-white/70 lg:border-l' : ''} ${
                      index > 1 ? 'border-t border-white/70 lg:border-t-0' : ''
                    }`}
                  >
                    <span className="ss-ref-feature-icon flex h-10 w-10 shrink-0 items-center justify-center">
                      <Icon className="h-[1.35rem] w-[1.35rem]" />
                    </span>
                    <span className="ss-ref-feature-label text-[0.82rem] font-bold leading-[1.25] sm:text-[0.9rem]">
                      {feature.label.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="relative mx-auto max-w-[1308px] px-5 pb-10 pt-5 sm:px-6">
          <div className="ss-reveal text-center">
            <div className="flex items-center justify-center gap-5">
              <span className="ss-ref-heading-line hidden h-px w-36 sm:block" />
              <h2 className="ss-ref-section-title text-[1.65rem] font-extrabold tracking-[-0.03em] sm:text-[1.9rem]">
                How It Works
              </h2>
              <span className="ss-ref-heading-line ss-ref-heading-line-right hidden h-px w-36 sm:block" />
            </div>
            <p className="ss-ref-section-sub mt-1 text-[0.82rem] font-semibold sm:text-[0.9rem]">
              A simple way to share what you know and learn what you need.
            </p>
          </div>

          <div className="mt-6 flex flex-col items-stretch gap-3 md:flex-row md:items-center md:gap-2 lg:gap-4">
            {HOW_IT_WORKS_STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.number} className="flex items-center gap-2 md:min-w-0 md:flex-1">
                  <article
                    className={`ss-ref-step-card ss-reveal flex flex-1 items-center gap-4 rounded-[1.25rem] px-4 py-4 sm:px-5 ${
                      index === 1 ? 'ss-reveal-delay-1' : index === 2 ? 'ss-reveal-delay-2' : ''
                    }`}
                  >
                    <span className="ss-ref-step-num flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[0.82rem] font-extrabold">
                      {step.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="ss-ref-step-title text-[1.02rem] font-extrabold tracking-[-0.02em]">
                        {step.title}
                      </h3>
                      <p className="ss-ref-step-copy mt-1 text-[0.72rem] font-medium leading-[1.45] sm:text-[0.78rem]">
                        {step.description}
                      </p>
                    </div>
                    <span className="ss-ref-step-icon flex h-12 w-12 shrink-0 items-center justify-center rounded-[0.95rem]">
                      <Icon className="h-[1.35rem] w-[1.35rem]" />
                    </span>
                  </article>
                  {index < HOW_IT_WORKS_STEPS.length - 1 && (
                    <ArrowRight
                      className="ss-ref-step-arrow hidden h-4 w-4 shrink-0 md:block"
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section id="explore-skills" className="ss-ref-explore relative pb-14 pt-6 sm:pb-20">
          <div className="mx-auto max-w-[1308px] px-5 sm:px-6">
            <div className="ss-reveal text-center">
              <div className="flex items-center justify-center gap-5">
                <span className="ss-ref-heading-line hidden h-px w-36 sm:block" />
                <h2 className="ss-ref-section-title text-[1.65rem] font-extrabold tracking-[-0.03em] sm:text-[1.9rem]">
                  Explore Skills
                </h2>
                <span className="ss-ref-heading-line ss-ref-heading-line-right hidden h-px w-36 sm:block" />
              </div>
              <p className="ss-ref-section-sub mt-1 text-[0.82rem] font-semibold sm:text-[0.9rem]">
                From coding to design, find the perfect skill to learn or teach.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
              {EXPLORE_CATEGORIES.map((category, index) => {
                const Icon = category.icon;
                return (
                  <button
                    key={category.name}
                    type="button"
                    onClick={() =>
                      onEnterApp({
                        view: 'marketplace',
                        category: category.mappedCategory,
                        search: category.searchHint,
                      })
                    }
                    className={`ss-reveal ss-ref-cat ss-ref-cat-${category.tone} group flex min-h-[7.4rem] flex-col items-center justify-center gap-2 rounded-[1.15rem] px-3 py-4 text-center ${
                      index % 2 === 1 ? 'ss-reveal-delay-1' : ''
                    }`}
                  >
                    <span className="ss-ref-cat-icon flex h-9 w-9 items-center justify-center">
                      <Icon className="h-[1.35rem] w-[1.35rem]" strokeWidth={2.1} />
                    </span>
                    <span className="ss-ref-cat-label flex items-center justify-center gap-1 text-[0.76rem] font-extrabold leading-[1.2]">
                      {category.name}
                      <ChevronRight
                        className="h-3 w-3 shrink-0 transition group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="relative mx-auto max-w-[1308px] px-5 pb-16 sm:px-6">
          <div className="ss-reveal flex items-end justify-between gap-4">
            <div>
              <p className="ss-ref-section-sub text-[0.7rem] font-bold uppercase tracking-[0.14em]">
                Popular this week
              </p>
              <h3 className="ss-ref-section-title mt-1.5 text-2xl font-extrabold">A good place to begin.</h3>
            </div>
            <span className="ss-ref-section-sub hidden text-xs font-semibold sm:block">
              Live offers from the marketplace
            </span>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {featuredOffers.map((offer) => {
              const mentor = getMemberById(state, offer.mentorId);
              const openSlots = getOpenSlotsForOffer(offer, now);
              const rating = getOfferRatingSummary(state, offer.id);
              return (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => onEnterApp({ view: 'marketplace', search: offer.title })}
                  className="ss-card ss-card-interactive rounded-[1.5rem] p-5 text-left"
                >
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="rounded-full bg-accent px-3 py-1 font-bold text-accent-foreground">{offer.category}</span>
                    <span className="inline-flex items-center gap-1 font-extrabold text-ss-star">
                      <Coins className="h-3.5 w-3.5" />
                      {offer.creditCost} credits
                    </span>
                  </div>
                  <h4 className="mt-4 min-h-12 text-lg font-extrabold leading-6">{offer.title}</h4>
                  <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-muted-foreground">{offer.description}</p>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t pt-4">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[0.65rem] font-extrabold text-ss-on-primary"
                        style={{ backgroundColor: mentor?.avatarColor ?? 'var(--ss-primary)' }}
                      >
                        {(mentor?.name ?? '?').split(' ').map((part) => part[0]).join('').slice(0, 2)}
                      </span>
                      <span className="truncate text-xs font-bold">{mentor?.name ?? 'Student mentor'}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-[0.7rem] font-semibold text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{offer.durationMinutes}m</span>
                      <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-ss-star text-ss-star" />{rating.average?.toFixed(1) ?? 'New'}</span>
                      <span className="text-ss-success">{openSlots.length} open</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section id="why-skillswap" className="relative mx-auto max-w-[1308px] px-5 pb-16 pt-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-20">
            <div className="ss-reveal relative mx-auto w-full max-w-md lg:mx-0">
              <div className="rounded-[2rem] border border-white/70 bg-white/50 px-5 pt-5 shadow-xs backdrop-blur">
                <LearningCompanion variant="teach" decorative />
              </div>
              <div className="absolute -bottom-5 -right-2 rounded-2xl border border-white/80 bg-white/85 px-5 py-4 shadow-lg sm:-right-6">
                <p className="text-[0.65rem] font-bold uppercase tracking-wider text-muted-foreground">Your knowledge matters</p>
                <p className="font-display mt-1 text-xl font-semibold">Everyone has something to teach.</p>
              </div>
            </div>

            <div>
              <p className="ss-section-label">Why SkillSwap</p>
              <h2 className="font-display mt-5 text-4xl font-semibold leading-[1.12] sm:text-5xl">
                A community built on generosity, not transactions.
              </h2>
              <div className="mt-8 divide-y">
                {WHY_PILLARS.map((pillar, index) => {
                  const Icon = pillar.icon;
                  return (
                    <div key={pillar.title} className={`ss-reveal flex gap-4 py-4 ${index === 0 ? 'pt-0' : ''}`}>
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="text-sm font-extrabold leading-6">{pillar.title}</h3>
                        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{pillar.description}</p>
                      </div>
                      <Check className="ml-auto mt-1 h-4 w-4 shrink-0 text-ss-success" aria-hidden="true" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="relative mx-auto max-w-[1308px] px-5 pb-16 sm:px-6 sm:pb-24">
          <div
            className="ss-reveal relative overflow-hidden rounded-[2rem] px-6 py-12 sm:px-12 sm:py-14"
            style={{ backgroundColor: 'var(--ss-cta-bg)', color: 'var(--ss-cta-text)' }}
          >
            <div className="relative z-10 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--ss-cta-muted)' }}>
                Your community is ready
              </p>
              <h2 className="font-display mt-4 text-4xl font-semibold leading-[1.12] sm:text-5xl">
                Your next skill starts with one exchange.
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-6" style={{ color: 'var(--ss-cta-muted)' }}>
                Bring your curiosity. Bring what you know. Discover how far a little shared knowledge can take you.
              </p>
              <button
                type="button"
                onClick={() => onEnterApp({ view: 'marketplace' })}
                className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-sm font-extrabold shadow-lg transition hover:-translate-y-0.5"
                style={{ backgroundColor: 'var(--ss-cta-button)', color: 'var(--ss-cta-button-text)' }}
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="pointer-events-none absolute -bottom-10 -right-4 hidden w-[21rem] opacity-95 lg:block" aria-hidden="true">
              <LearningCompanion variant="celebrate" decorative />
            </div>
            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-ss-cta-line" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-8 -top-12 h-56 w-56 rounded-full border border-ss-cta-line" aria-hidden="true" />
          </div>
        </section>
      </main>

      <footer id="about" className="ss-ref-footer relative z-10 border-t border-white/60">
        <div className="mx-auto max-w-[1308px] px-5 py-12 sm:px-6">
          <div className="grid gap-10 md:grid-cols-[1.4fr_0.8fr_0.8fr]">
            <div>
              <a href="#top" className="ss-ref-logo-title inline-flex items-center gap-2.5">
                <span className="ss-ref-logo-mark flex h-9 w-9 items-center justify-center">
                  <Sparkles className="h-4 w-4" />
                </span>
                <span className="text-base font-extrabold">SkillSwap</span>
              </a>
              <p className="ss-ref-copy mt-4 max-w-sm text-xs leading-6">
                A student peer-learning community where practical skills are exchanged with time credits, not traditional money payments.
              </p>
              <p className="ss-ref-logo-sub mt-4 text-[0.7rem] font-semibold">Learn something new. Teach something you love.</p>
            </div>
            <div>
              <h2 className="ss-ref-logo-title text-xs font-extrabold uppercase tracking-wider">Explore</h2>
              <ul className="ss-ref-copy mt-4 space-y-3 text-xs font-medium">
                <li><a href="#how-it-works" className="transition hover:text-[#6c3fd6]">How It Works</a></li>
                <li><a href="#explore-skills" className="transition hover:text-[#6c3fd6]">Explore Skills</a></li>
                <li><a href="#why-skillswap" className="transition hover:text-[#6c3fd6]">Why SkillSwap</a></li>
                <li><button type="button" onClick={() => onEnterApp({ view: 'marketplace' })} className="transition hover:text-[#6c3fd6]">Student Workspace</button></li>
              </ul>
            </div>
            <div>
              <h2 className="ss-ref-logo-title text-xs font-extrabold uppercase tracking-wider">SkillSwap</h2>
              <ul className="ss-ref-copy mt-4 space-y-3 text-xs font-medium">
                <li><a href="#about" className="transition hover:text-[#6c3fd6]">About</a></li>
                <li><a href="#contact" className="transition hover:text-[#6c3fd6]">Contact</a></li>
                <li><button type="button" onClick={() => onEnterApp({ view: 'wallet' })} className="transition hover:text-[#6c3fd6]">Time-Credit Wallet</button></li>
                <li><button type="button" onClick={() => onEnterApp({ view: 'mentor' })} className="transition hover:text-[#6c3fd6]">Become a Mentor</button></li>
              </ul>
            </div>
          </div>
          <div id="contact" className="ss-ref-section-sub mt-10 flex flex-col justify-between gap-2 border-t border-white/60 pt-5 text-[0.7rem] sm:flex-row">
            <span>SkillSwap student demo · Your workspace saves automatically.</span>
            <span>Public contact details have not been added.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
