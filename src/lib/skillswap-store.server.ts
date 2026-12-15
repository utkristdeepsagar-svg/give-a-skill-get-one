import { getCookie, setCookie } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Json } from "@/integrations/supabase/types";
import {
  addSlotsToOffer,
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  rateBooking,
  updateMemberRollNumber,
} from "@/engine/rules";
import { createInitialState } from "@/engine/seed";
import type { ActionResult, SkillSwapState } from "@/engine/types";
import type {
  SkillSwapActionInput,
  SkillSwapActionResult,
  SkillSwapWorkspaceData,
} from "./skillswap-actions";

const DEFAULT_WORKSPACE_ID = "default";
const WORKSPACE_COOKIE = "skillswap_workspace";
const WORKSPACE_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface WorkspaceRow {
  id: string;
  state: SkillSwapState;
  updatedAt: string;
}

function parseStoredState(value: Json): SkillSwapState {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("SkillSwap workspace data is invalid.");
  }
  const candidate = value as unknown as Partial<SkillSwapState>;
  if (
    typeof candidate.activeMemberId !== "string" ||
    !Array.isArray(candidate.members) ||
    candidate.members.length === 0 ||
    !Array.isArray(candidate.offers) ||
    !Array.isArray(candidate.bookings) ||
    !Array.isArray(candidate.ledger) ||
    !Array.isArray(candidate.ratings)
  ) {
    throw new Error("SkillSwap workspace data is incomplete.");
  }
  return value as unknown as SkillSwapState;
}

async function selectWorkspace(id: string): Promise<WorkspaceRow | null> {
  const { data, error } = await supabaseAdmin
    .from("skillswap_workspaces")
    .select("id, state, updated_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("SkillSwap workspace read failed", error);
    throw new Error("SkillSwap could not load this workspace.");
  }
  if (!data) return null;

  return {
    id: data.id,
    state: parseStoredState(data.state),
    updatedAt: data.updated_at,
  };
}

async function getCurrentWorkspace(): Promise<WorkspaceRow> {
  const cookieValue = getCookie(WORKSPACE_COOKIE);
  const workspaceId =
    cookieValue && WORKSPACE_ID_PATTERN.test(cookieValue)
      ? cookieValue
      : DEFAULT_WORKSPACE_ID;

  const selected = await selectWorkspace(workspaceId);
  if (selected) return selected;

  const fallback = await selectWorkspace(DEFAULT_WORKSPACE_ID);
  if (!fallback) throw new Error("SkillSwap demo data is unavailable.");
  return fallback;
}

export async function readSkillSwapWorkspace(): Promise<SkillSwapWorkspaceData> {
  const workspace = await getCurrentWorkspace();
  return {
    state: workspace.state,
    serverNow: Date.now(),
    isPersonalWorkspace: workspace.id !== DEFAULT_WORKSPACE_ID,
  };
}

async function saveWorkspaceState(
  workspace: WorkspaceRow,
  state: SkillSwapState,
  message: string,
): Promise<SkillSwapActionResult> {
  if (workspace.id === DEFAULT_WORKSPACE_ID) {
    const personalWorkspaceId = crypto.randomUUID();
    const { error } = await supabaseAdmin.from("skillswap_workspaces").insert({
      id: personalWorkspaceId,
      state: state as unknown as NonNullable<Json>,
    });

    if (error) {
      console.error("SkillSwap workspace creation failed", error);
      return { ok: false, error: "Your change could not be saved. Please try again." };
    }

    setCookie(WORKSPACE_COOKIE, personalWorkspaceId, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
    return { ok: true, state, message };
  }

  const nextUpdatedAt = new Date().toISOString();
  const { data, error } = await supabaseAdmin
    .from("skillswap_workspaces")
    .update({
      state: state as unknown as NonNullable<Json>,
      updated_at: nextUpdatedAt,
    })
    .eq("id", workspace.id)
    .eq("updated_at", workspace.updatedAt)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("SkillSwap workspace update failed", error);
    return { ok: false, error: "Your change could not be saved. Please try again." };
  }
  if (!data) {
    return {
      ok: false,
      error: "This workspace changed in another tab. Refresh and try again.",
    };
  }

  return { ok: true, state, message };
}

async function persistRuleResult<T>(
  workspace: WorkspaceRow,
  result: ActionResult<T>,
  successMessage: (result: Extract<ActionResult<T>, { ok: true }>) => string,
): Promise<SkillSwapActionResult> {
  if (!result.ok) return { ok: false, error: result.error };
  return saveWorkspaceState(workspace, result.state, successMessage(result));
}

export async function applySkillSwapAction(
  input: SkillSwapActionInput,
): Promise<SkillSwapActionResult> {
  const workspace = await getCurrentWorkspace();
  const now = Date.now();

  switch (input.action) {
    case "bookSlot":
      return persistRuleResult(
        workspace,
        bookSlot(workspace.state, {
          learnerId: input.memberId,
          offerId: input.offerId,
          slotId: input.slotId,
          now,
        }),
        (result) =>
          `Session booked! Booking ID: ${result.bookingId} (${result.booking.creditCost} credits deducted).`,
      );
    case "cancelBooking":
      return persistRuleResult(
        workspace,
        cancelBooking(workspace.state, {
          actorId: input.memberId,
          bookingId: input.bookingId,
          now,
        }),
        (result) =>
          `Booking cancelled (${result.isFullRefund ? "100%" : "50% floor"} refund: +${result.refundAmount} credits). Slot released.`,
      );
    case "createOffer":
      return persistRuleResult(
        workspace,
        createOffer(workspace.state, {
          mentorId: input.memberId,
          title: input.title,
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          category: input.category,
          level: input.level,
          durationMinutes: input.durationMinutes,
          creditCost: input.creditCost,
          slotStartTimes: input.slotStartTimes,
          now,
        }),
        (result) =>
          `Published "${result.offer.title}" with ${result.offer.slots.length} open slot(s).`,
      );
    case "addSlots":
      return persistRuleResult(
        workspace,
        addSlotsToOffer(workspace.state, {
          mentorId: input.memberId,
          offerId: input.offerId,
          slotStartTimes: input.slotStartTimes,
          now,
        }),
        (result) => `Added ${result.addedCount} new future slot(s).`,
      );
    case "completeBooking":
      return persistRuleResult(
        workspace,
        completeBooking(workspace.state, {
          mentorId: input.memberId,
          bookingId: input.bookingId,
          now,
        }),
        (result) =>
          `Session marked Completed! +${result.earnedCredits} credits earned to your Wallet.`,
      );
    case "rateBooking":
      return persistRuleResult(
        workspace,
        rateBooking(workspace.state, {
          learnerId: input.memberId,
          bookingId: input.bookingId,
          score: input.score,
          now,
        }),
        (result) =>
          `Rated ${result.rating.score}/5 stars! Offer average is now ${result.newAverage.toFixed(1)} ★.`,
      );
    case "updateRollNumber":
      return persistRuleResult(
        workspace,
        updateMemberRollNumber(
          workspace.state,
          input.memberId,
          input.rollNumber,
        ),
        (result) => `Roll Number updated to ${result.rollNumber}.`,
      );
    case "reset":
      return saveWorkspaceState(
        workspace,
        createInitialState(now),
        "Demo data reset to initial state (14 offers, 10 starting credits per student).",
      );
  }
}
