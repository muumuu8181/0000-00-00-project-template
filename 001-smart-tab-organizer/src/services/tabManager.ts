import type { ClassificationResult, Tab } from "../types"

export class TabManager {
  /**
   * Fetches all tabs in the current window.
   */
  async getTabs(): Promise<Tab[]> {
    try {
      const tabs = await chrome.tabs.query({ currentWindow: true })
      return tabs.map((t) => ({
        id: t.id,
        url: t.url,
        title: t.title,
        favIconUrl: t.favIconUrl,
        groupId: t.groupId,
        windowId: t.windowId
      }))
    } catch (error) {
      console.error("Failed to fetch tabs:", error)
      throw new Error("Failed to fetch tabs")
    }
  }

  /**
   * Applies the grouping to the tabs.
   * @param groups The list of groups to create/update.
   */
  async applyGrouping(groups: ClassificationResult[]): Promise<void> {
    for (const group of groups) {
      if (group.tabIds.length === 0) continue

      try {
        // Create or update group
        const groupId = await chrome.tabs.group({ tabIds: group.tabIds })
        await chrome.tabGroups.update(groupId, {
          title: group.groupName,
          collapsed: false
        })
      } catch (error) {
        console.error(`Failed to group tabs for ${group.groupName}:`, error)
        // Continue with other groups even if one fails
      }
    }
  }

  /**
   * Ungroups the specified tabs.
   * @param tabIds The IDs of tabs to ungroup.
   */
  async ungroupTabs(tabIds: number[]): Promise<void> {
    if (tabIds.length === 0) return
    try {
      await chrome.tabs.ungroup(tabIds)
    } catch (error) {
      console.error("Failed to ungroup tabs:", error)
      throw new Error("Failed to ungroup tabs")
    }
  }
}
