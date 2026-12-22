import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(wcag).analyze()
  expect(violations).toEqual([])
}

test("verifies all three fixes, with three different results", async ({
  page,
}) => {
  await page.goto("/")
  await expect(page.getByText("0 of 3 proven fixed")).toBeVisible()
  await expectNoViolations(page)

  for (const [finding, result] of [
    ["Admins without", "Still open"],
    ["Former employee", "Resolved"],
    ["Files shared", "Could not verify"],
  ]) {
    await page.getByRole("button", { name: finding }).click()
    await page.getByLabel("What was changed?").fill("Applied the listed steps")
    await page.getByRole("button", { name: "Verify fix" }).click()
    await expect(page.getByRole("status")).toContainText(
      `Check finished. ${result}`
    )
  }

  await expect(page.getByText("1 of 3 proven fixed")).toBeVisible()
  await expectNoViolations(page)

  await page.getByRole("radio", { name: "Resolved" }).click()
  await expect(
    page.getByRole("list", { name: "Findings" }).getByRole("button")
  ).toHaveCount(1)
})

test("works with the keyboard only", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard flow is checked on desktop")
  await page.goto("/")
  await page.getByRole("button", { name: "Former employee" }).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("heading", { level: 2 })).toBeFocused()
  await page.keyboard.press("Tab")
  await page.keyboard.type("Blocked sign-in for the account")
  await page.keyboard.press("Tab")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("status")).toContainText("Resolved")
  await expect(page.getByRole("button", { name: "Verify fix" })).toBeFocused()
})

test("does not scroll sideways", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("article")).toBeVisible()
  const overflow = await page.evaluate(
    "document.documentElement.scrollWidth - document.documentElement.clientWidth"
  )
  expect(overflow).toBe(0)
})
