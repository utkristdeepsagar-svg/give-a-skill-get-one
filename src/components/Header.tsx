import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  Coins,
  GraduationCap,
  RotateCcw,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { getMemberBalance } from '@/engine/rules.ts';
import type { Member, SkillSwapState } from '@/engine/types.ts';
import type { SkillSwapTheme } from '@/hooks/useTheme.ts';
import { InlineRollNumber } from './InlineRollNumber.tsx';
import { ThemeSwitcher } from './ThemeSwitcher.tsx';

export type AppView = 'marketplace' | 'wallet' | 'sessions' | 'mentor';

interface HeaderProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onNavigateHome: () => void;
  theme: SkillSwapTheme;
  onChangeTheme: (theme: SkillSwapTheme) => void;
  state: SkillSwapState;
  activeMember: Member;
  activeBalance: number;
  activeBookingsCount: number;
  mentorBookedCount: number;
  onSwitchMember: (memberId: string) => void;
  onUpdateRollNumber: (rollNumber: string) => Promise<{ ok: boolean }>;
  onResetDemoData: () => void;
}

export function Header({
  activeView,
  onChangeView,
  onNavigateHome,
  theme,
  onChangeTheme,
  state,
  activeMember,
  activeBalance,
  activeBookingsCount,
  mentorBookedCount,
  onSwitchMember,
  onUpdateRollNumber,
  onResetDemoData,
}: HeaderProps) {
  const navItems: {
    id: AppView;
    label: string;
    icon: typeof BookOpen;
    badge?: string | undefined;
  }[] = [
    { id: 'marketplace', label: 'Marketplace', icon: BookOpen },
    {
      id: 'wallet',
      label: 'Wallet',
      icon: Wallet,
      badge: `${activeBalance} cr`,
    },
    {
      id: 'sessions',
      label: 'My Sessions',
      icon: CalendarClock,
      badge: `${activeBookingsCount}/3`,
    },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      icon: GraduationCap,
      badge: mentorBookedCount > 0 ? String(mentorBookedCount) : undefined,
    },
  ];

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--ss-surface) 90%, transparent)',
        borderColor: 'var(--ss-border)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          {/* Logo -> Landing Page + inline Roll Number */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              title="Back to SkillSwap Landing Page"
              className="flex items-center gap-2.5 text-left transition hover:opacity-85"
            >
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl text-ss-on-primary shadow-xs"
                style={{ backgroundColor: 'var(--ss-primary)' }}
              >
                <Sparkles className="h-4 w-4" />
              </span>
              <span>
                <span className="block font-bold leading-tight">SkillSwap</span>
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-medium"
                  style={{ color: 'var(--ss-text-muted)' }}
                >
                  <ArrowLeft className="h-2.5 w-2.5" />
                  Landing Page
                </span>
              </span>
            </button>

            <InlineRollNumber
              rollNumber={activeMember.rollNumber}
              onSave={onUpdateRollNumber}
              variant="header"
            />
          </div>

          {/* Controls: Theme Switcher, Balance pill, Demo Member Switcher, Reset Button */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <ThemeSwitcher theme={theme} onChange={onChangeTheme} />

            <button
              type="button"
              onClick={() => onChangeView('wallet')}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: 'var(--ss-amber-soft)',
                borderColor: 'var(--ss-border-strong)',
                color: 'var(--ss-amber)',
              }}
              title="View Wallet & Ledger"
            >
              <Coins className="h-3.5 w-3.5" />
              <span>{activeBalance} credits</span>
            </button>

            <div className="flex items-center gap-1.5">
              <label
                htmlFor="demo-member-switcher"
                className="hidden text-xs font-medium md:inline"
                style={{ color: 'var(--ss-text-muted)' }}
              >
                Demo Member:
              </label>
              <select
                id="demo-member-switcher"
                aria-label="Demo Member switcher"
                value={activeMember.id}
                onChange={(e) => onSwitchMember(e.target.value)}
                className="rounded-full border px-3 py-1.5 text-xs font-semibold shadow-2xs"
                style={{
                  backgroundColor: 'var(--ss-surface)',
                  borderColor: 'var(--ss-border)',
                  color: 'var(--ss-text)',
                }}
              >
                {state.members.map((member) => {
                  const bal = getMemberBalance(state, member.id);
                  return (
                    <option key={member.id} value={member.id}>
                      {member.name} ({member.rollNumber}) · {bal} cr
                    </option>
                  );
                })}
              </select>
            </div>

            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:opacity-85"
              style={{
                backgroundColor: 'var(--ss-surface)',
                borderColor: 'var(--ss-border)',
                color: 'var(--ss-text-muted)',
              }}
              title="Reset all demo offers, bookings, and ledger entries"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>

        {/* 4-View Navigation */}
        <nav
          aria-label="Primary navigation"
          className="-mb-px flex gap-1 overflow-x-auto pb-0.5"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                className="inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-semibold transition"
                style={{
                  borderColor: isActive ? 'var(--ss-primary)' : 'transparent',
                  color: isActive ? 'var(--ss-primary)' : 'var(--ss-text-muted)',
                }}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: isActive
                        ? 'var(--ss-primary-soft)'
                        : 'var(--ss-surface-muted)',
                      color: isActive
                        ? 'var(--ss-primary-ink)'
                        : 'var(--ss-text-muted)',
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
