import { Button, MenuItem, TextField } from "@mui/material"
import { product } from "../product"
import { useStore } from "../store"
import type { DesignItem } from "../store"
import ColorPicker from "./ColorPicker"
import ItemSettings from "./ItemSettings"

const TextPanel = ({ item }: { item?: DesignItem }) => {
  const addItem = useStore((state) => state.addItem)
  const updateItem = useStore((state) => state.updateItem)

  return (
    <>
      <Button
        variant="contained"
        onClick={() => addItem({ type: "text", part: product.defaultPart })}
      >
        Add new text
      </Button>

      {!item && (
        <p className="text-center text-xs text-gray-500">
          Select a text on the canvas to change its font and color.
        </p>
      )}

      {item && (
        <>
          <TextField
            label="Text"
            value={item.text}
            onChange={(e) => updateItem(item.id, { text: e.target.value })}
          />
          <TextField
            select
            label="Font"
            value={item.font}
            onChange={(e) => updateItem(item.id, { font: e.target.value })}
          >
            {product.fonts.map((font) => (
              <MenuItem key={font} value={font}>
                {font}
              </MenuItem>
            ))}
          </TextField>
          <ColorPicker
            value={item.color}
            onChange={(color) => updateItem(item.id, { color })}
          />
          <ItemSettings item={item} />
        </>
      )}
    </>
  )
}

export default TextPanel
