import type { LucideIcon } from "lucide-react"

export interface FlowButtonProps {
  label: string
  icon: LucideIcon
  onClick?: () => void
  busy?: boolean
}

export interface LogEntry {
  id: number
  timestamp: string
  message: string
  type: "success" | "error" | "info"
}
