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
  const [selectedRatings, setSelectedRatings] = useState<Record<string, number>>(
    {},
  );

  const visibleBookings =
    statusFilter === 'All'
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  const statusStyles: Record<BookingStatus, { bg: string; fg: string }> = {
    Booked: { bg: 'var(--ss-primary-soft)', fg: 'var(--ss-primary-ink)' },
    Completed: { bg: 'var(--ss-emerald-soft)', fg: 'var(--ss-emerald)' },
    Cancelled: { bg: 'var(--ss-rose-soft)', fg: 'var(--ss-rose)' },
  };

  return (
    <div className="space-y-6">
      <section className="ss-card flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-7">
        <div>
          <h1 className="font-display text-2xl font-semibold sm:text-3xl">
            My Sessions · {activeMember.name}
          </h1>
          <p
            className="mt-1 text-xs"
            style={{ color: 'var(--ss-text-muted)' }}
          >
            Active booking limit: {activeBookingsCount} of {MAX_ACTIVE_BOOKINGS}{' '}
            Booked slots used. Cancel &ge; 2h early for a 100% refund, or &lt;
            2h for a 50% floor refund.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Booked', 'Completed', 'Cancelled'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition"
              style={{
                backgroundColor:
                  statusFilter === st
                    ? 'var(--ss-primary)'
                    : 'var(--ss-surface-muted)',
                color:
                  statusFilter === st ? 'var(--ss-on-primary)' : 'var(--ss-text-muted)',
              }}
            >
              {st}
            </button>
          ))}
        </div>
      </section>

      {visibleBookings.length === 0 ? (
        <div
          className="rounded-3xl border border-dashed p-10 text-center"
          style={{ backgroundColor: 'var(--ss-surface)' }}
        >
          <CalendarClock
            className="mx-auto h-9 w-9"
            style={{ color: 'var(--ss-text-muted)' }}
          />
          <p className="mt-3 text-base font-bold">
            No {statusFilter === 'All' ? '' : statusFilter.toLowerCase()}{' '}
            sessions yet.
          </p>
          <p
            className="mt-1 text-xs"
            style={{ color: 'var(--ss-text-muted)' }}
          >
            Explore peer offers in the Marketplace to reserve your next session.
          </p>
          <button
            type="button"
            onClick={onBrowseMarketplace}
            className="mt-4 rounded-full px-5 py-2 text-xs font-bold text-ss-on-primary"
            style={{ backgroundColor: 'var(--ss-primary)' }}
          >
            Browse Marketplace
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleBookings.map((booking) => {
            const offer = getOfferById(state, booking.offerId);
            const mentor = getMemberById(state, booking.mentorId);
            const refundPreview = computeCancellationRefund(
              booking.creditCost,
              booking.startTime,
              now,
            );
            const currentRating = selectedRatings[booking.id] ?? 5;
            const stStyle = statusStyles[booking.status];

            return (
              <article key={booking.id} className="ss-card rounded-3xl p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                        style={{ backgroundColor: stStyle.bg, color: stStyle.fg }}
                      >
                        {booking.status}
                      </span>
                      <span
                        className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                        style={{
                          backgroundColor: 'var(--ss-surface-muted)',
                          color: 'var(--ss-text-muted)',
                        }}
                      >
                        {booking.id}
                      </span>
                      <span
                        className="text-xs font-bold"
                        style={{ color: 'var(--ss-amber)' }}
                      >
                        {booking.creditCost} credits
                      </span>
                    </div>

                    <h2 className="text-base font-bold">
                      {offer?.title ?? booking.offerId}
                    </h2>

                    <div
                      className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
                      style={{ color: 'var(--ss-text-muted)' }}
                    >
                      <span>
                        Mentor:{' '}
                        <strong style={{ color: 'var(--ss-text)' }}>
                          {mentor?.name ?? 'Mentor'}
                        </strong>{' '}
                        ({mentor?.rollNumber})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatTimeRange(booking.startTime, booking.endTime)}
                      </span>
                      <span
                        className="font-semibold"
                        style={{ color: 'var(--ss-primary)' }}
                      >
                        ({formatRelativeTime(booking.startTime, now)})
                      </span>
                    </div>
                  </div>

                  {/* Actions per status */}
                  <div className="flex flex-wrap items-center gap-3">
                    {booking.status === 'Booked' && (
                      <div className="flex flex-col items-start gap-1 sm:items-end">
                        <button
                          type="button"
                          onClick={() => onCancelBooking(booking.id)}
                          className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition hover:opacity-90"
                          style={{
                            backgroundColor: 'var(--ss-rose-soft)',
                            borderColor: 'var(--ss-border)',
                            color: 'var(--ss-rose)',
                          }}
                        >
                          <XCircle className="h-4 w-4" />
                          <span>
                            Cancel Booking (Refund {refundPreview.refundAmount}{' '}
                            cr · {refundPreview.percent}%)
                          </span>
                        </button>
                        <span
                          className="text-[11px]"
                          style={{ color: 'var(--ss-text-muted)' }}
                        >
                          {refundPreview.isFullRefund
                            ? '>= 2h before start: 100% refund'
                            : '< 2h before start: 50% floor refund'}
                        </span>
                      </div>
                    )}

                    {booking.status === 'Cancelled' && (
                      <div
                        className="rounded-full px-3.5 py-2 text-xs font-semibold"
                        style={{
                          backgroundColor: 'var(--ss-surface-muted)',
                          color: 'var(--ss-text-muted)',
                        }}
                      >
                        Cancelled · Refunded +{booking.refundAmount ?? 0} cr
                      </div>
                    )}

                    {booking.status === 'Completed' &&
                      (booking.rated ? (
                        <div
                          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold"
                          style={{
                            backgroundColor: 'var(--ss-emerald-soft)',
                            color: 'var(--ss-emerald)',
                          }}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Rated {booking.ratingScore}/5 ★</span>
                        </div>
                      ) : (
                        <div
                          className="flex flex-wrap items-center gap-2 rounded-2xl border p-2"
                          style={{
                            backgroundColor: 'var(--ss-amber-soft)',
                            borderColor: 'var(--ss-border)',
                          }}
                        >
                          <div
                            className="flex items-center gap-1"
                            role="group"
                            aria-label="Rate session 1 to 5 stars"
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() =>
                                  setSelectedRatings((prev) => ({
                                    ...prev,
                                    [booking.id]: star,
                                  }))
                                }
                                aria-label={`${star} star${star > 1 ? 's' : ''}`}
                                className="rounded p-1"
                              >
                                <Star
                                  className={`h-4 w-4 ${
                                    star <= currentRating
                                      ? 'fill-ss-star text-ss-star'
                                      : 'text-ss-empty-star'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onRateBooking(booking.id, currentRating)
                            }
                            className="rounded-full px-3.5 py-1.5 text-xs font-bold text-ss-on-primary"
                            style={{ backgroundColor: 'var(--ss-primary)' }}
                          >
                            Submit {currentRating}★ Rating
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
