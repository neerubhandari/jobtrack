import { expect, test, type Page } from "@playwright/test";

import { field, logOut, signUp } from "./helpers";

const items = (page: Page, list: string) =>
  page.getByRole("list", { name: list }).getByRole("listitem");

const save = (page: Page) =>
  page.getByRole("button", { name: "Save", exact: true }).click();

async function addNote(page: Page, title: string, body: string) {
  await page.goto("/dashboard/learning/notes/new");
  await field(page, "Title").fill(title);
  await field(page, "Tags").fill("Hooks, revision");
  await field(page, "Note (Markdown)").fill(body);
  await save(page);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
}

test("notes render Markdown safely and can be searched", async ({ page }) => {
  await signUp(page);
  await addNote(
    page,
    "Effects",
    "## Cleanup\n\n- one\n\n<img src=x onerror=alert(1)>\n\n[bad](javascript:alert(1))",
  );

  const note = page.getByRole("article");
  await expect(note.getByRole("heading", { name: "Cleanup" })).toBeVisible();
  await expect(note.getByRole("listitem")).toHaveText("one");
  // Raw HTML is not run, and the script link is emptied.
  await expect(note.locator("img")).toHaveCount(0);
  await expect(note.locator('a[href^="javascript"]')).toHaveCount(0);

  await page.getByRole("link", { name: "Notes & Resources" }).first().click();
  const search = page.getByRole("searchbox", { name: "Search notes and links" });
  await search.fill("revision");
  await expect(items(page, "Notes")).toHaveCount(1);
  await search.fill("nothing like this");
  await expect(page.getByText("No notes match.")).toBeVisible();
});

test("a link can be added, edited and deleted", async ({ page }) => {
  await signUp(page);
  await page.getByRole("link", { name: "Notes & Resources" }).click();
  await page.getByRole("link", { name: "Add link" }).click();
  await field(page, "Title").fill("React docs");
  await field(page, "URL").fill("https://react.dev");
  await save(page);
  await expect(items(page, "Resources")).toContainText("Documentation");

  await page.getByRole("link", { name: "Edit React docs" }).click();
  await field(page, "Title").fill("Official React docs");
  await save(page);
  await expect(items(page, "Resources")).toContainText("Official React docs");

  await page.getByRole("button", { name: "Delete Official React docs" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(page.getByText("No links yet.")).toBeVisible();
});

test("a user cannot open another user's note", async ({ page }) => {
  await signUp(page);
  await addNote(page, "Private", "secret");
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

  test("a demo skill shows its notes and links", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "View Demo" }).click();
    await expect(page.getByText("You are trying the demo")).toBeVisible();
    await page.goto("/dashboard/learning/skills");
    await page.getByRole("link", { name: "React", exact: true }).click();
    await expect(items(page, "Notes")).toContainText("useEffect checklist");
    await expect(items(page, "Resources")).toContainText("useEffect reference");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
  });
});
