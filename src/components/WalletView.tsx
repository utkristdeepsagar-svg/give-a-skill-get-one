import {
  ArrowDownLeft,
  ArrowUpRight,
  Coins,
  Receipt,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import type { WalletSummary } from '@/engine/rules.ts';
import type { LedgerEntry, LedgerEntryType, Member } from '@/engine/types.ts';
import { formatDateTime } from '@/utils/format.ts';

interface WalletViewProps {
  activeMember: Member;
  walletSummary: WalletSummary;
  ledgerEntries: LedgerEntry[];
}

export function WalletView({
  activeMember,
  walletSummary,
  ledgerEntries,
}: WalletViewProps) {
  const [typeFilter, setTypeFilter] = useState<'all' | LedgerEntryType>('all');

  const visibleEntries =
    typeFilter === 'all'
      ? ledgerEntries
      : ledgerEntries.filter((entry) => entry.type === typeFilter);

  const typeBadge: Record<
    LedgerEntryType,
    { label: string; bg: string; fg: string; icon: typeof ArrowUpRight }
  > = {
    booking: {
      label: 'Learning',
      bg: 'var(--ss-rose-soft)',
      fg: 'var(--ss-rose)',
      icon: ArrowUpRight,
    },
    refund: {
      label: 'Refund',
      bg: 'var(--ss-primary-soft)',
      fg: 'var(--ss-primary-ink)',
      icon: RotateCcw,
    },
    earning: {
      label: 'Teaching',
      bg: 'var(--ss-emerald-soft)',
      fg: 'var(--ss-emerald)',
      icon: ArrowDownLeft,
    },
  };

  const summaryItems = [
    {
      label: 'Earned by teaching',
      value: `+${walletSummary.totalEarned} cr`,
      icon: ArrowDownLeft,
      color: 'var(--ss-emerald)',
      background: 'var(--ss-emerald-soft)',
    },
    {
      label: 'Refunds received',
      value: `+${walletSummary.totalRefunded} cr`,
      icon: RotateCcw,
      color: 'var(--ss-primary-ink)',
      background: 'var(--ss-primary-soft)',
    },
    {
      label: 'Spent on learning',
      value: `-${walletSummary.totalSpent} cr`,
      icon: ArrowUpRight,
      color: 'var(--ss-rose)',
      background: 'var(--ss-rose-soft)',
    },
  ];

  return (
    <div className="space-y-7">
      <section
        className="ss-workspace-banner overflow-hidden rounded-[2rem] border shadow-sm"
        style={{
          background: 'linear-gradient(130deg, var(--ss-surface-lavender), var(--ss-warm))',
          borderColor: 'var(--ss-border-strong)',
        }}
      >
        <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
          <div className="p-6 sm:p-9">
            <p className="ss-section-label">Your time-credit wallet</p>
            <h1 className="font-display mt-5 text-3xl font-semibold sm:text-4xl">
              Every exchange keeps learning in motion.
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
              {activeMember.name} · {activeMember.rollNumber}
            </p>

            <div className="mt-8 flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Available to learn</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-display text-6xl font-semibold leading-none tracking-tight sm:text-7xl">
                    {walletSummary.balance}
                  </span>
                  <span className="text-base font-extrabold text-muted-foreground">credits</span>
                </div>
              </div>
              <span
                className="flex h-16 w-16 items-center justify-center rounded-[1.4rem] border bg-card shadow-sm"
                style={{ color: 'var(--ss-amber)' }}
                aria-hidden="true"
              >
                <Coins className="h-7 w-7" />
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-center border-t bg-card/60 p-6 backdrop-blur sm:p-8 lg:border-l lg:border-t-0">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-ss-primary" />
              <h2 className="text-sm font-extrabold">Your balance, made simple</h2>
            </div>
            <p className="mt-3 text-xs leading-6 text-muted-foreground">
              You began with <strong className="text-foreground">{walletSummary.initialCredits} credits</strong>. Teaching adds credits, booking spends them, and eligible cancellations return them.
            </p>
            <div className="mt-5 rounded-2xl border bg-card px-4 py-3 text-xs leading-5 text-muted-foreground">
              <span className="font-semibold">{walletSummary.initialCredits} starting</span>
              <span className="mx-2">+</span>
              <span className="font-semibold">
                {walletSummary.netChange >= 0 ? `+${walletSummary.netChange}` : walletSummary.netChange} ledger net
              </span>
              <span className="mx-2">=</span>
              <strong className="text-foreground">{walletSummary.balance} available</strong>
            </div>
          </div>
        </div>

        <div className="grid border-t bg-card/45 sm:grid-cols-3">
          {summaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-3 border-b p-5 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0 sm:px-6">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: item.background, color: item.color }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[0.7rem] font-semibold text-muted-foreground">{item.label}</p>
                  <p className="mt-0.5 text-lg font-extrabold" style={{ color: item.color }}>{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="ss-card rounded-[2rem] p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <Receipt className="h-5 w-5 text-ss-primary" />
              <h2 className="text-xl font-extrabold">Credit activity</h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {visibleEntries.length} {visibleEntries.length === 1 ? 'entry' : 'entries'} in your learning ledger
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter credit activity">
            {(['all', 'booking', 'refund', 'earning'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                aria-pressed={typeFilter === type}
                className="rounded-full px-3.5 py-2 text-xs font-bold capitalize transition"
                style={{
                  backgroundColor: typeFilter === type ? 'var(--ss-primary)' : 'var(--ss-surface-muted)',
                  color: typeFilter === type ? 'var(--ss-on-primary)' : 'var(--ss-text-muted)',
                }}
              >
                {type === 'all' ? 'All activity' : type}
              </button>
            ))}
          </div>
        </div>

        {visibleEntries.length === 0 ? (
          <div className="mt-6 rounded-[1.5rem] border border-dashed bg-muted/45 px-6 py-10 text-center">
            <Receipt className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-sm font-extrabold">No activity in this view yet.</p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-muted-foreground">
              Book a session in Marketplace or complete a session as a mentor to add a new ledger entry.
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y">
            {visibleEntries.map((entry) => {
              const meta = typeBadge[entry.type];
              const Icon = meta.icon;
              const isPositive = entry.amount >= 0;
              return (
                <article key={entry.id} className="grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <span
                      className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{ backgroundColor: meta.bg, color: meta.fg }}
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[0.65rem] font-extrabold uppercase tracking-wider" style={{ color: meta.fg }}>
                          {meta.label}
                        </span>
                        <span className="font-mono text-[0.65rem] text-muted-foreground">{entry.bookingId}</span>
                      </div>
                      <h3 className="mt-1 text-sm font-bold leading-6">{entry.description}</h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">{formatDateTime(entry.createdAt)}</p>
                    </div>
                  </div>
                  <div
                    className="pl-[3.4rem] font-mono text-base font-extrabold sm:pl-4 sm:text-right"
                    style={{
                      color: entry.amount > 0
                        ? 'var(--ss-emerald)'
                        : entry.amount < 0
                          ? 'var(--ss-rose)'
                          : 'var(--ss-text-muted)',
                    }}
                  >
                    {isPositive ? `+${entry.amount}` : entry.amount} cr
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
