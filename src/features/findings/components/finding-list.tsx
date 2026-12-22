import { cn } from "@/lib/utils"
import type { Finding } from "../model/finding"
import { getVerdict } from "../model/verdict"
import { VerdictBadge } from "./verdict-badge"

type FindingListProps = {
  findings: Finding[]
  selectedId: string
  onSelect: (id: string) => void
}

export function FindingList({
  findings,
  selectedId,
  onSelect,
}: FindingListProps) {
  return (
    <ul className="flex flex-col border-t" aria-label="Findings">
      {findings.map((finding) => {
        const isSelected = finding.id === selectedId
        return (
          <li key={finding.id} className="border-b">
            <button
              type="button"
              aria-current={isSelected ? "true" : undefined}
              onClick={() => onSelect(finding.id)}
              className={cn(
                "flex w-full flex-col items-start gap-2 border-l-4 border-transparent px-4 py-4 text-left hover:bg-accent focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring",
                isSelected && "border-primary bg-card"
              )}
            >
              <span className="font-medium">{finding.title}</span>
              <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <VerdictBadge verdict={getVerdict(finding)} />
                Ticket {finding.ticket.id} {finding.ticket.status}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
