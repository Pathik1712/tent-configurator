import { useEffect, useRef, useState } from "react"
import type Konva from "konva"
import { Layer, Line, Rect, Stage, Transformer } from "react-konva"
import { product } from "../product"
import { useStore } from "../store"
import DesignItemNode from "./DesignItemNode"

const CANVAS_SIZE = product.canvasSize
const TEXTURE_SIZE = product.textureSize

const DesignCanvas = () => {
  const colors = useStore((state) => state.colors)
  const baseColor = useStore((state) => state.baseColor)
  const items = useStore((state) => state.items)
  const selectedId = useStore((state) => state.selectedId)
  const selectItem = useStore((state) => state.selectItem)
  const setTexture = useStore((state) => state.setTexture)

  const [size, setSize] = useState(500)
  const containerRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<Konva.Layer>(null)
  const transformerRef = useRef<Konva.Transformer>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const observer = new ResizeObserver(() => {
      const smallerSide = Math.min(container.clientWidth, container.clientHeight)
      setSize(Math.max(200, smallerSide))
    })
    observer.observe(container)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return

    let saving = false

    const saveTexture = () => {
      if (saving) return
      saving = true
      setTexture(layer.toCanvas({ pixelRatio: TEXTURE_SIZE / size }))
      saving = false
    }

    layer.on("draw", saveTexture)
    layer.batchDraw()

    return () => {
      layer.off("draw", saveTexture)
    }
  }, [size, setTexture])

  useEffect(() => {
    const transformer = transformerRef.current
    if (!transformer) return

    const selectedNode = layerRef.current?.findOne("#" + selectedId)
    transformer.nodes(selectedNode ? [selectedNode] : [])
  }, [selectedId, items])

  const handleClick = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (e.target.name() !== "item") {
      selectItem(null)
    }
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-4 flex items-center justify-center overflow-hidden"
    >
      <Stage
        width={size}
        height={size}
        scaleX={size / CANVAS_SIZE}
        scaleY={size / CANVAS_SIZE}
        onClick={handleClick}
        onTap={handleClick}
      >
        <Layer ref={layerRef}>
          <Rect width={CANVAS_SIZE} height={CANVAS_SIZE} fill={baseColor} />

          {product.parts.map((part) => (
            <Line
              key={part.id}
              id={part.id}
              name="part"
              points={part.points}
              fill={colors[part.id]}
              stroke={colors[part.id]}
              strokeWidth={4}
              closed
            />
          ))}

          {items.map((item) => (
            <DesignItemNode key={item.id} item={item} />
          ))}
        </Layer>

        <Layer listening={false}>
          {product.parts.map((part) => (
            <Line
              key={part.id}
              points={part.points}
              stroke="#6b7280"
              strokeWidth={2}
              dash={[8, 6]}
              closed
            />
          ))}
        </Layer>

        <Layer>
          <Transformer
            ref={transformerRef}
            enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
          />
        </Layer>
      </Stage>
    </div>
  )
}

export default DesignCanvas
