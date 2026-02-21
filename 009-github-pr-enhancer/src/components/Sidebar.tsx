import React, { useState } from "react"
import { CheckCircle, Circle } from "lucide-react"

const ChecklistItem = ({ text }: { text: string }) => {
  const [checked, setChecked] = useState(false)
  const toggle = () => setChecked(!checked)

  return (
    <div
      className="flex items-center gap-2 p-2 cursor-pointer hover:bg-gray-100 rounded"
      onClick={toggle}>
      {checked ? (
        <CheckCircle className="w-5 h-5 text-green-500" />
      ) : (
        <Circle className="w-5 h-5 text-gray-400" />
      )}
      <span className={checked ? "line-through text-gray-500" : ""}>{text}</span>
    </div>
  )
}

export const Sidebar = () => {
  const items = [
    "Check for security vulnerabilities",
    "Verify error handling",
    "Check performance impact",
    "Ensure test coverage",
    "Review variable naming",
  ]

  return (
    <div className="fixed top-20 right-4 w-64 bg-white shadow-lg rounded-lg border border-gray-200 p-4 z-50">
      <h3 className="text-lg font-bold mb-4">Review Checklist</h3>
      <div className="space-y-2">
        {items.map((item) => (
          <ChecklistItem key={item} text={item} />
        ))}
      </div>
    </div>
  )
}
