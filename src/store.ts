import { create } from "zustand"
import { partIds, product } from "./product"

export type DesignItem = {
  id: string
  type: "text" | "image"
  part: string
  x: number
  y: number
  size: number
  rotation: number
  text: string
  color: string
  font: string
  src: string
  ratio: number
}

export const sameColorForAll = (color: string) => {
  const colors: Record<string, string> = {}
  partIds.forEach((id) => {
    colors[id] = color
  })
  return colors
}

type Store = {
  variantId: string
  colors: Record<string, string>
  baseColor: string
  items: DesignItem[]
  selectedId: string | null
  texture: HTMLCanvasElement | null
  quote: any
  capturePreviews: (() => any[]) | null
  selectVariant: (variantId: string) => void
  setColor: (part: string, color: string) => void
  addItem: (item: any) => void
  updateItem: (id: string, changes: Partial<DesignItem>) => void
  removeItem: (id: string) => void
  selectItem: (id: string | null) => void
  setTexture: (texture: HTMLCanvasElement) => void
}

export const useStore = create<Store>((set) => ({
  variantId: product.defaultVariant,
  colors: sameColorForAll(product.defaultColor),
  baseColor: product.defaultColor,
  items: [],
  selectedId: null,
  texture: null,
  quote: null,
  capturePreviews: null,

  selectVariant: (variantId) => set({ variantId }),

  setColor: (part, color) =>
    set((state) => {
      if (part === "all") {
        return { colors: sameColorForAll(color), baseColor: color }
      }
      return { colors: { ...state.colors, [part]: color } }
    }),

  addItem: (item) => {
    const newItem: DesignItem = {
      id: crypto.randomUUID(),
      type: item.type,
      part: item.part,
      x: 0.5,
      y: 0.5,
      size: item.type === "text" ? 0.1 : 0.3,
      rotation: 0,
      text: "Your text",
      color: "#111111",
      font: product.fonts[0],
      src: item.src ?? "",
      ratio: item.ratio ?? 1,
    }

    set((state) => ({
      items: [...state.items, newItem],
      selectedId: newItem.id,
    }))
  },

  updateItem: (id, changes) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, ...changes } : item
      ),
    })),

  removeItem: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
      selectedId: null,
    })),

  selectItem: (id) => set({ selectedId: id }),

  setTexture: (texture) => set({ texture }),
}))
