import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { it, expect } from "vitest";
import { PictureChoice, PicturePrompt } from "@/components/OlympusPictures";
import { OLYMPUS_ID, pictureNumber } from "@/lib/olympus";
import { scoreAnswerDetails } from "@/lib/scoring";

it("keeps the Chapter 1 question bank playable after shuffling", () => {
  const sql = readFileSync("supabase/migrations/20261228202918_olympus_in_pictures.sql", "utf8");
  expect(sql).toContain(OLYMPUS_ID);
  expect(pictureNumber(OLYMPUS_ID)).toBeUndefined();
  const rows = [...sql.matchAll(/\((\d+), '([^']+)', '([^']+)', '(\[.*?\])'\)/g)];
  expect(rows).toHaveLength(20);
  expect(new Set(rows.map(r => r[2])).size).toBe(20);
  rows.reverse().forEach(([, n, prompt, answer, json], index) => {
    const id = "c7bd6531-1964-4a7a-840a-" + n.padStart(12, "0");
    expect(pictureNumber(id)).toBe(20 - index);
    const options: string[] = JSON.parse(json);
    expect(options).toHaveLength(4);
    expect(new Set(options).size).toBe(4);
    expect(options.filter(o => scoreAnswerDetails(o, answer, "multiple_choice", null).isCorrect)).toEqual([answer]);
    const markup = renderToStaticMarkup(createElement(PicturePrompt, { number: Number(n), prompt }));
    if (+n <= 12) {
      for (const label of options) {
        expect(renderToStaticMarkup(createElement(PictureChoice, { label }))).toContain(".webp");
      }
    } else if (+n <= 16) {
      expect(markup).toContain("olympus-olympian.webp");
    } else {
      expect(markup.match(/olympus-family.webp/g)).toHaveLength(2);
      const scene = markup.replace(/<[^>]*>/g, "").replace("⟶", "").replaceAll(" ", "").toLowerCase();
      expect(scene).toContain(prompt.split("The ")[1].replace(" the ", " ").replaceAll(" ", "").replace(".", ""));
    }
  });
});
