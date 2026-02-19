import { useEffect, useState } from "react"

import "./style.css"

function IndexPopup() {
  const [enabled, setEnabled] = useState(true)

  useEffect(() => {
    chrome.storage.local.get("autoGroupEnabled", (res) => {
      // Default to true if undefined
      setEnabled(res.autoGroupEnabled !== false)
    })
  }, [])

  const toggleEnabled = () => {
    const newValue = !enabled
    setEnabled(newValue)
    chrome.storage.local.set({ autoGroupEnabled: newValue })
  }

  const groupNow = () => {
    chrome.runtime.sendMessage({ type: "GROUP_NOW" })
    window.close()
  }

  return (
    <div className="control-panel">
      <h2>Smart Tab Organizer</h2>

      <div className="toggle-container">
        <span className="toggle-label">Auto Grouping</span>
        <label className="switch">
          <input
            type="checkbox"
            checked={enabled}
            onChange={toggleEnabled}
            aria-label="Toggle auto grouping"
          />
          <span className="slider"></span>
        </label>
      </div>

      <button className="action-btn" onClick={groupNow}>
        Group Tabs Now
      </button>

      <div className="footer">
        v{chrome.runtime.getManifest().version}
      </div>
    </div>
  )
}

export default IndexPopup
