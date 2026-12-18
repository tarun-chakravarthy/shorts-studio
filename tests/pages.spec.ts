import { expect, test } from "@playwright/test";

test("Today shows the greeting and what needs you", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Mr.T");
  const card = page.getByTestId("needs-you").first();
  await expect(card).toContainText("Parcel Scam");
  await expect(card.getByRole("button", { name: "Approve script" })).toBeDisabled(); // read-only without a database
});

test("Insights opens on YouTube, with channels grouped and an as-of time", async ({ page }) => {
  await page.goto("/insights");
  await expect(page).toHaveURL(/\/insights\/youtube$/);
  await expect(page.getByRole("link", { name: "YouTube", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(page.getByTestId("as-of")).toContainText("As of 18 Dec 2026");
  await expect(page.getByTestId("as-of")).toContainText("via vidIQ");
  await expect(page.getByTestId("account")).toHaveCount(2);
  await expect(page.getByText("1 of 2 connected")).toBeVisible();
  await expect(page.getByTestId("kpi-yt-views")).toContainText("12,245");
  const table = page.getByTestId("shorts-table");
  await table.getByRole("button", { name: "Views" }).click(); // numbers sort highest first
  await expect(table.getByRole("columnheader", { name: "Views" })).toHaveAttribute("aria-sort", "descending");
  await expect(table.locator("tbody tr").first()).toContainText("Minto Shiva Temple");
});

test("Instagram tab shows its own insights", async ({ page }) => {
  await page.goto("/insights/youtube");
  await page.getByRole("navigation", { name: "Platform" }).getByRole("link", { name: "Instagram" }).click();
  await expect(page).toHaveURL(/\/insights\/instagram$/);
  await expect(page.getByTestId("as-of")).toContainText("via vidIQ");
  await expect(page.getByTestId("kpi-ig-shares")).toContainText("352");
  await expect(page.getByTestId("findings").locator("li")).not.toHaveCount(0);
  await expect(page.getByTestId("reels-table").locator("tbody tr").first()).toContainText("Australia Under Cyber Attack");
});

test("Projects list links to a script", async ({ page }) => {
  await page.goto("/projects");
  await page.getByTestId("projects-table").getByRole("link", { name: /Parcel Scam/ }).click();
  await expect(page).toHaveURL(/\/projects\/parcel-scam-te$/);
  await expect(page.getByTestId("script").locator("li")).toHaveCount(9);
});

test("Main navigation works", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Insights" }).click();
  await expect(page.getByRole("heading", { name: "Insights", level: 1 })).toBeVisible();
  await expect(page).toHaveURL(/\/insights\/youtube$/);
});

test("Theme switch cycles light and dark, and remembers it", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/dark/);
  const toggle = page.getByRole("button", { name: /Change theme/ });
  await toggle.click(); // system → light
  await toggle.click(); // light → dark
  await expect(html).toHaveClass(/dark/);
  await page.reload();
  await expect(html).toHaveClass(/dark/);
});

test("Follows the device's dark setting by default", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/insights");
  await expect(page.locator("html")).toHaveClass(/dark/);
});
