import React from "react"

interface BadgeProps {
  label: string
  value: string | number
  color?: string
}

export const Badge = ({ label, value, color = "bg-blue-100 text-blue-800" }: BadgeProps) => {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color} mr-2`}>
      {label}: {value}
    </span>
  )
}
