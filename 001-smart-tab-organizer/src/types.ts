export interface Tab {
  id?: number;
  url?: string;
  title?: string;
  favIconUrl?: string;
  groupId?: number;
  windowId: number;
}

export interface TabGroup {
  id: number;
  title?: string;
  color?: chrome.tabGroups.ColorEnum;
  collapsed: boolean;
  windowId: number;
}

export interface ClassificationResult {
  groupName: string;
  tabIds: number[];
}

export interface ClassificationService {
  classify(tabs: Tab[]): Promise<ClassificationResult[]>;
}
