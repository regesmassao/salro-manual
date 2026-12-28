export type ReaderPrimaryAction = 'next-chapter' | 'home';

export function readerFooterAction(options: {
  hasNextChapter: boolean;
  hasPendingSection: boolean;
}): {
  primary: ReaderPrimaryAction;
  showPendingLink: boolean;
};
