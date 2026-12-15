import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  Coins,
  GraduationCap,
  Menu,
  RotateCcw,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { useState } from 'react';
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: {
    id: AppView;
    label: string;
    icon: typeof BookOpen;
    badge?: string | undefined;
  }[] = [
    { id: 'marketplace', label: 'Marketplace', icon: BookOpen },
    { id: 'wallet', label: 'Wallet', icon: Wallet, badge: `${activeBalance} cr` },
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

  const memberSelect = (mobile: boolean) => (
    <div className={mobile ? 'grid gap-2' : 'flex items-center gap-2'}>
      <label
        htmlFor={mobile ? 'demo-member-switcher-mobile' : 'demo-member-switcher'}
        className="text-[0.7rem] font-semibold text-muted-foreground"
      >
        Demo member
      </label>
      <select
        id={mobile ? 'demo-member-switcher-mobile' : 'demo-member-switcher'}
        aria-label="Demo Member switcher"
        value={activeMember.id}
        onChange={(event) => onSwitchMember(event.target.value)}
        className="min-w-0 rounded-full border bg-card px-3.5 py-2 text-xs font-bold text-foreground shadow-xs"
      >
        {state.members.map((member) => {
          const balance = getMemberBalance(state, member.id);
          return (
            <option key={member.id} value={member.id}>
              {member.name} · {balance} cr
            </option>
          );
        })}
      </select>
    </div>
  );

  const navigation = (mobile: boolean) => (
    <nav
      aria-label={mobile ? 'Mobile primary navigation' : 'Primary navigation'}
      className={
        mobile
          ? 'flex gap-1 overflow-x-auto border-t py-2 lg:hidden'
          : 'hidden items-center gap-1 lg:flex'
      }
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChangeView(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full font-semibold transition ${
              mobile ? 'px-3.5 py-2.5 text-xs' : 'px-4 py-2 text-[0.8rem]'
            }`}
            style={{
              backgroundColor: isActive ? 'var(--ss-primary-soft)' : 'transparent',
              color: isActive ? 'var(--ss-primary-ink)' : 'var(--ss-text-muted)',
            }}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span
                className="rounded-full px-2 py-0.5 text-[0.65rem] font-extrabold"
                style={{
                  backgroundColor: isActive ? 'var(--ss-surface)' : 'var(--ss-surface-muted)',
                  color: isActive ? 'var(--ss-primary-ink)' : 'var(--ss-text-muted)',
                }}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-xl"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--ss-bg) 91%, transparent)',
        borderColor: 'var(--ss-border)',
      }}
    >
      <div className="mx-auto max-w-[76rem] px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-[4.5rem] items-center justify-between gap-4 py-2.5">
          <button
            type="button"
            onClick={onNavigateHome}
            title="Back to SkillSwap Landing Page"
            className="flex shrink-0 items-center gap-2.5 text-left transition hover:opacity-80"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-[0.9rem] bg-ss-primary text-ss-on-primary shadow-xs">
              <Sparkles className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-base font-extrabold leading-tight">SkillSwap</span>
              <span className="mt-0.5 inline-flex items-center gap-1 text-[0.65rem] font-semibold text-muted-foreground">
                <ArrowLeft className="h-2.5 w-2.5" />
                Landing Page
              </span>
            </span>
          </button>

          <div className="hidden items-center gap-2.5 lg:flex">
            <ThemeSwitcher theme={theme} onChange={onChangeTheme} />
            <button
              type="button"
              onClick={() => onChangeView('wallet')}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-extrabold transition hover:-translate-y-0.5"
              style={{
                backgroundColor: 'var(--ss-amber-soft)',
                borderColor: 'var(--ss-border-strong)',
                color: 'var(--ss-amber)',
              }}
              title="View Wallet & Ledger"
            >
              <Coins className="h-3.5 w-3.5" />
              {activeBalance} credits
            </button>
            {memberSelect(false)}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => onChangeView('wallet')}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-extrabold"
              style={{ backgroundColor: 'var(--ss-amber-soft)', color: 'var(--ss-amber)' }}
            >
              <Coins className="h-3.5 w-3.5" />
              {activeBalance} cr
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? 'Close workspace menu' : 'Open workspace menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border bg-card"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div className="hidden items-center justify-between gap-4 border-t py-2.5 lg:flex">
          {navigation(false)}
          <div className="flex items-center gap-2">
            <InlineRollNumber
              rollNumber={activeMember.rollNumber}
              onSave={onUpdateRollNumber}
              variant="header"
            />
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[0.7rem] font-semibold text-muted-foreground transition hover:bg-accent hover:text-foreground"
              title="Reset all demo offers, bookings, and ledger entries"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>

        {navigation(true)}

        {mobileMenuOpen && (
          <div className="border-t py-5 lg:hidden">
            <div className="grid gap-4 rounded-[1.4rem] border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold">Workspace theme</span>
                <ThemeSwitcher theme={theme} onChange={onChangeTheme} />
              </div>
              {memberSelect(true)}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                <InlineRollNumber
                  rollNumber={activeMember.rollNumber}
                  onSave={onUpdateRollNumber}
                  variant="mobile"
                />
                <button
                  type="button"
                  onClick={onResetDemoData}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-muted-foreground"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo Data
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
