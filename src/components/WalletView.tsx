import { ArrowDownLeft, ArrowUpRight, Coins, Receipt, RotateCcw } from 'lucide-react';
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
      : ledgerEntries.filter((e) => e.type === typeFilter);

  const typeBadge: Record<
    LedgerEntryType,
    { label: string; bg: string; fg: string; icon: typeof ArrowUpRight }
  > = {
    booking: {
      label: 'Booking',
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
      label: 'Earning',
      bg: 'var(--ss-emerald-soft)',
      fg: 'var(--ss-emerald)',
      icon: ArrowDownLeft,
    },
  };

  return (
    <div className="space-y-6">
      <section className="ss-card rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--ss-primary)' }}
            >
              Time-Credit Ledger · {activeMember.name} ({activeMember.rollNumber})
            </p>
            <h1 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">
              Wallet Balance: {walletSummary.balance} credits
            </h1>
            <p
              className="mt-1 text-xs"
              style={{ color: 'var(--ss-text-muted)' }}
            >
              Invariant check: {walletSummary.initialCredits} starting credits +{' '}
              {walletSummary.netChange >= 0
                ? `+${walletSummary.netChange}`
                : walletSummary.netChange}{' '}
              ledger net ={' '}
              <strong style={{ color: 'var(--ss-text)' }}>
                {walletSummary.balance} credits
              </strong>
            </p>
          </div>

          <div
            className="inline-flex items-center gap-2.5 rounded-2xl border px-4 py-3"
            style={{
              backgroundColor: 'var(--ss-amber-soft)',
              borderColor: 'var(--ss-border-strong)',
              color: 'var(--ss-amber)',
            }}
          >
            <Coins className="h-6 w-6" />
            <div>
              <div className="text-[11px] font-bold uppercase">
                Available Now
              </div>
              <div className="text-xl font-extrabold">
                {walletSummary.balance} cr
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div
            className="rounded-2xl border p-3.5"
            style={{ backgroundColor: 'var(--ss-surface-muted)' }}
          >
            <div
              className="text-[11px] font-semibold"
              style={{ color: 'var(--ss-text-muted)' }}
            >
              Starting Grant
            </div>
            <div className="mt-1 text-lg font-bold">
              +{walletSummary.initialCredits} cr
            </div>
          </div>
          <div
            className="rounded-2xl border p-3.5"
            style={{
              backgroundColor: 'var(--ss-emerald-soft)',
              color: 'var(--ss-emerald)',
            }}
          >
            <div className="text-[11px] font-semibold">Mentor Earnings</div>
            <div className="mt-1 text-lg font-bold">
              +{walletSummary.totalEarned} cr
            </div>
          </div>
          <div
            className="rounded-2xl border p-3.5"
            style={{
              backgroundColor: 'var(--ss-primary-soft)',
              color: 'var(--ss-primary-ink)',
            }}
          >
            <div className="text-[11px] font-semibold">Refunds Received</div>
            <div className="mt-1 text-lg font-bold">
              +{walletSummary.totalRefunded} cr
            </div>
          </div>
          <div
            className="rounded-2xl border p-3.5"
            style={{
              backgroundColor: 'var(--ss-rose-soft)',
              color: 'var(--ss-rose)',
            }}
          >
            <div className="text-[11px] font-semibold">Bookings Spent</div>
            <div className="mt-1 text-lg font-bold">
              -{walletSummary.totalSpent} cr
            </div>
          </div>
        </div>
      </section>

      <section className="ss-card rounded-3xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Receipt
              className="h-5 w-5"
              style={{ color: 'var(--ss-primary)' }}
            />
            <h2 className="text-lg font-bold">
              Ledger Entries ({visibleEntries.length})
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['all', 'booking', 'refund', 'earning'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition"
                style={{
                  backgroundColor:
                    typeFilter === type
                      ? 'var(--ss-primary)'
                      : 'var(--ss-surface-muted)',
                  color:
                    typeFilter === type ? 'var(--ss-on-primary)' : 'var(--ss-text-muted)',
                }}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {visibleEntries.length === 0 ? (
          <div
            className="mt-6 rounded-2xl border border-dashed p-8 text-center"
            style={{ backgroundColor: 'var(--ss-surface-muted)' }}
          >
            <p className="text-sm font-semibold">No ledger entries yet.</p>
            <p
              className="mt-1 text-xs"
              style={{ color: 'var(--ss-text-muted)' }}
            >
              Your starting balance of 10 credits is ready. Book a session in
              Marketplace or complete a session as a mentor to record entries.
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y">
            {visibleEntries.map((entry) => {
              const meta = typeBadge[entry.type];
              const Icon = meta.icon;
              const isPositive = entry.amount >= 0;
              return (
                <div
                  key={entry.id}
                  className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-0.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold"
                      style={{ backgroundColor: meta.bg, color: meta.fg }}
                    >
                      <Icon className="h-3 w-3" />
                      {meta.label}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">
                        {entry.description}
                      </p>
                      <p
                        className="mt-0.5 text-xs"
                        style={{ color: 'var(--ss-text-muted)' }}
                      >
                        Booking{' '}
                        <span
                          className="font-mono font-semibold"
                          style={{ color: 'var(--ss-text)' }}
                        >
                          {entry.bookingId}
                        </span>{' '}
                        · {formatDateTime(entry.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div
                    className="font-mono text-sm font-extrabold sm:text-right"
                    style={{
                      color:
                        entry.amount > 0
                          ? 'var(--ss-emerald)'
                          : entry.amount < 0
                            ? 'var(--ss-rose)'
                            : 'var(--ss-text-muted)',
                    }}
                  >
                    {isPositive ? `+${entry.amount}` : entry.amount} cr
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
