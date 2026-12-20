import { expect, test, type Page } from "@playwright/test";

import {
  addApplication,
  logOut,
  openApplications,
  signUp,
  submitAuthForm,
} from "./helpers";

const column = (page: Page, name: string) =>
  page.getByRole("region", { name: `${name} column` });

const card = (page: Page, company: string) =>
  page
    .getByRole("region", { name: /column$/ })
    .getByRole("link", { name: new RegExp(company) });

async function drag(page: Page, company: string, to: string) {
  const from = (await card(page, company).boundingBox())!;
  const target = (await column(page, to).boundingBox())!;
  await page.mouse.move(from.x + 20, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(target.x + 40, target.y + 100, { steps: 10 });
  await page.mouse.up();
}

test("dragging a card saves its new status", async ({ page }) => {
  await signUp(page);
  await addApplication(page, "Acme", "Engineer");

  await drag(page, "Acme", "Interview");

  const moved = column(page, "Interview").getByRole("link");
  await expect(moved).toContainText("Acme");
  // Dated because it left Saved.
  await expect(moved).not.toContainText("—");
  await expect(page.getByRole("row", { name: "Acme" })).toContainText(
    "Interview",
  );
  await expect(page).toHaveURL(/\/dashboard\/applications$/);

  await page.reload();
  await expect(moved).toContainText("Acme");
});

test("dropping a card where it started does not open it", async ({ page }) => {
  await signUp(page);
  await addApplication(page, "Acme", "Engineer");

  await drag(page, "Acme", "Saved");
  await page.waitForTimeout(500);
  await expect(page).toHaveURL(/\/dashboard\/applications$/);

  await card(page, "Acme").click();
  await expect(page).toHaveURL(/\/edit$/);
});

test("a card can be moved with the keyboard", async ({ page }) => {
  await signUp(page);
  await addApplication(page, "Acme", "Engineer");

  await card(page, "Acme").focus();
  await page.keyboard.press("Space");
  // Each step is announced to screen readers once it has taken effect, so
  // waiting for that is reliable where a fixed delay is not.
  await expect(page.getByText(/over droppable area SAVED/)).toBeAttached();
  // The arrow keys are listened for slightly after that first announcement.
  await page.waitForTimeout(250);
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText(/over droppable area APPLIED/)).toBeAttached();
  await page.keyboard.press("Space");

  await expect(column(page, "Applied").getByRole("link")).toContainText("Acme");
  await page.reload();
  await expect(column(page, "Applied").getByRole("link")).toContainText("Acme");
});

test("a move cannot change another user's application", async ({ page }) => {
  const owner = await signUp(page);
  await addApplication(page, "Private Co", "Engineer");
  const ownerHref = await card(page, "Private Co").getAttribute("href");
  const ownerId = ownerHref!.split("/")[3];
  await logOut(page);

  await signUp(page);
  await addApplication(page, "Acme", "Engineer");
  const href = await card(page, "Acme").getAttribute("href");
  const ownId = href!.split("/")[3];

  // Tamper with the save request so it names the other user's record.
  let tampered = false;
  await page.route("**/dashboard/applications", async (route) => {
    const body = route.request().postData();
    if (!body?.includes(ownId)) return route.continue();
    tampered = true;
    await route.continue({ postData: body.replace(ownId, ownerId) });
  });
  await drag(page, "Acme", "Offer");

  await expect(
    page.getByRole("alert").filter({ hasText: "Application not found" }),
  ).toBeVisible();
  expect(tampered).toBe(true);
  // The card goes back to where it was.
  await expect(column(page, "Saved").getByRole("link")).toContainText("Acme");

  await page.unroute("**/dashboard/applications");
  await logOut(page);
  await submitAuthForm(page, "Log in", owner);
  await openApplications(page);
  await expect(column(page, "Saved").getByRole("link")).toContainText(
    "Private Co",
  );
});
