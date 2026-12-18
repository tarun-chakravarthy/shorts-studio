import { expect, test } from "@playwright/test";

test("Today shows what needs you and links into the storyboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Mr.T");
  const card = page.getByTestId("needs-you").filter({ hasText: "Parcel Scam" });
  await expect(card).toContainText("Story");
  await card.getByRole("link", { name: "Review script" }).click();
  await expect(page).toHaveURL(/\/projects\/parcel-scam-te#stage-story$/);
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

test("Projects is one list, grouped, opening the storyboard", async ({ page }) => {
  await page.goto("/projects");
  await expect(page.getByLabel("New idea")).toBeDisabled(); // read-only without a database
  const active = page.getByTestId("projects-active");
  await expect(active.locator("li").first()).toContainText("Parcel Scam"); // needs you comes first
  await expect(page.getByTestId("projects-posted")).toContainText("Cyber Attack");
  await active.getByRole("link", { name: /Parcel Scam/ }).click();
  await expect(page).toHaveURL(/\/projects\/parcel-scam-te$/);
});

test("Storyboard folds finished stages, opens the current one, previews the rest", async ({ page, isMobile }) => {
  await page.goto("/projects/parcel-scam-te");
  const sb = page.getByTestId("storyboard");
  await expect(sb.locator('[data-state="done"]')).toHaveCount(3);
  await expect(sb.locator('[data-state="current"]')).toHaveAttribute("data-stage", "story");
  await expect(sb.locator('[data-state="upcoming"]')).toHaveCount(3);
  await expect(page.getByTestId("beats").locator("li")).toHaveCount(9);
  if (isMobile) await expect(page.getByText("Stage 4 of 7: Story")).toBeVisible();
  else await expect(page.getByRole("navigation", { name: "Stages" }).getByRole("link", { name: /Story/ })).toHaveAttribute("aria-current", "step");
  // A folded stage keeps its decision and opens on click.
  const angles = sb.locator('[data-stage="angles"]');
  await expect(angles).toContainText("The text you'll get");
  await angles.locator("summary").click();
  await expect(angles.getByTestId("angles")).toContainText("Picked");
});

test("Angles stage asks you to pick before moving on", async ({ page }) => {
  await page.goto("/projects/nye-sydney-te");
  const current = page.getByTestId("storyboard").locator('[data-state="current"]');
  await expect(current).toHaveAttribute("data-stage", "angles");
  await expect(current.getByRole("button", { name: "Pick this angle" })).toHaveCount(3);
  await expect(current.getByRole("button", { name: "Pick an angle first" })).toBeDisabled();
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

test("Deleting asks first, and Cancel or Escape backs out", async ({ page }) => {
  await page.goto("/projects/aus-shock-te");
  await page.getByRole("button", { name: "Delete project" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toContainText("can't be undone");
  await expect(dialog.getByRole("button", { name: "Delete for good" })).toBeDisabled(); // read-only without a database
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toHaveCount(0);
  await page.getByRole("button", { name: "Delete project" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
});
