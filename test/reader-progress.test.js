const assert = require('node:assert/strict');
const { test } = require('node:test');
const readerProgress = import('../src/lib/reader-progress.mjs');

test('marcar um capítulo como lido atualiza todas as secções e a percentagem', async () => {
  const { chapterReadProgress, setChapterReadStatus } = await readerProgress;
  const before = { 'other-chapter': { on: true, ts: 10 } };
  const after = setChapterReadStatus(before, ['step-1', 'step-2', 'step-2'], true, 42);

  assert.equal(after['other-chapter'].on, true);
  assert.deepEqual(chapterReadProgress(after, ['step-1', 'step-2']), {
    done: 2,
    total: 2,
    percent: 100,
  });
  assert.deepEqual(after['step-1'], { on: true, ts: 42 });
  assert.deepEqual(after['step-2'], { on: true, ts: 42 });
});

test('desmarcar o capítulo altera apenas as secções dele e mantém o progresso dos outros', async () => {
  const { chapterReadProgress, setChapterReadStatus } = await readerProgress;
  const before = {
    'other-chapter': { on: true, ts: 10 },
    'step-1': { on: true, ts: 20 },
    'step-2': { on: true, ts: 20 },
  };
  const after = setChapterReadStatus(before, ['step-1', 'step-2'], false, 42);

  assert.deepEqual(after['other-chapter'], { on: true, ts: 10 });
  assert.equal(chapterReadProgress(after, ['step-1', 'step-2']).percent, 0);
  assert.deepEqual(after['step-1'], { on: false, ts: 42 });
  assert.deepEqual(after['step-2'], { on: false, ts: 42 });
});

test('progresso sem secções válidas é zero', async () => {
  const { chapterReadProgress } = await readerProgress;
  assert.deepEqual(chapterReadProgress({}, ['', '']), { done: 0, total: 0, percent: 0 });
});
