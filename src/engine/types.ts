export const INITIAL_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const FULL_REFUND_WINDOW_MS = 2 * 60 * 60 * 1000;
export const MIN_CREDIT_COST = 1;
export const MAX_CREDIT_COST = 5;

export const SKILL_CATEGORIES = [
  'Coding',
  'Design',
  'Math & Data',
  'Languages',
  'Music & Arts',
  'Career & Writing',
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;
export type SkillLevel = (typeof SKILL_LEVELS)[number];

export const DURATION_OPTIONS = [30, 60] as const;
export type SessionDuration = (typeof DURATION_OPTIONS)[number];

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerEntryType = 'booking' | 'refund' | 'earning';

export interface Member {
  id: string;
  name: string;
  rollNumber: string;
  department: string;
  year: string;
  avatarColor: string;
}

export interface TimeSlot {
  id: string;
  offerId: string;
  startTime: string; // ISO-8601
  endTime: string;   // ISO-8601
  bookedByBookingId: string | null;
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMinutes: SessionDuration;
  creditCost: number;
  slots: TimeSlot[];
  createdAt: string;
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  creditCost: number;
  durationMinutes: SessionDuration;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  createdAt: string;
  cancelledAt?: string;
  refundAmount?: number;
  completedAt?: string;
  rated: boolean;
  ratingScore?: number;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  type: LedgerEntryType;
  amount: number; // negative for booking, non-negative for refund/earning
  bookingId: string;
  offerId: string;
  description: string;
  createdAt: string;
}

export interface RatingRecord {
  id: string;
  offerId: string;
  bookingId: string;
  learnerId: string;
  score: number; // 1..5
  createdAt: string;
}

export interface SkillSwapState {
  version: number;
  activeMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
  ratings: RatingRecord[];
}

export type ActionResult<T = object> =
  | ({ ok: true; state: SkillSwapState } & T)
  | { ok: false; error: string };
