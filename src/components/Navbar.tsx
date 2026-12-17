import { useEffect, useState } from "react"
import PictureAsPdfOutlined from "@mui/icons-material/PictureAsPdfOutlined"
import { Button, CircularProgress, Tooltip } from "@mui/material"
import { toast } from "sonner"
import { buildConfiguration } from "../api/configuration"
import { isCompact } from "../api/embed"
import { formatPrice, getQuote } from "../api/pricing"
import { createPdf, downloadFile } from "../pdf"
import { partIds, product } from "../product"
import { useStore } from "../store"
import CartButton from "./CartButton"
import DesignMenu from "./DesignMenu"

const Navbar = () => {
  const variantId = useStore((state) => state.variantId)
  const colors = useStore((state) => state.colors)
  const baseColor = useStore((state) => state.baseColor)
  const itemsKey = useStore((state) => state.items.map((item) => item.type + ":" + item.part).join(","))
  const quote = useStore((state) => state.quote)
  const selectVariant = useStore((state) => state.selectVariant)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [pdfLoading, setPdfLoading] = useState(false)

  useEffect(() => {
    const items = itemsKey ? itemsKey.split(",").map((key) => key.split(":")) : []
    const request = {
      productId: product.id,
      variantId,
      textCount: items.filter(([type]) => type === "text").length,
      imageCount: items.filter(([type]) => type === "image").length,
      printedParts: [...new Set(items.map(([, part]) => part))],
      customColorParts: partIds.filter((id) => colors[id] !== baseColor),
    }

    let ignore = false
    const timer = setTimeout(() => {
      setLoading(true)
      getQuote(request)
        .then((newQuote) => {
          if (ignore) return
          useStore.setState({ quote: newQuote })
          setError(false)
          setLoading(false)
        })
        .catch(() => {
          if (ignore) return
          setError(true)
          setLoading(false)
        })
    }, 200)

    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [variantId, colors, baseColor, itemsKey])

  const downloadPdf = async () => {
    setPdfLoading(true)
    try {
      const config = buildConfiguration()
      const state = useStore.getState()
      const previews = state.capturePreviews ? state.capturePreviews() : []
      const blob = await createPdf(config, state.texture, previews)
      downloadFile(blob, `${product.id}-${config.id.slice(0, 8)}.pdf`)
      toast.success("PDF downloaded")
    } catch (err: any) {
      toast.error(err.message || "Could not create the PDF")
    }
    setPdfLoading(false)
  }

  const breakdown = quote && (
    <div className="min-w-56 py-1 text-xs">
      <div className="flex justify-between gap-4">
        <span>Base price</span>
        <span>{formatPrice(quote.basePrice, quote.currency)}</span>
      </div>
      {quote.lines.map((line: any) => (
        <div key={line.code} className="flex justify-between gap-4">
          <span>{line.label} x {line.quantity}</span>
          <span>{formatPrice(line.amount, quote.currency)}</span>
        </div>
      ))}
      <div className="mt-1 flex justify-between gap-4 border-t border-white/30 pt-1 font-semibold">
        <span>Total</span>
        <span>{formatPrice(quote.total, quote.currency)}</span>
      </div>
    </div>
  )

  return (
    <nav className="flex flex-wrap items-center justify-between gap-2 bg-neutral-900 px-3 py-2 sm:gap-3 sm:px-4 sm:py-3">
      {!isCompact && <span className="font-semibold text-white">{product.name}</span>}

      <div className="flex gap-2">
        {product.variants.map((variant) => (
          <button
            key={variant.id}
            type="button"
            onClick={() => selectVariant(variant.id)}
            className={
              variant.id === variantId
                ? "cursor-pointer whitespace-nowrap rounded-md bg-white px-3 py-2 text-sm text-black sm:px-4"
                : "cursor-pointer whitespace-nowrap rounded-md px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 sm:px-4"
            }
          >
            {variant.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {error && <span className="text-sm text-red-400">Price unavailable</span>}
        {!error && !quote && <CircularProgress size={18} sx={{ color: "white" }} />}
        {!error && quote && (
          <Tooltip title={breakdown} arrow>
            <div className={loading ? "flex items-center gap-2 text-white opacity-60" : "flex items-center gap-2 text-white"}>
              <span className="hidden text-xs text-gray-400 sm:inline">Total</span>
              <span className="text-lg font-semibold">{formatPrice(quote.total, quote.currency)}</span>
            </div>
          </Tooltip>
        )}

        <Button
          variant="outlined"
          color="inherit"
          disabled={pdfLoading}
          onClick={downloadPdf}
          startIcon={pdfLoading ? <CircularProgress size={14} color="inherit" /> : <PictureAsPdfOutlined />}
          sx={{ color: "white", borderColor: "rgba(255,255,255,0.4)", whiteSpace: "nowrap" }}
        >
          PDF
        </Button>
        <CartButton disabled={!quote || loading} />
        <DesignMenu />
      </div>
    </nav>
  )
}

export default Navbar
