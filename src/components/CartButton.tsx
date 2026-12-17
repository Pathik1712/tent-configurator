import { useState } from "react"
import ShoppingCartOutlined from "@mui/icons-material/ShoppingCartOutlined"
import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material"
import { toast } from "sonner"
import { addToCart } from "../api/cart"
import { buildConfiguration, saveConfiguration } from "../api/configuration"

const CartButton = ({ disabled }: { disabled: boolean }) => {
  const [adding, setAdding] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleClick = async () => {
    setAdding(true)
    try {
      const config = buildConfiguration()
      await saveConfiguration(config)
      setResult(await addToCart(config))
      toast.success("Added to cart")
    } catch (err: any) {
      toast.error(err.message || "Could not add to cart")
    }
    setAdding(false)
  }

  return (
    <>
      <Button
        variant="contained"
        color="inherit"
        disabled={disabled || adding}
        onClick={handleClick}
        startIcon={adding ? <CircularProgress size={14} color="inherit" /> : <ShoppingCartOutlined />}
        sx={{ bgcolor: "white", color: "black", whiteSpace: "nowrap", "&:hover": { bgcolor: "#e5e7eb" } }}
      >
        Add to cart
      </Button>

      <Dialog open={!!result} onClose={() => setResult(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{result?.title}: request sent</DialogTitle>
        <DialogContent dividers>
          <p className="mb-3 text-sm text-gray-600">
            This is the body sent to Shopify's <code>/cart/add.js</code>. The <code>_configuration_id</code> links
            the order line to the saved configuration and PDF.
          </p>
          <pre className="max-h-80 overflow-auto rounded-lg bg-gray-100 p-3 text-xs">
            {JSON.stringify(result?.payload, null, 2)}
          </pre>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResult(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default CartButton
