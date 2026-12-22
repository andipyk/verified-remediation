import {
  CircleCheckIcon,
  CircleDashedIcon,
  CircleXIcon,
  TriangleAlertIcon,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { verdictLabel } from "../model/describe"
import type { Verdict } from "../model/verdict"

const styles: Record<Verdict, { icon: LucideIcon; className: string }> = {
  not_verified: { icon: CircleDashedIcon, className: "border-input" },
  still_open: {
    icon: CircleXIcon,
    className: "border-destructive text-destructive",
  },
  could_not_verify: {
    icon: TriangleAlertIcon,
    className: "border-warning text-warning",
  },
  resolved: {
    icon: CircleCheckIcon,
    className: "border-success text-success",
  },
}

/** Icon and text together, so the meaning never depends on colour alone. */
export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  const { icon: Icon, className } = styles[verdict]
  return (
    <Badge variant="outline" className={className}>
      <Icon aria-hidden />
      {verdictLabel[verdict]}
    </Badge>
  )
}
