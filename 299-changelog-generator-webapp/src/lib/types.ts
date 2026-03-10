export interface Commit {
  type: string | null;
  scope: string | null;
  subject: string | null;
  header: string | null;
  body: string | null;
  footer: string | null;
  notes: any[];
  references: any[];
  mentions: any[];
  merge: any;
  revert: any;
}

export type SectionKey = 'Added' | 'Changed' | 'Deprecated' | 'Removed' | 'Fixed' | 'Security' | 'Other';

export interface ChangelogData {
  [key: string]: string[];
}
