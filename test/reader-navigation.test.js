const assert = require('node:assert/strict');
const { test } = require('node:test');
const readerNavigation = import('../src/lib/reader-navigation.mjs');

test('capítulo seguinte é a ação principal mesmo com secções por ler', async () => {
  const { readerFooterAction } = await readerNavigation;
  assert.deepEqual(
    readerFooterAction({ hasNextChapter: true, hasPendingSection: true }),
    { primary: 'next-chapter', showPendingLink: true },
  );
});

test('capítulo seguinte continua a ser a ação principal quando todo o progresso está marcado', async () => {
  const { readerFooterAction } = await readerNavigation;
  assert.deepEqual(
    readerFooterAction({ hasNextChapter: true, hasPendingSection: false }),
    { primary: 'next-chapter', showPendingLink: false },
  );
});

test('último capítulo regressa ao início sem apagar a indicação de secções pendentes', async () => {
  const { readerFooterAction } = await readerNavigation;
  assert.deepEqual(
    readerFooterAction({ hasNextChapter: false, hasPendingSection: true }),
    { primary: 'home', showPendingLink: true },
  );
});
