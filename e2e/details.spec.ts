import { expect, test } from "@playwright/test";

import { field, logOut, signUp } from "./helpers";

test("the new details and a resume are saved and private", async ({ page }) => {
  await signUp(page);
  await page.getByRole("link", { name: "Add application" }).click();
  await field(page, "Company").fill("Acme");
  await field(page, "Job title").fill("Frontend Developer");
  await field(page, "Location").fill("Dallas, TX");
  await page.getByRole("combobox", { name: "Job type" }).click();
  await page.getByRole("option", { name: "Full-time" }).click();
  await field(page, "Salary").fill("$90k–$110k");
  await field(page, "Contact person").fill("Jordan Lee");
  await field(page, "Resume").setInputFiles({
    name: "resume.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4 test"),
  });
  await page.getByRole("button", { name: "Save" }).click();

  const row = page.getByRole("row", { name: "Acme" });
  await expect(row).toContainText("Dallas, TX");
  await expect(row).toContainText("$90k–$110k");
  const resumeUrl = (await row
    .getByRole("link", { name: "Resume" })
    .getAttribute("href"))!;
  const download = await page.request.get(resumeUrl);
  expect(download.headers()["content-disposition"]).toContain("attachment");
  expect(await download.text()).toBe("%PDF-1.4 test");

  await row.getByRole("link", { name: "Edit" }).click();
  await expect(field(page, "Contact person")).toHaveValue("Jordan Lee");
  await expect(
    page.getByRole("combobox", { name: "Job type" }),
  ).toContainText("Full-time");
  await page.getByRole("link", { name: "Cancel" }).click();

  await page.getByRole("button", { name: "Move Acme to Applied" }).click();
  await expect(
    page.getByRole("region", { name: "Applied column" }),
  ).toContainText("Acme");

  await logOut(page);
  await signUp(page);
  expect((await page.request.get(resumeUrl)).status()).toBe(404);
});
