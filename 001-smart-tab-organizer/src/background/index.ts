import { groupTabsByDomain } from "~utils/grouper"

const STORAGE_KEY = "autoGroupEnabled"

// Helper to get storage
const isAutoGroupEnabled = async (): Promise<boolean> => {
  const result = await chrome.storage.local.get(STORAGE_KEY)
  // Default to true
  return result[STORAGE_KEY] !== false
}

const performGrouping = async (windowId?: number) => {
  if (!(await isAutoGroupEnabled())) return

  const queryInfo: chrome.tabs.QueryInfo = { pinned: false }
  if (windowId) {
    queryInfo.windowId = windowId
  } else {
    // Fallback if no windowId provided (e.g. from storage change), fetch all windows?
    // Or just query all tabs and group by window.
    // Let's keep it simple: if no windowId, query all tabs and process per window.
    const windows = await chrome.windows.getAll({ populate: false })
    for (const win of windows) {
        if (win.id) await performGrouping(win.id)
    }
    return
  }

  const tabs = await chrome.tabs.query(queryInfo)
  if (tabs.length === 0) return

  const groups = groupTabsByDomain(tabs)

  // Get existing groups in this window
  const existingGroups = await chrome.tabGroups.query({ windowId })
  const groupTitleMap = new Map<string, number>()
  existingGroups.forEach((g) => {
    if (g.title) groupTitleMap.set(g.title, g.id)
  })

  for (const [domain, tabIds] of Object.entries(groups)) {
    if (tabIds.length === 0) continue

    const existingGroupId = groupTitleMap.get(domain)

    if (existingGroupId !== undefined) {
      // Add to existing group
      try {
        await chrome.tabs.group({ tabIds, groupId: existingGroupId })
      } catch (e) {
        // Group might have disappeared or issue with IDs
        console.error("Failed to add to group", e)
      }
    } else {
      // Create new group
      // Only create if we have something to group.
      // And maybe we want to avoid single-tab groups if user prefers?
      // For now, allow single tab groups for consistency.
      try {
        const newGroupId = await chrome.tabs.group({ tabIds })
        await chrome.tabGroups.update(newGroupId, { title: domain })
        groupTitleMap.set(domain, newGroupId)
      } catch (e) {
        console.error("Failed to create group", e)
      }
    }
  }
}

// Listeners
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.url) {
    performGrouping(tab.windowId)
  }
})

chrome.tabs.onCreated.addListener((tab) => {
    // Wait a bit? Or just trigger.
    if (tab.windowId) performGrouping(tab.windowId)
})

// Listen for storage changes
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes[STORAGE_KEY]) {
    performGrouping()
  }
})

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, _sender, _sendResponse) => {
  if (message.type === "GROUP_NOW") {
    // If sent from popup, we might want to group the window the popup was opened from.
    // _sender.tab is undefined for popup.
    // However, we can use chrome.windows.getLastFocused
    chrome.windows.getLastFocused({ populate: false }).then((window) => {
      if (window.id) performGrouping(window.id)
    })
  }
})
