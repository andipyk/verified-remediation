import {
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { isRetryable, request } from "@/lib/api-client"
import { findingSchema, findingsSchema, type Finding } from "../model/finding"

const findingsKey = ["findings"] as const
const verifyKey = (findingId: string) => ["verify", findingId] as const

export function useFindings() {
  return useQuery({
    queryKey: findingsKey,
    queryFn: ({ signal }) =>
      request("/api/findings", findingsSchema, { signal }),
  })
}

export function useVerifyFix(findingId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: verifyKey(findingId),
    // The key is created once per submit. Automatic retries reuse it, so the
    // server can recognise a repeated request and not run the check twice.
    mutationFn: (input: { note: string; idempotencyKey: string }) =>
      request(`/api/findings/${findingId}/checks`, findingSchema, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": input.idempotencyKey,
        },
        body: JSON.stringify({ note: input.note }),
      }),
    retry: (failures, error) => failures < 2 && isRetryable(error),
    onSuccess: (updated) => {
      queryClient.setQueryData<Finding[]>(findingsKey, (current) =>
        current?.map((item) => (item.id === updated.id ? updated : item))
      )
    },
  })
}

/** True while a check runs, even if the user opened another finding and back. */
export function useIsVerifying(findingId: string) {
  return useIsMutating({ mutationKey: verifyKey(findingId) }) > 0
}
