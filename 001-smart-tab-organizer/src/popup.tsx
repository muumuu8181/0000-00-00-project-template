import React, { useEffect, useState } from "react"

import { HeuristicClassifier } from "./services/classifier"
import { SessionManager, type SavedSession } from "./services/sessionManager"
import { TabManager } from "./services/tabManager"
import "./style.css"
import type { ClassificationResult, Tab } from "./types"

const tabManager = new TabManager()
const classifier = new HeuristicClassifier()
const sessionManager = new SessionManager()

function IndexPopup() {
  const [tabs, setTabs] = useState<Tab[]>([])
  const [loading, setLoading] = useState(false)
  const [groups, setGroups] = useState<ClassificationResult[]>([])
  const [error, setError] = useState<string | null>(null)
  const [savedSessions, setSavedSessions] = useState<SavedSession[]>([])

  useEffect(() => {
    fetchTabs()
    fetchSessions()
  }, [])

  const fetchTabs = async () => {
    try {
      setLoading(true)
      const currentTabs = await tabManager.getTabs()
      setTabs(currentTabs)
      setError(null)
    } catch (err) {
      console.error(err)
      setError("Failed to load tabs.")
    } finally {
      setLoading(false)
    }
  }

  const fetchSessions = async () => {
    try {
      const sessions = await sessionManager.getSessions()
      setSavedSessions(sessions)
    } catch (err) {
      console.error(err)
      // Don't block UI if sessions fail to load
    }
  }

  const handleOrganize = async () => {
    try {
      setLoading(true)
      const proposedGroups = await classifier.classify(tabs)
      setGroups(proposedGroups)
      await tabManager.applyGrouping(proposedGroups)
      await fetchTabs()
    } catch (err) {
      console.error(err)
      setError("Failed to organize tabs.")
    } finally {
      setLoading(false)
    }
  }

  const handleUngroup = async () => {
    try {
      setLoading(true)
      const tabIds = tabs.map((t) => t.id).filter((id): id is number => id !== undefined)
      await tabManager.ungroupTabs(tabIds)
      await fetchTabs()
      setGroups([])
    } catch (err) {
      console.error(err)
      setError("Failed to ungroup tabs.")
    } finally {
      setLoading(false)
    }
  }

  const handleSaveSession = async () => {
    const name = prompt("Enter session name:")
    if (!name) return

    try {
      setLoading(true)
      await sessionManager.saveSession(name, tabs)
      await fetchSessions()
    } catch (err) {
      console.error(err)
      setError("Failed to save session.")
    } finally {
      setLoading(false)
    }
  }

  const handleRestoreSession = async (session: SavedSession) => {
    try {
      setLoading(true)
      await sessionManager.restoreSession(session)
    } catch (err) {
      console.error(err)
      setError("Failed to restore session.")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteSession = async (name: string) => {
    if (!confirm(`Delete session "${name}"?`)) return
    try {
      setLoading(true)
      await sessionManager.deleteSession(name)
      await fetchSessions()
    } catch (err) {
      console.error(err)
      setError("Failed to delete session.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-4 bg-gray-50 h-full flex flex-col w-[400px]">
      <h1 className="text-xl font-bold mb-4 text-blue-600">Smart Tab Organizer</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="flex gap-2 mb-4">
        <button
          onClick={handleOrganize}
          disabled={loading || tabs.length === 0}
          className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-2 rounded text-sm disabled:opacity-50 transition-colors"
        >
          Organize
        </button>
        <button
          onClick={handleUngroup}
          disabled={loading || tabs.length === 0}
          className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-2 rounded text-sm disabled:opacity-50 transition-colors"
        >
          Ungroup
        </button>
        <button
          onClick={handleSaveSession}
          disabled={loading || tabs.length === 0}
          className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-2 rounded text-sm disabled:opacity-50 transition-colors"
        >
          Save
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4">
        <div>
          <h2 className="font-semibold text-gray-700 mb-2 flex justify-between items-center">
            <span>Current Tabs ({tabs.length})</span>
          </h2>

          {groups.length > 0 ? (
            <div className="space-y-2">
              {groups.map((group) => (
                <div key={group.groupName} className="bg-white p-2 rounded shadow-sm border border-gray-200">
                  <div className="font-medium text-gray-800 text-sm">{group.groupName}</div>
                  <div className="text-xs text-gray-500">{group.tabIds.length} tabs</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1">
               {tabs.slice(0, 5).map(tab => (
                 <div key={tab.id} className="bg-white p-2 rounded border border-gray-100 truncate text-xs text-gray-600">
                   {tab.title || tab.url}
                 </div>
               ))}
               {tabs.length > 5 && (
                 <div className="text-xs text-gray-400 italic text-center">...and {tabs.length - 5} more</div>
               )}
            </div>
          )}
        </div>

        {savedSessions.length > 0 && (
          <div>
            <h2 className="font-semibold text-gray-700 mb-2">Saved Sessions</h2>
            <div className="space-y-2">
              {savedSessions.map((session) => (
                <div key={session.name} className="bg-white p-3 rounded shadow-sm border border-gray-200 flex justify-between items-center">
                  <div>
                    <div className="font-medium text-gray-800 text-sm">{session.name}</div>
                    <div className="text-xs text-gray-500">{session.tabs.length} tabs • {new Date(session.createdAt).toLocaleDateString()}</div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleRestoreSession(session)}
                      disabled={loading}
                      className="text-blue-500 hover:text-blue-700 text-xs font-bold px-2 py-1"
                    >
                      Restore
                    </button>
                    <button
                      onClick={() => handleDeleteSession(session.name)}
                      disabled={loading}
                      className="text-red-400 hover:text-red-600 text-xs px-2 py-1"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default IndexPopup
