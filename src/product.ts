const roofPoints = (side: string, box: any) => {
  const left = box.x
  const top = box.y
  const right = box.x + box.width
  const bottom = box.y + box.height
  const centerX = box.x + box.width / 2
  const centerY = box.y + box.height / 2

  if (side === "front") return [left, bottom, centerX, top, right, bottom]
  if (side === "back") return [left, top, right, top, centerX, bottom]
  if (side === "left") return [left, top, right, centerY, left, bottom]
  return [right, top, right, bottom, left, centerY]
}

const rectPoints = (box: any) => [
  box.x, box.y,
  box.x + box.width, box.y,
  box.x + box.width, box.y + box.height,
  box.x, box.y + box.height,
]

const rotations: any = { front: 0, back: 180, left: 90, right: -90 }

const roof = (side: string, label: string, box: any) => ({
  id: side + "Roof",
  label,
  box,
  points: roofPoints(side, box),
  rotation: rotations[side],
})

const sidePanel = (side: string, label: string, box: any) => ({
  id: side + "SidePanel",
  label,
  box,
  points: rectPoints(box),
  rotation: rotations[side],
})

export const product = {
  id: "canopy-tent",
  name: "Custom canopy tent",
  partLabel: "Tent part",
  canvasSize: 1000,
  textureSize: 1024,
  parts: [
    roof("front", "Front roof", { x: 213, y: 535, width: 574, height: 356 }),
    sidePanel("front", "Front side panel", { x: 213, y: 900, width: 574, height: 75 }),
    roof("back", "Back roof", { x: 213, y: 109, width: 574, height: 356 }),
    sidePanel("back", "Back side panel", { x: 213, y: 25, width: 574, height: 75 }),
    roof("left", "Left roof", { x: 109, y: 213, width: 356, height: 574 }),
    sidePanel("left", "Left side panel", { x: 25, y: 213, width: 75, height: 574 }),
    roof("right", "Right roof", { x: 535, y: 213, width: 356, height: 574 }),
    sidePanel("right", "Right side panel", { x: 900, y: 213, width: 75, height: 574 }),
  ],
  defaultPart: "frontRoof",
  variants: [
    { id: "5x5", label: "5 x 5", model: "/models/glb/Tent_5_5.glb" },
    { id: "6.5x6.5", label: "6.5 x 6.5", model: "/models/glb/Tent 6.5_6.5.glb" },
    { id: "8x8", label: "8 x 8", model: "/models/glb/Tent_8_8.glb" },
  ],
  defaultVariant: "8x8",
  defaultColor: "#f2b33d",
  colors: [
    { name: "Gold", value: "#f2b33d" },
    { name: "White", value: "#ffffff" },
    { name: "Blue", value: "#1d4ed8" },
    { name: "Green", value: "#15803d" },
    { name: "Red", value: "#dc2626" },
    { name: "Black", value: "#111111" },
    { name: "Orange", value: "#ea580c" },
    { name: "Pink", value: "#db2777" },
  ],
  fonts: ["Arial", "Georgia", "Impact", "Courier New"],
  material: "fabric_Mat",
  camera: { position: [5.25, 3.3, 6.5] as [number, number, number], fov: 40 },
  minDistance: 4,
  maxDistance: 10,
  previewViews: [
    { label: "Front", direction: [0.55, 0.38, 1] },
    { label: "Side", direction: [-1, 0.38, 0.35] },
    { label: "Back", direction: [-0.4, 0.38, -1] },
  ],
}

export const partIds = product.parts.map((part) => part.id)

export const getPart = (id: string) => product.parts.find((part) => part.id === id)!

export const getVariant = (id: string) => product.variants.find((variant) => variant.id === id)
