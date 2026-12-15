import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Calculator,
  Clock,
  Code2,
  Coins,
  Compass,
  Cpu,
  Globe2,
  Menu,
  MessageCircle,
  Music,
  Palette,
  RefreshCw,
  Sparkles,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState, type MouseEvent } from 'react';
import {
  getMemberById,
  getOfferRatingSummary,
  getOpenSlotsForOffer,
} from '@/engine/rules.ts';
import type { SkillCategory, SkillSwapState } from '@/engine/types.ts';
import { useScrollReveal } from '@/hooks/useScrollReveal.ts';
import type { SkillSwapTheme } from '@/hooks/useTheme.ts';
import { ThemeSwitcher } from './ThemeSwitcher.tsx';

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
  subtitle: string;
  mappedCategory: SkillCategory;
  searchHint?: string;
  icon: typeof Code2;
}

const EXPLORE_CATEGORIES: ExploreCategoryCard[] = [
  {
    name: 'Programming',
    subtitle: 'React, TypeScript, Rust, Git & debugging clinics',
    mappedCategory: 'Coding',
    icon: Code2,
  },
  {
    name: 'Technology',
    subtitle: 'System design, architecture walkthroughs & dev workflows',
    mappedCategory: 'Coding',
    searchHint: 'System',
    icon: Cpu,
  },
  {
    name: 'Design',
    subtitle: 'Figma auto-layout, design systems & UI wireframing',
    mappedCategory: 'Design',
    icon: Palette,
  },
  {
    name: 'Languages',
    subtitle: 'Conversational Spanish, Japanese kana & daily fluency',
    mappedCategory: 'Languages',
    icon: Globe2,
  },
  {
    name: 'Music',
    subtitle: 'Acoustic fingerpicking, rhythm & creative practice',
    mappedCategory: 'Music & Arts',
    icon: Music,
  },
  {
    name: 'Mathematics',
    subtitle: 'Linear algebra, Pandas data sprints & SQL tuning',
    mappedCategory: 'Math & Data',
    icon: Calculator,
  },
  {
    name: 'Career',
    subtitle: 'Resume critiques, internship framing & mock interviews',
    mappedCategory: 'Career & Writing',
    icon: Briefcase,
  },
  {
    name: 'Communication',
    subtitle: 'Technical storytelling, README craft & peer dialogue',
    mappedCategory: 'Career & Writing',
    searchHint: 'Writing',
    icon: MessageCircle,
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Discover',
    headline: 'Find a skill you want to learn.',
    detail:
      'Browse peer-led 30 or 60-minute sessions across coding, design, languages, music, mathematics, and career craft—with transparent credit costs and real student ratings.',
    badge: '14+ Live Peer Offers',
    icon: Compass,
  },
  {
    number: '02',
    title: 'Exchange',
    headline: 'Use time credits to book a session.',
    detail:
      'Every student begins with 10 time credits. Pick an open slot over the next 7 days, reserve instantly, and manage schedules with built-in conflict checks and fair cancellation refunds.',
    badge: '10 Starting Credits',
    icon: RefreshCw,
  },
  {
    number: '03',
    title: 'Grow',
    headline: 'Teach others and earn credits.',
    detail:
      'Publish your own skill offer on Mentor Desk, complete sessions with peers, earn 1–5 credits directly into your ledger wallet, and build lasting campus connections.',
    badge: '1–5 Credits / Session',
    icon: Sparkles,
  },
];

