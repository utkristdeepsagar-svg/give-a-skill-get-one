import {
  createFileRoute,
  Link,
  stripSearchParams,
  useNavigate,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { z } from "zod";
import StudentApp from "@/components/StudentApp";
import type { AppView } from "@/components/Header";
import type { MarketplaceFilters } from "@/components/MarketplaceView";
import { useSkillSwap } from "@/hooks/useSkillSwap";
import { useTheme } from "@/hooks/useTheme";
import { skillSwapQueryOptions } from "@/lib/skillswap-query";

const DEFAULT_SEARCH = {
  view: "marketplace",
  category: "",
  search: "",
  level: "",
  duration: "",
  open: "",
  sort: "",
};

const appSearchSchema = z.object({
  view: z.string().default("marketplace").catch("marketplace"),
  category: z.string().default("").catch(""),
  search: z.string().default("").catch(""),
  level: z.string().default("").catch(""),
  duration: z.string().default("").catch(""),
  open: z.string().default("").catch(""),
  sort: z.string().default("").catch(""),
});

const VALID_VIEWS: AppView[] = ["marketplace", "wallet", "sessions", "mentor"];

export const Route = createFileRoute("/app")({
  validateSearch: appSearchSchema,
  search: { middlewares: [stripSearchParams(DEFAULT_SEARCH)] },
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(skillSwapQueryOptions());
  },
  head: () => ({
    meta: [
      { title: "Student Workspace — SkillSwap" },
      {
        name: "description",
        content:
          "Browse peer skills, book sessions, manage time credits, and publish your own offers in the SkillSwap student workspace.",
      },
      { property: "og:title", content: "SkillSwap Student Workspace" },
      {
        property: "og:description",
        content: "Exchange knowledge, one peer-led session at a time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  pendingComponent: () => (
    <div className="flex min-h-screen items-center justify-center bg-background text-sm font-semibold text-muted-foreground">
      Loading SkillSwap Workspace...
    </div>
  ),
  errorComponent: WorkspaceError,
  notFoundComponent: WorkspaceNotFound,
  component: WorkspaceRoute,
});

function WorkspaceRoute() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/app" });
  const skillSwap = useSkillSwap();
  const { theme, setTheme } = useTheme();
  const activeView = VALID_VIEWS.includes(search.view as AppView)
    ? (search.view as AppView)
    : "marketplace";

  const changeView = (view: AppView) => {
    navigate({ to: "/app", search: (previous) => ({ ...previous, view }) });
  };

  const updateFilters = (filters: Partial<MarketplaceFilters>) => {
    navigate({
      to: "/app",
      search: (previous) => ({
        ...previous,
        ...(filters.category !== undefined ? { category: filters.category } : {}),
        ...(filters.search !== undefined ? { search: filters.search } : {}),
        ...(filters.level !== undefined ? { level: filters.level } : {}),
        ...(filters.duration !== undefined ? { duration: filters.duration } : {}),
        ...(filters.open !== undefined ? { open: filters.open ? "true" : "" } : {}),
        ...(filters.sort !== undefined ? { sort: filters.sort } : {}),
      }),
    });
  };

  return (
    <StudentApp
      skillSwap={skillSwap}
      theme={theme}
      onChangeTheme={setTheme}
      onNavigateHome={() => navigate({ to: "/" })}
      activeView={activeView}
      onChangeView={changeView}
      filters={{
        category: search.category,
        search: search.search,
        level: search.level,
        duration: search.duration,
        open: search.open === "true",
        sort: search.sort,
      }}
      onUpdateFilters={updateFilters}
    />
  );
}

function WorkspaceError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-center">
      <div>
        <h1 className="font-display text-3xl font-semibold">Your workspace didn’t load</h1>
        <p className="mt-3 text-sm text-muted-foreground">Please try loading your saved data again.</p>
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

function WorkspaceNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-center">
      <div>
        <h1 className="font-display text-3xl font-semibold">Workspace page not found</h1>
        <Link to="/app" search={DEFAULT_SEARCH} className="mt-5 inline-block text-sm font-semibold text-primary">
          Open Marketplace
        </Link>
      </div>
    </main>
  );
}
