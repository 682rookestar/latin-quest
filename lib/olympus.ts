export const OLYMPUS_ID = "aedff6a1-3518-431a-ac40-e694968fc881";

// The runner rewrites positions after sorting by past performance. Use IDs only.
export function pictureNumber(id: string): number | undefined {
  const match = /^c7bd6531-1964-4a7a-840a-0000000000(0[1-9]|1[0-9]|20)$/.exec(id);
  return match ? Number(match[1]) : undefined;
}
