import {
  DURATION_OPTIONS,
  FULL_REFUND_WINDOW_MS,
  INITIAL_CREDITS,
  MAX_ACTIVE_BOOKINGS,
  MAX_CREDIT_COST,
  MIN_CREDIT_COST,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  type ActionResult,
  type Booking,
  type LedgerEntry,
  type Member,
  type RatingRecord,
  type SessionDuration,
  type SkillCategory,
  type SkillLevel,
  type SkillOffer,
  type SkillSwapState,
  type TimeSlot,
} from './types.ts';

function generateUniqueId(prefix: string, existingIds: Set<string>): string {
  for (let i = 0; i < 20; i += 1) {
    const randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();
    const timePart = Date.now().toString(36).slice(-4).toUpperCase();
    const candidate = `${prefix}-${timePart}${randomPart}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  return `${prefix}-${Date.now()}-${existingIds.size + 1}`;
}

export function getMemberById(
  state: SkillSwapState,
  memberId: string,
): Member | undefined {
  return state.members.find((m) => m.id === memberId);
}

export function getOfferById(
  state: SkillSwapState,
  offerId: string,
): SkillOffer | undefined {
  return state.offers.find((o) => o.id === offerId);
}

/**
 * Single source of truth for a member's credit balance:
 * Always equals INITIAL_CREDITS (10) + sum of that member's ledger entries.
 */
export function getMemberBalance(state: SkillSwapState, memberId: string): number {
  const ledgerSum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, 0);
  return INITIAL_CREDITS + ledgerSum;
}

export function getMemberLedger(
  state: SkillSwapState,
  memberId: string,
): LedgerEntry[] {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .slice()
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}

export interface WalletSummary {
  initialCredits: number;
  balance: number;
  totalSpent: number;
  totalRefunded: number;
  totalEarned: number;
  netChange: number;
}

export function getMemberWalletSummary(
  state: SkillSwapState,
  memberId: string,
): WalletSummary {
  const entries = state.ledger.filter((e) => e.memberId === memberId);
  let totalSpent = 0;
  let totalRefunded = 0;
  let totalEarned = 0;

  for (const entry of entries) {
    if (entry.type === 'booking') {
      totalSpent += Math.abs(entry.amount);
    } else if (entry.type === 'refund') {
      totalRefunded += entry.amount;
    } else if (entry.type === 'earning') {
      totalEarned += entry.amount;
    }
  }

  const netChange = totalEarned + totalRefunded - totalSpent;
  return {
    initialCredits: INITIAL_CREDITS,
    balance: INITIAL_CREDITS + netChange,
    totalSpent,
    totalRefunded,
    totalEarned,
    netChange,
  };
}

export function getActiveBookingsForLearner(
  state: SkillSwapState,
  learnerId: string,
): Booking[] {
  return state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked',
  );
}

export function getActiveBookingsCount(
  state: SkillSwapState,
  learnerId: string,
): number {
  return getActiveBookingsForLearner(state, learnerId).length;
}

export function getOpenSlotsForOffer(
  offer: SkillOffer,
  now: number = Date.now(),
): TimeSlot[] {
  return offer.slots
    .filter(
      (slot) =>
        slot.bookedByBookingId === null &&
        new Date(slot.startTime).getTime() > now,
    )
    .slice()
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    );
}

export function isOfferFullyBooked(
  offer: SkillOffer,
  now: number = Date.now(),
): boolean {
  return getOpenSlotsForOffer(offer, now).length === 0;
}

export interface RatingSummary {
  average: number | null;
  count: number;
}

export function getOfferRatingSummary(
  state: SkillSwapState,
  offerId: string,
): RatingSummary {
  const offerRatings = state.ratings.filter((r) => r.offerId === offerId);
  if (offerRatings.length === 0) {
    return { average: null, count: 0 };
  }
  const sum = offerRatings.reduce((acc, r) => acc + r.score, 0);
  return {
    average: Number((sum / offerRatings.length).toFixed(2)),
    count: offerRatings.length,
  };
}

export function getMentorBookings(
  state: SkillSwapState,
  mentorId: string,
): Booking[] {
  return state.bookings
    .filter((b) => b.mentorId === mentorId)
    .slice()
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    );
}

export function getLearnerBookings(
  state: SkillSwapState,
  learnerId: string,
): Booking[] {
  const rank: Record<Booking['status'], number> = {
    Booked: 0,
    Completed: 1,
    Cancelled: 2,
  };
  return state.bookings
    .filter((b) => b.learnerId === learnerId)
    .slice()
    .sort((a, b) => {
      if (rank[a.status] !== rank[b.status]) {
        return rank[a.status] - rank[b.status];
      }
      return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
    });
}

export function computeCancellationRefund(
  creditCost: number,
  startTime: string,
  now: number = Date.now(),
): { refundAmount: number; isFullRefund: boolean; percent: number } {
  const msBeforeStart = new Date(startTime).getTime() - now;
  const isFullRefund = msBeforeStart >= FULL_REFUND_WINDOW_MS;
  const refundAmount = isFullRefund
    ? creditCost
    : Math.floor(creditCost * 0.5);
  return {
    refundAmount,
    isFullRefund,
    percent: isFullRefund ? 100 : 50,
  };
}

export function switchActiveMember(
  state: SkillSwapState,
  memberId: string,
): ActionResult {
  const member = getMemberById(state, memberId);
  if (!member) {
    return { ok: false, error: 'Selected demo member was not found.' };
  }
  return {
    ok: true,
    state: {
      ...state,
      activeMemberId: memberId,
    },
  };
}

export function updateMemberRollNumber(
  state: SkillSwapState,
  memberId: string,
  rawRollNumber: string,
): ActionResult<{ rollNumber: string }> {
  const trimmed = rawRollNumber.trim();
  if (!trimmed) {
    return { ok: false, error: 'Roll Number cannot be empty.' };
  }
  if (trimmed.length > 24) {
    return {
      ok: false,
      error: 'Roll Number must be 24 characters or fewer.',
    };
  }
  const member = getMemberById(state, memberId);
  if (!member) {
    return { ok: false, error: 'Member not found.' };
  }
  return {
    ok: true,
    rollNumber: trimmed,
    state: {
      ...state,
      members: state.members.map((m) =>
        m.id === memberId ? { ...m, rollNumber: trimmed } : m,
      ),
    },
  };
}

export interface BookSlotInput {
  learnerId: string;
  offerId: string;
  slotId: string;
  now?: number;
}

export function bookSlot(
  state: SkillSwapState,
  input: BookSlotInput,
): ActionResult<{ bookingId: string; booking: Booking }> {
  const now = input.now ?? Date.now();
  const learner = getMemberById(state, input.learnerId);
  if (!learner) {
    return { ok: false, error: 'Learner account was not found.' };
  }

  const offer = getOfferById(state, input.offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer was not found.' };
  }

  // (a) Block booking own offer
  if (offer.mentorId === input.learnerId) {
    return {
      ok: false,
      error: 'You cannot book your own skill offer.',
    };
  }

  const slot = offer.slots.find((s) => s.id === input.slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot was not found.' };
  }

  // (b) Block if slot is taken or in the past
  if (slot.bookedByBookingId !== null) {
    return {
      ok: false,
      error: 'This time slot has already been booked by another learner.',
    };
  }

  const slotStartMs = new Date(slot.startTime).getTime();
  if (!Number.isFinite(slotStartMs) || slotStartMs <= now) {
    return {
      ok: false,
      error: 'This time slot is in the past and cannot be booked.',
    };
  }

  const slotEndMs = slotStartMs + offer.durationMinutes * 60_000;

  // (c) Block if learner balance < creditCost
  const balance = getMemberBalance(state, input.learnerId);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits: "${offer.title}" costs ${offer.creditCost} credits, but you only have ${balance}.`,
    };
  }

  // (d) Block if learner already has 3 active ("Booked") sessions
  const activeBookings = getActiveBookingsForLearner(state, input.learnerId);
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `Active session limit reached: you already have ${MAX_ACTIVE_BOOKINGS} active "Booked" sessions.`,
    };
  }

  // (e) Block if learner has a "Booked" session overlapping the time window
  const overlapping = activeBookings.find((b) => {
    const bStart = new Date(b.startTime).getTime();
    const bEnd = new Date(b.endTime).getTime();
    return slotStartMs < bEnd && slotEndMs > bStart;
  });

  if (overlapping) {
    const overlappingOffer = getOfferById(state, overlapping.offerId);
    const label = overlappingOffer ? `"${overlappingOffer.title}"` : overlapping.id;
    return {
      ok: false,
      error: `Schedule conflict: overlaps with your existing Booked session ${label} (${overlapping.id}).`,
    };
  }

  const existingBookingIds = new Set(state.bookings.map((b) => b.id));
  const existingLedgerIds = new Set(state.ledger.map((l) => l.id));
  const bookingId = generateUniqueId('BK', existingBookingIds);
  const ledgerId = generateUniqueId('LD', existingLedgerIds);
  const nowIso = new Date(now).toISOString();

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId: input.learnerId,
    mentorId: offer.mentorId,
    creditCost: offer.creditCost,
    durationMinutes: offer.durationMinutes,
    startTime: slot.startTime,
    endTime: new Date(slotEndMs).toISOString(),
    status: 'Booked',
    createdAt: nowIso,
    rated: false,
  };

  const newLedgerEntry: LedgerEntry = {
    id: ledgerId,
    memberId: input.learnerId,
    type: 'booking',
    amount: -offer.creditCost,
    bookingId,
    offerId: offer.id,
    description: `Booked "${offer.title}"`,
    createdAt: nowIso,
  };

  const nextState: SkillSwapState = {
    ...state,
    offers: state.offers.map((o) =>
      o.id === offer.id
        ? {
            ...o,
            slots: o.slots.map((s) =>
              s.id === slot.id ? { ...s, bookedByBookingId: bookingId } : s,
            ),
          }
        : o,
    ),
    bookings: [...state.bookings, newBooking],
    ledger: [...state.ledger, newLedgerEntry],
  };

  return {
    ok: true,
    bookingId,
    booking: newBooking,
    state: nextState,
  };
}

