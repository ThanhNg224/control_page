import { Badge } from "@/components/ui/badge"
import { Wifi, WifiOff } from "lucide-react"

interface StatusBadgeProps {
  isOnline: boolean | null
  isChecking: boolean
}

export function StatusBadge({ isOnline, isChecking }: StatusBadgeProps) {
  if (isChecking || isOnline === null) {
    return (
      <div role="status">
        <Badge variant="secondary">{isChecking ? "Checking…" : "Not checked"}</Badge>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2" role="status">
      {isOnline ? (
        <>
          <Wifi className="w-4 h-4 text-green-500" aria-hidden="true" />
          <Badge variant="default" className="bg-green-500 hover:bg-green-600">
            Online
          </Badge>
        </>
      ) : (
        <>
          <WifiOff className="w-4 h-4 text-red-500" aria-hidden="true" />
          <Badge variant="destructive">Unavailable</Badge>
        </>
      )}
    </div>
  )
}
