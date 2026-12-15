import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import {
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  getActiveBookingsCount,
  getMemberBalance,
  getMentorBookings,
  getOfferRatingSummary,
  getOpenSlotsForOffer,
  isOfferFullyBooked,
  rateBooking,
  switchActiveMember,
  updateMemberRollNumber,
} from './rules.ts';
import { createInitialState } from './seed.ts';
import { INITIAL_CREDITS } from './types.ts';

const NOW = new Date('2026-12-15T10:00:00.000Z').getTime();
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function at<T>(values: T[], index: number): T {
  const value = values[index];
  assert.ok(value !== undefined, `Expected array item at index ${index}`);
  return value;
}

describe('SkillSwap Rules & Ledger Engine', () => {
  it('seeds >= 12 diverse offers including a Fully Booked offer and preserves 10 + ledger balance invariant', () => {
    const state = createInitialState(NOW);
    assert.ok(state.offers.length >= 12);

    const fullyBooked = state.offers.filter((o) => isOfferFullyBooked(o, NOW));
    assert.ok(fullyBooked.length >= 1, 'Expected at least one Fully Booked offer');

    for (const offer of state.offers) {
      assert.ok(offer.creditCost >= 1 && offer.creditCost <= 5);
      assert.ok(offer.durationMinutes === 30 || offer.durationMinutes === 60);
    }

    for (const member of state.members) {
      const ledgerSum = state.ledger
        .filter((l) => l.memberId === member.id)
        .reduce((acc, l) => acc + l.amount, 0);
      assert.equal(getMemberBalance(state, member.id), INITIAL_CREDITS + ledgerSum);
    }

    assert.equal(getMemberBalance(state, 'm-aarav'), 10);
    assert.equal(getActiveBookingsCount(state, 'm-aarav'), 0);
  });

  it('blocks booking own offer, taken slots, and past slots', () => {
    const state = createInitialState(NOW);

    // (a) Own offer
    const ownOffer = state.offers.find((o) => o.mentorId === 'm-aarav')!;
    const openOwnSlot = getOpenSlotsForOffer(ownOffer, NOW)[0];
    assert.ok(openOwnSlot);
    const ownRes = bookSlot(state, {
      learnerId: 'm-aarav',
      offerId: ownOffer.id,
      slotId: openOwnSlot.id,
      now: NOW,
    });
    assert.equal(ownRes.ok, false);

    // (b) Taken slot
    const sysOffer = state.offers.find((o) => o.id === 'of-system-design')!;
    const takenRes = bookSlot(state, {
      learnerId: 'm-aarav',
      offerId: sysOffer.id,
      slotId: at(sysOffer.slots, 0).id,
      now: NOW,
    });
    assert.equal(takenRes.ok, false);

    // (b) Past slot (create offer with a future slot, then try booking after it passes)
    const created = createOffer(state, {
      mentorId: 'm-diya',
      title: 'Past Slot Test',
      category: 'Coding',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      slotStartTimes: [new Date(NOW + HOUR_MS).toISOString()],
      now: NOW,
    });
    assert.equal(created.ok, true);
    if (created.ok) {
      const pastRes = bookSlot(created.state, {
        learnerId: 'm-aarav',
        offerId: created.offer.id,
        slotId: at(created.offer.slots, 0).id,
        now: NOW + 2 * HOUR_MS,
      });
      assert.equal(pastRes.ok, false);
    }
  });

  it('blocks booking when insufficient credits or >= 3 active Booked sessions', () => {
    let state = createInitialState(NOW);

    // Create 4 low-cost non-overlapping offers by Diya (cost 2 each -> 3 * 2 = 6 credits, 4th blocked by 3-session cap)
    const offerIds: string[] = [];
    for (let i = 0; i < 4; i += 1) {
      const res = createOffer(state, {
        mentorId: 'm-diya',
        title: `Sprint Session ${i + 1}`,
        category: 'Coding',
        level: 'Beginner',
        durationMinutes: 30,
        creditCost: 2,
        slotStartTimes: [new Date(NOW + (i + 10) * HOUR_MS).toISOString()],
        now: NOW,
      });
      assert.equal(res.ok, true);
      if (res.ok) {
        state = res.state;
        offerIds.push(res.offer.id);
      }
    }

    for (let i = 0; i < 3; i += 1) {
      const offer = state.offers.find((o) => o.id === at(offerIds, i))!;
      const bookRes = bookSlot(state, {
        learnerId: 'm-aarav',
        offerId: offer.id,
        slotId: at(offer.slots, 0).id,
        now: NOW,
      });
      assert.equal(bookRes.ok, true);
      if (bookRes.ok) {
        state = bookRes.state;
        assert.ok(bookRes.bookingId.startsWith('BK-'));
      }
    }

    assert.equal(getMemberBalance(state, 'm-aarav'), 4);
    assert.equal(getActiveBookingsCount(state, 'm-aarav'), 3);

    // 4th booking blocked due to 3-session cap
    const fourthOffer = state.offers.find((o) => o.id === at(offerIds, 3))!;
    const fourthRes = bookSlot(state, {
      learnerId: 'm-aarav',
      offerId: fourthOffer.id,
      slotId: at(fourthOffer.slots, 0).id,
      now: NOW,
    });
    assert.equal(fourthRes.ok, false);

    // Insufficient credits test: Sneha has 6 credits (10 - 4); booking 5-cr Rust offer works once (balance=1), then 2-cr offer fails
    const rustOffer = state.offers.find((o) => o.id === 'of-rust-ownership')!;
    const rustBook = bookSlot(state, {
      learnerId: 'm-sneha',
      offerId: rustOffer.id,
      slotId: at(rustOffer.slots, 0).id,
      now: NOW,
    });
    assert.equal(rustBook.ok, true);
    if (rustBook.ok) {
      assert.equal(getMemberBalance(rustBook.state, 'm-sneha'), 1);
      const gitOffer = rustBook.state.offers.find((o) => o.id === 'of-git-cli')!;
      const tooExpensive = bookSlot(rustBook.state, {
        learnerId: 'm-sneha',
        offerId: gitOffer.id,
        slotId: at(gitOffer.slots, 0).id,
        now: NOW,
      });
      assert.equal(tooExpensive.ok, false);
    }
  });

  it('blocks overlapping Booked time windows and allows adjacent back-to-back slots', () => {
    let state = createInitialState(NOW);
    const t1 = new Date(NOW + 10 * HOUR_MS).toISOString(); // 60m: +10h to +11h
    const tOverlap = new Date(NOW + 10.5 * HOUR_MS).toISOString(); // +10:30 to +11:00
    const tAdjacent = new Date(NOW + 11 * HOUR_MS).toISOString(); // +11:00 to +11:30

    const o1 = createOffer(state, {
      mentorId: 'm-diya',
      title: 'Block 1',
      category: 'Design',
      level: 'Beginner',
      durationMinutes: 60,
      creditCost: 2,
      slotStartTimes: [t1],
      now: NOW,
    });
    assert.equal(o1.ok, true);
    if (!o1.ok) return;
    state = o1.state;

    const o2 = createOffer(state, {
      mentorId: 'm-sneha',
      title: 'Block 2',
      category: 'Math & Data',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      slotStartTimes: [tOverlap, tAdjacent],
      now: NOW,
    });
    assert.equal(o2.ok, true);
    if (!o2.ok) return;
    state = o2.state;

    const b1 = bookSlot(state, {
      learnerId: 'm-aarav',
      offerId: o1.offer.id,
      slotId: at(o1.offer.slots, 0).id,
      now: NOW,
    });
    assert.equal(b1.ok, true);
    if (!b1.ok) return;
    state = b1.state;

    // Overlapping slot blocked
    const overlapRes = bookSlot(state, {
      learnerId: 'm-aarav',
      offerId: o2.offer.id,
      slotId: at(o2.offer.slots, 0).id,
      now: NOW,
    });
    assert.equal(overlapRes.ok, false);

    // Adjacent back-to-back slot allowed
    const adjRes = bookSlot(state, {
      learnerId: 'm-aarav',
      offerId: o2.offer.id,
      slotId: at(o2.offer.slots, 1).id,
      now: NOW,
    });
    assert.equal(adjRes.ok, true);
  });

  it('refunds 100% if cancelled >= 2h before start and Math.floor(50%) if < 2h, releasing the slot', () => {
    let state = createInitialState(NOW);
    const guitarOffer = state.offers.find((o) => o.id === 'of-guitar')!; // cost 3
    const nearSlot = guitarOffer.slots[0]; // +75 mins (< 2h)
    const farSlot = guitarOffer.slots[1];  // > 2 days (>= 2h)
    assert.ok(nearSlot);
    assert.ok(farSlot);

    // Book far slot and cancel >= 2h before -> 100% refund (3 cr)
    const bFar = bookSlot(state, {
      learnerId: 'm-aarav',
      offerId: guitarOffer.id,
      slotId: farSlot.id,
      now: NOW,
    });
    assert.equal(bFar.ok, true);
    if (!bFar.ok) return;
    assert.equal(getMemberBalance(bFar.state, 'm-aarav'), 7);

    const cFar = cancelBooking(bFar.state, {
      actorId: 'm-aarav',
      bookingId: bFar.bookingId,
      now: NOW,
    });
    assert.equal(cFar.ok, true);
    if (!cFar.ok) return;
    assert.equal(cFar.refundAmount, 3);
    assert.equal(cFar.isFullRefund, true);
    assert.equal(getMemberBalance(cFar.state, 'm-aarav'), 10);

    // Slot is released and can be booked again
    const updatedGuitar = cFar.state.offers.find((o) => o.id === guitarOffer.id)!;
    assert.equal(
      updatedGuitar.slots.find((s) => s.id === farSlot.id)?.bookedByBookingId,
      null,
    );

    // Cancelling an already Cancelled booking must fail
    const doubleCancel = cancelBooking(cFar.state, {
      actorId: 'm-aarav',
      bookingId: bFar.bookingId,
      now: NOW,
    });
    assert.equal(doubleCancel.ok, false);

    // Book near slot (+75 mins) and cancel < 2h before -> Math.floor(3 * 0.5) = 1 cr refund
    state = cFar.state;
    const bNear = bookSlot(state, {
      learnerId: 'm-aarav',
      offerId: guitarOffer.id,
      slotId: nearSlot.id,
      now: NOW,
    });
    assert.equal(bNear.ok, true);
    if (!bNear.ok) return;
    assert.equal(getMemberBalance(bNear.state, 'm-aarav'), 7);

    const cNear = cancelBooking(bNear.state, {
      actorId: 'm-aarav',
      bookingId: bNear.bookingId,
      now: NOW,
    });
    assert.equal(cNear.ok, true);
    if (!cNear.ok) return;
    assert.equal(cNear.refundAmount, 1);
    assert.equal(cNear.isFullRefund, false);
    assert.equal(getMemberBalance(cNear.state, 'm-aarav'), 8);
  });

  it('enforces Mentor Desk offer validation, sorted bookings, completion timing, and one-time 1-5 ratings', () => {
    let state = createInitialState(NOW);

    // Reject empty title, out-of-range creditCost, and 0 slots
    assert.equal(
      createOffer(state, {
        mentorId: 'm-aarav',
        title: '   ',
        category: 'Coding',
        level: 'Beginner',
        durationMinutes: 30,
        creditCost: 2,
        slotStartTimes: [new Date(NOW + DAY_MS).toISOString()],
        now: NOW,
      }).ok,
      false,
    );
    assert.equal(
      createOffer(state, {
        mentorId: 'm-aarav',
        title: 'Valid Title',
        category: 'Coding',
        level: 'Beginner',
        durationMinutes: 30,
        creditCost: 6,
        slotStartTimes: [new Date(NOW + DAY_MS).toISOString()],
        now: NOW,
      }).ok,
      false,
    );
    assert.equal(
      createOffer(state, {
        mentorId: 'm-aarav',
        title: 'Valid Title',
        category: 'Coding',
        level: 'Beginner',
        durationMinutes: 30,
        creditCost: 3,
        slotStartTimes: [],
        now: NOW,
      }).ok,
      false,
    );

    // Mentor bookings sorted ascending by startTime
    const diyaBookings = getMentorBookings(state, 'm-diya');
    for (let i = 1; i < diyaBookings.length; i += 1) {
      assert.ok(
        new Date(at(diyaBookings, i - 1).startTime).getTime() <=
          new Date(at(diyaBookings, i).startTime).getTime(),
      );
    }

    // Cannot complete a future Booked session before startTime
    const futureBooked = diyaBookings.find((b) => b.status === 'Booked')!;
    const earlyComplete = completeBooking(state, {
      mentorId: 'm-diya',
      bookingId: futureBooked.id,
      now: NOW,
    });
    assert.equal(earlyComplete.ok, false);

    // Aarav has BK-SEED-03 whose startTime was 90m ago -> completing credits Aarav (+3)
    const completeOk = completeBooking(state, {
      mentorId: 'm-aarav',
      bookingId: 'BK-SEED-03',
      now: NOW,
    });
    assert.equal(completeOk.ok, true);
    if (!completeOk.ok) return;
    state = completeOk.state;
    assert.equal(getMemberBalance(state, 'm-aarav'), 13);

    // Cannot complete a Cancelled session
    const gitOffer = state.offers.find((o) => o.id === 'of-git-cli')!;
    const bookedByDiya = bookSlot(state, {
      learnerId: 'm-diya',
      offerId: gitOffer.id,
      slotId: at(gitOffer.slots, 0).id,
      now: NOW,
    });
    assert.equal(bookedByDiya.ok, true);
    if (!bookedByDiya.ok) return;
    const cancelledByDiya = cancelBooking(bookedByDiya.state, {
      actorId: 'm-diya',
      bookingId: bookedByDiya.bookingId,
      now: NOW,
    });
    assert.equal(cancelledByDiya.ok, true);
    if (!cancelledByDiya.ok) return;

    const completeCancelled = completeBooking(cancelledByDiya.state, {
      mentorId: 'm-aarav',
      bookingId: bookedByDiya.bookingId,
      now: NOW + 10 * DAY_MS,
    });
    assert.equal(completeCancelled.ok, false);

    // Rating: Rohan rates completed BK-SEED-03 (of-react-ts already has one 5-star seed rating)
    // First test invalid score
    assert.equal(
      rateBooking(state, {
        learnerId: 'm-rohan',
        bookingId: 'BK-SEED-03',
        score: 6,
        now: NOW,
      }).ok,
      false,
    );

    const rateRes = rateBooking(state, {
      learnerId: 'm-rohan',
      bookingId: 'BK-SEED-03',
      score: 3,
      now: NOW,
    });
    assert.equal(rateRes.ok, true);
    if (!rateRes.ok) return;
    assert.equal(rateRes.newAverage, 4);
    assert.equal(getOfferRatingSummary(rateRes.state, 'of-react-ts').count, 2);

    // Rating a second time is blocked
    const secondRate = rateBooking(rateRes.state, {
      learnerId: 'm-rohan',
      bookingId: 'BK-SEED-03',
      score: 5,
      now: NOW,
    });
    assert.equal(secondRate.ok, false);
  });

  it('supports inline Roll Number updates and Demo Member switching', () => {
    const state = createInitialState(NOW);
    assert.equal(
      updateMemberRollNumber(state, 'm-aarav', '   ').ok,
      false,
    );
    const updated = updateMemberRollNumber(state, 'm-aarav', '23BCE1099');
    assert.equal(updated.ok, true);
    if (!updated.ok) return;
    assert.equal(
      updated.state.members.find((m) => m.id === 'm-aarav')?.rollNumber,
      '23BCE1099',
    );

    const switched = switchActiveMember(updated.state, 'm-diya');
    assert.equal(switched.ok, true);
    if (switched.ok) {
      assert.equal(switched.state.activeMemberId, 'm-diya');
    }
  });
});
