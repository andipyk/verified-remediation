import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { verdictLabel } from "../model/describe"
import type { VerdictFilter as Filter } from "../model/filter"
import { VERDICTS } from "../model/verdict"

const options: Filter[] = ["all", ...VERDICTS]

type VerdictFilterProps = {
  value: Filter
  onChange: (value: Filter) => void
}

export function VerdictFilter({ value, onChange }: VerdictFilterProps) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      aria-label="Filter by evidence"
      className="flex-wrap"
      value={value}
      // Radix sends "" when the active option is pressed again; ignore it.
      onValueChange={(next) => {
        const option = options.find((item) => item === next)
        if (option) onChange(option)
      }}
    >
      {options.map((option) => (
        <ToggleGroupItem key={option} value={option}>
          {option === "all" ? "All" : verdictLabel[option]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
