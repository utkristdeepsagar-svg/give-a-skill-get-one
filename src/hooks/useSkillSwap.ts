import { useCallback, useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  getActiveBookingsCount,
  getLearnerBookings,
  getMemberBalance,
  getMemberById,
  getMemberLedger,
  getMemberWalletSummary,
  getMentorBookings,
  switchActiveMember,
} from "@/engine/rules";
import type {
  AddSlotsInput,
  BookSlotInput,
  CancelBookingInput,
  CompleteBookingInput,
  CreateOfferInput,
  RateBookingInput,
} from "@/engine/rules";
import { skillSwapQueryOptions, SKILL_SWAP_QUERY_KEY } from "@/lib/skillswap-query";
import { runSkillSwapAction } from "@/lib/skillswap.functions";
import type {
  SkillSwapActionInput,
  SkillSwapActionResult,
  SkillSwapWorkspaceData,
} from "@/lib/skillswap-actions";

const ACTIVE_MEMBER_STORAGE_KEY = "skillswap_active_member_v1";

export interface FeedbackBanner {
  id: number;
  kind: "success" | "error" | "info";
  message: string;
}

export function useSkillSwap() {
  const query = useSuspenseQuery(skillSwapQueryOptions());
  const queryClient = useQueryClient();
  const runServerAction = useServerFn(runSkillSwapAction);
  const [activeMemberId, setActiveMemberId] = useState(
    query.data.state.activeMemberId,
  );
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const [now, setNow] = useState(query.data.serverNow);

  const state = useMemo(
    () => ({ ...query.data.state, activeMemberId }),
    [activeMemberId, query.data.state],
  );

  useEffect(() => {
    setNow(Date.now());
    const interval = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(ACTIVE_MEMBER_STORAGE_KEY);
      if (stored && state.members.some((member) => member.id === stored)) {
        setActiveMemberId(stored);
      }
    } catch {
      // The demo remains usable when browser storage is unavailable.
    }
  }, [state.members]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 6000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const notify = useCallback((kind: FeedbackBanner["kind"], message: string) => {
    setFeedback({ id: Date.now(), kind, message });
  }, []);

  const mutation = useMutation({
    mutationFn: runServerAction,
    onSuccess: (result) => {
      if (!result.ok) {
        notify("error", result.error);
        return;
      }
      queryClient.setQueryData<SkillSwapWorkspaceData>(
        SKILL_SWAP_QUERY_KEY,
        (current) =>
          current
            ? {
                ...current,
                state: result.state,
                serverNow: Date.now(),
                isPersonalWorkspace: true,
              }
            : current,
      );
      setNow(Date.now());
      notify("success", result.message);
    },
    onError: () => {
      notify("error", "SkillSwap could not save your change. Please try again.");
    },
  });

  const runAction = useCallback(
    async (data: SkillSwapActionInput): Promise<SkillSwapActionResult> => {
      try {
        return await mutation.mutateAsync({ data });
      } catch {
        return {
          ok: false,
          error: "SkillSwap could not save your change. Please try again.",
        };
      }
    },
    [mutation.mutateAsync],
  );

  const activeMember = getMemberById(state, activeMemberId) ?? state.members[0];
  if (!activeMember) throw new Error("No SkillSwap demo members are available.");

  const handleSwitchMember = useCallback(
    (memberId: string) => {
      const result = switchActiveMember(state, memberId);
      if (!result.ok) {
        notify("error", result.error);
        return;
      }
      const nextMember = getMemberById(result.state, memberId);
      setActiveMemberId(memberId);
      try {
        window.localStorage.setItem(ACTIVE_MEMBER_STORAGE_KEY, memberId);
      } catch {
        // Member switching still works for this session.
      }
      notify(
        "info",
        `Switched active member to ${nextMember?.name ?? memberId} (${nextMember?.rollNumber ?? ""}).`,
      );
    },
    [notify, state],
  );

  const handleUpdateRollNumber = useCallback(
    (rollNumber: string) =>
      runAction({ action: "updateRollNumber", memberId: activeMember.id, rollNumber }),
    [activeMember.id, runAction],
  );

  const handleResetDemoData = useCallback(
    () => runAction({ action: "reset" }),
    [runAction],
  );

  const handleBookSlot = useCallback(
    (input: Omit<BookSlotInput, "learnerId" | "now">) =>
      runAction({ action: "bookSlot", memberId: activeMember.id, ...input }),
    [activeMember.id, runAction],
  );

  const handleCancelBooking = useCallback(
    (input: Omit<CancelBookingInput, "actorId" | "now">) =>
      runAction({ action: "cancelBooking", memberId: activeMember.id, ...input }),
    [activeMember.id, runAction],
  );

  const handleCreateOffer = useCallback(
    (input: Omit<CreateOfferInput, "mentorId" | "now">) =>
      runAction({ action: "createOffer", memberId: activeMember.id, ...input }),
    [activeMember.id, runAction],
  );

  const handleAddSlots = useCallback(
    (input: Omit<AddSlotsInput, "mentorId" | "now">) =>
      runAction({ action: "addSlots", memberId: activeMember.id, ...input }),
    [activeMember.id, runAction],
  );

  const handleCompleteBooking = useCallback(
    (input: Omit<CompleteBookingInput, "mentorId" | "now">) =>
      runAction({ action: "completeBooking", memberId: activeMember.id, ...input }),
    [activeMember.id, runAction],
  );

  const handleRateBooking = useCallback(
    (input: Omit<RateBookingInput, "learnerId" | "now">) =>
      runAction({ action: "rateBooking", memberId: activeMember.id, ...input }),
    [activeMember.id, runAction],
  );

  return {
    state,
    now,
    activeMember,
    activeBalance: getMemberBalance(state, activeMember.id),
    activeBookingsCount: getActiveBookingsCount(state, activeMember.id),
    walletSummary: getMemberWalletSummary(state, activeMember.id),
    ledgerEntries: getMemberLedger(state, activeMember.id),
    learnerBookings: getLearnerBookings(state, activeMember.id),
    mentorBookings: getMentorBookings(state, activeMember.id),
    mentorOffers: state.offers.filter((offer) => offer.mentorId === activeMember.id),
    feedback,
    isPending: mutation.isPending,
    clearFeedback: () => setFeedback(null),
    handleSwitchMember,
    handleUpdateRollNumber,
    handleResetDemoData,
    handleBookSlot,
    handleCancelBooking,
    handleCreateOffer,
    handleAddSlots,
    handleCompleteBooking,
    handleRateBooking,
  };
}
