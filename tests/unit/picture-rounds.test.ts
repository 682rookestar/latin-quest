import { describe, expect, it } from "vitest";
import { covers, pictureIds, publicVisual } from "@/lib/picture-rounds";
import { normaliseAnswer, scoreAnswerDetails } from "@/lib/scoring";
import { rounds } from "../picture-bank";

const captions = ["sword","spear","arrow","river","forest","I ran","I threw","I won","horse","mountain","sea","sky","two-faced god","goddess of the hearth","household gods","I climb","temple","field","gold","gift","money","hero in a lion skin","three-headed dog","I build","water","wine","country house","city","farmer","charioteer","I eat","shop","the prophetess","the proud king","girl","boy","young man","hour","high","friends","sleep","buy","warn","show","see","ask","reply","scroll"];

describe("Chapter picture activities", () => {
  it("has one per chapter and three in Chapter 6, outside the boss pool", () => {
    expect(rounds.map(r => r.chapter)).toEqual([2, 3, 4, 5, 6, 6, 6]);
    expect(new Set(pictureIds).size).toBe(8);
    expect(new Set(rounds.flatMap(r => r.questions.map(q => q.prompt))).size).toBe(140);
    for (const round of rounds) {
      expect(covers.get(round.id)).toBe(round.cover);
      expect(pictureIds).toContain(round.id);
    }
  });

  it("only sends allowed sprite data to the pupil", () => {
    expect(publicVisual({ tile: 0, answer: "secret", url: "bad" })).toEqual({ tile: 0 });
    expect(publicVisual({ tiles: [1, 2, 3, 48] })).toBeNull();
    expect(publicVisual({ tile: -1 })).toBeNull();
    expect(publicVisual({ tile: 4, count: 999 })).toEqual({ tile: 4 });
  });

  it.each(rounds)("checks every option and image for $title", round => {
    expect(round.questions).toHaveLength(20);
    round.questions.forEach(({ options, answer, visual, position }, i) => {
      expect(position).toBe(i + 1);
      expect(new Set(options.map(normaliseAnswer)).size).toBe(4);
      expect(options.filter(o => scoreAnswerDetails(o, answer, "multiple_choice", null).isCorrect)).toEqual([answer]);
      expect(publicVisual(visual)).toEqual(visual);
      if ("tiles" in visual) {
        expect(visual.tiles.map(t => captions[t])).toEqual(options);
      }
    });
  });
});
