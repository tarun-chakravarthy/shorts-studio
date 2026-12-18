import { expect, test } from "@playwright/test";
import { TEST_API_KEY } from "../../playwright.db.config";

test.describe.configure({ mode: "serial" });

test("health reports the database", async ({ request }) => {
  expect(await (await request.get("/api/health")).json()).toMatchObject({ database: true });
});

test("approving the script moves the project to Scenes, Claude's turn", async ({ page }) => {
  await page.goto("/projects/parcel-scam-te");
  await page.getByRole("button", { name: "Approve script" }).click();
  const current = page.getByTestId("storyboard").locator('[data-state="current"]');
  await expect(current).toHaveAttribute("data-stage", "scenes");
  await expect(page.getByText("Claude's turn").first()).toBeVisible();
  await expect(current.getByRole("button", { name: "Ask Claude for scenes" })).toBeVisible();
});

test("Claude fills a stage through the API with the key, and it comes back for review", async ({ request, page }) => {
  const shots = Array.from({ length: 9 }, (_, i) => ({ beatId: `b${i + 1}`, shot: `Card ${i + 1}`, source: "text card", buildable: "yes" }));
  const noKey = await request.patch("/api/projects/parcel-scam-te", { data: { storyboard: { scenes: { shots } } }, headers: { authorization: "Bearer wrong" } });
  expect(noKey.status()).toBe(401);
  const res = await request.patch("/api/projects/parcel-scam-te", { data: { storyboard: { scenes: { shots } } }, headers: { authorization: `Bearer ${TEST_API_KEY}` } });
  expect(res.status()).toBe(200);
  expect((await res.json()).project).toMatchObject({ stage: "scenes", status: "review" });
  await page.goto("/projects/parcel-scam-te");
  await expect(page.getByTestId("scenes").locator("tbody tr")).toHaveCount(9);
  await expect(page.getByRole("button", { name: "Approve scenes" })).toBeEnabled();
});

test("picking an angle unlocks the next stage", async ({ page }) => {
  await page.goto("/projects/nye-sydney-te");
  const rules = page.getByTestId("angles").locator("li").filter({ hasText: "Rules that get you turned away" });
  await rules.getByRole("button", { name: "Pick this angle" }).click();
  await expect(rules).toContainText("Picked");
  await page.getByRole("button", { name: "Go with this angle" }).click();
  await expect(page.getByTestId("storyboard").locator('[data-state="current"]')).toHaveAttribute("data-stage", "research");
});

test("a new idea opens its storyboard", async ({ page }) => {
  await page.goto("/projects");
  await page.getByLabel("New idea").fill("Why Sydney rent keeps rising, in Telugu");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page).toHaveURL(/\/projects\/why-sydney-rent-keeps-rising-in-telugu-/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Why Sydney rent keeps rising, in Telugu");
  await expect(page.getByTestId("storyboard").locator('[data-state="current"]')).toHaveAttribute("data-stage", "idea");
});

test("deleting removes it everywhere", async ({ page }) => {
  await page.goto("/projects/aus-shock-te");
  await page.getByRole("button", { name: "Delete project" }).click();
  await page.getByRole("button", { name: "Delete for good" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByTestId("projects-active")).not.toContainText("shock Telugu people");
  expect((await page.request.get("/api/projects/aus-shock-te")).status()).toBe(404);
});

test("Today reflects the changes", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("needs-you").filter({ hasText: "Parcel Scam" })).toContainText("Scenes");
});
