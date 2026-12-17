import type { ChangeEvent } from "react"
import { Button } from "@mui/material"
import { toast } from "sonner"
import { product } from "../product"
import { useStore } from "../store"
import type { DesignItem } from "../store"
import ItemSettings from "./ItemSettings"

const UploadPanel = ({ item }: { item?: DesignItem }) => {
  const addItem = useStore((state) => state.addItem)

  const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return

    if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) {
      toast.error("Please choose an image under 10 MB")
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const src = reader.result as string
      const image = new Image()
      image.onload = () => {
        addItem({
          type: "image",
          part: product.defaultPart,
          src,
          ratio: image.height / image.width || 1,
        })
        toast.success("Image added")
      }
      image.onerror = () => toast.error("Could not read this image")
      image.src = src
    }
    reader.readAsDataURL(file)
  }

  return (
    <>
      <Button variant="contained" component="label">
        Add image
        <input type="file" accept="image/*" hidden onChange={handleUpload} />
      </Button>
      <p className="text-center text-xs text-gray-500">
        JPG, PNG or SVG, up to 10 MB
      </p>
      {item && <ItemSettings item={item} />}
    </>
  )
}

export default UploadPanel
