import { expect, test } from "@playwright/test";

import {
  addApplication,
  field,
  logOut,
  openApplications,
  signUp,
} from "./helpers";

test("a user can create, edit and delete an application", async ({ page }) => {
  await signUp(page);
  await addApplication(page, "Acme", "Engineer");

  const row = page.getByRole("row", { name: "Acme" });
  await row.getByRole("link", { name: "Edit" }).click();
  await field(page, "Job title").fill("Staff Engineer");
  await page.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("option", { name: "Interview" }).click();
  await field(page, "Applied date").fill("2026-03-05");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(row).toContainText("Staff Engineer");
  await expect(row).toContainText("Interview");
  await expect(row).toContainText("Mar 5, 2026");

  await row.getByRole("button", { name: /^Delete/ }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Delete" })
    .click();

  await expect(page.getByText("No applications yet.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("No applications yet.")).toBeVisible();
});

test("a user cannot see or open another user's application", async ({
  page,
}) => {
  await signUp(page);
  await addApplication(page, "Private Co", "Engineer");
  await page.getByRole("link", { name: "Edit" }).click();
  await expect(field(page, "Company")).toHaveValue("Private Co");
  const editUrl = page.url();
  await page.getByRole("link", { name: "Cancel" }).click();
  await logOut(page);

  await signUp(page);
  await openApplications(page);
  await expect(page.getByText("No applications yet.")).toBeVisible();
  await expect(page.getByText("Private Co")).toHaveCount(0);

  await page.goto(editUrl);
  await expect(page.getByText("This page could not be found.")).toBeVisible();
  await expect(field(page, "Company")).toHaveCount(0);
});
