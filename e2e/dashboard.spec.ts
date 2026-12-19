import { expect, test } from "@playwright/test";

import { addApplication, signUp } from "./helpers";

test("the dashboard shows a pipeline and filters the table", async ({
  page,
}) => {
  await signUp(page);
  await addApplication(page, "Acme", "Engineer");
  await addApplication(page, "Globex", "Designer");

  const saved = page.getByRole("region", { name: "Saved column" });
  await expect(saved.getByRole("link")).toHaveCount(2);

  const search = page.getByRole("searchbox", {
    name: "Search company or role",
  });
  await search.fill("glob");
  await expect(page.getByRole("row", { name: "Globex" })).toBeVisible();
  await expect(page.getByRole("row", { name: "Acme" })).toHaveCount(0);

  await search.fill("");
  await page.getByRole("button", { name: "Offer", exact: true }).click();
  await expect(page.getByText("No applications match")).toBeVisible();
});

test("the JobTrack logo leads to the homepage", async ({ page }) => {
  await signUp(page);
  await page.getByRole("link", { name: /JobTrack/ }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole("heading", { name: "Your next opportunity starts here." }),
  ).toBeVisible();
});
