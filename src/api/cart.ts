import { hostHandlesCart, onHostMessage, sendToHost } from "./embed"

const CART_ADAPTER = import.meta.env.VITE_CART_ADAPTER
const STORE_URL = import.meta.env.VITE_SHOPIFY_STORE_URL ?? ""

const shopifyVariants: any = {
  "canopy-tent": {
    "5x5": 1,
    "6.5x6.5": 2,
    "8x8": 3,
    fee: 4,
    feePrice: 100,
  },
}

const buildCartPayload = (config: any) => {
  const variants = shopifyVariants[config.productId]
  const variantId = variants?.[config.variantId]
  if (!variantId) throw new Error("No Shopify variant for this size")
  if (!config.price) throw new Error("Price is not ready yet")

  const texts = config.elements.filter((e: any) => e.type === "text").map((e: any) => e.text.value)
  const extraCost = Math.round(config.price.total - config.price.basePrice)

  const items: any[] = [
    {
      id: variantId,
      quantity: 1,
      properties: {
        Size: config.variantId,
        "Base color": config.baseColor,
        Texts: texts.join(", ") || "None",
        Images: String(config.assets.length),
        _configuration_id: config.id,
        _quoted_total: config.price.total.toFixed(2),
        _currency: config.price.currency,
      },
    },
  ]

  if (extraCost > 0) {
    items.push({
      id: variants.fee,
      quantity: Math.ceil(extraCost / variants.feePrice),
      properties: {
        _configuration_id: config.id,
        _breakdown: config.price.lines.map((l: any) => l.code + ":" + l.amount).join(";"),
      },
    })
  }

  return { items }
}

const askHostToAddToCart = (config: any, payload: any) =>
  new Promise((resolve, reject) => {
    const requestId = crypto.randomUUID()

    const timer = setTimeout(() => {
      stop()
      reject(new Error("The store did not respond. Please try again."))
    }, 15000)

    const stop = onHostMessage((message) => {
      if (message.type !== "cartResult" || message.requestId !== requestId) return
      clearTimeout(timer)
      stop()
      if (message.ok) resolve(message)
      else reject(new Error(message.error || "Could not add to cart"))
    })

    sendToHost("addToCart", { requestId, configurationId: config.id, payload })
  })

const addToShopifyCart = async (payload: any) => {
  const res = await fetch(STORE_URL + "/cart/add.js", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.description || "Shopify cart error " + res.status)
  }
}

const addToMockCart = async (payload: any) => {
  await new Promise((resolve) => setTimeout(resolve, 400))
  try {
    const cart = JSON.parse(localStorage.getItem("mock-shopify-cart") ?? "[]")
    localStorage.setItem("mock-shopify-cart", JSON.stringify([...cart, payload]))
  } catch {
    console.log("Mock cart", payload)
  }
}

export const addToCart = async (config: any) => {
  const payload = buildCartPayload(config)

  if (hostHandlesCart) {
    await askHostToAddToCart(config, payload)
    return { payload, title: "Store cart (via host page)" }
  }

  if (CART_ADAPTER === "shopify") {
    await addToShopifyCart(payload)
    return { payload, title: "Shopify cart" }
  }

  await addToMockCart(payload)
  return { payload, title: "Mock Shopify cart" }
}
