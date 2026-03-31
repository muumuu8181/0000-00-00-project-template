/// <reference types="vite/client" />

interface Window {
  firebase: any;
  database: any;
  auth: any;
  currentUser: any;
  saveStepRecord: () => Promise<void>;
  deleteStepEntry: (entryId: string) => Promise<void>;
  refreshHistory: () => void;
  exportHistory: () => void;
  initializeFirebase: () => void;
}
