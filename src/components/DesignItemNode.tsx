import { useLayoutEffect, useRef } from "react"
import type Konva from "konva"
import { Image, Text } from "react-konva"
import useImage from "use-image"
import { getPart } from "../product"
import { useStore } from "../store"
import type { DesignItem } from "../store"

const DesignItemNode = ({ item }: { item: DesignItem }) => {
  const updateItem = useStore((state) => state.updateItem)
  const selectItem = useStore((state) => state.selectItem)

  const [image] = useImage(item.src)
  const textRef = useRef<Konva.Text>(null)

  const { box: part, rotation: partRotation } = getPart(item.part)
  const partLength = Math.max(part.width, part.height)

  useLayoutEffect(() => {
    const text = textRef.current
    if (!text) return

    text.offsetX(text.width() / 2)
    text.offsetY(text.height() / 2)
  }, [item.text, item.font, item.size])

  const findPartUnderMouse = (stage: Konva.Stage | null) => {
    const mouse = stage?.getPointerPosition()
    if (!stage || !mouse) return item.part

    const partShape = stage
      .find<Konva.Shape>(".part")
      .find((shape) => shape.intersects(mouse))
    return partShape ? partShape.id() : item.part
  }

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    const newPartId = findPartUnderMouse(e.target.getStage())
    const newPart = getPart(newPartId).box

    updateItem(item.id, {
      part: newPartId,
      x: (e.target.x() - newPart.x) / newPart.width,
      y: (e.target.y() - newPart.y) / newPart.height,
    })
  }

  const handleTransformEnd = (e: Konva.KonvaEventObject<Event>) => {
    const node = e.target
    const scale = node.scaleX()
    node.scale({ x: 1, y: 1 })

    updateItem(item.id, {
      size: item.size * scale,
      rotation: node.rotation() - partRotation,
      x: (node.x() - part.x) / part.width,
      y: (node.y() - part.y) / part.height,
    })
  }

  const commonProps = {
    id: item.id,
    name: "item",
    x: part.x + item.x * part.width,
    y: part.y + item.y * part.height,
    rotation: partRotation + item.rotation,
    draggable: true,
    onMouseDown: () => selectItem(item.id),
    onTouchStart: () => selectItem(item.id),
    onDragEnd: handleDragEnd,
    onTransformEnd: handleTransformEnd,
  }

  if (item.type === "image") {
    const width = item.size * partLength
    const height = width * item.ratio

    return (
      <Image
        {...commonProps}
        image={image}
        width={width}
        height={height}
        offsetX={width / 2}
        offsetY={height / 2}
      />
    )
  }

  return (
    <Text
      {...commonProps}
      ref={textRef}
      text={item.text}
      fontSize={item.size * partLength}
      fontFamily={item.font}
      fontStyle="bold"
      fill={item.color}
    />
  )
}

export default DesignItemNode
