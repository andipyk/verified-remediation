import type { Finding } from "./finding"
import { getVerdict, type Verdict } from "./verdict"

export type VerdictFilter = Verdict | "all"

export function filterFindings(
  findings: Finding[],
  filter: VerdictFilter
): Finding[] {
  if (filter === "all") return findings
  return findings.filter((finding) => getVerdict(finding) === filter)
}
