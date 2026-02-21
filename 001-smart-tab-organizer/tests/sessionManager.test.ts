import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import { SessionManager } from '../src/services/sessionManager'
import type { Tab } from '../src/types'

describe('SessionManager', () => {
  let sessionManager: SessionManager
  const STORAGE_KEY = 'saved_sessions'

  const mockChrome = {
    storage: {
      local: {
        get: vi.fn(),
        set: vi.fn(),
      }
    },
    tabs: {
      create: vi.fn(),
    }
  }

  beforeEach(() => {
    vi.restoreAllMocks()
    vi.stubGlobal('chrome', mockChrome)
    sessionManager = new SessionManager()
  })

  it('saveSession should store session in local storage', async () => {
    const tabs: Tab[] = [{ id: 1, url: 'https://example.com', windowId: 1 }]

    ;(mockChrome.storage.local.get as Mock).mockResolvedValue({}) // Empty storage initially

    await sessionManager.saveSession('Work', tabs)

    expect(mockChrome.storage.local.set).toHaveBeenCalledWith(expect.objectContaining({
      [STORAGE_KEY]: expect.arrayContaining([
        expect.objectContaining({
          name: 'Work',
          tabs
        })
      ])
    }))
  })

  it('restoreSession should create tabs', async () => {
    const session = {
      name: 'Work',
      createdAt: 1234567890,
      tabs: [{ id: 1, url: 'https://example.com', windowId: 1 }]
    }

    await sessionManager.restoreSession(session)

    expect(mockChrome.tabs.create).toHaveBeenCalledWith({ url: 'https://example.com', active: false })
  })

  it('deleteSession should remove session from storage', async () => {
    const sessions = [
      { name: 'Work', createdAt: 1, tabs: [] },
      { name: 'Personal', createdAt: 2, tabs: [] }
    ]

    ;(mockChrome.storage.local.get as Mock).mockResolvedValue({ [STORAGE_KEY]: sessions })

    await sessionManager.deleteSession('Work')

    expect(mockChrome.storage.local.set).toHaveBeenCalledWith({
      [STORAGE_KEY]: [
        expect.objectContaining({ name: 'Personal' })
      ]
    })
  })
})
