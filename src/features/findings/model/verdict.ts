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
 *
 * TODO(Andi): write the rules, using the newest check (finding.checks[0]).
 *   1. no check yet                      -> "not_verified"
 *   2. the check failed                  -> "could_not_verify"
 *   3. the check inspected 0 items       -> "could_not_verify"
 *   4. at least one problem remaining    -> "still_open"
 *   5. otherwise                         -> "resolved"
 *
 * Run: npm run test:watch -- verdict
 */
export function getVerdict(finding: Finding): Verdict {
  void finding
  return "not_verified"
}
