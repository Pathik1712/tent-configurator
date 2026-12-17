import { useEffect } from "react"
import { ThemeProvider } from "@mui/material/styles"
import { toast, Toaster } from "sonner"
import { applyConfiguration, buildConfiguration, loadConfiguration } from "./api/configuration"
import { isEmbedded, onHostMessage, sendToHost } from "./api/embed"
import DesignCanvas from "./components/DesignCanvas"
import DesignTools from "./components/DesignTools"
import Navbar from "./components/Navbar"
import ProductViewer from "./components/ProductViewer"
import { useStore } from "./store"
import { theme } from "./theme"

const App = () => {
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("config")
    if (!id) return

    loadConfiguration(id)
      .then(applyConfiguration)
      .catch((err) => toast.error("Could not open saved design", { description: err.message }))
  }, [])

  useEffect(() => {
    if (!isEmbedded) return

    const stopListening = onHostMessage((message) => {
      if (message.type === "setConfiguration") {
        try {
          applyConfiguration(message.configuration)
        } catch (err: any) {
          toast.error("Could not load design from the page", { description: err.message })
        }
      }
      if (message.type === "getConfiguration") {
        sendToHost("configuration", { requestId: message.requestId, configuration: buildConfiguration() })
      }
    })

    const stopWatchingPrice = useStore.subscribe((state, prev) => {
      if (state.quote && state.quote !== prev.quote) {
        sendToHost("priceChanged", { quote: state.quote, variantId: state.variantId })
      }
    })

    sendToHost("ready")
    const { quote, variantId } = useStore.getState()
    if (quote) sendToHost("priceChanged", { quote, variantId })

    return () => {
      stopListening()
      stopWatchingPrice()
    }
  }, [])

  return (
    <ThemeProvider theme={theme}>
      <div className="flex min-h-screen flex-col lg:h-screen">
        <Navbar />
        <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <aside className="max-h-72 shrink-0 overflow-y-auto border-b border-gray-200 lg:max-h-none lg:w-80 lg:border-r lg:border-b-0">
            <DesignTools />
          </aside>
          <div className="flex min-w-0 flex-col md:flex-row lg:flex-1">
            <section className="relative h-80 min-w-0 bg-gray-100 md:h-[28rem] md:flex-1 lg:h-auto">
              <DesignCanvas />
            </section>
            <section className="relative h-80 min-w-0 md:h-[28rem] md:flex-1 lg:h-auto">
              <div className="absolute inset-0">
                <ProductViewer />
              </div>
            </section>
          </div>
        </main>
        <Toaster position="bottom-right" richColors closeButton />
      </div>
    </ThemeProvider>
  )
}

export default App
