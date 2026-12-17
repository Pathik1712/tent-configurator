import { useState } from "react"
import DataObjectOutlined from "@mui/icons-material/DataObjectOutlined"
import LinkOutlined from "@mui/icons-material/LinkOutlined"
import MoreVert from "@mui/icons-material/MoreVert"
import { IconButton, ListItemIcon, Menu, MenuItem } from "@mui/material"
import { toast } from "sonner"
import { buildConfiguration, saveConfiguration } from "../api/configuration"
import { downloadFile } from "../pdf"
import { product } from "../product"

const DesignMenu = () => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  const saveDesign = async () => {
    setAnchor(null)
    try {
      const id = await saveConfiguration(buildConfiguration())
      const url = new URL(window.location.href)
      url.searchParams.set("config", id)
      window.history.replaceState(null, "", url)
      try {
        await navigator.clipboard.writeText(url.toString())
        toast.success("Design saved. Link copied.")
      } catch {
        toast.success("Design saved", { description: url.toString() })
      }
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  const exportJson = () => {
    setAnchor(null)
    const config = buildConfiguration()
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" })
    downloadFile(blob, `${product.id}-${config.id.slice(0, 8)}.json`)
  }

  return (
    <>
      <IconButton aria-label="Design options" onClick={(e) => setAnchor(e.currentTarget)} sx={{ color: "white" }}>
        <MoreVert />
      </IconButton>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        <MenuItem onClick={saveDesign}>
          <ListItemIcon><LinkOutlined fontSize="small" /></ListItemIcon>
          Save and copy link
        </MenuItem>
        <MenuItem onClick={exportJson}>
          <ListItemIcon><DataObjectOutlined fontSize="small" /></ListItemIcon>
          Export JSON
        </MenuItem>
      </Menu>
    </>
  )
}

export default DesignMenu
