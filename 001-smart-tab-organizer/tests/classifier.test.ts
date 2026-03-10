import { describe, it, expect } from 'vitest'
import { HeuristicClassifier } from '../src/services/classifier'
import type { Tab } from '../src/types'

describe('HeuristicClassifier', () => {
  const classifier = new HeuristicClassifier()

  it('should group tabs by domain', async () => {
    const tabs: Tab[] = [
      { id: 1, url: 'https://www.google.com/search', windowId: 1 },
      { id: 2, url: 'https://google.com/mail', windowId: 1 },
      { id: 3, url: 'https://github.com/jules', windowId: 1 }
    ]

    const result = await classifier.classify(tabs)

    expect(result).toHaveLength(2)

    const googleGroup = result.find(r => r.groupName === 'google.com')
    expect(googleGroup).toBeDefined()
    expect(googleGroup?.tabIds).toEqual([1, 2])

    const githubGroup = result.find(r => r.groupName === 'github.com')
    expect(githubGroup).toBeDefined()
    expect(githubGroup?.tabIds).toEqual([3])
  })

  it('should handle tabs without URLs', async () => {
    const tabs: Tab[] = [
      { id: 1, url: '', windowId: 1 },
      { id: 2, windowId: 1 } // url is undefined
    ]

    const result = await classifier.classify(tabs)

    expect(result).toHaveLength(1)
    expect(result[0].groupName).toBe('Others')
    expect(result[0].tabIds).toEqual([1, 2])
  })

  it('should handle chrome:// URLs', async () => {
    const tabs: Tab[] = [
      { id: 1, url: 'chrome://extensions', windowId: 1 }
    ]

    const result = await classifier.classify(tabs)

    expect(result[0].groupName).toBe('System')
  })

  it('should ignore tabs without IDs', async () => {
    const tabs: Tab[] = [
      { url: 'https://google.com', windowId: 1 } // no ID
    ]

    const result = await classifier.classify(tabs)
    expect(result).toHaveLength(0)
  })
})
