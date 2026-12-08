const TIMEOUT_MS = 5000

export function kioskOrigin(value: string): string {
  const host = value.trim()
  if (!/^(?:\[[0-9a-f:.]+\]|[a-z\d.-]+)(?::\d{1,5})?$/i.test(host)) {
    throw new Error("Enter a host name or IP address, optionally followed by a port.")
  }

  try {
    return new URL(`http://${host}`).origin
  } catch {
    throw new Error("Enter a valid host address and port.")
  }
}

function requestSignal(signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  return signal ? AbortSignal.any([signal, timeout]) : timeout
}

export async function pingDevice(host: string, signal?: AbortSignal): Promise<void> {
  const response = await fetch(`${kioskOrigin(host)}/api/health`, {
    method: "GET",
    signal: requestSignal(signal),
    redirect: "error",
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
}

export async function triggerAction(host: string, signal?: AbortSignal): Promise<void> {
  const response = await fetch(`${kioskOrigin(host)}/api/trigger`, {
    method: "POST",
    signal: requestSignal(signal),
    redirect: "error",
    headers: {
      "Content-Type": "application/json",
      "X-Token": "DEMO_TOKEN",
    },
    body: JSON.stringify({ action: "START_BUY_SIM" }),
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
}
