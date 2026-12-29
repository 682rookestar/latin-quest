import { test, expect } from "@playwright/test";
import { rounds } from "../picture-bank";

// Seed chapters 2–6 and apply the picture rounds migration in local QA only.
test("pupil can finish and save every picture round on mobile", async ({ page, baseURL }) => {
  test.setTimeout(480_000);
  expect(baseURL).toBe("http://127.0.0.1:3100");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/login");
  await page.getByPlaceholder("email").fill("qa.pupil1@hallifordschool.co.uk");
  await page.getByPlaceholder("password").fill("Local-QA-Only!7294");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/learn/, { timeout: 60000 });
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  const checkTimes: number[] = [];
  for (const round of rounds) {
    await test.step(round.title, async () => {
      await page.goto("/learn");
      const chapter = page.getByRole("link").filter({ hasText: round.chapterTitle });
      await chapter.click();
      const card = page.getByRole("link").filter({ hasText: round.title });
      await expect(card).toBeVisible({ timeout: 30000 });
      await expect(page.getByText("Picture quiz · 20 questions")).toHaveCount(round.chapter === 6 ? 3 : 1);
      await card.click();
      const seen = new Set<string>();
      for (let i = 1; i <= 20; i++) {
        await expect(page.getByText(`Question ${i} of 20`, { exact: true })).toBeVisible({ timeout: 30000 });
        const prompts = await page.locator("p").allTextContents();
        const row = round.questions.find(q => prompts.includes(q.prompt))!;
        expect(row, prompts.join(" / ")).toBeDefined();
        expect(seen.has(row.prompt)).toBe(false);
        seen.add(row.prompt);
        const v = row.visual;
        const buttons = page.locator("button[aria-pressed]");
        await expect(buttons).toHaveCount(4);
        const labels = await buttons.allTextContents();
        if ("tiles" in v) {
          const actual = await buttons.locator("[data-tile]").evaluateAll(nodes => nodes.map(n => Number(n.getAttribute("data-tile"))));
          expect(actual).toEqual(labels.map(label => v.tiles[row.options.indexOf(label)]));
        } else {
          await expect(page.locator(`[data-tile="${v.tile}"]`)).toHaveCount(v.count ?? 1);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        const answer = i === 3 ? labels.find(label => label !== row.answer)! : row.answer;
        await buttons.nth(labels.indexOf(answer)).click();
        if (i === 9 && round.chapter === 6) {
          await page.reload();
          await expect(page.getByText(/unfinished exercise has been restored/)).toBeVisible();
          await expect(page.locator('button[aria-pressed="true"]')).toContainText(answer);
        }
        // Respect the normal pupil limit of 60 checks per minute.
        const earliest = checkTimes.at(-58);
        if (earliest && Date.now() < earliest + 61000) await page.waitForTimeout(earliest + 61000 - Date.now());
        checkTimes.push(Date.now());
        await page.getByRole("button", { name: "Check", exact: true }).click();
        const feedback = i === 3 ? page.getByText("Expected:").getByText(row.answer, { exact: true }) : page.getByText("Correct", { exact: true });
        await expect(feedback).toBeVisible({ timeout: 15000 });
        await page.getByRole("button", { name: i === 20 ? "Finish" : "Next", exact: true }).click();
      }
      await expect(page.getByText("19 of 20 correct")).toBeVisible({ timeout: 20000 });
      await page.getByRole("link", { name: "Back to chapter" }).click();
      await expect(card).toContainText(/Best: (95|100)%/, { timeout: 20000 });
      console.log(round.title, "saved 19/20");
    });
  }
  expect(errors).toEqual([]);
});
