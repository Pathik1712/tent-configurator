const params = new URLSearchParams(window.location.search)
const inIframe = window.self !== window.top
const allowedOrigins = (import.meta.env.VITE_EMBED_ALLOWED_ORIGINS ?? "").split(",").filter(Boolean)

const getHostOrigin = () => {
  const host = params.get("host")
  if (!inIframe || !host) return null
  try {
    const origin = new URL(host).origin
    if (allowedOrigins.length && !allowedOrigins.includes(origin)) return null
    return origin
  } catch {
    return null
  }
}

const hostOrigin = getHostOrigin()

export const isEmbedded = hostOrigin !== null
export const isCompact = inIframe && params.get("embed") === "1"
export const hostHandlesCart = isEmbedded && params.get("cart") === "parent"

export const sendToHost = (type: string, data: any = {}) => {
  if (!hostOrigin) return
  window.parent.postMessage({ source: "tent-configurator", type, ...data }, hostOrigin)
}

export const onHostMessage = (handler: (message: any) => void) => {
  const listener = (e: MessageEvent) => {
    if (e.origin !== hostOrigin || e.source !== window.parent) return
    if (e.data?.source !== "tent-configurator") return
    handler(e.data)
  }
  window.addEventListener("message", listener)
  return () => window.removeEventListener("message", listener)
}
