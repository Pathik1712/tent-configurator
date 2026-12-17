import { useState } from "react"
import FileUploadOutlined from "@mui/icons-material/FileUploadOutlined"
import PaletteOutlined from "@mui/icons-material/PaletteOutlined"
import TitleOutlined from "@mui/icons-material/TitleOutlined"
import { useStore } from "../store"
import BackgroundPanel from "./BackgroundPanel"
import TextPanel from "./TextPanel"
import UploadPanel from "./UploadPanel"

type Tab = "uploads" | "text" | "background"

const tabs = [
  { id: "uploads" as Tab, label: "Uploads", Icon: FileUploadOutlined },
  { id: "text" as Tab, label: "Text", Icon: TitleOutlined },
  { id: "background" as Tab, label: "Background", Icon: PaletteOutlined },
]

const DesignTools = () => {
  const selectItem = useStore((state) => state.selectItem)
  const item = useStore((state) =>
    state.items.find((entry) => entry.id === state.selectedId)
  )
  const [tab, setTab] = useState<Tab>("background")

  const itemTab = item?.type === "text" ? "text" : "uploads"
  const activeTab = item ? itemTab : tab

  const openTab = (id: Tab) => {
    setTab(id)
    selectItem(null)
  }

  return (
    <div className="flex h-full">
      <div className="flex w-20 flex-col gap-1 border-r border-gray-200 p-2">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => openTab(id)}
            className={
              id === activeTab
                ? "flex cursor-pointer flex-col items-center gap-1 rounded-lg bg-gray-900 py-3 text-[11px] text-white"
                : "flex cursor-pointer flex-col items-center gap-1 rounded-lg py-3 text-[11px] text-gray-600 hover:bg-gray-100"
            }
          >
            <Icon fontSize="small" />
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
        {activeTab === "uploads" && <UploadPanel item={item} />}
        {activeTab === "text" && <TextPanel item={item} />}
        {activeTab === "background" && <BackgroundPanel />}
      </div>
    </div>
  )
}

export default DesignTools
