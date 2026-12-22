import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { http, HttpResponse } from "msw"
import { setupServer } from "msw/node"
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest"

import { createHandlers } from "@/mocks/handlers"
import { App } from "./app"

const server = setupServer()
beforeAll(() => server.listen({ onUnhandledFrame: "error" }))
beforeEach(() => server.use(...createHandlers()))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

const NOTE = "Turned on MFA for all admins"

async function openApp() {
  const user = userEvent.setup()
  const { container } = render(<App />)
  await screen.findByRole("list", { name: "Findings" })
  return { user, container }
}

async function verify(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("What was changed?"), NOTE)
  await user.click(screen.getByRole("button", { name: "Verify fix" }))
}

it("shows a closed ticket as not verified", async () => {
  await openApp()
  expect(screen.getByText("0 of 3 proven fixed")).toBeVisible()
  const detail = screen.getByRole("article")
  expect(within(detail).getByText("closed")).toBeVisible()
  expect(within(detail).getByText("Not verified")).toBeVisible()
})

it("reports a fix that is still incomplete and keeps the evidence", async () => {
  const { user } = await openApp()
  await verify(user)

  await waitFor(() =>
    expect(screen.getByRole("status")).toHaveTextContent(
      "Check finished. Still open. 1 of 3 admin accounts still has the problem."
    )
  )
  expect(screen.getByText(NOTE)).toBeVisible()
  expect(screen.getByText("MFA registration report")).toBeVisible()
  expect(screen.getByText("0 of 3 proven fixed")).toBeVisible()
})

it("never shows a failed check as safe", async () => {
  const { user } = await openApp()
  await user.click(screen.getByRole("button", { name: /Files shared/ }))
  await verify(user)

  await waitFor(() =>
    expect(screen.getByRole("status")).toHaveTextContent("Could not verify")
  )
  expect(screen.getByText("0 of 3 proven fixed")).toBeVisible()
})

it("moves focus to the finding that was opened", async () => {
  const { user } = await openApp()
  await user.click(screen.getByRole("button", { name: /Former employee/ }))
  expect(screen.getByRole("heading", { level: 2 })).toHaveFocus()
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
    "Former employee account still active"
  )
})

it("explains an empty note and does not send it", async () => {
  const { user } = await openApp()
  await user.click(screen.getByRole("button", { name: "Verify fix" }))
  expect(await screen.findByText(/Describe what was changed/)).toBeVisible()
  expect(screen.getByLabelText("What was changed?")).toBeInvalid()
  expect(screen.getByText(/No evidence yet/)).toBeVisible()
})

it("sends one request for a double click", async () => {
  const { user } = await openApp()
  let requests = 0
  server.events.on("request:start", ({ request }) => {
    if (request.method === "POST") requests++
  })
  await user.type(screen.getByLabelText("What was changed?"), NOTE)
  await user.dblClick(screen.getByRole("button", { name: "Verify fix" }))
  await screen.findByText("MFA registration report")
  expect(requests).toBe(1)
})

it("retries a server error with the same idempotency key", async () => {
  const keys: (string | null)[] = []
  const { user } = await openApp()
  server.use(
    http.post(
      "*/api/findings/:id/checks",
      ({ request }) => {
        keys.push(request.headers.get("Idempotency-Key"))
        return new HttpResponse(null, { status: 503 })
      },
      { once: true }
    ),
    http.post("*/api/findings/:id/checks", ({ request }) => {
      keys.push(request.headers.get("Idempotency-Key"))
      return undefined // fall through to the normal handler
    })
  )
  await verify(user)
  await screen.findByText("MFA registration report", {}, { timeout: 3000 })
  expect(keys).toHaveLength(2)
  expect(keys[0]).toBeTruthy()
  expect(keys[1]).toBe(keys[0])
})

it("treats data that breaks the contract as an error, not as safe", async () => {
  server.use(
    http.get("*/api/findings", () => HttpResponse.json([{ id: "broken" }]))
  )
  render(<App />)
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "The findings could not be loaded"
  )
})

it("has no axe violations", async () => {
  const { container } = await openApp()
  const { violations } = await axe.run(container, {
    // jsdom has no layout; the Playwright test checks contrast.
    rules: { "color-contrast": { enabled: false } },
  })
  expect(violations).toEqual([])
})
