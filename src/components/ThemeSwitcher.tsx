import type { SkillSwapTheme } from '@/hooks/useTheme.ts';

interface ThemeSwitcherProps {
  theme: SkillSwapTheme;
  onChange: (theme: SkillSwapTheme) => void;
}

const OPTIONS: {
  id: SkillSwapTheme;
  label: string;
  swatch: string;
}[] = [
  { id: 'cream', label: 'Warm Cream', swatch: 'oklch(0.9801 0.0074 80.72)' },
  { id: 'lavender', label: 'Soft Lavender', swatch: 'oklch(0.63 0.17 297)' },
  { id: 'plum', label: 'Evening Plum', swatch: 'oklch(0.36 0.14 293)' },
];

export function ThemeSwitcher({ theme, onChange }: ThemeSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Theme switcher"
      className="ss-theme-switcher inline-flex items-center gap-0.5 rounded-full border p-1"
      style={{
        backgroundColor: 'var(--ss-surface-muted)',
        borderColor: 'var(--ss-border)',
      }}
    >
      {OPTIONS.map((opt) => {
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            title={`Switch to ${opt.label} theme`}
            aria-label={`${opt.label} theme`}
            aria-pressed={active}
            className="inline-flex min-h-7 items-center gap-1.5 rounded-full px-2 py-1.5 text-[11px] font-semibold transition"
            style={{
              backgroundColor: active ? 'var(--ss-surface)' : 'transparent',
              color: active ? 'var(--ss-text)' : 'var(--ss-text-muted)',
              boxShadow: active ? 'var(--ss-shadow-sm)' : 'none',
            }}
          >
            <span
              className="h-3 w-3 rounded-full border"
              style={{
                backgroundColor: opt.swatch,
                borderColor: 'var(--ss-border-strong)',
              }}
            />
            <span className="hidden sm:inline">{opt.label.split(' ')[1]}</span>
          </button>
        );
      })}
    </div>
  );
}
