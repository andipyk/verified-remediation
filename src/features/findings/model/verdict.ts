import type { Finding } from "./finding"

export const VERDICTS = [
  "not_verified",
  "still_open",
  "could_not_verify",
  "resolved",
] as const

export type Verdict = (typeof VERDICTS)[number]

/**
 * Decide what the evidence says about a finding. The ticket status is
 * deliberately ignored: a closed ticket is a claim, not evidence.
 */
export function getVerdict(finding: Finding): Verdict {
  const check = finding.checks[0]
  if (!check) return "not_verified"
  if (check.outcome === "failed") return "could_not_verify"
  // Finding no problems in zero items proves nothing.
  if (check.inspected === 0) return "could_not_verify"
  if (check.remaining > 0) return "still_open"
  return "resolved"
}
