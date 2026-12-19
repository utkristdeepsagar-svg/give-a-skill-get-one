import {
  Clock,
  Coins,
  Filter,
  Search,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  getMemberById,
  getOfferRatingSummary,
  getOpenSlotsForOffer,
  isOfferFullyBooked,
} from '@/engine/rules.ts';
import {
  MAX_ACTIVE_BOOKINGS,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  type Member,
  type SkillOffer,
  type SkillSwapState,
} from '@/engine/types.ts';
import { formatDateTime } from '@/utils/format.ts';
import { InlineRollNumber } from './InlineRollNumber.tsx';
import { LearningCompanion } from './SkillSwapIllustrations.tsx';

export interface MarketplaceFilters {
  category: string;
  search: string;
  level: string;
  duration: string;
  open: boolean;
  sort?: string | undefined;
}

interface MarketplaceViewProps {
  state: SkillSwapState;
  now: number;
  activeMember: Member;
  activeBalance: number;
  activeBookingsCount: number;
  filters: MarketplaceFilters;
  onUpdateFilters: (filters: Partial<MarketplaceFilters>) => void;
  onBookSlot: (offerId: string, slotId: string) => void;
  onUpdateRollNumber: (rollNumber: string) => Promise<{ ok: boolean }>;
  onNavigateWallet: () => void;
  onNavigateSessions: () => void;
}

