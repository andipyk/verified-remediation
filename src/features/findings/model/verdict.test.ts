import { describe, expect, it } from "vitest"

import { initialFindings } from "@/mocks/data"
import type { Check, Finding } from "./finding"
import { getVerdict } from "./verdict"

const base = {
  id: "c1",
  checkedAt: "2026-12-22T10:00:00Z",
  source: "Test",
  note: "Test note",
}
const completed = (inspected: number, remaining: number): Check => ({
  ...base,
  outcome: "completed",
  inspected,
  remaining,
})
const failed: Check = { ...base, outcome: "failed", reason: "No permission" }
const withChecks = (...checks: Check[]): Finding => ({
  ...initialFindings[0],
  checks,
})

describe("getVerdict", () => {
  it("does not trust a closed ticket without a check", () => {
    const finding = withChecks()
    expect(finding.ticket.status).toBe("closed")
    expect(getVerdict(finding)).toBe("not_verified")
  })

  it("is resolved when a check finds no remaining problem", () => {
    expect(getVerdict(withChecks(completed(3, 0)))).toBe("resolved")
  })

  it("is still open when one problem remains", () => {
    expect(getVerdict(withChecks(completed(3, 1)))).toBe("still_open")
  })

  it("could not verify when the check failed", () => {
    expect(getVerdict(withChecks(failed))).toBe("could_not_verify")
  })

  it("could not verify when nothing was inspected", () => {
    expect(getVerdict(withChecks(completed(0, 0)))).toBe("could_not_verify")
  })

  it("uses the newest check, even when an older one passed", () => {
    expect(getVerdict(withChecks(failed, completed(3, 0)))).toBe(
      "could_not_verify"
    )
  })
})
