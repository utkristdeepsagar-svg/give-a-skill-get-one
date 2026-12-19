import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Star,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import {
  computeCancellationRefund,
  getMemberById,
  getOfferById,
} from '@/engine/rules.ts';
import {
  MAX_ACTIVE_BOOKINGS,
  type Booking,
  type BookingStatus,
  type Member,
  type SkillSwapState,
} from '@/engine/types.ts';
import { formatRelativeTime, formatTimeRange } from '@/utils/format.ts';
import { LearningCompanion } from './SkillSwapIllustrations.tsx';

interface MySessionsViewProps {
  state: SkillSwapState;
  now: number;
  activeMember: Member;
  activeBookingsCount: number;
  bookings: Booking[];
  onCancelBooking: (bookingId: string) => void;
  onRateBooking: (bookingId: string, score: number) => void;
  onBrowseMarketplace: () => void;
}

export function MySessionsView({
  state,
  now,
  activeMember,
  activeBookingsCount,
  bookings,
  onCancelBooking,
  onRateBooking,
  onBrowseMarketplace,
}: MySessionsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [selectedRatings, setSelectedRatings] = useState<Record<string, number>>({});

  const visibleBookings =
    statusFilter === 'All'
      ? bookings
      : bookings.filter((booking) => booking.status === statusFilter);

  const isUpcoming = (booking: Booking) =>
    booking.status === 'Booked' && new Date(booking.startTime).getTime() >= now;

  const upcomingBookings = visibleBookings.filter(isUpcoming);
  const pastBookings = visibleBookings.filter((booking) => !isUpcoming(booking));
  const totalUpcoming = bookings.filter(isUpcoming).length;

  const statusStyles: Record<BookingStatus, { bg: string; fg: string }> = {
    Booked: { bg: 'var(--ss-primary-soft)', fg: 'var(--ss-primary-ink)' },
    Completed: { bg: 'var(--ss-emerald-soft)', fg: 'var(--ss-emerald)' },
    Cancelled: { bg: 'var(--ss-rose-soft)', fg: 'var(--ss-rose)' },
  };

  const renderBooking = (booking: Booking) => {
    const offer = getOfferById(state, booking.offerId);
    const mentor = getMemberById(state, booking.mentorId);
    const refundPreview = computeCancellationRefund(
      booking.creditCost,
      booking.startTime,
      now,
    );
    const currentRating = selectedRatings[booking.id] ?? 5;
    const statusStyle = statusStyles[booking.status];

    return (
      <article key={booking.id} className="ss-card rounded-[1.6rem] p-5 sm:p-6">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="flex min-w-0 items-start gap-4">
            <span
              className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground sm:flex"
              aria-hidden="true"
            >
              <CalendarClock className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.65rem] font-extrabold"
                  style={{ backgroundColor: statusStyle.bg, color: statusStyle.fg }}
                >
                  {booking.status === 'Completed' && <CheckCircle2 className="h-3 w-3" />}
                  {booking.status}
                </span>
                <span className="rounded-full bg-muted px-2.5 py-1 font-mono text-[0.65rem] font-semibold text-muted-foreground">
                  {booking.id}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-ss-star">
                  {booking.creditCost} credits
                </span>
              </div>

              <h3 className="mt-3 text-lg font-extrabold leading-6">
                {offer?.title ?? booking.offerId}
              </h3>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                <span>
                  with <strong className="text-foreground">{mentor?.name ?? 'Mentor'}</strong>
                  {' '}· {mentor?.rollNumber}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {formatTimeRange(booking.startTime, booking.endTime)}
                </span>
                <span className="font-semibold text-ss-primary">
                  {formatRelativeTime(booking.startTime, now)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            {booking.status === 'Booked' && (
              <div className="flex flex-col items-start gap-1.5 sm:items-end">
                <button
                  type="button"
                  onClick={() => onCancelBooking(booking.id)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition hover:-translate-y-0.5"
                  style={{
                    backgroundColor: 'var(--ss-rose-soft)',
                    borderColor: 'var(--ss-border)',
                    color: 'var(--ss-rose)',
                  }}
                >
                  <XCircle className="h-4 w-4" />
                  Cancel Booking (Refund {refundPreview.refundAmount} cr · {refundPreview.percent}%)
                </button>
                <span className="text-[0.65rem] text-muted-foreground">
                  {refundPreview.isFullRefund
                    ? 'At least 2h before start: full refund'
                    : 'Under 2h before start: 50% floor refund'}
                </span>
              </div>
            )}

            {booking.status === 'Cancelled' && (
              <div className="rounded-full bg-muted px-3.5 py-2 text-xs font-semibold text-muted-foreground">
                Cancelled · Refunded +{booking.refundAmount ?? 0} cr
              </div>
            )}

            {booking.status === 'Completed' &&
              (booking.rated ? (
                <div
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold"
                  style={{ backgroundColor: 'var(--ss-emerald-soft)', color: 'var(--ss-emerald)' }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Rated {booking.ratingScore}/5 ★
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border p-2" style={{ backgroundColor: 'var(--ss-amber-soft)' }}>
                  <div className="flex items-center gap-0.5" role="group" aria-label="Rate session 1 to 5 stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          setSelectedRatings((previous) => ({
                            ...previous,
                            [booking.id]: star,
                          }))
                        }
                        aria-label={`${star} star${star > 1 ? 's' : ''}`}
                        aria-pressed={star === currentRating}
                        className="rounded-lg p-1.5"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            star <= currentRating ? 'fill-ss-star text-ss-star' : 'text-ss-empty-star'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRateBooking(booking.id, currentRating)}
                    className="rounded-full bg-ss-primary px-3.5 py-2 text-xs font-bold text-ss-on-primary"
                  >
                    Submit {currentRating}★ Rating
                  </button>
                </div>
              ))}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-7">
      <section className="ss-workspace-banner relative overflow-hidden rounded-[2rem] border bg-card/65 p-6 shadow-sm sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <p className="ss-section-label">My learning sessions</p>
          <h1 className="font-display mt-5 text-3xl font-semibold sm:text-4xl">
            Make time for what you want to learn.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            {activeMember.name}, you have {totalUpcoming} upcoming {totalUpcoming === 1 ? 'session' : 'sessions'} and {activeBookingsCount} of {MAX_ACTIVE_BOOKINGS} active booking slots used.
          </p>
          <div className="mt-6 flex flex-wrap gap-1.5" role="group" aria-label="Filter sessions by status">
            {(['All', 'Booked', 'Completed', 'Cancelled'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
                className="rounded-full px-4 py-2 text-xs font-bold transition"
                style={{
                  backgroundColor: statusFilter === status ? 'var(--ss-primary)' : 'var(--ss-surface-muted)',
                  color: statusFilter === status ? 'var(--ss-on-primary)' : 'var(--ss-text-muted)',
                }}
              >
                {status}
              </button>
            ))}
          </div>
          <p className="mt-4 max-w-xl text-[0.7rem] leading-5 text-muted-foreground">
            Cancel at least 2 hours before a session for a full refund. Later cancellations receive the 50% floor refund.
          </p>
        </div>
        <div className="pointer-events-none absolute -bottom-7 -right-3 hidden w-56 opacity-90 md:block" aria-hidden="true">
          <LearningCompanion variant="discover" decorative />
        </div>
      </section>

      {visibleBookings.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed bg-card/60 px-6 py-8 text-center">
          <LearningCompanion variant="discover" className="mx-auto max-w-52" decorative />
          <h2 className="mt-2 text-lg font-extrabold">
            No {statusFilter === 'All' ? '' : statusFilter.toLowerCase()} sessions here yet.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-muted-foreground">
            Explore peer offers in the Marketplace and reserve a time for your next skill.
          </p>
          <button type="button" onClick={onBrowseMarketplace} className="ss-button-primary mt-5">
            Browse Marketplace
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {upcomingBookings.length > 0 && (
            <section aria-labelledby="upcoming-sessions-heading">
              <div className="mb-4 flex items-center justify-between gap-3 px-1">
                <h2 id="upcoming-sessions-heading" className="text-lg font-extrabold">Upcoming sessions</h2>
                <span className="rounded-full bg-accent px-3 py-1 text-[0.7rem] font-bold text-accent-foreground">
                  {upcomingBookings.length}
                </span>
              </div>
              <div className="space-y-3">{upcomingBookings.map(renderBooking)}</div>
            </section>
          )}

          {pastBookings.length > 0 && (
            <section aria-labelledby="session-history-heading">
              <div className="mb-4 flex items-center justify-between gap-3 px-1">
                <h2 id="session-history-heading" className="text-lg font-extrabold">Session history</h2>
                <span className="rounded-full bg-muted px-3 py-1 text-[0.7rem] font-bold text-muted-foreground">
                  {pastBookings.length}
                </span>
              </div>
              <div className="space-y-3">{pastBookings.map(renderBooking)}</div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
