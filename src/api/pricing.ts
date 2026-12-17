import axios from "axios"

const API_URL = import.meta.env.VITE_PRICING_API_URL

const priceTable: any = {
  "canopy-tent": {
    currency: "INR",
    variants: { "5x5": 33000, "6.5x6.5": 41500, "8x8": 54000 },
    text: 800,
    image: 2000,
    printedPart: 2900,
    customColor: 1200,
  },
}

const mockQuote = async (request: any) => {
  await new Promise((resolve) => setTimeout(resolve, 250))

  const table = priceTable[request.productId]
  const basePrice = table?.variants[request.variantId]
  if (!basePrice) throw new Error("No price for this product")

  const lines = [
    { code: "text", label: "Text elements", quantity: request.textCount, unitPrice: table.text },
    { code: "image", label: "Logo / image uploads", quantity: request.imageCount, unitPrice: table.image },
    { code: "print", label: "Printed panels", quantity: request.printedParts.length, unitPrice: table.printedPart },
    { code: "color", label: "Custom panel colors", quantity: request.customColorParts.length, unitPrice: table.customColor },
  ]
    .filter((line) => line.quantity > 0)
    .map((line) => ({ ...line, amount: line.quantity * line.unitPrice }))

  const total = lines.reduce((sum, line) => sum + line.amount, basePrice)

  return { currency: table.currency, basePrice, lines, total }
}

export const getQuote = async (request: any) => {
  if (API_URL) {
    const res = await axios.post(API_URL + "/quote", request)
    return res.data
  }
  return mockQuote(request)
}

export const formatPrice = (amount: number, currency = "INR") =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount)
