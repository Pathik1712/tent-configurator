import { useState } from "react"
import { useStore } from "../store"
import ColorPicker from "./ColorPicker"
import PartSelect from "./PartSelect"

const BackgroundPanel = () => {
  const colors = useStore((state) => state.colors)
  const baseColor = useStore((state) => state.baseColor)
  const setColor = useStore((state) => state.setColor)
  const [part, setPart] = useState("all")

  return (
    <>
      <PartSelect value={part} showAll onChange={setPart} />
      <ColorPicker
        value={part === "all" ? baseColor : colors[part]}
        onChange={(color) => setColor(part, color)}
      />
    </>
  )
}

export default BackgroundPanel
