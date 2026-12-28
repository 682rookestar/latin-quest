import { expect, test } from "@playwright/test";

// Requires the local QA app and the Olympus content migration.
const answers = new Map([
  ["Which portrait matches fīlia?", "daughter"],
  ["Which portrait matches fīlius?", "son"],
  ["Which portrait matches māter?", "mother"],
  ["Which portrait matches rēgīna?", "queen"],
  ["Which group matches līberī?", "children"],
  ["Choose the portrait for deus.", "god"],
  ["Choose the portrait for dea.", "goddess"],
  ["Which picture matches deī?", "gods"],
  ["māter fīliam laudāvit. Who received the praise?", "daughter"],
  ["fīlium rēgīna laudāvit. Who gave the praise?", "queen"],
  ["fīlius mātrem amāvit. Who was loved?", "mother"],
  ["rēgīnam fīlius terruit. Who caused the fright?", "son"],
  ["Which Olympian carries the thunderbolt and rules the gods?", "Iuppiter"],
  ["Which goddess of wisdom carries a shield with an owl?", "Minerva"],
  ["Which god works at the forge with a hammer?", "Vulcānus"],
  ["Which goddess of love holds a rose?", "Venus"],
  ["Match the scene: The daughter praised the queen.", "fīlia rēgīnam laudāvit."],
  ["Match the scene: The mother loved the son.", "māter fīlium amāvit."],
  ["Match the scene: The queen frightened the daughter.", "rēgīna fīliam terruit."],
  ["Match the scene: The son praised the mother.", "fīlius mātrem laudāvit."],
]);

test("Olympus: shuffled pictures, resume, feedback and saved score", async ({ page, baseURL }) => {
  test.setTimeout(360_000);
  expect(baseURL).toBe("http://127.0.0.1:3100");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/login");
  await page.getByPlaceholder("email").fill("qa.pupil1@hallifordschool.co.uk");
  await page.getByPlaceholder("password").fill("Local-QA-Only!7294");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/learn/, { timeout: 45_000 });
  await page.goto("/learn/chapter/10000000-0000-4000-8000-000000000001");
  await page.getByRole("link", { name: /Olympus in Pictures/ }).click();
  const seen = new Set<string>();
  for (let i = 1; i <= 20; i++) {
    await expect(page.getByText(`Question ${i} of 20`, { exact: true })).toBeVisible({ timeout: 60_000 });
    const prompt = (await page.locator("p, span.sr-only").allTextContents()).find(p => answers.has(p))!;
    expect(answers.has(prompt)).toBe(true);
    expect(seen.has(prompt)).toBe(false);
    seen.add(prompt);
    const options = page.locator("button[aria-pressed]");
    await expect(options).toHaveCount(4);
    await expect(page.locator('[style*="olympus-"]').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const correct = answers.get(prompt)!;
    const choice = i === 3 ? (await options.allTextContents()).find(o => o !== correct)! : correct;
    await page.getByRole("button", { name: new RegExp("^" + choice.replaceAll(".", "[.]") + "$", "i") }).click();
    if (i === 9) {
      await page.reload();
      await expect(page.getByText(/unfinished exercise has been restored/)).toBeVisible();
      await expect(page.locator('button[aria-pressed="true"]')).toContainText(choice);
    }
    await page.getByRole("button", { name: "Check", exact: true }).click();
    const feedback = i === 3 ? page.getByText("Expected:").getByText(correct, { exact: true }) : page.getByText("Correct", { exact: true });
    await expect(feedback).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: i === 20 ? "Finish" : "Next", exact: true }).click();
  }
  await expect(page.getByText("19 of 20 correct")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "95%" })).toBeVisible();
  await page.getByRole("link", { name: "Back to chapter" }).click();
  await expect(page.getByRole("link", { name: /Olympus in Pictures/ })).toBeVisible({ timeout: 30_000 });
  await page.reload();
  await expect(page.getByRole("link", { name: /Olympus in Pictures/ })).toContainText(/Best: (95|100)%/);
});
