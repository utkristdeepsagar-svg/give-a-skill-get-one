import { useId } from 'react';

interface IllustrationProps {
  className?: string;
  decorative?: boolean;
}

export type CompanionVariant =
  | 'discover'
  | 'exchange'
  | 'grow'
  | 'teach'
  | 'celebrate';

interface LearningCompanionProps extends IllustrationProps {
  variant?: CompanionVariant;
}

export function SkillExchangeScene({
  className = '',
  decorative = false,
}: IllustrationProps) {
  const titleId = useId();

  return (
    <svg
      viewBox="0 0 640 540"
      className={`ss-character-art ${className}`}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-labelledby={decorative ? undefined : titleId}
    >
      <title id={titleId}>
        Two students sharing programming and creative skills across a laptop
      </title>
      <defs>
        <linearGradient id="ss-scene-background" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--ss-illustration-bg)" />
          <stop offset="1" stopColor="var(--ss-illustration-lavender)" />
        </linearGradient>
        <linearGradient id="ss-screen-glow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--ss-illustration-screen)" />
          <stop offset="1" stopColor="var(--ss-illustration-lavender)" />
        </linearGradient>
      </defs>

      <rect
        x="8"
        y="8"
        width="624"
        height="524"
        rx="52"
        fill="url(#ss-scene-background)"
      />
      <path
        d="M66 390C32 284 82 108 220 64c115-37 153 19 244 16 86-3 135 73 106 180-31 114-75 202-212 218-149 17-251-1-292-88Z"
        fill="var(--ss-illustration-blob)"
      />
      <circle
        cx="534"
        cy="420"
        r="66"
        fill="var(--ss-illustration-warm)"
        opacity="0.8"
      />
      <circle
        cx="100"
        cy="138"
        r="44"
        fill="var(--ss-illustration-paper)"
        opacity="0.7"
      />

      <g className="ss-skill-icon ss-skill-icon-one">
        <rect
          x="54"
          y="66"
          width="72"
          height="72"
          rx="23"
          fill="var(--ss-illustration-paper)"
          stroke="var(--ss-illustration-line)"
        />
        <path
          d="m82 90-12 12 12 12m20-24 12 12-12 12M94 82l-8 40"
          fill="none"
          stroke="var(--ss-illustration-primary)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      <g className="ss-skill-icon ss-skill-icon-two">
        <rect
          x="500"
          y="62"
          width="72"
          height="72"
          rx="23"
          fill="var(--ss-illustration-paper)"
          stroke="var(--ss-illustration-line)"
        />
        <path
          d="M536 80c-18 0-28 13-25 28 3 14 16 15 23 7 5-5 1-10-5-9-8 2-9-11 0-15 11-5 25 1 25 13 0 12-12 22-26 19"
          fill="none"
          stroke="var(--ss-illustration-primary)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="526" cy="91" r="3.5" fill="var(--ss-illustration-accent)" />
        <circle cx="542" cy="113" r="3.5" fill="var(--ss-illustration-secondary)" />
      </g>

      <g className="ss-skill-icon ss-skill-icon-three">
        <rect
          x="524"
          y="266"
          width="62"
          height="62"
          rx="21"
          fill="var(--ss-illustration-paper)"
          stroke="var(--ss-illustration-line)"
        />
        <path
          d="M550 306v-25l20-4v24m-20 0c0 5-5 9-10 8-6-1-8-6-5-10 3-4 9-5 15-2m20 4c0 5-5 9-10 8-6-1-8-6-5-10 3-4 9-5 15-2"
          fill="none"
          stroke="var(--ss-illustration-primary)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      <g className="ss-skill-icon ss-skill-icon-four">
        <rect
          x="48"
          y="274"
          width="70"
          height="62"
          rx="21"
          fill="var(--ss-illustration-paper)"
          stroke="var(--ss-illustration-line)"
        />
        <path
          d="M67 292h32c6 0 10 4 10 10s-4 10-10 10H86l-10 8v-8h-9c-6 0-10-4-10-10s4-10 10-10Z"
          fill="none"
          stroke="var(--ss-illustration-primary)"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M73 301h22"
          stroke="var(--ss-illustration-accent)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>

      <path
        d="M175 99c74-55 198-57 282 2"
        fill="none"
        stroke="var(--ss-illustration-primary)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="4 10"
        className="ss-exchange-dash"
        opacity="0.65"
      />
      <path
        d="m448 88 13 14-18 7"
        fill="none"
        stroke="var(--ss-illustration-primary)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <g className="ss-float">
        <rect
          x="246"
          y="42"
          width="148"
          height="48"
          rx="24"
          fill="var(--ss-illustration-paper)"
          stroke="var(--ss-illustration-line)"
        />
        <path
          d="M270 67h20m-6-6 6 6-6 6m70-12h20m-6-6 6 6-6 6"
          fill="none"
          stroke="var(--ss-illustration-primary)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="322" cy="66" r="13" fill="var(--ss-illustration-coin)" />
        <path
          d="M322 59v14m-5-11h7c5 0 5 6 0 6h-6c-5 0-5 6 0 6h8"
          fill="none"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      <ellipse
        cx="323"
        cy="462"
        rx="224"
        ry="31"
        fill="var(--ss-illustration-shadow)"
      />

      <g className="ss-character-float">
        <path
          d="M143 361c-20 29-35 58-38 86h87l45-80"
          fill="var(--ss-illustration-pants)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M215 365c11 32 25 57 46 80h66c-13-34-29-65-54-91"
          fill="var(--ss-illustration-pants)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M101 445h94c5 0 9 4 9 9v7H93c-5 0-8-5-5-9l13-7Zm157 0h67c8 0 14 4 18 11l3 5h-88v-16Z"
          fill="var(--ss-illustration-paper)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        <path
          d="M125 242c13-24 40-35 69-34 42 1 73 15 83 48l23 109c-44 24-135 24-177-1l22-122Z"
          fill="var(--ss-illustration-shirt-a)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M174 207v28c5 13 35 14 43 0v-32"
          fill="var(--ss-illustration-skin-a)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
        />
        <path
          d="m172 219 23 22 23-22"
          fill="none"
          stroke="var(--ss-illustration-paper)"
          strokeWidth="5"
          strokeLinecap="round"
        />

        <path
          d="M135 254c-20 22-34 55-39 91-2 16 21 22 29 8l35-62"
          fill="var(--ss-illustration-shirt-a)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M98 340c-4 14 4 26 17 25 12-1 21-11 20-23"
          fill="var(--ss-illustration-skin-a)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <g className="ss-character-head">
          <circle
            cx="143"
            cy="169"
            r="14"
            fill="var(--ss-illustration-skin-a)"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
          />
          <circle
            cx="238"
            cy="169"
            r="14"
            fill="var(--ss-illustration-skin-a)"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
          />
          <rect
            x="145"
            y="111"
            width="92"
            height="116"
            rx="43"
            fill="var(--ss-illustration-skin-a)"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
          />
          <path
            d="M145 163c-11-37 6-67 39-72 40-7 66 19 57 75l-12-28c-22 9-45 6-63-7-2 15-9 25-21 32Z"
            fill="var(--ss-illustration-hair-a)"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M165 151c6-4 13-4 19 0m17 0c6-4 13-4 19 0"
            fill="none"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <g className="ss-character-eye">
            <ellipse cx="176" cy="164" rx="3.5" ry="5" fill="var(--ss-illustration-ink)" />
            <ellipse cx="211" cy="164" rx="3.5" ry="5" fill="var(--ss-illustration-ink)" />
          </g>
          <path
            d="M193 166v12l6 2m-16 14c9 9 23 9 31-1"
            fill="none"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="163" cy="183" r="7" fill="var(--ss-illustration-blush)" opacity="0.6" />
          <circle cx="222" cy="183" r="7" fill="var(--ss-illustration-blush)" opacity="0.6" />
        </g>

        <g className="ss-character-gesture">
          <path
            d="M255 248c19 19 28 42 34 70l35-23c12-8 25 9 14 19l-49 43c-10 8-22 3-27-8l-29-65"
            fill="var(--ss-illustration-shirt-a)"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M321 297c7-10 14-17 21-23 5-4 11 2 8 7l-7 10c12-5 22-4 21 3-1 8-17 18-29 23"
            fill="var(--ss-illustration-skin-a)"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>

      <g className="ss-character-float-alt">
        <path
          d="M380 357c-17 32-25 61-26 88h70l35-79"
          fill="var(--ss-illustration-pants-b)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M443 363c9 29 24 57 46 82h58c-12-37-30-68-56-94"
          fill="var(--ss-illustration-pants-b)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M351 444h76v17h-85c-5 0-7-6-3-9l12-8Zm137 0h59l15 10c4 3 2 7-3 7h-71v-17Z"
          fill="var(--ss-illustration-paper)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        <path
          d="M361 244c16-27 42-37 75-36 37 1 65 15 76 44l19 114c-43 22-133 23-177 0l7-122Z"
          fill="var(--ss-illustration-shirt-b)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M414 205v31c8 12 33 12 41-1v-31"
          fill="var(--ss-illustration-skin-b)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
        />
        <path
          d="M400 224c20 14 47 15 69 0"
          fill="none"
          stroke="var(--ss-illustration-paper)"
          strokeWidth="5"
          strokeLinecap="round"
        />

        <g className="ss-character-wave">
          <path
            d="M493 246c18-10 29-29 36-53l9-34c4-15 24-12 24 3l-2 54c-1 37-17 70-45 88"
            fill="var(--ss-illustration-shirt-b)"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M537 164c-7-14-5-30-2-44 2-8 10-7 11 0l1 14 3-28c1-8 10-8 11 0l-1 27 6-22c2-8 11-5 10 3l-6 27 7-13c4-7 12-2 9 5l-12 30c-5 13-15 21-27 21"
            fill="var(--ss-illustration-skin-b)"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        <g className="ss-character-head-alt">
          <circle
            cx="389"
            cy="166"
            r="14"
            fill="var(--ss-illustration-skin-b)"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
          />
          <circle
            cx="483"
            cy="166"
            r="14"
            fill="var(--ss-illustration-skin-b)"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
          />
          <rect
            x="390"
            y="106"
            width="93"
            height="119"
            rx="44"
            fill="var(--ss-illustration-skin-b)"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
          />
          <path
            d="M388 160c-9-33 2-64 31-74 37-13 72 9 69 68l-11 18-5-38c-21 4-44-4-58-18-4 19-13 33-26 44Z"
            fill="var(--ss-illustration-hair-b)"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M395 122c-15 3-20 18-13 29m94-29c16 2 22 16 16 29"
            fill="none"
            stroke="var(--ss-illustration-hair-b)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M409 150c6-4 13-4 18 0m17 0c6-4 13-4 19 0"
            fill="none"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <g className="ss-character-eye ss-character-eye-delay">
            <ellipse cx="420" cy="163" rx="3.5" ry="5" fill="var(--ss-illustration-ink)" />
            <ellipse cx="454" cy="163" rx="3.5" ry="5" fill="var(--ss-illustration-ink)" />
          </g>
          <path
            d="M437 165v12l6 2m-18 14c10 9 23 8 31-2"
            fill="none"
            stroke="var(--ss-illustration-ink)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="406" cy="183" r="7" fill="var(--ss-illustration-blush)" opacity="0.55" />
          <circle cx="468" cy="183" r="7" fill="var(--ss-illustration-blush)" opacity="0.55" />
        </g>

        <path
          d="M369 253c-20 19-30 47-34 78l-30 22c-13 9-2 28 12 21l47-26c12-7 20-18 24-32l12-43"
          fill="var(--ss-illustration-shirt-b)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M337 329c-10 1-25 9-34 17-7 6-1 16 7 12l12-7c-3 10 2 17 11 12 10-6 17-15 20-25"
          fill="var(--ss-illustration-skin-b)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      <g className="ss-laptop-float">
        <path
          d="M246 311c0-7 5-12 12-12h140c7 0 12 5 12 12v91H246v-91Z"
          fill="var(--ss-illustration-laptop)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
        />
        <rect
          x="258"
          y="311"
          width="140"
          height="78"
          rx="5"
          fill="url(#ss-screen-glow)"
        />
        <path
          d="m287 334-12 11 12 11m24-22 12 11-12 11m-9-29-9 36"
          fill="none"
          stroke="var(--ss-illustration-primary)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M335 331h42m-42 13h32m-32 13h46"
          stroke="var(--ss-illustration-paper)"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M226 401h205l-17 22c-3 4-8 6-13 6H252c-6 0-11-3-14-8l-12-20Z"
          fill="var(--ss-illustration-paper)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M305 402h48l-5 8h-38l-5-8Z"
          fill="var(--ss-illustration-line)"
        />
      </g>

      <g className="ss-book-float">
        <path
          d="m408 408 91 8-8 24-91-8 8-24Z"
          fill="var(--ss-illustration-book)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="m417 384 88 8-8 24-88-8 8-24Z"
          fill="var(--ss-illustration-paper)"
          stroke="var(--ss-illustration-ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="m426 392 55 5"
          stroke="var(--ss-illustration-primary)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>

      <g className="ss-sparkle ss-sparkle-one" fill="var(--ss-illustration-accent)">
        <path d="m152 53 5 12 12 5-12 5-5 12-5-12-12-5 12-5 5-12Z" />
      </g>
      <g className="ss-sparkle ss-sparkle-two" fill="var(--ss-illustration-primary)">
        <path d="m478 191 4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z" />
      </g>
    </svg>
  );
}

