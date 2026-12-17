import axios from "axios"
import { getVariant, partIds, product } from "../product"
import { sameColorForAll, useStore } from "../store"

const API_URL = import.meta.env.VITE_CONFIGURATION_API_URL

export const buildConfiguration = () => {
  const state = useStore.getState()
  const assets: any[] = []

  const elements = state.items.map((item) => {
    const element: any = {
      id: item.id,
      type: item.type,
      part: item.part,
      position: { x: item.x, y: item.y },
      size: item.size,
      rotation: item.rotation,
    }

    if (item.type === "text") {
      element.text = { value: item.text, font: item.font, color: item.color }
      return element
    }

    let asset = assets.find((a) => a.url === item.src)
    if (!asset) {
      asset = { id: "asset-" + (assets.length + 1), url: item.src }
      assets.push(asset)
    }
    element.image = { assetId: asset.id, aspectRatio: item.ratio }
    return element
  })

  const parts: any = {}
  partIds.forEach((id) => {
    parts[id] = { color: state.colors[id] }
  })

  return {
    schemaVersion: 1,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    productId: product.id,
    variantId: state.variantId,
    baseColor: state.baseColor,
    parts,
    elements,
    assets,
    price: state.quote,
  }
}

const checkConfiguration = (config: any) => {
  if (!config || config.schemaVersion !== 1) throw new Error("Not a valid configuration file")
  if (config.productId !== product.id) throw new Error(`Cannot open "${config.productId}" designs`)
  if (!getVariant(config.variantId)) throw new Error(`Unknown size "${config.variantId}"`)
  if (!Array.isArray(config.elements) || !Array.isArray(config.assets)) {
    throw new Error("Configuration is missing elements or assets")
  }

  config.elements.forEach((element: any, i: number) => {
    if (!partIds.includes(element.part)) throw new Error(`Element ${i + 1} has unknown part "${element.part}"`)
    if (!element.position || typeof element.size !== "number") throw new Error(`Element ${i + 1} is missing position or size`)
    if (element.type === "text" && !element.text) throw new Error(`Element ${i + 1} is missing its text`)
    if (element.type === "image" && !config.assets.some((a: any) => a.id === element.image?.assetId)) {
      throw new Error(`Element ${i + 1} uses a missing image`)
    }
  })

  return config
}

export const applyConfiguration = (config: any) => {
  checkConfiguration(config)

  const colors = sameColorForAll(config.baseColor)
  Object.keys(config.parts ?? {}).forEach((id) => {
    if (partIds.includes(id)) colors[id] = config.parts[id].color
  })

  const items = config.elements.map((element: any) => {
    const asset = config.assets.find((a: any) => a.id === element.image?.assetId)

    return {
      id: element.id,
      type: element.type,
      part: element.part,
      x: element.position.x,
      y: element.position.y,
      size: element.size,
      rotation: element.rotation ?? 0,
      text: element.text?.value ?? "",
      color: element.text?.color ?? "#111111",
      font: element.text?.font ?? product.fonts[0],
      src: asset?.url ?? "",
      ratio: element.image?.aspectRatio ?? 1,
    }
  })

  useStore.setState({
    variantId: config.variantId,
    baseColor: config.baseColor,
    colors,
    items,
    selectedId: null,
  })
}

const savedInMemory: any = {}

export const saveConfiguration = async (config: any) => {
  if (API_URL) {
    const res = await axios.post(API_URL + "/configurations", config)
    return res.data.id
  }

  try {
    localStorage.setItem("configuration:" + config.id, JSON.stringify(config))
  } catch {
    savedInMemory[config.id] = config
  }
  return config.id
}

export const loadConfiguration = async (id: string) => {
  if (API_URL) {
    const res = await axios.get(API_URL + "/configurations/" + encodeURIComponent(id))
    return checkConfiguration(res.data)
  }

  let config = savedInMemory[id]
  if (!config) {
    const saved = localStorage.getItem("configuration:" + id)
    config = saved && JSON.parse(saved)
  }
  if (!config) throw new Error("Design not found")
  return checkConfiguration(config)
}
