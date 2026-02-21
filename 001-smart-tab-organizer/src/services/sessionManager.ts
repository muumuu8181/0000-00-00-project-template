import type { Tab } from "../types"

export interface SavedSession {
  name: string
  createdAt: number
  tabs: Tab[]
}

export class SessionManager {
  private STORAGE_KEY = "saved_sessions"

  async saveSession(name: string, tabs: Tab[]): Promise<void> {
    const session: SavedSession = {
      name,
      createdAt: Date.now(),
      tabs
    }

    const sessions = await this.getSessions()
    sessions.push(session)

    await chrome.storage.local.set({ [this.STORAGE_KEY]: sessions })
  }

  async getSessions(): Promise<SavedSession[]> {
    const result = await chrome.storage.local.get(this.STORAGE_KEY)
    return result[this.STORAGE_KEY] || []
  }

  async restoreSession(session: SavedSession): Promise<void> {
    for (const tab of session.tabs) {
      if (tab.url) {
        await chrome.tabs.create({ url: tab.url, active: false })
      }
    }
  }

  async deleteSession(name: string): Promise<void> {
    const sessions = await this.getSessions()
    const newSessions = sessions.filter(s => s.name !== name)
    await chrome.storage.local.set({ [this.STORAGE_KEY]: newSessions })
  }
}
