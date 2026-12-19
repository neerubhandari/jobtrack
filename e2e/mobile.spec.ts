import { expect, test } from "@playwright/test";

import { field, signUp } from "./helpers";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test("the dashboard fits a phone screen", async ({ page }) => {
  await signUp(page);
  await page.getByRole("link", { name: "Add application" }).click();
  await field(page, "Company").fill("Acme");
  await field(page, "Job title").fill("Engineer");
  await page.getByRole("button", { name: "Save", exact: true }).click();

  const card = page
    .getByRole("list", { name: "Applications" })
    .getByRole("listitem");
  await expect(card).toContainText("Acme");
  // Lower down the page is fine. Off the side of the screen is not.
  const edit = (await card.getByRole("link", { name: "Edit" }).boundingBox())!;
  expect(edit.x + edit.width).toBeLessThanOrEqual(390);
  await expect(card.getByRole("button", { name: /^Delete/ })).toBeVisible();
  await expect(page.getByRole("table")).toBeHidden();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});
