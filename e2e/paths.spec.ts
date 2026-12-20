import { expect, test, type Page } from "@playwright/test";

import { logOut, signUp } from "./helpers";

const row = (page: Page, stage: string, skill: string) =>
  page
    .getByRole("list", { name: stage })
    .getByRole("listitem")
    .filter({ has: page.getByRole("link", { name: skill, exact: true }) });

async function addFrontendPath(page: Page) {
  await page.getByRole("link", { name: "Career Paths" }).click();
  await page
    .getByRole("button", { name: "Add Frontend / Full Stack path" })
    .click();
  await page.getByRole("link", { name: "Frontend / Full Stack" }).click();
  await expect(
    page.getByRole("heading", { name: "1. Core language" }),
  ).toBeVisible();
}

test("a roadmap can be added and changed", async ({ page }) => {
  await signUp(page);
  await addFrontendPath(page);
  await expect(
    page.getByText("Current stage 1: Core language").filter({ visible: true }),
  ).toBeVisible();
  await expect(row(page, "Core language", "TypeScript")).toContainText(
    "Learn first: JavaScript",
  );

  await page.getByRole("combobox", { name: "Priority of Git" }).click();
  await page.getByRole("option", { name: "Low" }).click();
  await expect(
    page.getByRole("combobox", { name: "Priority of Git" }),
  ).toContainText("Low");

  await page.getByRole("combobox", { name: "Stage of Git" }).click();
  await page.getByRole("option", { name: "5. Cloud" }).click();
  await expect(row(page, "Cloud", "Git")).toBeVisible();

  await page
    .getByRole("button", { name: "Remove Git from this path" })
    .click();
  await expect(row(page, "Cloud", "Git")).toHaveCount(0);

  await page.getByRole("combobox", { name: "Skill", exact: true }).click();
  await page.getByRole("option", { name: "Git", exact: true }).click();
  await page.getByRole("combobox", { name: "Stage", exact: true }).click();
  await page.getByRole("option", { name: "1. Core language" }).click();
  await page.getByRole("button", { name: "Add to path" }).click();
  await expect(row(page, "Core language", "Git")).toBeVisible();

  // A prerequisite cannot loop back.
  await row(page, "Core language", "JavaScript")
    .getByRole("link", { name: "JavaScript" })
    .click();
  await page.getByRole("combobox", { name: "Learn first" }).click();
  await page.getByRole("option", { name: "TypeScript" }).click();
  await page.getByRole("button", { name: "Add prerequisite" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "depend on each other" }),
  ).toBeVisible();
});

test("a user cannot open another user's path", async ({ page }) => {
  await signUp(page);
  await addFrontendPath(page);
  const url = page.url();
  await logOut(page);

  await signUp(page);
  await page.goto(url);
  await expect(page.getByText("This page could not be found.")).toBeVisible();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("demo paths share skills and fit the screen", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "View Demo" }).click();
    await expect(page.getByText("You are trying the demo")).toBeVisible();
    await page.goto("/dashboard/paths");
    await page.getByRole("link", { name: "AI Engineering" }).click();
    await expect(row(page, "Python foundations", "SQL")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
  });
});