export function MarketplaceView({
  state,
  now,
  activeMember,
  activeBalance,
  activeBookingsCount,
  filters,
  onUpdateFilters,
  onBookSlot,
  onUpdateRollNumber,
  onNavigateWallet,
  onNavigateSessions,
}: MarketplaceViewProps) {
  const search = filters.search;
  const categoryFilter = filters.category || 'All';
  const levelFilter = filters.level || 'All';
  const durationFilter = filters.duration || 'All';
  const hideFullyBooked = filters.open;
  const sortBy = filters.sort || 'newest';
  const setSortBy = (value: string) =>
    onUpdateFilters({ sort: value === 'newest' ? '' : value });
  const setSearch = (value: string) => onUpdateFilters({ search: value });
  const setCategoryFilter = (value: string) =>
    onUpdateFilters({ category: value });
  const setLevelFilter = (value: string) =>
    onUpdateFilters({ level: value });
  const setDurationFilter = (value: string) =>
    onUpdateFilters({ duration: value });
  const setHideFullyBooked = (value: boolean) =>
    onUpdateFilters({ open: value });
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>(
    {},
  );

  const filteredOffers = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = state.offers.filter((offer) => {
      if (categoryFilter !== 'All' && offer.category !== categoryFilter) {
        return false;
      }
      if (levelFilter !== 'All' && offer.level !== levelFilter) {
        return false;
      }
      if (
        durationFilter !== 'All' &&
        offer.durationMinutes !== Number(durationFilter)
      ) {
        return false;
      }
      if (hideFullyBooked && isOfferFullyBooked(offer, now)) {
        return false;
      }
      if (!query) return true;
      const mentor = getMemberById(state, offer.mentorId);
      return (
        offer.title.toLowerCase().includes(query) ||
        offer.description.toLowerCase().includes(query) ||
        offer.category.toLowerCase().includes(query) ||
        (mentor?.name.toLowerCase().includes(query) ?? false)
      );
    });

    const ratingValue = (offer: SkillOffer) =>
      getOfferRatingSummary(state, offer.id).average ?? -1;
    const soonestSlot = (offer: SkillOffer) => {
      const startTime = getOpenSlotsForOffer(offer, now)[0]?.startTime;
      return startTime ? Date.parse(startTime) : Number.MAX_SAFE_INTEGER;
    };
    const createdAt = (offer: SkillOffer) =>
      Date.parse(offer.createdAt ?? '') || 0;

    const sorted = [...filtered];
    switch (sortBy) {
      case 'credits-asc':
        sorted.sort((a, b) => a.creditCost - b.creditCost);
        break;
      case 'credits-desc':
        sorted.sort((a, b) => b.creditCost - a.creditCost);
        break;
      case 'rating':
        sorted.sort((a, b) => ratingValue(b) - ratingValue(a));
        break;
      case 'soonest':
        sorted.sort((a, b) => soonestSlot(a) - soonestSlot(b));
        break;
      case 'duration':
        sorted.sort((a, b) => a.durationMinutes - b.durationMinutes);
        break;
      default:
        sorted.sort((a, b) => createdAt(b) - createdAt(a));
    }
    return sorted;
  }, [
    categoryFilter,
    durationFilter,
    hideFullyBooked,
    levelFilter,
    now,
    search,
    sortBy,
    state,
  ]);

  const openOffersCount = useMemo(
    () => state.offers.filter((o) => !isOfferFullyBooked(o, now)).length,
    [now, state.offers],
  );

  const hasActiveFilters =
    search.trim() !== '' ||
    categoryFilter !== 'All' ||
    levelFilter !== 'All' ||
    durationFilter !== 'All' ||
    hideFullyBooked ||
    sortBy !== 'newest';

  const resetFilters = () => {
    onUpdateFilters({
      search: '',
      category: 'All',
      level: 'All',
      duration: 'All',
      open: false,
      sort: '',
    });
  };

  return (
    <div className="space-y-7">
      {/* Student Workspace Banner */}
      <section
        className="ss-workspace-banner rounded-[2rem] border p-6 sm:p-8"
        style={{
          background:
            'linear-gradient(135deg, var(--ss-surface-lavender) 0%, var(--ss-warm) 100%)',
          borderColor: 'var(--ss-border-strong)',
          boxShadow: 'var(--ss-shadow-sm)',
        }}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl space-y-3">
            <div
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--ss-surface)',
                color: 'var(--ss-primary-ink)',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Discover your next skill</span>
            </div>
            <h1 className="font-display text-3xl font-semibold sm:text-4xl">
              A little curiosity goes a long way.
            </h1>
            <p
              className="max-w-2xl text-sm leading-relaxed"
              style={{ color: 'var(--ss-text-muted)' }}
            >
              Active peer:{' '}
              <strong style={{ color: 'var(--ss-text)' }}>
                {activeMember.name}
              </strong>{' '}
              ({activeMember.department}, {activeMember.year}). Pick any open
              slot over the next 7 days—credits update automatically in your
              Wallet ledger.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            <InlineRollNumber
              rollNumber={activeMember.rollNumber}
              onSave={onUpdateRollNumber}
              variant="hero"
            />

            <button
              type="button"
              onClick={onNavigateWallet}
              className="ss-card ss-card-interactive rounded-2xl px-4 py-2.5 text-left"
            >
              <div
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--ss-amber)' }}
              >
                Wallet Balance
              </div>
              <div className="text-base font-bold">{activeBalance} credits</div>
            </button>

            <button
              type="button"
              onClick={onNavigateSessions}
              className="ss-card ss-card-interactive rounded-2xl px-4 py-2.5 text-left"
            >
              <div
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--ss-text-muted)' }}
              >
                Active Cap
              </div>
              <div className="text-base font-bold">
                {activeBookingsCount} / {MAX_ACTIVE_BOOKINGS} Booked
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="ss-card space-y-5 rounded-[1.75rem] p-5 sm:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--ss-text-muted)' }}
            />
            <input
              type="search"
              aria-label="Search skills, topics, or mentors"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search skills, topics, or mentors..."
              className="w-full rounded-full border py-3.5 pr-4 pl-10 text-sm"
              style={{
                backgroundColor: 'var(--ss-surface-muted)',
                borderColor: 'var(--ss-border)',
                color: 'var(--ss-text)',
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by level"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="rounded-full border px-3.5 py-2 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--ss-surface)',
                borderColor: 'var(--ss-border)',
                color: 'var(--ss-text)',
              }}
            >
              <option value="All">All Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by duration"
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value)}
              className="rounded-full border px-3.5 py-2 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--ss-surface)',
                borderColor: 'var(--ss-border)',
                color: 'var(--ss-text)',
              }}
            >
              <option value="All">30 &amp; 60 mins</option>
              <option value="30">30 mins</option>
              <option value="60">60 mins</option>
            </select>

            <select
              aria-label="Sort offers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-full border px-3.5 py-2 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--ss-surface)',
                borderColor: 'var(--ss-border)',
                color: 'var(--ss-text)',
              }}
            >
              <option value="newest">Sort: Newest</option>
              <option value="credits-asc">Credits: Low to High</option>
              <option value="credits-desc">Credits: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="soonest">Soonest Slot</option>
              <option value="duration">Shortest Session</option>
            </select>

            <label
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold select-none"
              style={{
                backgroundColor: 'var(--ss-surface-muted)',
                borderColor: 'var(--ss-border)',
                color: 'var(--ss-text)',
              }}
            >
              <input
                type="checkbox"
                checked={hideFullyBooked}
                onChange={(e) => setHideFullyBooked(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-ss-primary"
              />
              <span>Open slots only ({openOffersCount})</span>
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-full px-3 py-2 text-xs font-bold transition hover:opacity-80"
                style={{ color: 'var(--ss-primary)' }}
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="mr-1 inline-flex items-center gap-1 text-xs font-medium"
            style={{ color: 'var(--ss-text-muted)' }}
          >
            <Filter className="h-3.5 w-3.5" />
            Category:
          </span>
          {['All', ...SKILL_CATEGORIES].map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                aria-pressed={active}
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition"
                style={{
                  backgroundColor: active
                    ? 'var(--ss-primary)'
                    : 'var(--ss-surface-muted)',
                  color: active ? 'var(--ss-on-primary)' : 'var(--ss-text-muted)',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="text-lg font-extrabold">Skills from your peers</h2>
        <span className="text-xs font-semibold text-muted-foreground" role="status">{filteredOffers.length} offers to explore</span>
      </div>

      {/* Offer Grid */}
      {filteredOffers.length === 0 ? (
        <div
          className="rounded-3xl border border-dashed p-12 text-center"
          style={{
            backgroundColor: 'var(--ss-surface)',
            borderColor: 'var(--ss-border-strong)',
          }}
        >
          <LearningCompanion variant="discover" className="mx-auto mb-3 max-w-52" decorative />
          <p className="text-base font-bold">
            No skill offers match your current filters.
          </p>
          <p
            className="mt-1 text-sm"
            style={{ color: 'var(--ss-text-muted)' }}
          >
            Try clearing search keywords or switching category filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-full px-5 py-2.5 text-xs font-bold text-ss-on-primary"
            style={{ backgroundColor: 'var(--ss-primary)' }}
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredOffers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              state={state}
              now={now}
              activeMemberId={activeMember.id}
              selectedSlotId={selectedSlots[offer.id]}
              onSelectSlot={(slotId) =>
                setSelectedSlots((prev) => ({ ...prev, [offer.id]: slotId }))
              }
              onBookSlot={onBookSlot}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface OfferCardProps {
  offer: SkillOffer;
  state: SkillSwapState;
  now: number;
  activeMemberId: string;
  selectedSlotId?: string | undefined;
  onSelectSlot: (slotId: string) => void;
  onBookSlot: (offerId: string, slotId: string) => void;
}

function OfferCard({
  offer,
  state,
  now,
  activeMemberId,
  selectedSlotId,
  onSelectSlot,
  onBookSlot,
}: OfferCardProps) {
  const mentor = getMemberById(state, offer.mentorId);
  const openSlots = getOpenSlotsForOffer(offer, now);
  const fullyBooked = openSlots.length === 0;
  const isOwnOffer = offer.mentorId === activeMemberId;
  const rating = getOfferRatingSummary(state, offer.id);
  const activeSlotId =
    selectedSlotId && openSlots.some((s) => s.id === selectedSlotId)
      ? selectedSlotId
      : openSlots[0]?.id;

  return (
    <article
      className={`ss-card flex flex-col justify-between rounded-[1.75rem] p-6 ${
        fullyBooked ? 'opacity-90' : 'ss-card-interactive'
      }`}
    >
      <div>
        {/* Top badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: 'var(--ss-surface-muted)',
                color: 'var(--ss-text)',
              }}
            >
              {offer.category}
            </span>
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: 'var(--ss-primary-soft)',
                color: 'var(--ss-primary-ink)',
              }}
            >
              {offer.level}
            </span>
          </div>

          <span
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold"
            style={{
              backgroundColor: 'var(--ss-amber-soft)',
              color: 'var(--ss-amber)',
            }}
          >
            <Coins className="h-3.5 w-3.5" />
            {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
          </span>
        </div>

        {/* Title & Description */}
        <h2 className="mt-5 text-lg font-extrabold leading-6">
          {offer.title}
        </h2>
        <p
          className="mt-2 line-clamp-2 text-sm leading-6"
          style={{ color: 'var(--ss-text-muted)' }}
        >
          {offer.description}
        </p>

        {/* Mentor + Meta */}
        <div className="mt-5 grid gap-3 border-t pt-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-ss-on-primary"
              style={{ backgroundColor: mentor?.avatarColor ?? 'var(--ss-primary)' }}
            >
              {(mentor?.name ?? '?')
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-xs font-semibold">
                  {mentor?.name ?? 'Unknown Mentor'}
                </span>
                {isOwnOffer && (
                  <span
                    className="inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                    style={{
                      backgroundColor: 'var(--ss-primary-soft)',
                      color: 'var(--ss-primary-ink)',
                    }}
                  >
                    <UserCheck className="h-2.5 w-2.5" />
                    Yours
                  </span>
                )}
              </div>
              <div
                className="text-[11px]"
                style={{ color: 'var(--ss-text-muted)' }}
              >
                {mentor?.rollNumber}
              </div>
            </div>
          </div>

          <div
            className="flex items-center gap-3 text-xs"
            style={{ color: 'var(--ss-text-muted)' }}
          >
            <span className="inline-flex items-center gap-1 font-medium">
              <Clock className="h-3.5 w-3.5" />
              {offer.durationMinutes}m
            </span>
            <span
              className="inline-flex items-center gap-1 font-semibold"
              style={{ color: 'var(--ss-text)' }}
            >
              <Star className="h-3.5 w-3.5 fill-ss-star text-ss-star" />
              {rating.average !== null
                ? `${rating.average.toFixed(1)} (${rating.count})`
                : 'New'}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Slot Selection & Action */}
      <div className="mt-4 space-y-3 border-t pt-3.5">
        {fullyBooked ? (
          <div
            className="flex items-center justify-between rounded-2xl px-3.5 py-2.5"
            style={{
              backgroundColor: 'var(--ss-rose-soft)',
              color: 'var(--ss-rose)',
            }}
          >
            <span className="text-xs font-bold">Fully Booked</span>
            <span className="text-[11px] font-semibold">0 open slots</span>
          </div>
        ) : (
          <>
            <div>
              <div
                className="mb-1.5 flex items-center justify-between text-[11px] font-semibold"
                style={{ color: 'var(--ss-text-muted)' }}
              >
                <span>Choose Future Slot</span>
                <span style={{ color: 'var(--ss-emerald)' }}>
                  {openSlots.length} open
                </span>
              </div>

              {openSlots.length <= 3 ? (
                <div className="space-y-1.5">
                  {openSlots.map((slot) => {
                    const selected = slot.id === activeSlotId;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => onSelectSlot(slot.id)}
                        aria-pressed={selected}
                        className="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-medium transition"
                        style={{
                          backgroundColor: selected
                            ? 'var(--ss-primary-soft)'
                            : 'var(--ss-surface-muted)',
                          borderColor: selected
                            ? 'var(--ss-primary)'
                            : 'var(--ss-border)',
                          color: selected
                            ? 'var(--ss-primary-ink)'
                            : 'var(--ss-text)',
                        }}
                      >
                        <span>{formatDateTime(slot.startTime)}</span>
                        {selected && (
                          <span className="text-[10px] font-bold uppercase">
                            Selected
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <select
                  aria-label={`Select slot for ${offer.title}`}
                  value={activeSlotId ?? ''}
                  onChange={(e) => onSelectSlot(e.target.value)}
                  className="w-full rounded-xl border px-3 py-2 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--ss-surface-muted)',
                    borderColor: 'var(--ss-border)',
                    color: 'var(--ss-text)',
                  }}
                >
                  {openSlots.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {formatDateTime(slot.startTime)}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="button"
              onClick={() => activeSlotId && onBookSlot(offer.id, activeSlotId)}
              className="w-full rounded-full px-4 py-2.5 text-xs font-bold transition hover:opacity-95"
              style={
                isOwnOffer
                  ? {
                      backgroundColor: 'var(--ss-surface-muted)',
                      color: 'var(--ss-text-muted)',
                    }
                  : {
                      backgroundColor: 'var(--ss-primary)',
                      color: 'var(--ss-on-primary)',
                    }
              }
            >
              {isOwnOffer
                ? 'Your Offer (Cannot Book Own)'
                : `Book Slot (${offer.creditCost} ${offer.creditCost === 1 ? 'cr' : 'credits'})`}
            </button>
          </>
        )}
      </div>
    </article>
  );
}
