import type { Ref } from "react"

import { formatDateTime } from "@/lib/format"
import { describeEvidence, verdictLabel } from "../model/describe"
import type { Finding } from "../model/finding"
import { getVerdict, type Verdict } from "../model/verdict"
import { EvidenceLog } from "./evidence-log"
import { VerifyForm } from "./verify-form"

const verdictColor: Record<Verdict, string> = {
  not_verified: "text-foreground",
  still_open: "text-destructive",
  could_not_verify: "text-warning",
  resolved: "text-success",
}

type FindingDetailProps = {
  finding: Finding
  headingRef: Ref<HTMLHeadingElement>
}

export function FindingDetail({ finding, headingRef }: FindingDetailProps) {
  const verdict = getVerdict(finding)
  const { ticket } = finding

  return (
    <article
      aria-labelledby="finding-title"
      className="flex flex-col gap-8 rounded-lg border bg-card p-5 sm:p-8"
    >
      <h2
        id="finding-title"
        ref={headingRef}
        tabIndex={-1}
        className="font-heading text-2xl font-semibold text-balance outline-none"
      >
        {finding.title}
      </h2>

      {/* The point of the page: the claim next to the evidence. */}
      <dl className="grid border-y sm:grid-cols-[2fr_3fr]">
        <div className="flex flex-col gap-1 py-5 sm:pr-6">
          <dt className="text-sm text-muted-foreground">The ticket says</dt>
          <dd className="font-heading text-3xl font-semibold text-muted-foreground capitalize">
            {ticket.status}
          </dd>
          <dd className="text-sm text-muted-foreground">
            {ticket.id}, {formatDateTime(ticket.updatedAt)}
          </dd>
        </div>
        <div className="flex flex-col gap-1 border-t py-5 sm:border-t-0 sm:border-l sm:pl-6">
          <dt className="text-sm text-muted-foreground">The evidence says</dt>
          <dd
            className={`font-heading text-3xl font-semibold ${verdictColor[verdict]}`}
          >
            {verdictLabel[verdict]}
          </dd>
          <dd className="text-sm">{describeEvidence(finding)}</dd>
        </div>
      </dl>

      <div className="grid gap-6 sm:grid-cols-2">
        <section className="flex flex-col gap-1">
          <h3 className="font-semibold">Why it matters</h3>
          <p>{finding.risk}</p>
        </section>
        <section className="flex flex-col gap-1">
          <h3 className="font-semibold">How to fix it</h3>
          <p>{finding.howToFix}</p>
        </section>
      </div>

      <section className="flex flex-col gap-3">
        <h3 className="font-heading text-lg font-semibold">Check the fix</h3>
        {/* The key resets the form when another finding is opened. */}
        <VerifyForm key={finding.id} findingId={finding.id} />
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="font-heading text-lg font-semibold">Evidence log</h3>
        <EvidenceLog finding={finding} />
      </section>
    </article>
  )
}
