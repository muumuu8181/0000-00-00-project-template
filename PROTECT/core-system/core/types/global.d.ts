export {};

declare global {
  interface Window {
    // Authentication
    handleGoogleLogin: () => Promise<void>;
    handleLogout: () => Promise<void>;

    // Step Tracker
    saveStepRecord: () => Promise<void>;
    deleteStepEntry: (entryId: string) => Promise<void>;
    refreshHistory: () => void;
    exportHistory: () => void;
    loadUserStepData: (userId: string) => void;

    // Weight Management (mentioned in user request)
    loadUserWeightData: (userId: string) => void;

    // Firebase & User globals
    currentUser: any;
    firebase: any;
    database: any;
    auth: any;
  }

  // Global variables available without window prefix
  var currentUser: any;
  var firebase: any;
  var database: any;
  var auth: any;

  // Global functions available without window prefix (if any)
  // function log(message: string): void;
}
