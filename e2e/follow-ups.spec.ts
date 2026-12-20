import { expect, test, type Page } from "@playwright/test";

import { addApplication, field, logOut, signUp } from "./helpers";

const followUps = (page: Page) =>
  page.getByRole("list", { name: "Follow-ups" }).filter({ visible: true });

async function editAcme(page: Page) {
  await page
    .getByRole("row", { name: "Acme" })
    .getByRole("link", { name: "Edit" })
    .click();
  await expect(field(page, "Company")).toHaveValue("Acme");
}

test("recruiter details, a job description and follow-ups", async ({ page }) => {
  await signUp(page);
  await addApplication(page, "Acme", "Engineer");
  // No follow-up date yet, so there is no list.
  await expect(followUps(page)).toHaveCount(0);

  await editAcme(page);
  await field(page, "Recruiter email").fill("not an email");
  await page.getByRole("button", { name: "Save" }).click();
  // The browser blocks it first, so check the field is still the form.
  await expect(field(page, "Recruiter email")).toHaveValue("not an email");

  await field(page, "Recruiter email").fill("sam@acme.example");
  await field(page, "Recruiter phone").fill("555-0100");
  await field(page, "Follow-up date").fill("2020-01-01");
  await field(page, "Job description").fill("We use React and TypeScript.");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(followUps(page)).toContainText("Acme · Engineer");
  await expect(followUps(page)).toContainText("overdue");
  await expect(
    followUps(page).getByRole("link", { name: "sam@acme.example" }),
  ).toHaveAttribute("href", "mailto:sam@acme.example");

  // Everything was saved.
  await editAcme(page);
  await expect(field(page, "Recruiter phone")).toHaveValue("555-0100");
  await expect(field(page, "Job description")).toHaveValue(
    "We use React and TypeScript.",
  );
  await page.getByRole("link", { name: "Cancel" }).click();

  await page
    .getByRole("button", { name: "Mark follow-up with Acme done" })
    .click();
  await expect(followUps(page)).toHaveCount(0);
  await editAcme(page);
  await expect(field(page, "Follow-up date")).toHaveValue("");
});

test("a bad phone number is refused with a message", async ({ page }) => {
  await signUp(page);
  await addApplication(page, "Acme", "Engineer");
  await editAcme(page);
  await field(page, "Recruiter phone").fill("call me maybe");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "valid phone number" }),
  ).toBeVisible();
});

test("a new account does not see another user's follow-ups", async ({ page }) => {
  await signUp(page);
  await addApplication(page, "Acme", "Engineer");
  await editAcme(page);
  await field(page, "Follow-up date").fill("2020-01-01");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(followUps(page)).toContainText("Acme");
  await logOut(page);

  // A new user has no applications, so no follow-ups at all.
  await signUp(page);
  await page.goto("/dashboard/applications");
  await expect(followUps(page)).toHaveCount(0);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("demo follow-ups fit the screen", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "View Demo" }).click();
    await expect(page.getByText("You are trying the demo")).toBeVisible();
    await page.goto("/dashboard/applications");
    await expect(followUps(page)).toContainText("Lumen Labs");
    await expect(followUps(page)).toContainText("Bluepeak");
    await expect(followUps(page).getByRole("listitem").first()).toContainText(
      "Bluepeak",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
  });
});
