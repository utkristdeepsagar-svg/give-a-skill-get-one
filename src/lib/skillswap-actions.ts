import { z } from "zod";
import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  type SkillSwapState,
} from "@/engine/types";

const memberId = z.string().trim().min(1).max(100);
const offerId = z.string().trim().min(1).max(120);
const slotId = z.string().trim().min(1).max(160);
const bookingId = z.string().trim().min(1).max(160);

export const skillSwapActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("bookSlot"),
    memberId,
    offerId,
    slotId,
  }),
  z.object({
    action: z.literal("cancelBooking"),
    memberId,
    bookingId,
  }),
  z.object({
    action: z.literal("createOffer"),
    memberId,
    title: z.string().max(160),
    description: z.string().max(2000).optional(),
    category: z.enum(SKILL_CATEGORIES),
    level: z.enum(SKILL_LEVELS),
    durationMinutes: z.union([z.literal(30), z.literal(60)]),
    creditCost: z.number().int(),
    slotStartTimes: z.array(z.string().max(80)).max(50),
  }),
  z.object({
    action: z.literal("addSlots"),
    memberId,
    offerId,
    slotStartTimes: z.array(z.string().max(80)).max(50),
  }),
  z.object({
    action: z.literal("completeBooking"),
    memberId,
    bookingId,
  }),
  z.object({
    action: z.literal("rateBooking"),
    memberId,
    bookingId,
    score: z.number().int(),
  }),
  z.object({
    action: z.literal("updateRollNumber"),
    memberId,
    rollNumber: z.string().max(100),
  }),
  z.object({
    action: z.literal("reset"),
  }),
]);

export type SkillSwapActionInput = z.infer<typeof skillSwapActionSchema>;

export type SkillSwapActionResult =
  | { ok: true; state: SkillSwapState; message: string }
  | { ok: false; error: string };

export interface SkillSwapWorkspaceData {
  state: SkillSwapState;
  serverNow: number;
  isPersonalWorkspace: boolean;
}