export function LearningCompanion({
  variant = 'discover',
  className = '',
  decorative = false,
}: LearningCompanionProps) {
  const titleId = useId();
  const labels: Record<CompanionVariant, string> = {
    discover: 'A curious student discovering a new skill',
    exchange: 'A student exchanging time credits for shared learning',
    grow: 'A student growing their skills with books and a laptop',
    teach: 'A friendly student mentor waving beside a laptop',
    celebrate: 'A student celebrating a successful skill exchange',
  };

  return (
    <svg
      viewBox="0 0 300 220"
      className={`ss-companion-art ${className}`}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-labelledby={decorative ? undefined : titleId}
    >
      <title id={titleId}>{labels[variant]}</title>
      <ellipse cx="150" cy="186" rx="104" ry="18" fill="var(--ss-illustration-shadow)" />
      <circle cx="150" cy="111" r="94" fill="var(--ss-illustration-blob)" />
      <circle cx="229" cy="54" r="31" fill="var(--ss-illustration-warm)" />

      {variant === 'discover' && (
        <g className="ss-float">
          <rect x="24" y="36" width="68" height="51" rx="14" fill="var(--ss-illustration-paper)" stroke="var(--ss-illustration-line)" />
          <circle cx="42" cy="53" r="6" fill="var(--ss-illustration-primary)" />
          <path d="M54 51h25M36 68h43" stroke="var(--ss-illustration-line-strong)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="229" cy="90" r="25" fill="var(--ss-illustration-paper)" stroke="var(--ss-illustration-primary)" strokeWidth="4" />
          <path d="m246 108 18 18" stroke="var(--ss-illustration-primary)" strokeWidth="6" strokeLinecap="round" />
          <path d="m219 90 7 7 13-16" fill="none" stroke="var(--ss-illustration-secondary)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {(variant === 'exchange' || variant === 'celebrate') && (
        <g className="ss-float-alt">
          <path d="M66 67c37-37 123-50 171-5" fill="none" stroke="var(--ss-illustration-primary)" strokeWidth="3" strokeDasharray="4 8" strokeLinecap="round" className="ss-exchange-dash" />
          <path d="m226 51 14 12-16 7" fill="none" stroke="var(--ss-illustration-primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="64" cy="70" r="24" fill="var(--ss-illustration-coin)" stroke="var(--ss-illustration-ink)" strokeWidth="2.5" />
          <path d="M64 57v26m-8-19h11c8 0 8 9 0 9h-9c-8 0-8 10 0 10h13" fill="none" stroke="var(--ss-illustration-ink)" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {variant === 'grow' && (
        <g className="ss-float-alt">
          <path d="M230 143c-4-38 0-64 4-86" fill="none" stroke="var(--ss-illustration-secondary)" strokeWidth="4" strokeLinecap="round" />
          <path d="M233 87c-24 1-31-14-30-28 18-1 31 8 30 28Zm1-20c3-20 16-29 32-27 0 18-11 30-32 27Z" fill="var(--ss-illustration-leaf)" stroke="var(--ss-illustration-ink)" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M207 140h53l-7 37h-39l-7-37Z" fill="var(--ss-illustration-book)" stroke="var(--ss-illustration-ink)" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      )}

      <g className="ss-character-float">
        <path
          d="M87 139c7-25 27-37 59-37 33 0 55 12 64 37l15 49H73l14-49Z"
          fill={variant === 'teach' ? 'var(--ss-illustration-shirt-b)' : 'var(--ss-illustration-shirt-a)'}
          stroke="var(--ss-illustration-ink)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M134 99v21c6 9 25 9 31 0V96" fill="var(--ss-illustration-skin-a)" stroke="var(--ss-illustration-ink)" strokeWidth="2.5" />
        <g className="ss-character-head">
          <circle cx="107" cy="78" r="10" fill="var(--ss-illustration-skin-a)" stroke="var(--ss-illustration-ink)" strokeWidth="2.5" />
          <circle cx="186" cy="78" r="10" fill="var(--ss-illustration-skin-a)" stroke="var(--ss-illustration-ink)" strokeWidth="2.5" />
          <rect x="109" y="35" width="76" height="84" rx="36" fill="var(--ss-illustration-skin-a)" stroke="var(--ss-illustration-ink)" strokeWidth="2.5" />
          <path d="M108 77C99 46 113 21 143 18c32-4 51 17 44 61l-9-21c-19 7-37 4-51-6-3 12-9 20-19 25Z" fill="var(--ss-illustration-hair-a)" stroke="var(--ss-illustration-ink)" strokeWidth="2.5" strokeLinejoin="round" />
          <g className="ss-character-eye">
            <ellipse cx="134" cy="76" rx="3" ry="4" fill="var(--ss-illustration-ink)" />
            <ellipse cx="162" cy="76" rx="3" ry="4" fill="var(--ss-illustration-ink)" />
          </g>
          <path d="M126 65c5-3 10-3 14 0m14 0c5-3 10-3 14 0m-20 12v8l5 2m-15 10c7 7 17 7 24 0" fill="none" stroke="var(--ss-illustration-ink)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="121" cy="91" r="5" fill="var(--ss-illustration-blush)" opacity="0.6" />
          <circle cx="174" cy="91" r="5" fill="var(--ss-illustration-blush)" opacity="0.6" />
        </g>

        {variant === 'teach' || variant === 'celebrate' ? (
          <g className="ss-character-wave">
            <path d="M196 140c18-8 25-24 29-42l4-19c3-11 18-9 18 3v35c0 25-11 45-31 57" fill={variant === 'teach' ? 'var(--ss-illustration-shirt-b)' : 'var(--ss-illustration-shirt-a)'} stroke="var(--ss-illustration-ink)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M229 83c-5-10-4-22-1-32 2-6 8-5 8 1v10l3-20c1-6 8-5 8 1l-1 19 5-15c2-6 9-3 7 3l-6 22c-3 10-10 16-19 17" fill="var(--ss-illustration-skin-a)" stroke="var(--ss-illustration-ink)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : (
          <path d="M91 139c-14 8-25 22-31 39m139-39c13 7 23 19 30 35" fill="none" stroke="var(--ss-illustration-ink)" strokeWidth="18" strokeLinecap="round" />
        )}
      </g>

      {(variant === 'grow' || variant === 'teach' || variant === 'discover') && (
        <g className="ss-laptop-float">
          <path d="M94 137c0-4 3-7 7-7h96c4 0 7 3 7 7v46H94v-46Z" fill="var(--ss-illustration-laptop)" stroke="var(--ss-illustration-ink)" strokeWidth="2.5" />
          <rect x="103" y="139" width="92" height="35" rx="3" fill="var(--ss-illustration-screen)" />
          <path d="m129 147-8 7 8 7m16-14 8 7-8 7m-6-19-5 25m23-17h22m-22 10h16" fill="none" stroke="var(--ss-illustration-paper)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M82 182h135l-12 13H95l-13-13Z" fill="var(--ss-illustration-paper)" stroke="var(--ss-illustration-ink)" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      )}

      {(variant === 'exchange' || variant === 'celebrate') && (
        <g className="ss-book-float">
          <path d="M76 142c24-8 47-5 72 10 24-15 49-18 75-10l-6 48c-25-6-48-2-69 10-23-12-45-16-70-10l-2-48Z" fill="var(--ss-illustration-paper)" stroke="var(--ss-illustration-ink)" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M148 152v48M91 156c15-2 28 1 41 7m-42 7c15-2 28 1 41 7m34-21c14-6 27-8 42-6m-41 20c14-6 26-8 40-6" fill="none" stroke="var(--ss-illustration-primary)" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {variant === 'celebrate' && (
        <g className="ss-sparkle" fill="var(--ss-illustration-accent)">
          <path d="m233 28 5 12 12 5-12 5-5 12-5-12-12-5 12-5 5-12Zm-196 77 4 9 9 4-9 4-4 9-4-9-9-4 9-4 4-9Z" />
        </g>
      )}
    </svg>
  );
}
