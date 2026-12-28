export type ReadProgressMap = Record<string, { on: boolean; ts: number }>;

export function setChapterReadStatus(
  readMap: ReadProgressMap,
  sectionIds: readonly string[],
  on: boolean,
  ts?: number,
): ReadProgressMap;

export function chapterReadProgress(
  readMap: ReadProgressMap,
  sectionIds: readonly string[],
): {
  done: number;
  total: number;
  percent: number;
};
