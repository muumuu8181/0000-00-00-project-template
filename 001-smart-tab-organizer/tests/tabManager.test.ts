import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import { TabManager } from '../src/services/tabManager'

describe('TabManager', () => {
  let tabManager: TabManager

  const mockChrome = {
    tabs: {
      query: vi.fn(),
      group: vi.fn(),
      ungroup: vi.fn(),
    },
    tabGroups: {
      update: vi.fn(),
    }
  }

  beforeEach(() => {
    vi.restoreAllMocks()
    vi.stubGlobal('chrome', mockChrome)
    tabManager = new TabManager()
  })

  it('getTabs should call chrome.tabs.query', async () => {
    const mockTabs = [{ id: 1, url: 'https://example.com', windowId: 1 }]
    // Mock implementation
    ;(mockChrome.tabs.query as Mock).mockResolvedValue(mockTabs)

    const tabs = await tabManager.getTabs()

    expect(mockChrome.tabs.query).toHaveBeenCalledWith({ currentWindow: true })
    expect(tabs).toHaveLength(1)
    expect(tabs[0].id).toBe(1)
  })

  it('applyGrouping should call chrome.tabs.group and tabGroups.update', async () => {
    const groups = [{ groupName: 'Test', tabIds: [1, 2] }]
    ;(mockChrome.tabs.group as Mock).mockResolvedValue(100) // groupId

    await tabManager.applyGrouping(groups)

    expect(mockChrome.tabs.group).toHaveBeenCalledWith({ tabIds: [1, 2] })
    expect(mockChrome.tabGroups.update).toHaveBeenCalledWith(100, { title: 'Test', collapsed: false })
  })

  it('ungroupTabs should call chrome.tabs.ungroup', async () => {
    await tabManager.ungroupTabs([1, 2])
    expect(mockChrome.tabs.ungroup).toHaveBeenCalledWith([1, 2])
  })

  it('should handle errors gracefully', async () => {
    ;(mockChrome.tabs.query as Mock).mockRejectedValue(new Error('Failed'))

    await expect(tabManager.getTabs()).rejects.toThrow('Failed to fetch tabs')
  })
})
