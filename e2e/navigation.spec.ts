import { expect, test } from "@playwright/test";

import { openApplications, signUp } from "./helpers";

test("the sidebar moves between pages and collapses", async ({ page }) => {
  await signUp(page);
  const nav = page.getByRole("navigation", { name: "App" });
  const current = nav.locator('[aria-current="page"]');
  await expect(current).toHaveText("Dashboard");

  await openApplications(page);
  await expect(current).toHaveText("Job Applications");

  const sidebar = page.locator('[data-slot="sidebar"][data-state]');
  await page.getByRole("button", { name: "Toggle Sidebar" }).click();
  await expect(sidebar).toHaveAttribute("data-state", "collapsed");
  await nav.getByRole("link", { name: "Dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("the menu opens, navigates and closes", async ({ page }) => {
    await signUp(page);
    await page.getByRole("button", { name: "Toggle Sidebar" }).click();
    const menu = page.getByRole("dialog");
    await menu.getByRole("link", { name: "Job Applications" }).click();

    await expect(page).toHaveURL(/\/dashboard\/applications$/);
    await expect(menu).toBeHidden();
  });
});
