import { queryOptions } from "@tanstack/react-query";
import { getSkillSwapWorkspace } from "./skillswap.functions";

export const SKILL_SWAP_QUERY_KEY = ["skillswap", "workspace"] as const;

export function skillSwapQueryOptions() {
  return queryOptions({
    queryKey: SKILL_SWAP_QUERY_KEY,
    queryFn: () => getSkillSwapWorkspace(),
    staleTime: 0,
  });
}