export interface CancelBookingInput {
  actorId: string;
  bookingId: string;
  now?: number;
}

export function cancelBooking(
  state: SkillSwapState,
  input: CancelBookingInput,
): ActionResult<{ refundAmount: number; isFullRefund: boolean }> {
  const now = input.now ?? Date.now();
  const booking = state.bookings.find((b) => b.id === input.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking was not found.' };
  }

  if (booking.learnerId !== input.actorId) {
    return {
      ok: false,
      error: 'Only the learner who booked this session can cancel it.',
    };
  }

  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Only "Booked" sessions can be cancelled (current status: ${booking.status}).`,
    };
  }

  const { refundAmount, isFullRefund } = computeCancellationRefund(
    booking.creditCost,
    booking.startTime,
    now,
  );

  const offer = getOfferById(state, booking.offerId);
  const existingLedgerIds = new Set(state.ledger.map((l) => l.id));
  const ledgerId = generateUniqueId('LD', existingLedgerIds);
  const nowIso = new Date(now).toISOString();

  const refundEntry: LedgerEntry = {
    id: ledgerId,
    memberId: booking.learnerId,
    type: 'refund',
    amount: refundAmount,
    bookingId: booking.id,
    offerId: booking.offerId,
    description: isFullRefund
      ? `100% refund for cancelling "${offer?.title ?? booking.offerId}" (>= 2h notice)`
      : `50% floor refund for late cancellation of "${offer?.title ?? booking.offerId}" (< 2h notice)`,
    createdAt: nowIso,
  };

  const nextState: SkillSwapState = {
    ...state,
    offers: state.offers.map((o) =>
      o.id === booking.offerId
        ? {
            ...o,
            slots: o.slots.map((s) =>
              s.id === booking.slotId ? { ...s, bookedByBookingId: null } : s,
            ),
          }
        : o,
    ),
    bookings: state.bookings.map((b) =>
      b.id === booking.id
        ? {
            ...b,
            status: 'Cancelled',
            cancelledAt: nowIso,
            refundAmount,
          }
        : b,
    ),
    ledger: [...state.ledger, refundEntry],
  };

  return {
    ok: true,
    refundAmount,
    isFullRefund,
    state: nextState,
  };
}

export interface CreateOfferInput {
  mentorId: string;
  title: string;
  description?: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMinutes: SessionDuration;
  creditCost: number;
  slotStartTimes: string[];
  now?: number;
}

export function createOffer(
  state: SkillSwapState,
  input: CreateOfferInput,
): ActionResult<{ offer: SkillOffer }> {
  const now = input.now ?? Date.now();
  const mentor = getMemberById(state, input.mentorId);
  if (!mentor) {
    return { ok: false, error: 'Mentor account was not found.' };
  }

  const title = input.title.trim();
  if (!title) {
    return { ok: false, error: 'Offer title is required.' };
  }
  if (title.length < 3) {
    return {
      ok: false,
      error: 'Offer title must be at least 3 characters long.',
    };
  }

  if (!SKILL_CATEGORIES.includes(input.category)) {
    return { ok: false, error: 'Please choose a valid skill category.' };
  }

  if (!SKILL_LEVELS.includes(input.level)) {
    return { ok: false, error: 'Please choose a valid skill level.' };
  }

  if (!DURATION_OPTIONS.includes(input.durationMinutes)) {
    return { ok: false, error: 'Duration must be 30 or 60 minutes.' };
  }

  if (
    !Number.isInteger(input.creditCost) ||
    input.creditCost < MIN_CREDIT_COST ||
    input.creditCost > MAX_CREDIT_COST
  ) {
    return {
      ok: false,
      error: `Credit cost must be a whole number between ${MIN_CREDIT_COST} and ${MAX_CREDIT_COST}.`,
    };
  }

  if (!input.slotStartTimes || input.slotStartTimes.length === 0) {
    return {
      ok: false,
      error: 'Please add at least one future time slot before publishing.',
    };
  }

  const existingOfferIds = new Set(state.offers.map((o) => o.id));
  const offerId = generateUniqueId('OF', existingOfferIds);
  const existingSlotIds = new Set(
    state.offers.flatMap((o) => o.slots.map((s) => s.id)),
  );

  const parsedSlots: { startMs: number; endMs: number }[] = [];
  for (const rawTime of input.slotStartTimes) {
    const startMs = new Date(rawTime).getTime();
    if (!Number.isFinite(startMs)) {
      return {
        ok: false,
        error: 'One or more time slots have an invalid date/time.',
      };
    }
    if (startMs <= now) {
      return {
        ok: false,
        error: 'All time slots must be in the future.',
      };
    }
    const endMs = startMs + input.durationMinutes * 60_000;
    const overlapsInternal = parsedSlots.some(
      (s) => startMs < s.endMs && endMs > s.startMs,
    );
    if (overlapsInternal) {
      return {
        ok: false,
        error: 'Two slots on the same offer cannot overlap each other.',
      };
    }
    parsedSlots.push({ startMs, endMs });
  }

  const slots: TimeSlot[] = parsedSlots
    .sort((a, b) => a.startMs - b.startMs)
    .map((parsed) => {
      const slotId = generateUniqueId('SL', existingSlotIds);
      existingSlotIds.add(slotId);
      return {
        id: slotId,
        offerId,
        startTime: new Date(parsed.startMs).toISOString(),
        endTime: new Date(parsed.endMs).toISOString(),
        bookedByBookingId: null,
      };
    });

  const description =
    input.description?.trim() ||
    `1-on-1 ${input.durationMinutes}-minute ${input.level.toLowerCase()} peer session on ${title}.`;

  const offer: SkillOffer = {
    id: offerId,
    mentorId: input.mentorId,
    title,
    description,
    category: input.category,
    level: input.level,
    durationMinutes: input.durationMinutes,
    creditCost: input.creditCost,
    slots,
    createdAt: new Date(now).toISOString(),
  };

  return {
    ok: true,
    offer,
    state: {
      ...state,
      offers: [offer, ...state.offers],
    },
  };
}

export interface AddSlotsInput {
  mentorId: string;
  offerId: string;
  slotStartTimes: string[];
  now?: number;
}

export function addSlotsToOffer(
  state: SkillSwapState,
  input: AddSlotsInput,
): ActionResult<{ addedCount: number }> {
  const now = input.now ?? Date.now();
  const offer = getOfferById(state, input.offerId);
  if (!offer) {
    return { ok: false, error: 'Offer was not found.' };
  }
  if (offer.mentorId !== input.mentorId) {
    return { ok: false, error: 'Only the mentor can add slots to this offer.' };
  }
  if (!input.slotStartTimes || input.slotStartTimes.length === 0) {
    return { ok: false, error: 'Please specify at least one future time slot.' };
  }

  const existingSlotIds = new Set(
    state.offers.flatMap((o) => o.slots.map((s) => s.id)),
  );
  const existingRanges = offer.slots.map((s) => ({
    startMs: new Date(s.startTime).getTime(),
    endMs: new Date(s.endTime).getTime(),
  }));

  const newSlots: TimeSlot[] = [];
  for (const rawTime of input.slotStartTimes) {
    const startMs = new Date(rawTime).getTime();
    if (!Number.isFinite(startMs) || startMs <= now) {
      return { ok: false, error: 'New slots must be valid future date/times.' };
    }
    const endMs = startMs + offer.durationMinutes * 60_000;
    const conflict = [...existingRanges, ...newSlots.map((s) => ({
      startMs: new Date(s.startTime).getTime(),
      endMs: new Date(s.endTime).getTime(),
    }))].some((r) => startMs < r.endMs && endMs > r.startMs);

    if (conflict) {
      return {
        ok: false,
        error: 'New slot overlaps an existing slot on this offer.',
      };
    }

    const slotId = generateUniqueId('SL', existingSlotIds);
    existingSlotIds.add(slotId);
    newSlots.push({
      id: slotId,
      offerId: offer.id,
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(endMs).toISOString(),
      bookedByBookingId: null,
    });
  }

  return {
    ok: true,
    addedCount: newSlots.length,
    state: {
      ...state,
      offers: state.offers.map((o) =>
        o.id === offer.id
          ? {
              ...o,
              slots: [...o.slots, ...newSlots].sort(
                (a, b) =>
                  new Date(a.startTime).getTime() -
                  new Date(b.startTime).getTime(),
              ),
            }
          : o,
      ),
    },
  };
}

export interface CompleteBookingInput {
  mentorId: string;
  bookingId: string;
  now?: number;
}

export function completeBooking(
  state: SkillSwapState,
  input: CompleteBookingInput,
): ActionResult<{ earnedCredits: number }> {
  const now = input.now ?? Date.now();
  const booking = state.bookings.find((b) => b.id === input.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking was not found.' };
  }

  if (booking.mentorId !== input.mentorId) {
    return {
      ok: false,
      error: 'Only the mentor of this offer can mark the session completed.',
    };
  }

  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      error: 'Cannot mark a Cancelled session as Completed.',
    };
  }

  if (booking.status === 'Completed') {
    return {
      ok: false,
      error: 'This session is already marked as Completed.',
    };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (now < startMs) {
    return {
      ok: false,
      error:
        'Cannot mark Completed before the session start time has been reached.',
    };
  }

  const offer = getOfferById(state, booking.offerId);
  const existingLedgerIds = new Set(state.ledger.map((l) => l.id));
  const ledgerId = generateUniqueId('LD', existingLedgerIds);
  const nowIso = new Date(now).toISOString();

  const earningEntry: LedgerEntry = {
    id: ledgerId,
    memberId: booking.mentorId,
    type: 'earning',
    amount: booking.creditCost,
    bookingId: booking.id,
    offerId: booking.offerId,
    description: `Earned credits for completing "${offer?.title ?? booking.offerId}"`,
    createdAt: nowIso,
  };

  return {
    ok: true,
    earnedCredits: booking.creditCost,
    state: {
      ...state,
      bookings: state.bookings.map((b) =>
        b.id === booking.id
          ? { ...b, status: 'Completed', completedAt: nowIso }
          : b,
      ),
      ledger: [...state.ledger, earningEntry],
    },
  };
}

export interface RateBookingInput {
  learnerId: string;
  bookingId: string;
  score: number;
  now?: number;
}

export function rateBooking(
  state: SkillSwapState,
  input: RateBookingInput,
): ActionResult<{ rating: RatingRecord; newAverage: number }> {
  const now = input.now ?? Date.now();
  const booking = state.bookings.find((b) => b.id === input.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking was not found.' };
  }

  if (booking.learnerId !== input.learnerId) {
    return {
      ok: false,
      error: 'Only the learner who attended this session can rate it.',
    };
  }

  if (booking.status !== 'Completed') {
    return {
      ok: false,
      error: 'You can only rate a session after it is marked Completed.',
    };
  }

  const alreadyRated =
    booking.rated ||
    state.ratings.some((r) => r.bookingId === booking.id);
  if (alreadyRated) {
    return {
      ok: false,
      error: 'You have already rated this session.',
    };
  }

  if (!Number.isInteger(input.score) || input.score < 1 || input.score > 5) {
    return {
      ok: false,
      error: 'Rating must be a whole number between 1 and 5.',
    };
  }

  const existingRatingIds = new Set(state.ratings.map((r) => r.id));
  const rating: RatingRecord = {
    id: generateUniqueId('RT', existingRatingIds),
    offerId: booking.offerId,
    bookingId: booking.id,
    learnerId: input.learnerId,
    score: input.score,
    createdAt: new Date(now).toISOString(),
  };

  const nextRatings = [...state.ratings, rating];
  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id
        ? { ...b, rated: true, ratingScore: input.score }
        : b,
    ),
    ratings: nextRatings,
  };

  const summary = getOfferRatingSummary(nextState, booking.offerId);
  return {
    ok: true,
    rating,
    newAverage: summary.average ?? input.score,
    state: nextState,
  };
}
