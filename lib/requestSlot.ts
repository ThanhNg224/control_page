export function createRequestSlot() {
  let active: AbortController | undefined

  return {
    get busy() {
      return active !== undefined
    },
    begin() {
      if (active) return null
      const controller = new AbortController()
      active = controller
      return {
        signal: controller.signal,
        isCurrent: () => active === controller,
        finish() {
          if (active !== controller) return false
          active = undefined
          return true
        },
      }
    },
    cancel() {
      const previous = active
      active = undefined
      previous?.abort()
    },
  }
}
