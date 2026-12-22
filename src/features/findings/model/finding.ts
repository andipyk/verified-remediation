import { z } from "zod"

// The API contract. TypeScript types come from these schemas, so the runtime
// check and the compile-time type can never drift apart.

const checkBase = {
  id: z.string(),
  checkedAt: z.iso.datetime(),
  source: z.string(),
  note: z.string(),
}

// "The check ran" and "the check could not run" are different shapes. A failed
// check has no counts, so nobody can read "0 remaining" from it by mistake.
export const checkSchema = z.discriminatedUnion("outcome", [
  z.object({
    ...checkBase,
    outcome: z.literal("completed"),
    inspected: z.number().int().nonnegative(),
    remaining: z.number().int().nonnegative(),
  }),
  z.object({
    ...checkBase,
    outcome: z.literal("failed"),
    reason: z.string(),
  }),
])

export const findingSchema = z.object({
  id: z.string(),
  title: z.string(),
  risk: z.string(),
  howToFix: z.string(),
  // What is being counted, e.g. "admin account".
  unit: z.object({ one: z.string(), many: z.string() }),
  ticket: z.object({
    id: z.string(),
    status: z.enum(["open", "closed"]),
    updatedAt: z.iso.datetime(),
  }),
  // Newest first.
  checks: z.array(checkSchema),
})

export const findingsSchema = z.array(findingSchema)

export type Check = z.infer<typeof checkSchema>
export type Finding = z.infer<typeof findingSchema>
