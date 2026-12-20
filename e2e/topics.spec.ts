import { expect, test, type Page } from "@playwright/test";

import { field, logOut, signUp } from "./helpers";

const topics = (page: Page) =>
  page.getByRole("list", { name: "Topics" }).getByRole("listitem");

async function addReact(page: Page) {
  await page.goto("/dashboard/learning/skills/new");
  await field(page, "Name").fill("React");
  await page.getByRole("combobox", { name: "Category" }).click();
  await page.getByRole("option", { name: "Frontend Development" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await page.getByRole("link", { name: "React", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Topics" })).toBeVisible();
}

test("topics drive a skill's progress and revision list", async ({ page }) => {
  await signUp(page);
  await addReact(page);

  await page.getByRole("link", { name: "Add topic" }).click();
  await field(page, "Name").fill("Hooks");
  await field(page, "Practical exercises").fill("Build a custom hook.");
  await field(page, "Next revision").fill("2020-01-01");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(topics(page)).toContainText("Due for revision");
  await expect(page.getByText("0% complete")).toBeVisible();

  await topics(page).getByRole("link", { name: "Edit Hooks" }).click();
  await page.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("option", { name: "Ready" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("100% complete")).toBeVisible();

  await page.getByRole("button", { name: "Add starter topics" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Added 13 topics." }),
  ).toBeVisible();
  await expect(topics(page)).toHaveCount(14);

  await page.getByRole("link", { name: "Learning Topics" }).click();
  await page.getByRole("button", { name: "Due for revision" }).click();
  await expect(topics(page)).toHaveCount(1);
  await expect(topics(page)).toContainText("React");

  await topics(page).getByRole("button", { name: "Delete Hooks" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(page.getByText("No topics match your search.")).toBeVisible();
});

test("a user cannot see or open another user's topics", async ({ page }) => {
  await signUp(page);
  await addReact(page);
  const skillUrl = page.url();
  await page.getByRole("button", { name: "Add starter topics" }).click();
  const href = await topics(page)
    .first()
    .getByRole("link")
    .getAttribute("href");
  await logOut(page);

  await signUp(page);
  for (const url of [skillUrl, `${skillUrl}/topics/new`, href!]) {
    await page.goto(url);
    await expect(page.getByText("This page could not be found.")).toBeVisible();
  }
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("demo topics fit the screen", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "View Demo" }).click();
    await expect(page.getByText("You are trying the demo")).toBeVisible();
    await page.goto("/dashboard/learning/topics");
    // The demo roadmaps bring starter topics along with their six samples.
    await expect(topics(page).nth(5)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
  });
});
