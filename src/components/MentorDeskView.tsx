import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  GraduationCap,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  getMemberById,
  getOfferById,
  getOfferRatingSummary,
  getOpenSlotsForOffer,
} from '@/engine/rules.ts';
import {
  DURATION_OPTIONS,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  type Booking,
  type Member,
  type SessionDuration,
  type SkillCategory,
  type SkillLevel,
  type SkillOffer,
  type SkillSwapState,
} from '@/engine/types.ts';
import { LearningCompanion } from './SkillSwapIllustrations.tsx';
import {
  formatDateTime,
  formatRelativeTime,
  formatTimeRange,
  toLocalDateTimeInputValue,
} from '@/utils/format.ts';

interface MentorDeskViewProps {
  state: SkillSwapState;
  now: number;
  activeMember: Member;
  mentorOffers: SkillOffer[];
  mentorBookings: Booking[];
  onCreateOffer: (input: {
    title: string;
    description?: string;
    category: SkillCategory;
    level: SkillLevel;
    durationMinutes: SessionDuration;
    creditCost: number;
    slotStartTimes: string[];
  }) => Promise<{ ok: boolean }>;
  onAddSlots: (offerId: string, slotStartTimes: string[]) => Promise<{ ok: boolean }>;
  onCompleteBooking: (bookingId: string) => void;
}

