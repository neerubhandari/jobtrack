import { expect, test, type Page } from "@playwright/test";

import { field, logOut, signUp } from "./helpers";

const skills = (page: Page) =>
  page.getByRole("list", { name: "Skills" }).getByRole("listitem");

async function openSkills(page: Page) {
  await page.getByRole("link", { name: "Skills Library" }).click();
  await expect(
    page.getByRole("heading", { name: "Skills Library" }),
  ).toBeVisible();
}

async function addSkill(page: Page, name: string) {
  await page.getByRole("link", { name: "Add skill" }).click();
  await field(page, "Name").fill(name);
  await page.getByRole("combobox", { name: "Category" }).click();
  await page.getByRole("option", { name: "Cloud" }).click();
  await page.getByRole("button", { name: "Save" }).click();
}

test("a user can add, edit and delete a skill", async ({ page }) => {
  await signUp(page);
  await openSkills(page);
  await addSkill(page, "Azure");
  await expect(skills(page)).toContainText("To learn");

  await addSkill(page, "azure");
  await expect(
    page.getByRole("alert").filter({ hasText: "already have a skill" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Cancel" }).click();

  await skills(page).getByRole("link", { name: "Edit" }).click();
  await page.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("option", { name: "Ready" }).click();
  await page.getByRole("combobox", { name: "Confidence" }).click();
  await page.getByRole("option", { name: "4 of 5" }).click();
  await field(page, "Last studied").fill("2026-03-05");
  await field(page, "Notes").fill("Revise identity.");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(skills(page)).toContainText("Ready");
  await expect(skills(page)).toContainText("4 of 5");
  await expect(skills(page)).toContainText("Mar 5, 2026");

  await skills(page).getByRole("button", { name: "Delete Azure" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(page.getByText("No skills yet.")).toBeVisible();
});

test("starter lists can be added, searched and filtered", async ({ page }) => {
  await signUp(page);
  await openSkills(page);
  const starter = page.getByRole("button", { name: "Frontend", exact: true });

  await starter.click();
  await expect(page.getByRole("status")).toContainText("Added 12 skills.");
  await starter.click();
  await expect(page.getByRole("status")).toContainText("No new skills to add.");
  await expect(skills(page)).toHaveCount(12);

  await page.getByRole("searchbox", { name: "Search skills" }).fill("redux");
  await expect(skills(page)).toHaveCount(1);
  await page.getByRole("searchbox", { name: "Search skills" }).fill("");

  await page.getByRole("combobox", { name: "Category" }).click();
  await page.getByRole("option", { name: "Testing" }).click();
  await expect(skills(page)).toHaveCount(1);
  await page.getByRole("button", { name: "Ready", exact: true }).click();
  await expect(page.getByText("No skills match your search.")).toBeVisible();
});

test("a user cannot see or open another user's skill", async ({ page }) => {
  await signUp(page);
  await openSkills(page);
  await addSkill(page, "Private Skill");
  const url = await skills(page)
    .getByRole("link", { name: "Edit" })
    .getAttribute("href");
  await logOut(page);

  await signUp(page);
  await openSkills(page);
  await expect(page.getByText("No skills yet.")).toBeVisible();
  await page.goto(url!);
  await expect(page.getByText("This page could not be found.")).toBeVisible();
});

test("a demo visitor starts with sample skills", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "View Demo" }).click();
  await expect(page.getByText("You are trying the demo")).toBeVisible();
  await openSkills(page);
  // Six rated samples, plus the other skills in the two career paths.
  await expect(skills(page).filter({ hasText: "Zustand" })).toHaveCount(1);
  await expect(skills(page).filter({ hasText: "PyTorch" })).toHaveCount(1);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("the skills page fits the screen", async ({ page }) => {
    await signUp(page);
    await page.goto("/dashboard/learning/skills");
    await page.getByRole("button", { name: "Full Stack" }).click();
    await expect(skills(page).first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
  });
});
