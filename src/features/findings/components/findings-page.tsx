import { useRef, useState } from "react"
import { flushSync } from "react-dom"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useFindings } from "../api/findings"
import { filterFindings, type VerdictFilter as Filter } from "../model/filter"
import type { Finding } from "../model/finding"
import { getVerdict } from "../model/verdict"
import { FindingDetail } from "./finding-detail"
import { FindingList } from "./finding-list"
import { VerdictFilter } from "./verdict-filter"

export function FindingsPage() {
  const findings = useFindings()

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 sm:px-8 sm:py-12">
      <header className="flex flex-col gap-3">
        <h1 className="font-heading text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          Closed is not the same as fixed.
        </h1>
        <p className="max-w-[62ch] text-lg text-muted-foreground">
          Check each closed security ticket again and keep the evidence.
        </p>
        <p className="text-sm">
          Demo with mock data. It is not connected to Microsoft 365.
        </p>
      </header>

      <main>
        {findings.isPending && <LoadingState />}
        {findings.isError && (
          <Alert variant="destructive">
            <AlertTitle>The findings could not be loaded</AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-3">
              We cannot tell you whether anything is safe until they load.
              <Button variant="outline" onClick={() => findings.refetch()}>
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        )}
        {findings.data && <FindingsWorkspace findings={findings.data} />}
      </main>
    </div>
  )
}

function LoadingState() {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Loading findings</span>
      <Skeleton className="h-8 w-72" />
      <Skeleton className="h-64 w-full" />
    </div>
  )
}

function FindingsWorkspace({ findings }: { findings: Finding[] }) {
  const [filter, setFilter] = useState<Filter>("all")
  const [selectedId, setSelectedId] = useState<string>()
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Computed while rendering, so these can never be out of date.
  const visible = filterFindings(findings, filter)
  // Looked up in all findings: after a check changes the verdict, the open
  // finding may leave the filtered list, but its result must stay on screen.
  const selected = findings.find((f) => f.id === selectedId) ?? findings[0]
  const proven = findings.filter((f) => getVerdict(f) === "resolved").length

  if (!selected) return <p>There are no findings to verify.</p>

  function openFinding(id: string) {
    // Render first, then move focus, so a screen reader reads the new title.
    flushSync(() => setSelectedId(id))
    headingRef.current?.focus()
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <VerdictFilter value={filter} onChange={setFilter} />
        <p className="font-medium tabular-nums">
          {proven} of {findings.length} proven fixed
        </p>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {visible.length > 0 ? (
          <FindingList
            findings={visible}
            selectedId={selected.id}
            onSelect={openFinding}
          />
        ) : (
          <p className="border-y py-6 text-muted-foreground">
            No findings have this result.
          </p>
        )}
        <FindingDetail finding={selected} headingRef={headingRef} />
      </div>
    </div>
  )
}
