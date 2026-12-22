import type { Check, Finding } from "@/features/findings/model/finding"

export const initialFindings: Finding[] = [
  {
    id: "admin-mfa",
    title: "Admins without multi-factor authentication",
    risk: "If an admin password leaks, nothing else stops an attacker from signing in and controlling every account.",
    howToFix:
      "Ask each admin to register an authentication method, then require MFA for all admin roles.",
    unit: { one: "admin account", many: "admin accounts" },
    ticket: {
      id: "IT-204",
      status: "closed",
      updatedAt: "2026-12-18T09:20:00Z",
    },
    checks: [],
  },
  {
    id: "former-employee",
    title: "Former employee account still active",
    risk: "Someone who has left the company can still read email and open shared files.",
    howToFix: "Block sign-in for the account and end its active sessions.",
    unit: { one: "former employee account", many: "former employee accounts" },
    ticket: {
      id: "IT-198",
      status: "closed",
      updatedAt: "2026-12-16T14:05:00Z",
    },
    checks: [],
  },
  {
    id: "public-files",
    title: "Files shared with anyone who has the link",
    risk: "A forwarded link is enough to open the file, with no sign-in and no record of who read it.",
    howToFix:
      "Remove the public links, then share the files with named people only.",
    unit: { one: "shared file", many: "shared files" },
    ticket: {
      id: "IT-201",
      status: "closed",
      updatedAt: "2026-12-17T11:40:00Z",
    },
    checks: [],
  },
]

type CheckResult =
  | {
      outcome: "completed"
      source: string
      inspected: number
      remaining: number
    }
  | { outcome: "failed"; source: string; reason: string }

// What the pretend scanner finds for each problem.
const results: Record<string, CheckResult> = {
  "admin-mfa": {
    outcome: "completed",
    source: "MFA registration report",
    inspected: 3,
    remaining: 1,
  },
  "former-employee": {
    outcome: "completed",
    source: "User account status",
    inspected: 1,
    remaining: 0,
  },
  "public-files": {
    outcome: "failed",
    source: "File sharing permissions",
    reason: "This app has no permission to read file sharing settings.",
  },
}

export function runMockCheck(findingId: string, note: string): Check {
  return {
    id: crypto.randomUUID(),
    checkedAt: new Date().toISOString(),
    note,
    ...results[findingId],
  }
}
