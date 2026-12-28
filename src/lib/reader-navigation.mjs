export function readerFooterAction({ hasNextChapter, hasPendingSection }) {
  return {
    primary: hasNextChapter ? 'next-chapter' : 'home',
    showPendingLink: hasPendingSection,
  };
}
