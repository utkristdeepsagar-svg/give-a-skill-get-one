import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Calculator,
  Check,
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
import {
  LearningCompanion,
  SkillExchangeScene,
  type CompanionVariant,
} from './SkillSwapIllustrations.tsx';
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
  subtitle: string;
  mappedCategory: SkillCategory;
  searchHint?: string;
  icon: typeof Code2;
}

const EXPLORE_CATEGORIES: ExploreCategoryCard[] = [
  {
    name: 'Programming',
    subtitle: 'React, TypeScript, Git & debugging',
    mappedCategory: 'Coding',
    icon: Code2,
  },
  {
    name: 'Technology',
    subtitle: 'Systems, architecture & dev workflows',
    mappedCategory: 'Coding',
    searchHint: 'System',
    icon: Cpu,
  },
  {
    name: 'Design',
    subtitle: 'Figma, design systems & wireframing',
    mappedCategory: 'Design',
    icon: Palette,
  },
  {
    name: 'Languages',
    subtitle: 'Spanish, Japanese & daily fluency',
    mappedCategory: 'Languages',
    icon: Globe2,
  },
  {
    name: 'Music',
    subtitle: 'Guitar, rhythm & creative practice',
    mappedCategory: 'Music & Arts',
    icon: Music,
  },
  {
    name: 'Mathematics',
    subtitle: 'Algebra, data analysis & SQL',
    mappedCategory: 'Math & Data',
    icon: Calculator,
  },
  {
    name: 'Career',
    subtitle: 'Resumes, internships & interviews',
    mappedCategory: 'Career & Writing',
    icon: Briefcase,
  },
  {
    name: 'Communication',
    subtitle: 'Writing, storytelling & peer dialogue',
    mappedCategory: 'Career & Writing',
    searchHint: 'Writing',
    icon: MessageCircle,
  },
];

