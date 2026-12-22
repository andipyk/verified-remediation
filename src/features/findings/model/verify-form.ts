import { z } from "zod"

export const verifyFormSchema = z.object({
  note: z
    .string()
    .trim()
    .min(10, "Describe what was changed, in at least 10 characters.")
    .max(300, "Keep the note under 300 characters."),
})

export type VerifyFormValues = z.infer<typeof verifyFormSchema>
