import { expect, test, type Page } from "@playwright/test";

import { addApplication, openApplications } from "./helpers";

async function openDemo(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "View Demo" }).click();
  await expect(page.getByText("You are trying the demo")).toBeVisible();
  await openApplications(page);
}

test("each demo visitor gets their own sample data", async ({ browser }) => {
  const first = await (await browser.newContext()).newPage();
  const second = await (await browser.newContext()).newPage();

  await openDemo(first);
  await expect(first.getByRole("row", { name: "Northwind" })).toBeVisible();
  await addApplication(first, "Only Mine", "Engineer");

  await openDemo(second);
  await expect(second.getByRole("row", { name: "Northwind" })).toBeVisible();
  await expect(second.getByText("Only Mine")).toHaveCount(0);

  // Opening the demo again keeps the same account without adding samples.
  await openDemo(first);
  await expect(first.getByRole("row", { name: "Only Mine" })).toBeVisible();
  await expect(first.getByRole("row", { name: "Northwind" })).toHaveCount(1);
});

test("a demo visitor can leave to sign up", async ({ page }) => {
  await openDemo(page);
  await expect(page.getByRole("button", { name: "Log out" })).toHaveCount(0);
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/signup$/);
});

test("the cleanup job rejects callers without the secret", async ({
  request,
}) => {
  for (const headers of [undefined, { authorization: "Bearer wrong" }]) {
    const response = await request.get("/api/cron/demo-cleanup", { headers });
    expect(response.status()).toBe(401);
  }
});
