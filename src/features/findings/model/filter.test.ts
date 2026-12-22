import { describe, expect, it } from "vitest"

import { initialFindings, runMockCheck } from "@/mocks/data"
import { filterFindings } from "./filter"

const [mfa, employee, files] = initialFindings
const checkedMfa = { ...mfa, checks: [runMockCheck(mfa.id, "Test note")] }
const findings = [checkedMfa, employee, files]

describe("filterFindings", () => {
  it("returns every finding for all", () => {
    expect(filterFindings(findings, "all")).toEqual(findings)
  })

  it("returns only findings with the chosen verdict", () => {
    expect(filterFindings(findings, "still_open")).toEqual([checkedMfa])
    expect(filterFindings(findings, "not_verified")).toEqual([employee, files])
  })

  it("returns an empty list when nothing matches", () => {
    expect(filterFindings(findings, "resolved")).toEqual([])
  })
})
