import type { Finding } from "./finding"
import type { Verdict } from "./verdict"

export type VerdictFilter = Verdict | "all"

/**
 * TODO(Andi): return every finding for "all", otherwise only the findings
 * whose verdict matches the filter. Use getVerdict() from ./verdict.
 *
 * Run: npm run test:watch -- filter
 */
export function filterFindings(
  findings: Finding[],
  filter: VerdictFilter
): Finding[] {
  void filter
  return findings
}
