"use client"

import { useEffect, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import type { LogEntry } from "@/types/kiosk"

interface LogConsoleProps {
  logs: LogEntry[]
}

export function LogConsole({ logs }: LogConsoleProps) {
  const logContainerRef = useRef<HTMLDivElement>(null)

  const followLatest = useRef(true)

  // Keep someone reading older entries in place.
  useEffect(() => {
    if (logContainerRef.current && followLatest.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight
    }
  }, [logs])

  return (
    <Card>
      <CardContent className="p-6">
        <h3 id="status-log-heading" className="text-lg font-semibold mb-4">Status Log</h3>
        <div
          ref={logContainerRef}
          role="log"
          aria-labelledby="status-log-heading"
          tabIndex={0}
          onScroll={(event) => {
            const { scrollHeight, scrollTop, clientHeight } = event.currentTarget
            followLatest.current = scrollHeight - scrollTop - clientHeight < 16
          }}
          className="bg-slate-900 text-green-400 p-4 rounded-lg h-64 overflow-y-auto font-mono text-sm space-y-1 break-words"
        >
          {logs.length === 0 ? (
            <div className="text-slate-500">No logs yet...</div>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className={`
                  ${log.type === "success" ? "text-green-400" : ""}
                  ${log.type === "error" ? "text-red-400" : ""}
                  ${log.type === "info" ? "text-blue-400" : ""}
                `}
              >
                <span className="text-slate-400">[{log.timestamp}]</span> {log.message}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
