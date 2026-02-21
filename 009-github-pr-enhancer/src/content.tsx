import type { PlasmoCSConfig } from "plasmo"
import { createRoot } from "react-dom/client"
import React from "react"

import { Sidebar } from "./components/Sidebar"
import { FileMetrics } from "./components/FileMetrics"
import { Badge } from "./components/Badge"
import { estimateReviewTime } from "./utils/time-estimation"

export const config: PlasmoCSConfig = {
  matches: ["https://github.com/*"],
}

// Inject sidebar
const injectSidebar = () => {
  const containerId = "pr-enhancer-sidebar-container"
  if (document.getElementById(containerId)) return

  const container = document.createElement("div")
  container.id = containerId
  document.body.appendChild(container)

  const root = createRoot(container)
  root.render(<Sidebar />)
}

// Inject metrics into file headers
const injectFileMetrics = () => {
  const fileHeaders = document.querySelectorAll(".file-header")

  fileHeaders.forEach((header) => {
    if (header.querySelector(".pr-enhancer-metrics")) return

    const fileInfo = header.querySelector(".file-info")
    if (!fileInfo) return

    // Parse lines from text like "12 lines (8 sloc)"
    const textContent = fileInfo.textContent || ""
    const linesMatch = textContent.match(/(\d+) lines/)
    const lines = linesMatch ? parseInt(linesMatch[1], 10) : 0

    // Mock complexity for demo
    const complexity = Math.floor(Math.random() * 20)

    const container = document.createElement("span")
    container.className = "pr-enhancer-metrics ml-2 inline-flex items-center"
    fileInfo.appendChild(container)

    const root = createRoot(container)
    root.render(<FileMetrics lines={lines} complexity={complexity} />)
  })
}

// Inject estimated review time badge
const injectReviewTimeBadge = () => {
  const titleContainer = document.querySelector(".js-issue-title")
  if (!titleContainer) return

  const parent = titleContainer.parentElement
  if (!parent || parent.querySelector(".pr-enhancer-time")) return

  // Mock total metrics
  const totalLines = 150
  const totalComplexity = 50
  const minutes = estimateReviewTime(totalLines, totalComplexity)

  const container = document.createElement("div")
  container.className = "pr-enhancer-time inline-block ml-2 align-middle"
  parent.appendChild(container)

  const root = createRoot(container)
  root.render(<Badge label="Est. Review" value={`${minutes} min`} color="bg-purple-100 text-purple-800" />)
}

// Inject comment collapse buttons
const injectCollapseButtons = () => {
  const comments = document.querySelectorAll(".timeline-comment")

  comments.forEach((comment) => {
    const header = comment.querySelector(".timeline-comment-header")
    if (!header || header.querySelector(".pr-enhancer-collapse")) return

    const button = document.createElement("button")
    button.className = "pr-enhancer-collapse btn-link text-gray-500 text-xs ml-2"
    button.innerText = "Collapse"
    button.style.border = "none"
    button.style.background = "none"
    button.style.cursor = "pointer"

    button.onclick = (e) => {
       e.preventDefault()
       const body = comment.querySelector(".comment-body") as HTMLElement
       if (body) {
         const isHidden = body.style.display === "none"
         body.style.display = isHidden ? "block" : "none"
         button.innerText = isHidden ? "Collapse" : "Expand"
       }
    }

    header.appendChild(button)
  })
}

const main = () => {
  if (!window.location.pathname.includes("/pull/")) return

  injectSidebar()
  injectFileMetrics()
  injectReviewTimeBadge()
  injectCollapseButtons()
}

// Observer for dynamic content loading
const observer = new MutationObserver(() => {
  main()
})

observer.observe(document.body, { childList: true, subtree: true })

// Initial run
main()
