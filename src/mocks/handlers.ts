import { delay, http, HttpResponse } from "msw"

import type { Finding } from "@/features/findings/model/finding"
import { verifyFormSchema } from "@/features/findings/model/verify-form"
import { initialFindings, runMockCheck } from "./data"

/** Each call gets its own memory, so tests stay isolated. Reload to reset. */
export function createHandlers({ latency = 0 } = {}) {
  let findings: Finding[] = initialFindings
  const answered = new Map<string, Finding>()

  return [
    http.get("*/api/findings", async () => {
      await delay(latency)
      return HttpResponse.json(findings)
    }),

    http.post<{ id: string }>(
      "*/api/findings/:id/checks",
      async ({ request, params }) => {
        const key = request.headers.get("Idempotency-Key")
        const body = verifyFormSchema.safeParse(await request.json())
        if (!key || !body.success) {
          return HttpResponse.json(null, { status: 400 })
        }

        await delay(latency)

        const previous = answered.get(key)
        if (previous) return HttpResponse.json(previous)

        const finding = findings.find((item) => item.id === params.id)
        if (!finding) return HttpResponse.json(null, { status: 404 })

        const updated: Finding = {
          ...finding,
          checks: [runMockCheck(finding.id, body.data.note), ...finding.checks],
        }
        findings = findings.map((f) => (f.id === updated.id ? updated : f))
        answered.set(key, updated)
        return HttpResponse.json(updated, { status: 201 })
      }
    ),
  ]
}
