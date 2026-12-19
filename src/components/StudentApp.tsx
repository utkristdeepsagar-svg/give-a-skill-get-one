import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import type { useSkillSwap } from "@/hooks/useSkillSwap";
import type { SkillSwapTheme } from "@/hooks/useTheme";
import { Header, type AppView } from "./Header";
import {
  MarketplaceView,
  type MarketplaceFilters,
} from "./MarketplaceView";
import { MentorDeskView } from "./MentorDeskView";
import { MySessionsView } from "./MySessionsView";
import { WalletView } from "./WalletView";
import { TechAtmosphere } from "./TechAtmosphere";

interface StudentAppProps {
  skillSwap: ReturnType<typeof useSkillSwap>;
  theme: SkillSwapTheme;
  onChangeTheme: (theme: SkillSwapTheme) => void;
  onNavigateHome: () => void;
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  filters: MarketplaceFilters;
  onUpdateFilters: (filters: Partial<MarketplaceFilters>) => void;
}

export default function StudentApp({
  skillSwap,
  theme,
  onChangeTheme,
  onNavigateHome,
  activeView,
  onChangeView,
  filters,
  onUpdateFilters,
}: StudentAppProps) {
  const {
    state,
    now,
    activeMember,
    activeBalance,
    activeBookingsCount,
    walletSummary,
    ledgerEntries,
    learnerBookings,
    mentorBookings,
    mentorOffers,
    feedback,
    clearFeedback,
    handleSwitchMember,
    handleUpdateRollNumber,
    handleResetDemoData,
    handleBookSlot,
    handleCancelBooking,
    handleCreateOffer,
    handleAddSlots,
    handleCompleteBooking,
    handleRateBooking,
  } = skillSwap;

  const mentorBookedCount = mentorBookings.filter(
    (booking) => booking.status === "Booked",
  ).length;

  return (
    <div
      className="ss-futuristic ss-app-background relative isolate min-h-screen"
      style={{ color: "var(--ss-text)" }}
    >
      <TechAtmosphere />
      <Header
        activeView={activeView}
        onChangeView={onChangeView}
        onNavigateHome={onNavigateHome}
        theme={theme}
        onChangeTheme={onChangeTheme}
        state={state}
        activeMember={activeMember}
        activeBalance={activeBalance}
        activeBookingsCount={activeBookingsCount}
        mentorBookedCount={mentorBookedCount}
        onSwitchMember={handleSwitchMember}
        onUpdateRollNumber={handleUpdateRollNumber}
        onResetDemoData={handleResetDemoData}
      />

      <main className="relative mx-auto max-w-[76rem] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className="ss-toast-enter mb-6 flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-sm"
            style={
              feedback.kind === "error"
                ? {
                    backgroundColor: "var(--ss-rose-soft)",
                    borderColor: "var(--ss-rose)",
                    color: "var(--ss-rose)",
                  }
                : feedback.kind === "success"
                  ? {
                      backgroundColor: "var(--ss-emerald-soft)",
                      borderColor: "var(--ss-emerald)",
                      color: "var(--ss-emerald)",
                    }
                  : {
                      backgroundColor: "var(--ss-primary-soft)",
                      borderColor: "var(--ss-primary)",
                      color: "var(--ss-primary-ink)",
                    }
            }
          >
            <div className="flex items-start gap-2.5">
              {feedback.kind === "error" ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              ) : feedback.kind === "success" ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button
              type="button"
              onClick={clearFeedback}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 opacity-75 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div key={activeView} className="ss-page-enter">
        {activeView === "marketplace" && (
          <MarketplaceView
            state={state}
            now={now}
            activeMember={activeMember}
            activeBalance={activeBalance}
            activeBookingsCount={activeBookingsCount}
            filters={filters}
            onUpdateFilters={onUpdateFilters}
            onBookSlot={(offerId, slotId) => handleBookSlot({ offerId, slotId })}
            onUpdateRollNumber={handleUpdateRollNumber}
            onNavigateWallet={() => onChangeView("wallet")}
            onNavigateSessions={() => onChangeView("sessions")}
          />
        )}

        {activeView === "wallet" && (
          <WalletView
            activeMember={activeMember}
            walletSummary={walletSummary}
            ledgerEntries={ledgerEntries}
          />
        )}

        {activeView === "sessions" && (
          <MySessionsView
            state={state}
            now={now}
            activeMember={activeMember}
            activeBookingsCount={activeBookingsCount}
            bookings={learnerBookings}
            onCancelBooking={(bookingId) => handleCancelBooking({ bookingId })}
            onRateBooking={(bookingId, score) =>
              handleRateBooking({ bookingId, score })
            }
            onBrowseMarketplace={() => onChangeView("marketplace")}
          />
        )}

        {activeView === "mentor" && (
          <MentorDeskView
            state={state}
            now={now}
            activeMember={activeMember}
            mentorOffers={mentorOffers}
            mentorBookings={mentorBookings}
            onCreateOffer={handleCreateOffer}
            onAddSlots={(offerId, slotStartTimes) =>
              handleAddSlots({ offerId, slotStartTimes })
            }
            onCompleteBooking={(bookingId) =>
              handleCompleteBooking({ bookingId })
            }
          />
        )}
        </div>
      </main>
    </div>
  );
}
