import { Button, Slider } from "@mui/material"
import { useStore } from "../store"
import type { DesignItem } from "../store"
import PartSelect from "./PartSelect"

const ItemSettings = ({ item }: { item: DesignItem }) => {
  const updateItem = useStore((state) => state.updateItem)
  const removeItem = useStore((state) => state.removeItem)

  return (
    <>
      <PartSelect
        value={item.part}
        onChange={(part) =>
          updateItem(item.id, { part, x: 0.5, y: 0.5 })
        }
      />
      <div className="px-2">
        <p className="text-sm text-gray-600">Size</p>
        <Slider
          min={0.05}
          max={0.8}
          step={0.01}
          value={item.size}
          onChange={(_, size) => updateItem(item.id, { size: size as number })}
        />
      </div>
      <Button color="error" onClick={() => removeItem(item.id)}>
        Delete
      </Button>
    </>
  )
}

export default ItemSettings
