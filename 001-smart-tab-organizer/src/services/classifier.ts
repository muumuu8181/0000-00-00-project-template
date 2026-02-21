import type { ClassificationResult, ClassificationService, Tab } from "../types"

export class HeuristicClassifier implements ClassificationService {
  /**
   * Classifies tabs based on their domain.
   */
  async classify(tabs: Tab[]): Promise<ClassificationResult[]> {
    const groups: Record<string, number[]> = {}

    for (const tab of tabs) {
      if (!tab.id) continue

      const domain = this.extractDomain(tab.url)
      if (!groups[domain]) {
        groups[domain] = []
      }
      groups[domain].push(tab.id)
    }

    return Object.entries(groups).map(([groupName, tabIds]) => ({
      groupName,
      tabIds
    }))
  }

  private extractDomain(url?: string): string {
    if (!url || url === "") return "Others"
    try {
      const urlObj = new URL(url)
      // Special handling for chrome:// urls
      if (urlObj.protocol === "chrome:") return "System"

      // Get hostname and strip 'www.'
      let hostname = urlObj.hostname
      if (hostname.startsWith("www.")) {
        hostname = hostname.slice(4)
      }
      return hostname
    } catch {
      return "Others"
    }
  }
}
