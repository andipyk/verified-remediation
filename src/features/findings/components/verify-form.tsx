import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useIsVerifying, useVerifyFix } from "../api/findings"
import { describeEvidence, verdictLabel } from "../model/describe"
import { getVerdict } from "../model/verdict"
import { verifyFormSchema, type VerifyFormValues } from "../model/verify-form"

export function VerifyForm({ findingId }: { findingId: string }) {
  const verify = useVerifyFix(findingId)
  const isVerifying = useIsVerifying(findingId)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VerifyFormValues>({
    resolver: zodResolver(verifyFormSchema),
    defaultValues: { note: "" },
  })

  const onSubmit = handleSubmit(({ note }) => {
    if (isVerifying) return
    verify.mutate(
      { note, idempotencyKey: crypto.randomUUID() },
      { onSuccess: () => reset() }
    )
  })

  let announcement = ""
  if (isVerifying) announcement = "Checking the fix."
  else if (verify.data) {
    announcement = `Check finished. ${verdictLabel[getVerdict(verify.data)]}. ${describeEvidence(verify.data)}`
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FieldGroup>
        <Field data-invalid={!!errors.note}>
          <FieldLabel htmlFor="note">What was changed?</FieldLabel>
          <Textarea
            id="note"
            rows={3}
            aria-invalid={!!errors.note}
            aria-describedby={
              errors.note ? "note-hint note-error" : "note-hint"
            }
            {...register("note")}
          />
          <FieldDescription id="note-hint">
            Saved with the evidence. Do not include passwords.
          </FieldDescription>
          <FieldError id="note-error" errors={[errors.note]} />
        </Field>
      </FieldGroup>

      {verify.isError && (
        <Alert variant="destructive">
          <AlertTitle>The check did not finish</AlertTitle>
          <AlertDescription>
            Nothing was recorded here. Your note is kept, so you can try again.
          </AlertDescription>
        </Alert>
      )}

      {/* aria-disabled, not disabled: the button keeps keyboard focus. */}
      <Button
        type="submit"
        size="lg"
        aria-disabled={isVerifying}
        className="self-start aria-disabled:cursor-progress"
      >
        {isVerifying && (
          <Spinner data-icon="inline-start" role="presentation" />
        )}
        {isVerifying ? "Checking the fix" : "Verify fix"}
      </Button>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </form>
  )
}