const WHY_PILLARS = [
  {
    title: 'Learn from fellow students.',
    description:
      'Get relatable, practical explanations from peers who just mastered the exact course, tool, or interview loop you are tackling.',
    icon: BookOpen,
  },
  {
    title: 'Earn credits by teaching.',
    description:
      'Turn what you already know—whether Rust, Figma, guitar, or calculus—into time credits that unlock every other skill on campus.',
    icon: Coins,
  },
  {
    title: 'Build meaningful connections.',
    description:
      'Every 1-on-1 session pairs learners and mentors across departments and years, sparking study partners and creative collaborations.',
    icon: Users,
  },
  {
    title: 'Develop practical skills.',
    description:
      'Focused 30 and 60-minute sessions prioritize hands-on debugging, portfolio feedback, and real conversation over passive lectures.',
    icon: Sparkles,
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
  const [activeStep, setActiveStep] = useState(0);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  const featuredOffers = useMemo(() => {
    return state.offers
      .filter((o) => getOpenSlotsForOffer(o, now).length > 0)
      .slice(0, 3);
  }, [now, state.offers]);

  const totalOpenSlots = useMemo(
    () =>
      state.offers.reduce(
        (sum, offer) => sum + getOpenSlotsForOffer(offer, now).length,
        0,
      ),
    [now, state.offers],
  );

  const handleHeroPointerMove = (e: MouseEvent<HTMLElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    setPointerOffset({
      x: Math.round(normX * 14),
      y: Math.round(normY * 14),
    });
  };

  const handleHeroPointerLeave = () => {
    setPointerOffset({ x: 0, y: 0 });
  };

  const heroCardOne = featuredOffers[0] ?? state.offers[0];
  const heroCardTwo = featuredOffers[1] ?? state.offers[1];

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: 'var(--ss-bg)', color: 'var(--ss-text)' }}
    >
      {/* A. NAVIGATION */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--ss-bg) 86%, transparent)',
          borderColor: 'var(--ss-border)',
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-left"
            aria-label="SkillSwap home"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl text-ss-on-primary shadow-xs"
              style={{ backgroundColor: 'var(--ss-primary)' }}
            >
              <Sparkles className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-base font-extrabold leading-none">
                SkillSwap
              </span>
              <span
                className="mt-0.5 block text-[11px] font-medium"
                style={{ color: 'var(--ss-text-muted)' }}
              >
                Time-Credit Commons
              </span>
            </span>
          </a>

          {/* Desktop Nav Links */}
          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-7 md:flex"
          >
            <a
              href="#how-it-works"
              className="text-sm font-medium transition hover:opacity-75"
              style={{ color: 'var(--ss-text-muted)' }}
            >
              How It Works
            </a>
            <a
              href="#explore-skills"
              className="text-sm font-medium transition hover:opacity-75"
              style={{ color: 'var(--ss-text-muted)' }}
            >
              Explore Skills
            </a>
            <a
              href="#why-skillswap"
              className="text-sm font-medium transition hover:opacity-75"
              style={{ color: 'var(--ss-text-muted)' }}
            >
              Why SkillSwap
            </a>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-2.5 md:flex">
            <ThemeSwitcher theme={theme} onChange={onChangeTheme} />

            <button
              type="button"
              onClick={() => onEnterApp({ view: 'marketplace' })}
              className="rounded-full px-3.5 py-2 text-sm font-semibold transition hover:opacity-80"
              style={{ color: 'var(--ss-text)' }}
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => onEnterApp({ view: 'marketplace' })}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-ss-on-primary shadow-xs transition hover:opacity-95"
              style={{ backgroundColor: 'var(--ss-primary)' }}
            >
              <span>Get Started</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeSwitcher theme={theme} onChange={onChangeTheme} />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: 'var(--ss-surface)',
                borderColor: 'var(--ss-border)',
              }}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="border-t px-4 py-4 md:hidden"
            style={{
              backgroundColor: 'var(--ss-surface)',
              borderColor: 'var(--ss-border)',
            }}
          >
            <div className="flex flex-col gap-3">
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold"
              >
                How It Works
              </a>
              <a
                href="#explore-skills"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold"
              >
                Explore Skills
              </a>
              <a
                href="#why-skillswap"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold"
              >
                Why SkillSwap
              </a>
              <div className="mt-1 flex gap-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => onEnterApp({ view: 'marketplace' })}
                  className="flex-1 rounded-full border px-4 py-2 text-sm font-semibold"
                  style={{ borderColor: 'var(--ss-border)' }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => onEnterApp({ view: 'marketplace' })}
                  className="flex-1 rounded-full px-4 py-2 text-sm font-semibold text-ss-on-primary"
                  style={{ backgroundColor: 'var(--ss-primary)' }}
                >
                  Get Started
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* B. HERO SECTION */}
      <section
        id="top"
        onMouseMove={handleHeroPointerMove}
        onMouseLeave={handleHeroPointerLeave}
        className="relative overflow-hidden border-b"
        style={{
          borderColor: 'var(--ss-border)',
          background:
            'radial-gradient(circle at 12% 18%, var(--ss-primary-soft) 0%, transparent 45%), radial-gradient(circle at 88% 22%, var(--ss-warm) 0%, transparent 42%), var(--ss-bg)',
        }}
      >
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
          {/* Editorial Copy */}
          <div className="space-y-6 lg:col-span-6">
            <div
              className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--ss-surface-lavender)',
                borderColor: 'var(--ss-border-strong)',
                color: 'var(--ss-primary-ink)',
              }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: 'var(--ss-primary)' }}
              />
              <span>
                {state.members.length} Demo Peers · {state.offers.length}{' '}
                Skill Offers · {totalOpenSlots} Open Slots
              </span>
            </div>

            <h1 className="font-display text-4xl font-semibold leading-[1.06] sm:text-5xl lg:text-[3.35rem]">
              Learn Something New.{' '}
              <span style={{ color: 'var(--ss-primary)' }}>
                Teach Something You Love.
              </span>
            </h1>

            <p
              className="max-w-xl text-base leading-relaxed sm:text-lg"
              style={{ color: 'var(--ss-text-muted)' }}
            >
              Exchange skills, share knowledge and grow together with students.
              No traditional money payments — just skills and time.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onEnterApp({ view: 'marketplace' })}
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-ss-on-primary shadow-sm transition hover:-translate-y-0.5"
                style={{ backgroundColor: 'var(--ss-primary)' }}
              >
                <span>Explore Skills</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-semibold transition hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'var(--ss-surface)',
                  borderColor: 'var(--ss-border-strong)',
                  color: 'var(--ss-text)',
                }}
              >
                <span>How It Works</span>
              </a>
            </div>

            <div
              className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium"
              style={{ color: 'var(--ss-text-muted)' }}
            >
              <span>Zero sign-in required</span>
              <span>•</span>
              <span>10 starting time credits</span>
              <span>•</span>
              <span>Automatic saved workspace</span>
            </div>
          </div>

          {/* Interactive Peer-Exchange Visual */}
          <div className="relative lg:col-span-6">
            <div
              className="relative mx-auto max-w-lg rounded-[2rem] border p-6 sm:p-8"
              style={{
                backgroundColor: 'var(--ss-surface)',
                borderColor: 'var(--ss-border)',
                boxShadow: 'var(--ss-shadow-md)',
                transform: `translate3d(${pointerOffset.x * 0.25}px, ${pointerOffset.y * 0.25}px, 0)`,
                transition: 'transform 220ms ease-out',
              }}
            >
              {/* Soft backdrop aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-8 -right-8 h-36 w-36 rounded-full blur-2xl"
                style={{
                  backgroundColor: 'var(--ss-primary-soft)',
                  opacity: 0.85,
                }}
              />

              {/* Custom SVG Student Knowledge Exchange Graphic */}
              <div className="relative mb-5 overflow-hidden rounded-2xl border p-4"
                style={{
                  backgroundColor: 'var(--ss-surface-lavender)',
                  borderColor: 'var(--ss-border-strong)',
                }}
              >
                <svg
                  viewBox="0 0 420 156"
                  role="img"
                  aria-label="Illustration of two students exchanging skills and time credits"
                  className="h-auto w-full"
                >
                  <defs>
                    <linearGradient id="ssLoopGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="var(--ss-primary)" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="var(--ss-amber)" stopOpacity="0.85" />
                    </linearGradient>
                  </defs>

                  {/* Exchange arc paths */}
                  <path
                    d="M 110 56 C 175 14, 245 14, 310 56"
                    fill="none"
                    stroke="url(#ssLoopGrad)"
                    strokeWidth="2.5"
                    strokeDasharray="6 5"
                  />
                  <path
                    d="M 310 100 C 245 142, 175 142, 110 100"
                    fill="none"
                    stroke="url(#ssLoopGrad)"
                    strokeWidth="2.5"
                  />

                  {/* Left Student Node */}
                  <circle cx="72" cy="78" r="34" fill="var(--ss-surface)" stroke="var(--ss-border-strong)" strokeWidth="2" />
                  <circle cx="72" cy="68" r="11" fill="var(--ss-primary)" opacity="0.9" />
                  <path d="M 54 96 C 54 84, 90 84, 90 96" fill="var(--ss-primary)" opacity="0.28" />
                  <text x="72" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ss-text)">
                    Peer Mentor
                  </text>

                  {/* Center Time-Credit Coin */}
                  <circle cx="210" cy="78" r="24" fill="var(--ss-surface)" stroke="var(--ss-border-strong)" strokeWidth="2" />
                  <circle cx="210" cy="78" r="17" fill="var(--ss-amber-soft)" />
                  <text x="210" y="82" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--ss-amber)">
                    1–5 cr
                  </text>

                  {/* Right Student Node */}
                  <circle cx="348" cy="78" r="34" fill="var(--ss-surface)" stroke="var(--ss-border-strong)" strokeWidth="2" />
                  <circle cx="348" cy="68" r="11" fill="var(--ss-emerald)" opacity="0.9" />
                  <path d="M 330 96 C 330 84, 366 84, 366 96" fill="var(--ss-emerald)" opacity="0.28" />
                  <text x="348" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ss-text)">
                    Peer Learner
                  </text>
                </svg>
              </div>

              {/* Live floating exchange cards from actual Marketplace data */}
              <div className="grid gap-3 sm:grid-cols-2">
                {heroCardOne && (
                  <button
                    type="button"
                    onClick={() =>
                      onEnterApp({
                        view: 'marketplace',
                        category: heroCardOne.category,
                      })
                    }
                    className="ss-card ss-card-interactive ss-float rounded-2xl p-3.5 text-left"
                    style={{
                      transform: `translate3d(${pointerOffset.x * -0.35}px, ${pointerOffset.y * -0.35}px, 0)`,
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span
                        className="rounded-full px-2 py-0.5"
                        style={{
                          backgroundColor: 'var(--ss-primary-soft)',
                          color: 'var(--ss-primary-ink)',
                        }}
                      >
                        {heroCardOne.category}
                      </span>
                      <span style={{ color: 'var(--ss-amber)' }}>
                        {heroCardOne.creditCost} cr
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs font-bold leading-snug">
                      {heroCardOne.title}
                    </p>
                    <p
                      className="mt-1 text-[11px]"
                      style={{ color: 'var(--ss-text-muted)' }}
                    >
                      with{' '}
                      {getMemberById(state, heroCardOne.mentorId)?.name ??
                        'Student Mentor'}
                    </p>
                  </button>
                )}

                {heroCardTwo && (
                  <button
                    type="button"
                    onClick={() =>
                      onEnterApp({
                        view: 'marketplace',
                        category: heroCardTwo.category,
                      })
                    }
                    className="ss-card ss-card-interactive ss-float-alt rounded-2xl p-3.5 text-left"
                    style={{
                      transform: `translate3d(${pointerOffset.x * 0.45}px, ${pointerOffset.y * 0.45}px, 0)`,
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span
                        className="rounded-full px-2 py-0.5"
                        style={{
                          backgroundColor: 'var(--ss-emerald-soft)',
                          color: 'var(--ss-emerald)',
                        }}
                      >
                        {heroCardTwo.durationMinutes} min
                      </span>
                      <span style={{ color: 'var(--ss-amber)' }}>
                        {heroCardTwo.creditCost} cr
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs font-bold leading-snug">
                      {heroCardTwo.title}
                    </p>
                    <p
                      className="mt-1 text-[11px]"
                      style={{ color: 'var(--ss-text-muted)' }}
                    >
                      {getOpenSlotsForOffer(heroCardTwo, now).length} open slots
                      this week
                    </p>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. HOW IT WORKS */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
        <div className="ss-reveal max-w-2xl space-y-3">
          <p
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: 'var(--ss-primary)' }}
          >
            How It Works
          </p>
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">
            Three quiet steps from curiosity to shared mastery.
          </h2>
          <p className="text-sm sm:text-base" style={{ color: 'var(--ss-text-muted)' }}>
            Select a step below to trace how every peer exchange flows through
            SkillSwap&apos;s time-credit ledger.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((step, index) => {
            const Icon = step.icon;
            const isSelected = activeStep === index;
            return (
              <button
                key={step.number}
                type="button"
                onClick={() => setActiveStep(index)}
                onMouseEnter={() => setActiveStep(index)}
                className={`ss-reveal ss-card ss-card-interactive flex flex-col justify-between rounded-3xl p-6 text-left ${
                  index === 1
                    ? 'ss-reveal-delay-1'
                    : index === 2
                      ? 'ss-reveal-delay-2'
                      : ''
                }`}
                style={{
                  backgroundColor: isSelected
                    ? 'var(--ss-surface-lavender)'
                    : 'var(--ss-surface)',
                  borderColor: isSelected
                    ? 'var(--ss-primary)'
                    : 'var(--ss-border)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="font-mono text-xs font-bold"
                      style={{ color: 'var(--ss-primary)' }}
                    >
                      STEP {step.number}
                    </span>
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-2xl"
                      style={{
                        backgroundColor: 'var(--ss-primary-soft)',
                        color: 'var(--ss-primary-ink)',
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-extrabold">{step.title}</h3>
                  <p className="mt-1 text-sm font-semibold">{step.headline}</p>
                  <p
                    className="mt-3 text-sm leading-relaxed"
                    style={{ color: 'var(--ss-text-muted)' }}
                  >
                    {step.detail}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t pt-4">
                  <span
                    className="rounded-full px-3 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--ss-surface)',
                      color: 'var(--ss-primary-ink)',
                    }}
                  >
                    {step.badge}
                  </span>
                  <span
                    className="text-xs font-bold"
                    style={{ color: 'var(--ss-primary)' }}
                  >
                    {isSelected ? 'Active Step' : 'Preview →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* D. EXPLORE SKILLS */}
      <section
        id="explore-skills"
        className="border-y py-16 sm:py-22"
        style={{
          backgroundColor: 'var(--ss-surface-muted)',
          borderColor: 'var(--ss-border)',
        }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="ss-reveal flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-2.5">
              <p
                className="text-xs font-bold uppercase tracking-widest"
                style={{ color: 'var(--ss-primary)' }}
              >
                Explore Skills
              </p>
              <h2 className="font-display text-3xl font-semibold sm:text-4xl">
                Eight creative &amp; academic disciplines, taught peer-to-peer.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onEnterApp({ view: 'marketplace' })}
              className="inline-flex items-center gap-1.5 self-start rounded-full border px-4 py-2 text-xs font-bold transition hover:-translate-y-0.5 sm:self-auto"
              style={{
                backgroundColor: 'var(--ss-surface)',
                borderColor: 'var(--ss-border-strong)',
              }}
            >
              <span>Open Full Marketplace</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* 8 Categories */}
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EXPLORE_CATEGORIES.map((cat, idx) => {
              const Icon = cat.icon;
              const matchingCount = state.offers.filter((offer) => {
                if (offer.category !== cat.mappedCategory) return false;
                if (cat.searchHint) {
                  return (
                    offer.title
                      .toLowerCase()
                      .includes(cat.searchHint.toLowerCase()) ||
                    offer.description
                      .toLowerCase()
                      .includes(cat.searchHint.toLowerCase())
                  );
                }
                return true;
              }).length;

              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() =>
                    onEnterApp({
                      view: 'marketplace',
                      category: cat.mappedCategory,
                      search: cat.searchHint,
                    })
                  }
                  className={`ss-reveal ss-card ss-card-interactive group flex flex-col justify-between rounded-2xl p-5 text-left ${
                    idx % 2 === 1 ? 'ss-reveal-delay-1' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl transition group-hover:scale-105"
                        style={{
                          backgroundColor: 'var(--ss-primary-soft)',
                          color: 'var(--ss-primary-ink)',
                        }}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 opacity-50 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                        style={{ color: 'var(--ss-primary)' }}
                      />
                    </div>
                    <h3 className="mt-4 text-base font-bold">{cat.name}</h3>
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: 'var(--ss-text-muted)' }}
                    >
                      {cat.subtitle}
                    </p>
                  </div>

                  <div
                    className="mt-4 text-[11px] font-semibold"
                    style={{ color: 'var(--ss-primary-ink)' }}
                  >
                    {matchingCount}{' '}
                    {matchingCount === 1 ? 'active offer' : 'active offers'} →
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Marketplace Preview Strip */}
          <div className="ss-reveal mt-10 grid gap-4 md:grid-cols-3">
            {featuredOffers.map((offer) => {
              const mentor = getMemberById(state, offer.mentorId);
              const openSlots = getOpenSlotsForOffer(offer, now);
              const rating = getOfferRatingSummary(state, offer.id);
              return (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() =>
                    onEnterApp({
                      view: 'marketplace',
                      category: offer.category,
                    })
                  }
                  className="ss-card ss-card-interactive rounded-2xl p-5 text-left"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span
                      className="rounded-full px-2.5 py-0.5"
                      style={{
                        backgroundColor: 'var(--ss-surface-lavender)',
                        color: 'var(--ss-primary-ink)',
                      }}
                    >
                      {offer.category} · {offer.level}
                    </span>
                    <span style={{ color: 'var(--ss-amber)' }}>
                      {offer.creditCost} credits
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold leading-snug">
                    {offer.title}
                  </h3>
                  <p
                    className="mt-1.5 line-clamp-2 text-xs leading-relaxed"
                    style={{ color: 'var(--ss-text-muted)' }}
                  >
                    {offer.description}
                  </p>

                  <div
                    className="mt-4 flex items-center justify-between border-t pt-3 text-xs"
                    style={{ color: 'var(--ss-text-muted)' }}
                  >
                    <span className="font-semibold" style={{ color: 'var(--ss-text)' }}>
                      {mentor?.name}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {offer.durationMinutes}m
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Star className="h-3.5 w-3.5 fill-ss-star text-ss-star" />
                        {rating.average ? rating.average.toFixed(1) : 'New'}
                      </span>
                      <span
                        className="font-semibold"
                        style={{ color: 'var(--ss-emerald)' }}
                      >
                        {openSlots.length} open
                      </span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. WHY SKILLSWAP */}
      <section id="why-skillswap" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="ss-reveal space-y-4 lg:col-span-5">
            <p
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: 'var(--ss-primary)' }}
            >
              Why SkillSwap
            </p>
            <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
              Built for generous campus learning, not transactions.
            </h2>
            <p
              className="text-sm leading-relaxed sm:text-base"
              style={{ color: 'var(--ss-text-muted)' }}
            >
              Time credits keep every exchange fair and welcoming. Whether you
              are picking up your first chord progression or debugging TypeScript,
              every hour shared strengthens the whole student community.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onEnterApp({ view: 'mentor' })}
                className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'var(--ss-surface)',
                  borderColor: 'var(--ss-border-strong)',
                }}
              >
                <span>Visit Mentor Desk</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {WHY_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className={`ss-reveal ss-card rounded-3xl p-6 ${
                    idx % 2 === 1 ? 'ss-reveal-delay-1' : ''
                  }`}
                >
                  <span
                    className="inline-flex h-10 w-10 items-center justify-center rounded-2xl"
                    style={{
                      backgroundColor: 'var(--ss-primary-soft)',
                      color: 'var(--ss-primary-ink)',
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-extrabold">{pillar.title}</h3>
                  <p
                    className="mt-2 text-sm leading-relaxed"
                    style={{ color: 'var(--ss-text-muted)' }}
                  >
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. FINAL CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div
          className="ss-reveal rounded-[2.25rem] border px-6 py-12 text-center sm:px-12 sm:py-16"
          style={{
            background:
              'linear-gradient(135deg, var(--ss-surface-lavender) 0%, var(--ss-warm) 100%)',
            borderColor: 'var(--ss-border-strong)',
            boxShadow: 'var(--ss-shadow-md)',
          }}
        >
          <p
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: 'var(--ss-primary-ink)' }}
          >
            Ready To Exchange
          </p>
          <h2 className="font-display mx-auto mt-3 max-w-2xl text-3xl font-semibold sm:text-4xl">
            Your next skill starts with one exchange.
          </h2>
          <p
            className="mx-auto mt-3 max-w-xl text-sm sm:text-base"
            style={{ color: 'var(--ss-text-muted)' }}
          >
            Jump straight into the student workspace—switch demo peers, edit
            your Roll Number inline, book a slot, or host your own session.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onEnterApp({ view: 'marketplace' })}
              className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-ss-on-primary shadow-sm transition hover:-translate-y-0.5"
              style={{ backgroundColor: 'var(--ss-primary)' }}
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* G. FOOTER */}
      <footer
        className="border-t py-12"
        style={{
          backgroundColor: 'var(--ss-surface)',
          borderColor: 'var(--ss-border)',
        }}
      >
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="space-y-3 lg:col-span-2">
            <div className="inline-flex items-center gap-2">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-xl text-ss-on-primary"
                style={{ backgroundColor: 'var(--ss-primary)' }}
              >
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="text-base font-extrabold">SkillSwap</span>
            </div>
            <p
              className="max-w-sm text-xs leading-relaxed"
              style={{ color: 'var(--ss-text-muted)' }}
            >
              About: SkillSwap is a student peer skill exchange powered by a
              transparent 10-credit starting ledger and a saved demo workspace. No
              money, no paywalls—just shared learning.
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <h3 className="font-bold uppercase tracking-wider">Explore</h3>
            <ul className="space-y-2" style={{ color: 'var(--ss-text-muted)' }}>
              <li>
                <a href="#how-it-works" className="hover:underline">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#explore-skills" className="hover:underline">
                  Explore Skills
                </a>
              </li>
              <li>
                <a href="#why-skillswap" className="hover:underline">
                  Why SkillSwap
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onEnterApp({ view: 'marketplace' })}
                  className="hover:underline"
                >
                  Open Student App
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-xs">
            <h3 className="font-bold uppercase tracking-wider">
              Student Workspace &amp; Contact
            </h3>
            <ul className="space-y-2" style={{ color: 'var(--ss-text-muted)' }}>
              <li>
                <button
                  type="button"
                  onClick={() => onEnterApp({ view: 'wallet' })}
                  className="hover:underline"
                >
                  Time-Credit Wallet
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onEnterApp({ view: 'sessions' })}
                  className="hover:underline"
                >
                  My Sessions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onEnterApp({ view: 'mentor' })}
                  className="hover:underline"
                >
                  Mentor Desk
                </button>
              </li>
              <li>
                <a
                  href="mailto:hello@skillswap.campus"
                  className="hover:underline"
                >
                  Contact: hello@skillswap.campus
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
