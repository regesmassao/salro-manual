export function setChapterReadStatus(readMap, sectionIds, on, ts = Date.now()) {
  const next = { ...readMap };
  const uniqueIds = new Set(sectionIds.filter((id) => typeof id === 'string' && id.length > 0));

  for (const id of uniqueIds) {
    next[id] = { on, ts };
  }

  return next;
}

export function chapterReadProgress(readMap, sectionIds) {
  const uniqueIds = [...new Set(sectionIds.filter((id) => typeof id === 'string' && id.length > 0))];
  const done = uniqueIds.filter((id) => readMap[id]?.on).length;
  const total = uniqueIds.length;

  return {
    done,
    total,
    percent: total ? Math.round((done / total) * 100) : 0,
  };
}
