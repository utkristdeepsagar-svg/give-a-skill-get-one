import { Check, Pencil, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

interface InlineRollNumberProps {
  rollNumber: string;
  onSave: (nextRollNumber: string) => Promise<{ ok: boolean }>;
  variant?: 'header' | 'hero' | 'mobile';
}

export function InlineRollNumber({
  rollNumber,
  onSave,
  variant = 'header',
}: InlineRollNumberProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(rollNumber);

  useEffect(() => {
    setDraft(rollNumber);
    setEditing(false);
  }, [rollNumber]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await onSave(draft);
    if (res.ok) {
      setEditing(false);
    }
  };

  const handleCancel = () => {
    setDraft(rollNumber);
    setEditing(false);
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSubmit}
        className="inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 shadow-xs"
        style={{
          backgroundColor: 'var(--ss-surface)',
          borderColor: 'var(--ss-primary)',
        }}
      >
        <label className="sr-only" htmlFor={`roll-input-${variant}`}>
          Edit Roll Number
        </label>
        <input
          id={`roll-input-${variant}`}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') handleCancel();
          }}
          placeholder="e.g. CS24B042"
          autoFocus
          maxLength={24}
          className="w-28 bg-transparent text-sm font-semibold tracking-wide focus:outline-none sm:w-32"
          style={{ color: 'var(--ss-text)' }}
        />
        <button
          type="submit"
          title="Save Roll Number"
          aria-label="Save Roll Number"
          className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-ss-on-primary"
          style={{ backgroundColor: 'var(--ss-primary)' }}
        >
          <Check className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={handleCancel}
          title="Cancel"
          aria-label="Cancel editing Roll Number"
          className="inline-flex h-6 w-6 items-center justify-center rounded-lg"
          style={{ color: 'var(--ss-text-muted)' }}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </form>
    );
  }

  if (variant === 'hero') {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="group ss-card ss-card-interactive inline-flex items-center gap-3 rounded-2xl px-4 py-2.5 text-left"
        title="Click to edit Roll Number inline"
      >
        <div>
          <div
            className="text-[11px] font-bold uppercase tracking-wider"
            style={{ color: 'var(--ss-primary)' }}
          >
            Roll Number (Inline Editable)
          </div>
          <div className="font-mono text-base font-bold tracking-wide">
            {rollNumber}
          </div>
        </div>
        <span
          className="inline-flex h-7 w-7 items-center justify-center rounded-xl transition"
          style={{
            backgroundColor: 'var(--ss-primary-soft)',
            color: 'var(--ss-primary-ink)',
          }}
        >
          <Pencil className="h-3.5 w-3.5" />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className="group inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition"
      style={{
        backgroundColor: 'var(--ss-surface-muted)',
        borderColor: 'var(--ss-border)',
        color: 'var(--ss-text-muted)',
      }}
      title="Click to edit Roll Number inline"
    >
      <span>Roll No:</span>
      <span
        className="font-mono font-bold"
        style={{ color: 'var(--ss-text)' }}
      >
        {rollNumber}
      </span>
      <Pencil
        className="h-3 w-3 transition group-hover:scale-110"
        style={{ color: 'var(--ss-primary)' }}
      />
    </button>
  );
}
