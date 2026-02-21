export interface FileSizeCheckResult {
  filePath: string;
  currentSize: number;
  previousSize: number | undefined;
  diff: number;
  isAlert: boolean;
  history: number[];
}

export class FileGrowthMonitor {
  private history: Map<string, number[]>;
  private maxHistorySize: number;
  private growthThreshold: number;

  constructor(maxHistorySize: number = 10, growthThreshold: number = 1024) {
    this.history = new Map();
    this.maxHistorySize = maxHistorySize;
    this.growthThreshold = growthThreshold;
  }

  public updateConfig(maxHistorySize: number, growthThreshold: number): void {
    this.maxHistorySize = maxHistorySize;
    this.growthThreshold = growthThreshold;
  }

  public processFile(filePath: string, currentSize: number): FileSizeCheckResult {
    let fileHistory = this.history.get(filePath);

    if (!fileHistory) {
      fileHistory = [];
      this.history.set(filePath, fileHistory);
    }

    const previousSize = fileHistory.length > 0 ? fileHistory[fileHistory.length - 1] : undefined;
    const diff = previousSize !== undefined ? currentSize - previousSize : 0;

    // Add new size to history
    fileHistory.push(currentSize);

    // Trim history if needed
    while (fileHistory.length > this.maxHistorySize) {
      fileHistory.shift();
    }

    const isAlert = diff > this.growthThreshold;

    return {
      filePath,
      currentSize,
      previousSize,
      diff,
      isAlert,
      history: [...fileHistory]
    };
  }

  public getHistory(filePath: string): number[] {
    return this.history.get(filePath) || [];
  }

  public clearHistory(): void {
    this.history.clear();
  }
}