export function MentorDeskView({
  state,
  now,
  activeMember,
  mentorOffers,
  mentorBookings,
  onCreateOffer,
  onAddSlots,
  onCompleteBooking,
}: MentorDeskViewProps) {
  const defaultTomorrow = new Date(now + 24 * 60 * 60 * 1000);
  defaultTomorrow.setMinutes(0, 0, 0);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Coding');
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [durationMinutes, setDurationMinutes] = useState<SessionDuration>(30);
  const [creditCost, setCreditCost] = useState<number>(2);
  const [slotInput, setSlotInput] = useState<string>(
    toLocalDateTimeInputValue(defaultTomorrow),
  );
  const [slotStartTimes, setSlotStartTimes] = useState<string[]>([]);
  const [formHint, setFormHint] = useState<string | null>(null);
  const [extraSlotDrafts, setExtraSlotDrafts] = useState<
    Record<string, string>
  >({});

  const addDraftSlot = (rawValue: string) => {
    setFormHint(null);
    const parsed = new Date(rawValue);
    if (!rawValue || Number.isNaN(parsed.getTime())) {
      setFormHint('Please pick a valid date and time for the slot.');
      return;
    }
    if (parsed.getTime() <= Date.now()) {
      setFormHint('Slot time must be in the future.');
      return;
    }
    const iso = parsed.toISOString();
    if (slotStartTimes.includes(iso)) {
      setFormHint('That time slot is already added.');
      return;
    }
    setSlotStartTimes((prev) =>
      [...prev, iso].sort(
        (a, b) => new Date(a).getTime() - new Date(b).getTime(),
      ),
    );
  };

  const addPresetDays = (daysAhead: number, hour: number) => {
    const d = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
    d.setHours(hour, 0, 0, 0);
    addDraftSlot(toLocalDateTimeInputValue(d));
  };

  const handlePublishOffer = async (e: FormEvent) => {
    e.preventDefault();
    setFormHint(null);
    const res = await onCreateOffer({
      title,
      description,
      category,
      level,
      durationMinutes,
      creditCost,
      slotStartTimes,
    });
    if (res.ok) {
      setTitle('');
      setDescription('');
      setSlotStartTimes([]);
    }
  };

  return (
    <div className="space-y-7">
      <section className="ss-workspace-banner relative overflow-hidden rounded-[2rem] border bg-card/65 p-6 shadow-sm sm:p-8">
        <div className="max-w-2xl md:pr-28">
          <p className="ss-section-label">Your mentor desk</p>
          <h1 className="font-display mt-5 text-3xl font-semibold sm:text-4xl">What you know can open a door for someone.</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Share a skill, welcome a learner, and earn credits for your next discovery.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <span className="rounded-full border bg-card px-4 py-2 text-xs font-bold">{mentorOffers.length} published offers</span>
            <span className="rounded-full border bg-card px-4 py-2 text-xs font-bold">{mentorBookings.filter((booking) => booking.status === 'Booked').length} booked sessions</span>
            <span className="rounded-full bg-accent px-4 py-2 text-xs font-bold text-accent-foreground">{mentorBookings.filter((booking) => booking.status === 'Completed').reduce((sum, booking) => sum + booking.creditCost, 0)} credits earned</span>
          </div>
        </div>
        <div className="pointer-events-none absolute -bottom-6 -right-4 hidden w-56 md:block" aria-hidden="true"><LearningCompanion variant="teach" decorative /></div>
      </section>
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Create Offer Form */}
        <section className="ss-card rounded-[1.75rem] p-6 sm:p-7 lg:col-span-5">
          <div className="flex items-center gap-2">
            <GraduationCap
              className="h-5 w-5"
              style={{ color: 'var(--ss-primary)' }}
            />
            <h2 className="text-xl font-extrabold">
              Publish a Skill Offer
            </h2>
          </div>
          <p
            className="mt-1 text-xs"
            style={{ color: 'var(--ss-text-muted)' }}
          >
            Mentoring as{' '}
            <strong style={{ color: 'var(--ss-text)' }}>
              {activeMember.name}
            </strong>
            . Add 1+ future slots (1–5 credits, 30 or 60 mins).
          </p>

          <form onSubmit={handlePublishOffer} className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-semibold"
              >
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Docker Compose for Full-Stack Apps"
                className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--ss-surface-muted)',
                  borderColor: 'var(--ss-border)',
                  color: 'var(--ss-text)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="offer-desc"
                className="block text-xs font-semibold"
              >
                Short Description
              </label>
              <textarea
                id="offer-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will the learner walk away with?"
                className="mt-1 w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--ss-surface-muted)',
                  borderColor: 'var(--ss-border)',
                  color: 'var(--ss-text)',
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-semibold"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                  className="mt-1 w-full rounded-xl border px-2.5 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--ss-surface)',
                    borderColor: 'var(--ss-border)',
                    color: 'var(--ss-text)',
                  }}
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="block text-xs font-semibold"
                >
                  Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="mt-1 w-full rounded-xl border px-2.5 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--ss-surface)',
                    borderColor: 'var(--ss-border)',
                    color: 'var(--ss-text)',
                  }}
                >
                  {SKILL_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="block text-xs font-semibold">Duration</span>
                <div className="mt-1 grid grid-cols-2 gap-1.5">
                  {DURATION_OPTIONS.map((dur) => (
                    <button
                      key={dur}
                      type="button"
                      onClick={() => setDurationMinutes(dur)}
                      className="rounded-xl border py-2 text-xs font-bold transition"
                      style={{
                        backgroundColor:
                          durationMinutes === dur
                            ? 'var(--ss-primary-soft)'
                            : 'var(--ss-surface)',
                        borderColor:
                          durationMinutes === dur
                            ? 'var(--ss-primary)'
                            : 'var(--ss-border)',
                        color:
                          durationMinutes === dur
                            ? 'var(--ss-primary-ink)'
                            : 'var(--ss-text-muted)',
                      }}
                    >
                      {dur} min
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="offer-credits"
                  className="block text-xs font-semibold"
                >
                  Credit Cost (1–5)
                </label>
                <select
                  id="offer-credits"
                  value={creditCost}
                  onChange={(e) => setCreditCost(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border px-2.5 py-2 text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--ss-surface)',
                    borderColor: 'var(--ss-border)',
                    color: 'var(--ss-amber)',
                  }}
                >
                  {[1, 2, 3, 4, 5].map((c) => (
                    <option key={c} value={c}>
                      {c} {c === 1 ? 'credit' : 'credits'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Future Slots Builder */}
            <div
              className="rounded-2xl border p-3.5"
              style={{ backgroundColor: 'var(--ss-surface-muted)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold">
                  Future Time Slots ({slotStartTimes.length})
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => addPresetDays(1, 10)}
                    className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--ss-surface)',
                      color: 'var(--ss-primary)',
                    }}
                  >
                    +Tomorrow 10am
                  </button>
                  <button
                    type="button"
                    onClick={() => addPresetDays(2, 16)}
                    className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--ss-surface)',
                      color: 'var(--ss-primary)',
                    }}
                  >
                    +2d 4pm
                  </button>
                </div>
              </div>

              <div className="mt-2 flex gap-2">
                <input
                  type="datetime-local"
                  aria-label="New slot start time"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  className="min-w-0 flex-1 rounded-xl border px-2.5 py-1.5 text-xs"
                  style={{
                    backgroundColor: 'var(--ss-surface)',
                    color: 'var(--ss-text)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => addDraftSlot(slotInput)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-ss-on-primary"
                  style={{ backgroundColor: 'var(--ss-primary)' }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Slot
                </button>
              </div>

              {formHint && (
                <p
                  className="mt-1.5 text-[11px] font-semibold"
                  style={{ color: 'var(--ss-rose)' }}
                >
                  {formHint}
                </p>
              )}

              {slotStartTimes.length > 0 && (
                <ul className="mt-2.5 space-y-1.5">
                  {slotStartTimes.map((iso) => (
                    <li
                      key={iso}
                      className="flex items-center justify-between rounded-xl border px-3 py-1.5 text-xs font-medium"
                      style={{ backgroundColor: 'var(--ss-surface)' }}
                    >
                      <span>{formatDateTime(iso)}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSlotStartTimes((prev) =>
                            prev.filter((s) => s !== iso),
                          )
                        }
                        aria-label={`Remove slot ${formatDateTime(iso)}`}
                        style={{ color: 'var(--ss-text-muted)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-full px-4 py-2.5 text-sm font-bold text-ss-on-primary shadow-xs transition hover:opacity-95"
              style={{ backgroundColor: 'var(--ss-primary)' }}
            >
              Publish Skill Offer
            </button>
          </form>
        </section>

        {/* Mentor Bookings Sorted by Start Time + My Offers */}
        <div className="space-y-6 lg:col-span-7">
          <section className="ss-card rounded-[1.75rem] p-6 sm:p-7">
            <div>
              <h2 className="text-lg font-extrabold">
                Bookings on My Offers ({mentorBookings.length})
              </h2>
              <p
                className="text-xs"
                style={{ color: 'var(--ss-text-muted)' }}
              >
                Sorted by start time. Mark &ldquo;Booked&rdquo; sessions
                Completed only after start time to earn credits.
              </p>
            </div>

            {mentorBookings.length === 0 ? (
              <div
                className="mt-4 rounded-2xl border border-dashed p-6 text-center text-xs"
                style={{
                  backgroundColor: 'var(--ss-surface-muted)',
                  color: 'var(--ss-text-muted)',
                }}
              >
                <LearningCompanion variant="teach" className="mx-auto mb-3 max-w-44" decorative />
                No learners have booked your offers yet.
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {mentorBookings.map((booking) => {
                  const offer = getOfferById(state, booking.offerId);
                  const learner = getMemberById(state, booking.learnerId);
                  const startMs = new Date(booking.startTime).getTime();
                  const hasStarted = now >= startMs;

                  return (
                    <div
                      key={booking.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
                      style={{ backgroundColor: 'var(--ss-surface-muted)' }}
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                            style={{
                              backgroundColor:
                                booking.status === 'Booked'
                                  ? 'var(--ss-primary-soft)'
                                  : booking.status === 'Completed'
                                    ? 'var(--ss-emerald-soft)'
                                    : 'var(--ss-rose-soft)',
                              color:
                                booking.status === 'Booked'
                                  ? 'var(--ss-primary-ink)'
                                  : booking.status === 'Completed'
                                    ? 'var(--ss-emerald)'
                                    : 'var(--ss-rose)',
                            }}
                          >
                            {booking.status}
                          </span>
                          <span
                            className="font-mono text-[11px] font-semibold"
                            style={{ color: 'var(--ss-text-muted)' }}
                          >
                            {booking.id}
                          </span>
                          <span
                            className="text-xs font-bold"
                            style={{ color: 'var(--ss-amber)' }}
                          >
                            +{booking.creditCost} cr
                          </span>
                        </div>

                        <p className="text-sm font-bold">
                          {offer?.title ?? booking.offerId}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: 'var(--ss-text-muted)' }}
                        >
                          Learner:{' '}
                          <strong style={{ color: 'var(--ss-text)' }}>
                            {learner?.name ?? booking.learnerId}
                          </strong>{' '}
                          ({learner?.rollNumber})
                        </p>
                        <p
                          className="inline-flex items-center gap-1 text-xs"
                          style={{ color: 'var(--ss-text-muted)' }}
                        >
                          <Clock className="h-3.5 w-3.5" />
                          {formatTimeRange(booking.startTime, booking.endTime)}{' '}
                          · {formatRelativeTime(booking.startTime, now)}
                        </p>
                      </div>

                      <div className="shrink-0">
                        {booking.status === 'Booked' && (
                          <div className="flex flex-col items-start gap-1 sm:items-end">
                            <button
                              type="button"
                              onClick={() => onCompleteBooking(booking.id)}
                              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition"
                              style={
                                hasStarted
                                  ? {
                                      backgroundColor: 'var(--ss-emerald)',
                                      borderColor: 'var(--ss-emerald)',
                                      color: 'var(--ss-on-primary)',
                                    }
                                  : {
                                      backgroundColor: 'var(--ss-surface)',
                                      borderColor: 'var(--ss-border)',
                                      color: 'var(--ss-text-muted)',
                                    }
                              }
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              <span>
                                Mark Completed (+{booking.creditCost} cr)
                              </span>
                            </button>
                            {!hasStarted && (
                              <span
                                className="text-[11px]"
                                style={{ color: 'var(--ss-amber)' }}
                              >
                                Available after start time
                              </span>
                            )}
                          </div>
                        )}
                        {booking.status === 'Completed' && (
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold"
                            style={{
                              backgroundColor: 'var(--ss-emerald-soft)',
                              color: 'var(--ss-emerald)',
                            }}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Earned +{booking.creditCost} cr
                          </span>
                        )}
                        {booking.status === 'Cancelled' && (
                          <span
                            className="inline-flex rounded-full px-3 py-1.5 text-xs font-semibold"
                            style={{
                              backgroundColor: 'var(--ss-surface)',
                              color: 'var(--ss-text-muted)',
                            }}
                          >
                            Cancelled
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="ss-card rounded-[1.75rem] p-6 sm:p-7">
            <h2 className="text-lg font-extrabold">
              My Published Offers ({mentorOffers.length})
            </h2>

            {mentorOffers.length === 0 ? (
              <p
                className="mt-3 text-xs"
                style={{ color: 'var(--ss-text-muted)' }}
              >
                You haven&apos;t published any skill offers yet. Use the form on
                the left to get started.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {mentorOffers.map((offer) => {
                  const openCount = getOpenSlotsForOffer(offer, now).length;
                  const rating = getOfferRatingSummary(state, offer.id);
                  const draftVal =
                    extraSlotDrafts[offer.id] ??
                    toLocalDateTimeInputValue(defaultTomorrow);

                  return (
                    <div
                      key={offer.id}
                      className="rounded-2xl border p-4"
                      style={{ backgroundColor: 'var(--ss-surface-muted)' }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                              style={{ backgroundColor: 'var(--ss-surface)' }}
                            >
                              {offer.category}
                            </span>
                            <span
                              className="text-xs font-semibold"
                              style={{ color: 'var(--ss-text-muted)' }}
                            >
                              {offer.level} · {offer.durationMinutes}m ·{' '}
                              {offer.creditCost} cr
                            </span>
                          </div>
                          <h3 className="mt-1 text-sm font-bold">
                            {offer.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-3 text-xs">
                          <span
                            className="rounded-full px-2.5 py-0.5 font-bold"
                            style={{
                              backgroundColor:
                                openCount === 0
                                  ? 'var(--ss-rose-soft)'
                                  : 'var(--ss-emerald-soft)',
                              color:
                                openCount === 0
                                  ? 'var(--ss-rose)'
                                  : 'var(--ss-emerald)',
                            }}
                          >
                            {openCount === 0
                              ? 'Fully Booked'
                              : `${openCount} open`}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Star className="h-3.5 w-3.5 fill-ss-star text-ss-star" />
                            {rating.average !== null
                              ? `${rating.average.toFixed(1)} (${rating.count})`
                              : 'New'}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
                        <input
                          type="datetime-local"
                          aria-label={`Add future slot for ${offer.title}`}
                          value={draftVal}
                          onChange={(e) =>
                            setExtraSlotDrafts((prev) => ({
                              ...prev,
                              [offer.id]: e.target.value,
                            }))
                          }
                          className="min-w-0 max-w-full rounded-xl border px-2.5 py-1.5 text-xs"
                          style={{
                            backgroundColor: 'var(--ss-surface)',
                            color: 'var(--ss-text)',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const parsed = new Date(draftVal);
                            onAddSlots(
                              offer.id,
                              Number.isNaN(parsed.getTime())
                                ? [draftVal]
                                : [parsed.toISOString()],
                            );
                          }}
                          className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold"
                          style={{
                            backgroundColor: 'var(--ss-primary-soft)',
                            color: 'var(--ss-primary-ink)',
                          }}
                        >
                          <CalendarPlus className="h-3.5 w-3.5" />
                          Add Future Slot
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
