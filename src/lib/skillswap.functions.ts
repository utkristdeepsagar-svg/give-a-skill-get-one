import { createServerFn } from "@tanstack/react-start";
import { skillSwapActionSchema } from "./skillswap-actions";

export const getSkillSwapWorkspace = createServerFn({ method: "GET" }).handler(
  async () => {
    const { readSkillSwapWorkspace } = await import("./skillswap-store.server");
    return readSkillSwapWorkspace();
  },
);

export const runSkillSwapAction = createServerFn({ method: "POST" })
  .inputValidator((data) => skillSwapActionSchema.parse(data))
  .handler(async ({ data }) => {
    const { applySkillSwapAction } = await import("./skillswap-store.server");
    return applySkillSwapAction(data);
  });