const HOW_IT_WORKS_STEPS: {
  number: string;
  title: string;
  description: string;
  variant: CompanionVariant;
}[] = [
  {
    number: '01',
    title: 'Discover',
    description: 'Find practical skills and fellow students who are ready to teach you, one focused session at a time.',
    variant: 'discover',
  },
  {
    number: '02',
    title: 'Exchange',
    description: 'Teach what you know to earn time credits, then choose an open slot that fits your schedule.',
    variant: 'exchange',
  },
  {
    number: '03',
    title: 'Grow',
    description: 'Spend your credits learning something new, leave useful feedback, and keep the exchange moving.',
    variant: 'grow',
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
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  const featuredOffers = useMemo(
    () =>
      state.offers
        .filter((offer) => getOpenSlotsForOffer(offer, now).length > 0)
        .slice(0, 3),
    [now, state.offers],
  );

  const totalOpenSlots = useMemo(
    () =>
      state.offers.reduce(
        (sum, offer) => sum + getOpenSlotsForOffer(offer, now).length,
        0,
      ),
    [now, state.offers],
  );

  const handleHeroPointerMove = (event: MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setPointerOffset({
      x: Math.round(((event.clientX - rect.left) / rect.width - 0.5) * 10),
      y: Math.round(((event.clientY - rect.top) / rect.height - 0.5) * 10),
    });
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="ss-futuristic ss-landing min-h-screen overflow-hidden bg-background text-foreground">
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--ss-bg) 88%, transparent)',
          borderColor: 'var(--ss-border)',
        }}
      >
        <div className="mx-auto flex h-[4.75rem] max-w-[76rem] items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
          <a href="#top" className="inline-flex items-center gap-3" aria-label="SkillSwap home">
            <span className="flex h-10 w-10 items-center justify-center rounded-[0.9rem] bg-ss-primary text-ss-on-primary shadow-sm">
              <Sparkles className="h-[1.1rem] w-[1.1rem]" />
            </span>
            <span>
              <span className="block text-[1.05rem] font-extrabold leading-none tracking-tight">SkillSwap</span>
              <span className="mt-1 block text-[0.65rem] font-semibold tracking-[0.08em] text-muted-foreground">
                LEARN. TEACH. GROW.
              </span>
            </span>
          </a>

          <nav aria-label="Landing navigation" className="hidden items-center gap-8 md:flex">
            <a href="#how-it-works" className="text-sm font-semibold text-muted-foreground transition hover:text-foreground">
              How It Works
            </a>
            <a href="#explore-skills" className="text-sm font-semibold text-muted-foreground transition hover:text-foreground">
              Explore Skills
            </a>
            <a href="#why-skillswap" className="text-sm font-semibold text-muted-foreground transition hover:text-foreground">
              Why SkillSwap
            </a>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <ThemeSwitcher theme={theme} onChange={onChangeTheme} />
            <button
              type="button"
              onClick={() => onEnterApp({ view: 'marketplace' })}
              className="rounded-full px-3.5 py-2 text-sm font-semibold transition hover:bg-accent"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onEnterApp({ view: 'marketplace' })}
              className="ss-button-primary"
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
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border bg-card"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t bg-card px-4 py-5 md:hidden">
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
                  className="rounded-xl px-3 py-3 text-sm font-semibold transition hover:bg-accent"
                >
                  {label}
                </a>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => onEnterApp({ view: 'marketplace' })}
                  className="ss-button-secondary"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => onEnterApp({ view: 'marketplace' })}
                  className="ss-button-primary"
                >
                  Get Started
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main>
        <section
          id="top"
          onMouseMove={handleHeroPointerMove}
          onMouseLeave={() => setPointerOffset({ x: 0, y: 0 })}
          className="ss-tech-hero relative isolate"
          style={{
            background:
              'radial-gradient(circle at 4% 12%, var(--ss-primary-soft) 0%, transparent 30%), radial-gradient(circle at 94% 82%, var(--ss-warm) 0%, transparent 26%)',
          }}
        >
          <TechAtmosphere />
          <div className="relative mx-auto grid max-w-[76rem] items-center gap-10 px-4 pb-12 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[0.93fr_1.07fr] lg:gap-8 lg:px-8 lg:pb-16 lg:pt-20">
            <div className="relative z-10 max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border bg-card/70 px-3.5 py-2 text-[0.7rem] font-bold tracking-[0.06em] text-muted-foreground shadow-xs backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-ss-success" />
                THE STUDENT SKILL EXCHANGE
              </div>

              <h1 className="mt-7 text-[2.75rem] font-extrabold leading-[1.03] tracking-[-0.055em] sm:text-[3.7rem] lg:text-[3.85rem]">
                Learn Something New.
                <span className="ss-future-title font-display mt-2 block font-semibold leading-[1.08] tracking-[-0.045em] text-ss-primary">
                  Teach Something You Love.
                </span>
              </h1>

              <p className="mt-6 max-w-[34rem] text-base leading-7 text-muted-foreground sm:text-[1.05rem]">
                Your skills have value. Share what you know, learn what you love, and grow together through a community-powered skill exchange.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onEnterApp({ view: 'marketplace' })}
                  className="ss-button-primary px-6"
                >
                  Explore Skills
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <a href="#how-it-works" className="ss-button-secondary px-6">
                  How It Works
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>

              <div className="mt-9 flex items-center gap-4">
                <div className="flex -space-x-2" aria-hidden="true">
                  {state.members.slice(0, 4).map((member) => (
                    <span
                      key={member.id}
                      className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-background text-[0.65rem] font-extrabold text-ss-on-primary"
                      style={{ backgroundColor: member.avatarColor }}
                    >
                      {member.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}
                    </span>
                  ))}
                </div>
                <p className="text-xs font-medium leading-5 text-muted-foreground">
                  <strong className="block text-foreground">Made for curious students.</strong>
                  Start with 10 credits. No sign-in required.
                </p>
              </div>
            </div>

            <div className="ss-scene-shell relative mx-auto w-full max-w-[39rem] lg:max-w-none">
              <div
                className="relative transition-transform duration-300 ease-out"
                style={{ transform: `translate3d(${pointerOffset.x}px, ${pointerOffset.y}px, 0)` }}
              >
                <SkillExchangeScene />
              </div>
              <div className="absolute bottom-[6%] left-[2%] hidden -rotate-3 rounded-2xl border bg-card px-4 py-3 shadow-lg sm:block">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Coins className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[0.65rem] font-bold uppercase tracking-wider text-muted-foreground">Skill exchanged</p>
                    <p className="mt-0.5 text-sm font-extrabold">Teach. Earn. Learn.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-[76rem] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-3 border-y py-5 text-center sm:text-left">
              <div className="border-r px-2 sm:px-5">
                <strong className="block text-lg font-extrabold sm:text-xl">{state.offers.length}</strong>
                <span className="mt-1 block text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground sm:text-xs">Skills to explore</span>
              </div>
              <div className="border-r px-2 sm:px-5">
                <strong className="block text-lg font-extrabold sm:text-xl">{totalOpenSlots}</strong>
                <span className="mt-1 block text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground sm:text-xs">Open sessions</span>
              </div>
              <div className="px-2 sm:px-5">
                <strong className="block text-lg font-extrabold sm:text-xl">{state.members.length}</strong>
                <span className="mt-1 block text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground sm:text-xs">Demo peers</span>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-[76rem] px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="ss-reveal grid gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="ss-section-label">How it works</p>
              <h2 className="font-display mt-5 max-w-lg text-4xl font-semibold leading-[1.12] sm:text-5xl">
                One skill shared. Two people growing.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-muted-foreground sm:text-base lg:justify-self-end">
              SkillSwap turns what you already know into a way to learn what comes next. No complicated setup—just a simple exchange between students.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
            {HOW_IT_WORKS_STEPS.map((step, index) => (
              <article
                key={step.number}
                className={`ss-reveal ${index === 1 ? 'ss-reveal-delay-1' : index === 2 ? 'ss-reveal-delay-2' : ''}`}
              >
                <div className="overflow-hidden rounded-[1.75rem] border bg-card/60">
                  <LearningCompanion variant={step.variant} decorative />
                </div>
                <div className="px-1 pt-6">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-ss-primary">{step.number}</span>
                    <span className="h-px w-7 bg-border" />
                    <h3 className="text-xl font-extrabold">{step.title}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{step.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="explore-skills" className="border-y bg-card/45 py-20 sm:py-28">
          <div className="mx-auto max-w-[76rem] px-4 sm:px-6 lg:px-8">
            <div className="ss-reveal flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="ss-section-label">Explore skills</p>
                <h2 className="font-display mt-5 max-w-2xl text-4xl font-semibold leading-[1.12] sm:text-5xl">
                  What will you be curious about next?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onEnterApp({ view: 'marketplace' })}
                className="ss-button-secondary self-start sm:self-auto"
              >
                View all skills
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {EXPLORE_CATEGORIES.map((category, index) => {
                const Icon = category.icon;
                const matchingCount = state.offers.filter((offer) => {
                  if (offer.category !== category.mappedCategory) return false;
                  if (!category.searchHint) return true;
                  const query = category.searchHint.toLowerCase();
                  return offer.title.toLowerCase().includes(query) || offer.description.toLowerCase().includes(query);
                }).length;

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
                    className={`ss-reveal ss-card ss-card-interactive group rounded-[1.4rem] p-5 text-left ${index % 2 === 1 ? 'ss-reveal-delay-1' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground transition duration-300 group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </div>
                    <h3 className="mt-5 text-base font-extrabold">{category.name}</h3>
                    <p className="mt-1.5 min-h-10 text-xs leading-5 text-muted-foreground">{category.subtitle}</p>
                    <p className="mt-4 border-t pt-3 text-[0.7rem] font-bold text-muted-foreground">
                      {matchingCount} {matchingCount === 1 ? 'offer' : 'offers'} to explore
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="ss-reveal mt-16 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">Popular this week</p>
                <h3 className="mt-2 text-2xl font-extrabold">A good place to begin.</h3>
              </div>
              <span className="hidden text-xs font-semibold text-muted-foreground sm:block">Live offers from the marketplace</span>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {featuredOffers.map((offer) => {
                const mentor = getMemberById(state, offer.mentorId);
                const openSlots = getOpenSlotsForOffer(offer, now);
                const rating = getOfferRatingSummary(state, offer.id);
                return (
                  <button
                    key={offer.id}
                    type="button"
                    onClick={() => onEnterApp({ view: 'marketplace', search: offer.title })}
                    className="ss-card ss-card-interactive rounded-[1.6rem] p-6 text-left"
                  >
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="rounded-full bg-accent px-3 py-1 font-bold text-accent-foreground">{offer.category}</span>
                      <span className="inline-flex items-center gap-1 font-extrabold text-ss-star">
                        <Coins className="h-3.5 w-3.5" />
                        {offer.creditCost} credits
                      </span>
                    </div>
                    <h4 className="mt-5 min-h-12 text-lg font-extrabold leading-6">{offer.title}</h4>
                    <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-muted-foreground">{offer.description}</p>
                    <div className="mt-6 flex items-center justify-between gap-3 border-t pt-4">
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
          </div>
        </section>

        <section id="why-skillswap" className="mx-auto max-w-[76rem] px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-20">
            <div className="ss-reveal relative mx-auto w-full max-w-md lg:mx-0">
              <div className="rounded-[2rem] border bg-card/60 px-5 pt-5 shadow-xs">
                <LearningCompanion variant="teach" decorative />
              </div>
              <div className="absolute -bottom-5 -right-2 rounded-2xl border bg-card px-5 py-4 shadow-lg sm:-right-6">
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

        <section className="mx-auto max-w-[76rem] px-4 pb-20 sm:px-6 sm:pb-28 lg:px-8">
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

      <footer id="about" className="border-t bg-card/55">
        <div className="mx-auto max-w-[76rem] px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-[1.4fr_0.8fr_0.8fr]">
            <div>
              <a href="#top" className="inline-flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ss-primary text-ss-on-primary">
                  <Sparkles className="h-4 w-4" />
                </span>
                <span className="text-base font-extrabold">SkillSwap</span>
              </a>
              <p className="mt-4 max-w-sm text-xs leading-6 text-muted-foreground">
                A student peer-learning community where practical skills are exchanged with time credits, not traditional money payments.
              </p>
              <p className="mt-4 text-[0.7rem] font-semibold text-muted-foreground">Learn something new. Teach something you love.</p>
            </div>
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider">Explore</h2>
              <ul className="mt-4 space-y-3 text-xs font-medium text-muted-foreground">
                <li><a href="#how-it-works" className="transition hover:text-foreground">How It Works</a></li>
                <li><a href="#explore-skills" className="transition hover:text-foreground">Explore Skills</a></li>
                <li><a href="#why-skillswap" className="transition hover:text-foreground">Why SkillSwap</a></li>
                <li><button type="button" onClick={() => onEnterApp({ view: 'marketplace' })} className="transition hover:text-foreground">Student Workspace</button></li>
              </ul>
            </div>
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider">SkillSwap</h2>
              <ul className="mt-4 space-y-3 text-xs font-medium text-muted-foreground">
                <li><a href="#about" className="transition hover:text-foreground">About</a></li>
                <li><a href="#contact" className="transition hover:text-foreground">Contact</a></li>
                <li><button type="button" onClick={() => onEnterApp({ view: 'wallet' })} className="transition hover:text-foreground">Time-Credit Wallet</button></li>
                <li><button type="button" onClick={() => onEnterApp({ view: 'mentor' })} className="transition hover:text-foreground">Become a Mentor</button></li>
              </ul>
            </div>
          </div>
          <div id="contact" className="mt-10 flex flex-col justify-between gap-2 border-t pt-5 text-[0.7rem] text-muted-foreground sm:flex-row">
            <span>SkillSwap student demo · Your workspace saves automatically.</span>
            <span>Public contact details have not been added.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
