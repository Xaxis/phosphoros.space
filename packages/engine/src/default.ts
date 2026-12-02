/**
 * The plan a command acts on when none is named and it runs outside every plan's folder: the
 * repository's first plan. Browser-safe, so the site can print the right command for its plan.
 */
export const DEFAULT_PLAN = "venus";

/** The command that runs a plan's model from the repository's root. */
export function calcCommand(plan: string): string {
  return plan === DEFAULT_PLAN ? "pnpm calc" : `pnpm calc --plan ${plan}`;
}
