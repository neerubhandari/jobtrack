import { expect, test, type Page } from "@playwright/test";

import { field, logOut, signUp } from "./helpers";

const questions = (page: Page) =>
  page.getByRole("list", { name: "Questions" }).getByRole("listitem");

async function addQuestion(page: Page, text: string, reference: string) {
  await page.goto("/dashboard/learning/questions/new");
  await field(page, "Question").fill(text);
  await field(page, "Reference answer or explanation").fill(reference);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { name: text })).toBeVisible();
}

test("practice hides answers and records the result", async ({ page }) => {
  await signUp(page);
  await addQuestion(page, "What is a closure?", "A function plus its scope.");

  await page.getByRole("link", { name: "Practice Questions" }).first().click();
  await expect(questions(page)).toContainText("No answer yet");
  await page.getByRole("button", { name: "Practice these (1)" }).click();
  // The question's own page stays in the DOM, hidden.
  const reference = page
    .getByText("A function plus its scope.")
    .filter({ visible: true });
  await expect(reference).toHaveCount(0);

  await field(page, "Try it first").fill("It remembers variables.");
  await page.getByRole("button", { name: "Show answers" }).click();
  await expect(reference).toBeVisible();
  await page.getByRole("button", { name: "4", exact: true }).click();
  await page.getByRole("checkbox", { name: "Review later" }).check();
  await page.getByRole("button", { name: "Confident", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Done.");

  await page.getByRole("button", { name: "Back to the library" }).click();
  await expect(questions(page)).toContainText("Confident");
  await questions(page).getByRole("link").click();
  await expect(page.getByRole("article")).toContainText(
    "It remembers variables.",
  );
  await expect(page.getByRole("article")).toContainText("4 of 5");
});

test("a user cannot open another user's question", async ({ page }) => {
  await signUp(page);
  await addQuestion(page, "Private question", "secret");
  const url = page.url();
  await logOut(page);

  await signUp(page);
  for (const path of [url, `${url}/edit`]) {
    await page.goto(path);
    await expect(page.getByText("This page could not be found.")).toBeVisible();
  }
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("demo questions can be filtered", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "View Demo" }).click();
    await expect(page.getByText("You are trying the demo")).toBeVisible();
    await page.goto("/dashboard/learning/questions");
    // Starter questions come with the demo roadmaps, beside the four samples.
    await expect(questions(page).nth(3)).toBeVisible();
    await page.getByRole("button", { name: "Review later" }).click();
    await expect(questions(page)).toHaveCount(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
  });
});
