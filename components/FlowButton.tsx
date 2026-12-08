"use client"

import { Card, CardContent } from "@/components/ui/card"
import type { FlowButtonProps } from "@/types/kiosk"

export function FlowButton({ label, icon: Icon, onClick, busy = false }: FlowButtonProps) {
  return (
    <Card className="h-32">
      <CardContent className="h-full p-0">
        <button type="button" onClick={onClick} disabled={!onClick || busy} aria-busy={busy || undefined} title={!onClick ? "Not supported by this demo" : undefined}
          className="group flex h-full w-full flex-col items-center justify-center rounded-lg p-4 text-center transition enabled:cursor-pointer enabled:hover:shadow-lg disabled:opacity-50">
        <Icon className="w-8 h-8 mb-2 text-primary group-hover:text-primary/80 transition-colors" />
        <span className="text-sm font-medium text-balance">{busy ? "Sending…" : label}</span>
        </button>
      </CardContent>
    </Card>
  )
}
