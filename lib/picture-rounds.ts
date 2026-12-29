import { OLYMPUS_ID } from "./olympus";

export const covers = new Map<string, number>([
  ["ec217830-0358-47da-bbfe-18d9fa1c7101", 5], // Heroes on the March
  ["ec217830-0358-47da-bbfe-18d9fa1c7102", 13], // Gods and Landscapes
  ["ec217830-0358-47da-bbfe-18d9fa1c7103", 21], // Hercules and the Temple
  ["ec217830-0358-47da-bbfe-18d9fa1c7104", 29], // A Day at the Games
  ["ec217830-0358-47da-bbfe-18d9fa1c7105", 32], // Faces of Prophecy
  ["ec217830-0358-47da-bbfe-18d9fa1c7106", 42], // The Sibyl’s Commands
  ["ec217830-0358-47da-bbfe-18d9fa1c7107", 47], // Counting at Cumae
]);
export const pictureIds = [OLYMPUS_ID, ...covers.keys()];

export type Visual = { tiles: number[] } | {
  tile: number; count?: number; marked?: number; listeners?: number;
};

function validTile(n: unknown): n is number {
  return typeof n === "number" && Number.isInteger(n) && n >= 0 && n < 48;
}

// Only static sprite indices and small display counts cross the server boundary.
export function publicVisual(data: unknown): Visual | null {
  if (!data || typeof data !== "object") return null;
  const { tiles, tile, count, marked, listeners } = data as Record<string, unknown>;
  if (Array.isArray(tiles) && tiles.length === 4 && tiles.every(validTile)) return { tiles };
  if (!validTile(tile)) return null;
  if (typeof count === "number" && Number.isInteger(count) && count >= 1 && count <= 10) {
    return typeof marked === "number" && Number.isInteger(marked) && marked > 0 && marked <= count
      ? { tile, count, marked } : { tile, count };
  }
  if (listeners === 1 || listeners === 2) return { tile, listeners };
  return { tile };
}
