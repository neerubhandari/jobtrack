import { expect, test, type Page } from "@playwright/test";

import { addApplication, field, logOut, signUp } from "./helpers";

const list = (page: Page, name: string) =>
  page.getByRole("list", { name }).filter({ visible: true });

async function addSkill(page: Page, name: string) {
  await page.goto("/dashboard/learning/skills/new");
  await field(page, "Name").fill(name);
  await page.getByRole("combobox", { name: "Category" }).click();
  await page.getByRole("option", { name: "Cloud" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
}

async function schedule(page: Page, when: string) {
  await page.goto("/dashboard/interviews/new");
  await page.getByRole("combobox", { name: "Application" }).click();
  await page.getByRole("option", { name: "Acme · Engineer" }).click();
  await field(page, "Date and time").fill(when);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(
    page.getByRole("heading", { name: "Acme · Engineer" }),
  ).toBeVisible();
}

test("prepare for an interview from checklist to feedback", async ({ page }) => {
  await signUp(page);
  await addApplication(page, "Acme", "Engineer");
  await addSkill(page, "Azure");

  await page.getByRole("link", { name: "Interview Preparation" }).click();
  await expect(page.getByText("No interviews yet.")).toBeVisible();
  await page.getByRole("link", { name: "Schedule interview" }).click();
  await schedule(page, "2099-03-01T10:30");

  const article = page.getByRole("article").filter({ visible: true });
  await expect(article).toContainText("10:30");
  await expect(article).toContainText("Prepared 0%");
  // The usual tasks for a technical interview are there to start with.
  const tasks = list(page, "Checklist").getByRole("listitem");
  await expect(tasks).toHaveCount(5);

  await tasks.first().getByRole("checkbox").check();
  await expect(article).toContainText("Prepared 20%");
  await page.getByLabel("New task").fill("Book a quiet room");
  await page.getByRole("button", { name: "Add", exact: true }).first().click();
  await expect(tasks).toHaveCount(6);
  await tasks
    .filter({ hasText: "Book a quiet room" })
    .getByRole("button", { name: /Remove/ })
    .click();
  await expect(tasks).toHaveCount(5);

  await page.getByRole("combobox", { name: "Attach a skill" }).click();
  await page.getByRole("option", { name: "Azure" }).click();
  await page.getByRole("button", { name: "Attach" }).first().click();
  await expect(list(page, "Skills")).toContainText("Azure");

  await page.getByLabel("New question").fill("What is a managed identity?");
  await page.locator("form", { has: page.getByLabel("New question") })
    .getByRole("button", { name: "Add" })
    .click();
  await expect(list(page, "Questions")).toContainText("managed identity");

  // The question is in Practice Questions too.
  await page.goto("/dashboard/learning/questions");
  await expect(page.getByText("What is a managed identity?").filter({ visible: true })).toBeVisible();

  await page.goto("/dashboard/interviews");
  const upcoming = list(page, "Upcoming interviews");
  await expect(upcoming).toContainText("Acme · Engineer");
  await upcoming.getByRole("link").click();

  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("option", { name: "Completed" }).click();
  await page.getByRole("combobox", { name: "Outcome" }).click();
  await page.getByRole("option", { name: "Passed" }).click();
  await field(page, "Feedback").fill("Liked the system design answer.");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(article).toContainText("Outcome: Passed");
  await expect(article).toContainText("Liked the system design answer.");

  await page.goto("/dashboard/interviews");
  await expect(list(page, "Past interviews")).toContainText("Passed");

  // The application lists its interviews.
  await page.goto("/dashboard/applications");
  await page.getByRole("row", { name: "Acme" }).getByRole("link", { name: "Edit" }).click();
  await expect(list(page, "Interviews for this application")).toContainText(
    "Technical",
  );

  await page.goto("/dashboard/interviews");
  await list(page, "Past interviews").getByRole("link").click();
  await page.getByRole("button", { name: "Delete This interview" }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).last().click();
  await expect(page.getByText("No interviews yet.")).toBeVisible();
});

test("a user cannot open or change another user's interview", async ({ page }) => {
  await signUp(page);
  await addApplication(page, "Acme", "Engineer");
  await schedule(page, "2099-03-01T10:30");
  const url = page.url();
  await logOut(page);

  await signUp(page);
  for (const path of [url, `${url}/edit`]) {
    await page.goto(path);
    await expect(page.getByText("This page could not be found.")).toBeVisible();
  }
  await page.goto("/dashboard/interviews");
  await expect(page.getByText("No interviews yet.")).toBeVisible();
});

test("scheduling needs an application first", async ({ page }) => {
  await signUp(page);
  await page.goto("/dashboard/interviews/new");
  await expect(page.getByText("Add a job application first")).toBeVisible();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("demo interviews fit the screen", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "View Demo" }).click();
    await expect(page.getByText("You are trying the demo")).toBeVisible();
    await page.goto("/dashboard/interviews");
    const upcoming = list(page, "Upcoming interviews").getByRole("listitem");
    await expect(upcoming).toHaveCount(2);
    await upcoming.first().getByRole("link").click();
    await expect(list(page, "Skills")).toContainText("React");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
  });
});
