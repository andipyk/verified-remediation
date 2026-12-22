import { useState } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

import { FindingsPage } from "@/features/findings/components/findings-page"
import { isRetryable } from "@/lib/api-client"

export function App() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: (failures, error) => failures < 1 && isRetryable(error),
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      <FindingsPage />
    </QueryClientProvider>
  )
}
