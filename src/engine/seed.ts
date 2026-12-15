import type {
  Booking,
  LedgerEntry,
  Member,
  RatingRecord,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from './types.ts';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function makeIsoOffset(baseMs: number, offsetMs: number): string {
  // Align cleanly to nearest 5 minutes for neat UI display when positive
  const raw = baseMs + offsetMs;
  const rounded = Math.round(raw / (5 * 60_000)) * (5 * 60_000);
  return new Date(rounded).toISOString();
}

function getRequiredSlot(offer: SkillOffer, index: number): TimeSlot {
  const slot = offer.slots[index];
  if (!slot) throw new Error(`Missing seed slot ${index} for ${offer.id}.`);
  return slot;
}

function buildSlot(
  id: string,
  offerId: string,
  startIso: string,
  durationMinutes: SessionDuration,
  bookedByBookingId: string | null = null,
): TimeSlot {
  const startMs = new Date(startIso).getTime();
  return {
    id,
    offerId,
    startTime: startIso,
    endTime: new Date(startMs + durationMinutes * 60_000).toISOString(),
    bookedByBookingId,
  };
}

interface OfferBlueprint {
  id: string;
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMinutes: SessionDuration;
  creditCost: number;
  slotOffsetsMs: number[];
}

export function createInitialState(now: number = Date.now()): SkillSwapState {
  const members: Member[] = [
    {
      id: 'm-aarav',
      name: 'Aarav Mehta',
      rollNumber: 'CS24B042',
      department: 'Computer Science',
      year: 'Year 3',
      avatarColor: 'oklch(0.5106 0.2301 276.97)',
    },
    {
      id: 'm-diya',
      name: 'Diya Sharma',
      rollNumber: 'EC24B019',
      department: 'Electronics & Design',
      year: 'Year 3',
      avatarColor: 'oklch(0.5960 0.1274 163.23)',
    },
    {
      id: 'm-rohan',
      name: 'Rohan Kulkarni',
      rollNumber: 'ME23B074',
      department: 'Mechanical & Product',
      year: 'Year 4',
      avatarColor: 'oklch(0.6658 0.1574 58.32)',
    },
    {
      id: 'm-sneha',
      name: 'Sneha Nair',
      rollNumber: 'DS24B031',
      department: 'Data Science',
      year: 'Year 2',
      avatarColor: 'oklch(0.5876 0.1389 241.97)',
    },
    {
      id: 'm-kabir',
      name: 'Kabir Verma',
      rollNumber: 'HS23B015',
      department: 'Humanities & Media',
      year: 'Year 4',
      avatarColor: 'oklch(0.5916 0.2180 0.58)',
    },
  ];

  const blueprints: OfferBlueprint[] = [
    {
      id: 'of-react-ts',
      mentorId: 'm-aarav',
      title: 'React & TypeScript Debugging Clinic',
      description:
        'Bring a tricky component bug, hook race condition, or strict TS error and debug it live together.',
      category: 'Coding',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      slotOffsetsMs: [
        -90 * 60_000, // Past start time (booked by Rohan -> ready to Mark Completed in Mentor Desk!)
        1 * DAY_MS + 3 * HOUR_MS,
        3 * DAY_MS + 5 * HOUR_MS,
      ],
    },
    {
      id: 'of-git-cli',
      mentorId: 'm-aarav',
      title: 'Git Rebasing & Clean PR Workflows',
      description:
        'Master interactive rebase, cherry-pick, bisect, and resolving merge conflicts without panic.',
      category: 'Coding',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      slotOffsetsMs: [2 * DAY_MS + 2 * HOUR_MS, 5 * DAY_MS + 4 * HOUR_MS],
    },
    {
      id: 'of-system-design',
      mentorId: 'm-diya',
      title: 'System Design & Mock Interviews',
      description:
        'High-signal 60-min architecture walkthrough covering caching, queues, and trade-offs.',
      category: 'Coding',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 4,
      // All slots booked -> 0 open slots ("Fully Booked")
      slotOffsetsMs: [2 * DAY_MS + 4 * HOUR_MS, 4 * DAY_MS + 4 * HOUR_MS],
    },
    {
      id: 'of-figma-systems',
      mentorId: 'm-diya',
      title: 'Figma Auto-Layout & Design Systems',
      description:
        'Build responsive components, variables, and reusable spacing tokens in Figma.',
      category: 'Design',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      slotOffsetsMs: [
        -26 * HOUR_MS, // Completed yesterday by Rohan (unrated so Rohan can rate!)
        1 * DAY_MS + 6 * HOUR_MS,
        4 * DAY_MS + 2 * HOUR_MS,
      ],
    },
    {
      id: 'of-python-pandas',
      mentorId: 'm-sneha',
      title: 'Python Pandas & Data Cleaning Sprint',
      description:
        'Transform messy CSVs, group aggregations, and build clean exploratory notebooks fast.',
      category: 'Math & Data',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      slotOffsetsMs: [1 * DAY_MS + 2 * HOUR_MS, 3 * DAY_MS + 3 * HOUR_MS],
    },
    {
      id: 'of-linear-algebra',
      mentorId: 'm-sneha',
      title: 'Linear Algebra Intuition for ML',
      description:
        'Visual breakdown of eigenvalues, SVD, and matrix projections for machine learning.',
      category: 'Math & Data',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      slotOffsetsMs: [2 * DAY_MS + 6 * HOUR_MS, 6 * DAY_MS + 1 * HOUR_MS],
    },
    {
      id: 'of-sql-tuning',
      mentorId: 'm-sneha',
      title: 'SQL Window Functions & Query Tuning',
      description:
        'Learn CTEs, PARTITION BY, indexes, and reading EXPLAIN plans on realistic datasets.',
      category: 'Math & Data',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 4,
      slotOffsetsMs: [3 * DAY_MS + 1 * HOUR_MS, 5 * DAY_MS + 6 * HOUR_MS],
    },
    {
      id: 'of-guitar',
      mentorId: 'm-kabir',
      title: 'Beginner Acoustic Guitar Fingerpicking',
      description:
        'Chord transitions, right-hand Travis picking patterns, and learning your first full song.',
      category: 'Music & Arts',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 3,
      slotOffsetsMs: [
        75 * 60_000, // < 2h future slot (great for testing late-cancellation 50% floor refund)
        2 * DAY_MS + 5 * HOUR_MS,
        6 * DAY_MS + 3 * HOUR_MS,
      ],
    },
    {
      id: 'of-spanish-conv',
      mentorId: 'm-kabir',
      title: 'Conversational Spanish Coffee Chat',
      description:
        'Practice everyday phrases, pronunciation, and natural listening flow in a relaxed 30-min chat.',
      category: 'Languages',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      slotOffsetsMs: [1 * DAY_MS + 4 * HOUR_MS, 4 * DAY_MS + 5 * HOUR_MS],
    },
    {
      id: 'of-resume-review',
      mentorId: 'm-rohan',
      title: 'Resume & Internship Portfolio Critique',
      description:
        'Line-by-line review of impact bullets, project framing, and recruiter scannability.',
      category: 'Career & Writing',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      slotOffsetsMs: [1 * DAY_MS + 5 * HOUR_MS, 3 * DAY_MS + 4 * HOUR_MS],
    },
    {
      id: 'of-japanese-kana',
      mentorId: 'm-diya',
      title: 'Japanese Hiragana & Travel Essentials',
      description:
        'Kickstart reading kana scripts plus essential phrases for navigating transit and cafes.',
      category: 'Languages',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      slotOffsetsMs: [2 * DAY_MS + 1 * HOUR_MS, 5 * DAY_MS + 2 * HOUR_MS],
    },
    {
      id: 'of-sketching-ui',
      mentorId: 'm-rohan',
      title: 'Product Wireframing & Rapid Sketching',
      description:
        'Turn rough feature ideas into clear user flows and low-fidelity wireframes in 30 minutes.',
      category: 'Design',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      slotOffsetsMs: [2 * DAY_MS + 3 * HOUR_MS, 6 * DAY_MS + 4 * HOUR_MS],
    },
    {
      id: 'of-tech-writing',
      mentorId: 'm-kabir',
      title: 'Technical Blog & README Storytelling',
      description:
        'Structure crisp engineering write-ups, architecture docs, and compelling project READMEs.',
      category: 'Career & Writing',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      slotOffsetsMs: [3 * DAY_MS + 2 * HOUR_MS, 6 * DAY_MS + 2 * HOUR_MS],
    },
    {
      id: 'of-rust-ownership',
      mentorId: 'm-rohan',
      title: 'Rust Ownership & Borrow Checker Deep Dive',
      description:
        'Conquer lifetimes, smart pointers, and ergonomic error handling in systems code.',
      category: 'Coding',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 5,
      slotOffsetsMs: [4 * DAY_MS + 1 * HOUR_MS, 6 * DAY_MS + 5 * HOUR_MS],
    },
  ];

  const createdAt = new Date(now - 3 * DAY_MS).toISOString();

  const offers: SkillOffer[] = blueprints.map((bp) => ({
    id: bp.id,
    mentorId: bp.mentorId,
    title: bp.title,
    description: bp.description,
    category: bp.category,
    level: bp.level,
    durationMinutes: bp.durationMinutes,
    creditCost: bp.creditCost,
    createdAt,
    slots: bp.slotOffsetsMs.map((offset, idx) =>
      buildSlot(
        `${bp.id}-sl-${idx + 1}`,
        bp.id,
        makeIsoOffset(now, offset),
        bp.durationMinutes,
        null,
      ),
    ),
  }));

  // Helper to attach seeded bookings cleanly with matching ledger entries
  const bookings: Booking[] = [];
  const ledger: LedgerEntry[] = [];
  const ratings: RatingRecord[] = [];

  const markSlotBooked = (offerId: string, slotId: string, bookingId: string) => {
    const offer = offers.find((o) => o.id === offerId);
    const slot = offer?.slots.find((s) => s.id === slotId);
    if (slot) {
      slot.bookedByBookingId = bookingId;
    }
  };

  // 1. Fully book "System Design & Mock Interviews" (of-system-design) by Sneha and Kabir
  const sysOffer = offers.find((o) => o.id === 'of-system-design')!;
  markSlotBooked('of-system-design', getRequiredSlot(sysOffer, 0).id, 'BK-SEED-01');
  bookings.push({
    id: 'BK-SEED-01',
    offerId: sysOffer.id,
    slotId: getRequiredSlot(sysOffer, 0).id,
    learnerId: 'm-sneha',
    mentorId: sysOffer.mentorId,
    creditCost: sysOffer.creditCost,
    durationMinutes: sysOffer.durationMinutes,
    startTime: getRequiredSlot(sysOffer, 0).startTime,
    endTime: getRequiredSlot(sysOffer, 0).endTime,
    status: 'Booked',
    createdAt: new Date(now - 12 * HOUR_MS).toISOString(),
    rated: false,
  });
  ledger.push({
    id: 'LD-SEED-01',
    memberId: 'm-sneha',
    type: 'booking',
    amount: -sysOffer.creditCost,
    bookingId: 'BK-SEED-01',
    offerId: sysOffer.id,
    description: `Booked "${sysOffer.title}"`,
    createdAt: new Date(now - 12 * HOUR_MS).toISOString(),
  });

  markSlotBooked('of-system-design', getRequiredSlot(sysOffer, 1).id, 'BK-SEED-02');
  bookings.push({
    id: 'BK-SEED-02',
    offerId: sysOffer.id,
    slotId: getRequiredSlot(sysOffer, 1).id,
    learnerId: 'm-kabir',
    mentorId: sysOffer.mentorId,
    creditCost: sysOffer.creditCost,
    durationMinutes: sysOffer.durationMinutes,
    startTime: getRequiredSlot(sysOffer, 1).startTime,
    endTime: getRequiredSlot(sysOffer, 1).endTime,
    status: 'Booked',
    createdAt: new Date(now - 10 * HOUR_MS).toISOString(),
    rated: false,
  });
  ledger.push({
    id: 'LD-SEED-02',
    memberId: 'm-kabir',
    type: 'booking',
    amount: -sysOffer.creditCost,
    bookingId: 'BK-SEED-02',
    offerId: sysOffer.id,
    description: `Booked "${sysOffer.title}"`,
    createdAt: new Date(now - 10 * HOUR_MS).toISOString(),
  });

  // 2. Booked session past its start time on Aarav's "React & TypeScript Debugging Clinic" by Rohan
  //    (Allows Aarav to immediately test "Mark Completed" in Mentor Desk!)
  const reactOffer = offers.find((o) => o.id === 'of-react-ts')!;
  markSlotBooked('of-react-ts', getRequiredSlot(reactOffer, 0).id, 'BK-SEED-03');
  bookings.push({
    id: 'BK-SEED-03',
    offerId: reactOffer.id,
    slotId: getRequiredSlot(reactOffer, 0).id,
    learnerId: 'm-rohan',
    mentorId: reactOffer.mentorId,
    creditCost: reactOffer.creditCost,
    durationMinutes: reactOffer.durationMinutes,
    startTime: getRequiredSlot(reactOffer, 0).startTime,
    endTime: getRequiredSlot(reactOffer, 0).endTime,
    status: 'Booked',
    createdAt: new Date(now - 18 * HOUR_MS).toISOString(),
    rated: false,
  });
  ledger.push({
    id: 'LD-SEED-03',
    memberId: 'm-rohan',
    type: 'booking',
    amount: -reactOffer.creditCost,
    bookingId: 'BK-SEED-03',
    offerId: reactOffer.id,
    description: `Booked "${reactOffer.title}"`,
    createdAt: new Date(now - 18 * HOUR_MS).toISOString(),
  });

  // 3. Completed session yesterday on Diya's Figma offer for Rohan (unrated so Rohan can rate it!)
  const figmaOffer = offers.find((o) => o.id === 'of-figma-systems')!;
  markSlotBooked('of-figma-systems', getRequiredSlot(figmaOffer, 0).id, 'BK-SEED-04');
  bookings.push({
    id: 'BK-SEED-04',
    offerId: figmaOffer.id,
    slotId: getRequiredSlot(figmaOffer, 0).id,
    learnerId: 'm-rohan',
    mentorId: figmaOffer.mentorId,
    creditCost: figmaOffer.creditCost,
    durationMinutes: figmaOffer.durationMinutes,
    startTime: getRequiredSlot(figmaOffer, 0).startTime,
    endTime: getRequiredSlot(figmaOffer, 0).endTime,
    status: 'Completed',
    createdAt: new Date(now - 36 * HOUR_MS).toISOString(),
    completedAt: new Date(now - 24 * HOUR_MS).toISOString(),
    rated: false,
  });
  ledger.push(
    {
      id: 'LD-SEED-04A',
      memberId: 'm-rohan',
      type: 'booking',
      amount: -figmaOffer.creditCost,
      bookingId: 'BK-SEED-04',
      offerId: figmaOffer.id,
      description: `Booked "${figmaOffer.title}"`,
      createdAt: new Date(now - 36 * HOUR_MS).toISOString(),
    },
    {
      id: 'LD-SEED-04B',
      memberId: figmaOffer.mentorId,
      type: 'earning',
      amount: figmaOffer.creditCost,
      bookingId: 'BK-SEED-04',
      offerId: figmaOffer.id,
      description: `Earned credits for completing "${figmaOffer.title}"`,
      createdAt: new Date(now - 24 * HOUR_MS).toISOString(),
    },
  );

  // 4. Historical completed + rated sessions so Marketplace offers display initial ratings
  //    while maintaining exact 10 + sum(ledger) balances
  ratings.push(
    {
      id: 'RT-SEED-01',
      offerId: 'of-react-ts',
      bookingId: 'BK-HIST-01',
      learnerId: 'm-sneha',
      score: 5,
      createdAt: new Date(now - 2 * DAY_MS).toISOString(),
    },
    {
      id: 'RT-SEED-02',
      offerId: 'of-system-design',
      bookingId: 'BK-HIST-02',
      learnerId: 'm-rohan',
      score: 5,
      createdAt: new Date(now - 2 * DAY_MS).toISOString(),
    },
    {
      id: 'RT-SEED-03',
      offerId: 'of-python-pandas',
      bookingId: 'BK-HIST-03',
      learnerId: 'm-diya',
      score: 4,
      createdAt: new Date(now - 2 * DAY_MS).toISOString(),
    },
    {
      id: 'RT-SEED-04',
      offerId: 'of-guitar',
      bookingId: 'BK-HIST-04',
      learnerId: 'm-sneha',
      score: 5,
      createdAt: new Date(now - 2 * DAY_MS).toISOString(),
    },
  );

  return {
    version: 1,
    activeMemberId: 'm-aarav',
    members,
    offers,
    bookings,
    ledger,
    ratings,
  };
}
