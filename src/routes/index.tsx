import {
  createFileRoute,
  Link,
  useNavigate,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { LandingPage, type AppLaunchOptions } from "@/components/LandingPage";
import { useSkillSwap } from "@/hooks/useSkillSwap";
import { useTheme } from "@/hooks/useTheme";
import { skillSwapQueryOptions } from "@/lib/skillswap-query";

export const Route = createFileRoute("/")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(skillSwapQueryOptions());
  },
  head: () => ({
    meta: [
      { title: "SkillSwap — Learn Something New. Teach Something You Love." },
      {
        name: "description",
        content:
          "Exchange peer-led learning sessions with time credits across coding, design, languages, music, mathematics, and career skills.",
      },
      { property: "og:title", content: "SkillSwap — Peer Learning, Exchanged" },
      {
        property: "og:description",
        content:
          "Learn something new and teach something you love in SkillSwap's campus time-credit commons.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  pendingComponent: () => (
    <div className="flex min-h-screen items-center justify-center bg-background text-sm font-semibold text-muted-foreground">
      Loading SkillSwap...
    </div>
  ),
  errorComponent: SkillSwapError,
  notFoundComponent: SkillSwapNotFound,
  component: Index,
});

function Index() {
  const { state, now } = useSkillSwap();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const enterApp = (options?: AppLaunchOptions) => {
    navigate({
      to: "/app",
      search: {
        view: options?.view ?? "marketplace",
        category: options?.category ?? "",
        search: options?.search ?? "",
        level: "",
        duration: "",
        open: "",
        sort: "",
      },
    });
  };

  return (
    <LandingPage
      state={state}
      now={now}
      theme={theme}
      onChangeTheme={setTheme}
      onEnterApp={enterApp}
    />
  );
}

function SkillSwapError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-3xl font-semibold">SkillSwap didn’t load</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Your saved workspace could not be reached. Please try again.
        </p>
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          Try again
        </button>
      </div>
    </main>
  );
}

function SkillSwapNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-center">
      <div>
        <h1 className="font-display text-3xl font-semibold">This SkillSwap page is unavailable</h1>
        <Link to="/" className="mt-5 inline-block text-sm font-semibold text-primary">
          Return home
        </Link>
      </div>
    </main>
  );
}
