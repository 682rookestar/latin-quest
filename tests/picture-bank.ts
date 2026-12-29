import { readFileSync } from "node:fs";
import type { Visual } from "../lib/picture-rounds";

type Round = { id: string; title: string; chapter: number; chapterTitle: string; cover: number;
  questions: { prompt: string; options: string[]; answer: string; position: number; visual: Visual }[] };
const sql = readFileSync("supabase/migrations/20261229150708_chapter_picture_rounds.sql", "utf8");
export const rounds: Round[] = JSON.parse(sql.split("$bank$")[1]);
