import type { Finding } from "./finding"
import type { Verdict } from "./verdict"

export const verdictLabel: Record<Verdict, string> = {
  not_verified: "Not verified",
  still_open: "Still open",
  could_not_verify: "Could not verify",
  resolved: "Resolved",
}

/** One plain sentence about the newest check. */
export function describeEvidence({ checks, unit }: Finding): string {
  const check = checks[0]
  if (!check) return "Nobody has checked this fix yet."
  if (check.outcome === "failed") {
    return `${check.reason} This does not mean the problem is fixed.`
  }
  if (check.inspected === 0) {
    return "The check found nothing to look at, so it proves nothing."
  }
  const noun = check.inspected === 1 ? unit.one : unit.many
  return check.remaining === 0
    ? `Checked ${check.inspected} ${noun}. The problem is gone.`
    : `${check.remaining} of ${check.inspected} ${noun} still ${check.remaining === 1 ? "has" : "have"} the problem.`
}
