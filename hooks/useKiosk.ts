"use client"

import { useEffect, useRef, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { kioskOrigin, pingDevice, triggerAction } from "@/lib/kioskClient"
import { createRequestSlot } from "@/lib/requestSlot"
import type { LogEntry } from "@/types/kiosk"

const HOST_KEY = "kiosk-host"
const LOG_LIMIT = 100

export function useKiosk() {
  const [host, setHost] = useState("")
  const [hostError, setHostError] = useState("")
  const [isOnline, setIsOnline] = useState<boolean | null>(null)
  const [isChecking, setIsChecking] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [pingSlot] = useState(createRequestSlot)
  const [actionSlot] = useState(createRequestSlot)
  const nextLogId = useRef(0)
  const { toast } = useToast()

  useEffect(() => {
    try {
      const savedHost = localStorage.getItem(HOST_KEY)
      if (savedHost) setHost(savedHost)
    } catch {
      // Storage can be unavailable in a restricted browser context.
    }
    return () => {
      pingSlot.cancel()
      actionSlot.cancel()
    }
  }, [actionSlot, pingSlot])

  const addLog = (message: string, type: LogEntry["type"] = "info") => {
    const entry = { id: nextLogId.current++, timestamp: new Date().toLocaleTimeString(), message, type }
    setLogs((previous) => [...previous.slice(-(LOG_LIMIT - 1)), entry])
  }

  const handleHostChange = (value: string) => {
    if (actionSlot.busy) return
    pingSlot.cancel()
    setIsChecking(false)
    setIsOnline(null)
    setHostError("")
    setHost(value)
    try {
      localStorage.setItem(HOST_KEY, value)
    } catch {
      // The field still works for this visit.
    }
  }

  const selectedHost = () => {
    try {
      return new URL(kioskOrigin(host)).host
    } catch (error) {
      setHostError(error instanceof Error ? error.message : "Enter a valid host.")
      return null
    }
  }

  const handlePingDevice = async () => {
    const address = selectedHost()
    if (!address) return
    const request = pingSlot.begin()
    if (!request) return

    setIsChecking(true)
    addLog(`Pinging ${address}…`)
    try {
      await pingDevice(address, request.signal)
      if (!request.isCurrent()) return
      setIsOnline(true)
      addLog(`Device online: ${address}`, "success")
    } catch (error) {
      if (!request.isCurrent()) return
      setIsOnline(false)
      const detail = error instanceof Error ? error.message : "Unknown error"
      addLog(`Device unavailable: ${address} (${detail})`, "error")
    } finally {
      if (request.finish()) setIsChecking(false)
    }
  }

  const handleTriggerAction = async () => {
    const address = selectedHost()
    if (!address) return
    const request = actionSlot.begin()
    if (!request) return

    setIsSending(true)
    addLog(`Requesting Buy SIM on ${address}…`)
    try {
      await triggerAction(address, request.signal)
      if (!request.isCurrent()) return
      addLog(`Buy SIM request accepted by ${address}.`, "success")
      toast({ title: "Request accepted", description: "Check the test kiosk for the flow." })
    } catch (error) {
      if (!request.isCurrent()) return
      const detail = error instanceof Error ? error.message : "Unknown error"
      addLog(`Buy SIM was not confirmed by ${address} (${detail}).`, "error")
      toast({
        title: "Request not confirmed",
        description: "Check the test kiosk before retrying.",
        variant: "destructive",
      })
    } finally {
      if (request.finish()) setIsSending(false)
    }
  }

  return { host, hostError, isOnline, isChecking, isSending, logs, handleHostChange, handlePingDevice, handleTriggerAction }
}
