import React from "react"
import { Badge } from "./Badge"

interface FileMetricsProps {
  lines: number
  complexity: number
}

export const FileMetrics = ({ lines, complexity }: FileMetricsProps) => {
  return (
    <div className="flex gap-2 items-center">
      <Badge label="Lines" value={lines} color="bg-gray-100 text-gray-800" />
      <Badge
        label="Complexity"
        value={complexity}
        color={complexity > 10 ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}
      />
    </div>
  )
}
