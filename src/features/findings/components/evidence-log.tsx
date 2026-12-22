import { formatDateTime } from "@/lib/format"
import type { Finding } from "../model/finding"
import { describeEvidence } from "../model/describe"
import { getVerdict } from "../model/verdict"
import { VerdictBadge } from "./verdict-badge"

export function EvidenceLog({ finding }: { finding: Finding }) {
  if (finding.checks.length === 0) {
    return (
      <p className="text-muted-foreground">
        No evidence yet. Verify the fix to record the first check.
      </p>
    )
  }

  return (
    <ol className="flex flex-col border-t">
      {finding.checks.map((check) => {
        // Judge each past check on its own.
        const atThatTime = { ...finding, checks: [check] }
        return (
          <li key={check.id} className="flex flex-col gap-3 border-b py-4">
            <div className="flex flex-wrap items-center gap-3">
              <VerdictBadge verdict={getVerdict(atThatTime)} />
              <time
                dateTime={check.checkedAt}
                className="text-sm text-muted-foreground tabular-nums"
              >
                {formatDateTime(check.checkedAt)}
              </time>
            </div>
            <p>{describeEvidence(atThatTime)}</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Data source</dt>
              <dd>{check.source}</dd>
              <dt className="text-muted-foreground">Note</dt>
              <dd className="break-words">{check.note}</dd>
            </dl>
          </li>
        )
      })}
    </ol>
  )
}
