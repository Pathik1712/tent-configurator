import { formatPrice } from "./api/pricing"
import { getVariant, product } from "./product"

const PAGE_W = 210
const PAGE_H = 297
const MARGIN = 15
const CONTENT_W = PAGE_W - MARGIN * 2
const DARK = "#111827"
const GRAY = "#6b7280"
const LINE = "#e5e7eb"

const toImage = (source: any, maxSize: number, background?: string): Promise<any> =>
  new Promise((resolve, reject) => {
    const draw = (img: any, width: number, height: number) => {
      const scale = Math.min(1, maxSize / Math.max(width, height))
      const canvas = document.createElement("canvas")
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      const ctx = canvas.getContext("2d")!
      if (background) {
        ctx.fillStyle = background
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve({
        data: background ? canvas.toDataURL("image/jpeg", 0.85) : canvas.toDataURL("image/png"),
        format: background ? "JPEG" : "PNG",
        width: canvas.width,
        height: canvas.height,
      })
    }

    if (typeof source !== "string") return draw(source, source.width, source.height)

    const img = new Image()
    img.onload = () => draw(img, img.naturalWidth || 300, img.naturalHeight || 300)
    img.onerror = () => reject(new Error("Could not load image for PDF"))
    img.src = source
  })

export const createPdf = async (config: any, layout: HTMLCanvasElement | null, previews: any[]) => {
  const { jsPDF } = await import("jspdf")
  const doc = new jsPDF({ unit: "mm", format: "a4" })
  const money = (amount: number) => formatPrice(amount, config.price?.currency).replace("\u20b9", "Rs. ")
  const partName = (id: string) => product.parts.find((p) => p.id === id)?.label ?? id
  const title = `${product.name} ${getVariant(config.variantId)?.label ?? config.variantId}`
  let y = MARGIN

  const newPageIfNeeded = (height: number) => {
    if (y + height > PAGE_H - 16) {
      doc.addPage()
      y = MARGIN
    }
  }

  const heading = (text: string) => {
    newPageIfNeeded(14)
    doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(DARK)
    doc.text(text, MARGIN, y + 5)
    doc.setDrawColor(LINE).line(MARGIN, y + 8, PAGE_W - MARGIN, y + 8)
    y += 13
  }

  const swatch = (x: number, top: number, color: string) => {
    doc.setFillColor(color).setDrawColor("#9ca3af").rect(x, top, 4, 4, "FD")
  }

  const addImage = (image: any, x: number, top: number, maxW: number, maxH: number) => {
    const scale = Math.min(maxW / image.width, maxH / image.height)
    const w = image.width * scale
    const h = image.height * scale
    doc.addImage(image.data, image.format, x + (maxW - w) / 2, top + (maxH - h) / 2, w, h, undefined, "FAST")
  }

  doc.setFillColor(DARK).rect(0, 0, PAGE_W, 26, "F")
  doc.setTextColor("#ffffff").setFont("helvetica", "bold").setFontSize(16)
  doc.text("Production summary", MARGIN, 12)
  doc.setFont("helvetica", "normal").setFontSize(10)
  doc.text(title, MARGIN, 19)
  doc.text(new Date(config.createdAt).toLocaleString("en-IN"), PAGE_W - MARGIN, 12, { align: "right" })
  doc.text("Config " + config.id.slice(0, 8), PAGE_W - MARGIN, 19, { align: "right" })
  y = 34

  const details = [
    ["Configuration ID", config.id],
    ["Product / size", `${config.productId} / ${config.variantId}`],
    ["Elements", `${config.elements.length} (${config.assets.length} uploaded images)`],
    ["Quoted total", config.price ? money(config.price.total) : "Not priced"],
  ]
  doc.setFontSize(9)
  details.forEach(([label, value], i) => {
    const x = MARGIN + (i % 2) * (CONTENT_W / 2)
    const top = y + Math.floor(i / 2) * 11
    doc.setFont("helvetica", "normal").setTextColor(GRAY).text(label, x, top)
    doc.setFont("helvetica", "bold").setTextColor(DARK).text(value, x, top + 5)
  })
  y += 26

  if (previews.length) {
    heading("3D preview")
    const images = []
    for (const preview of previews) {
      images.push({ ...(await toImage(preview.data, 1400, "#f9fafb")), label: preview.label })
    }

    const [main, ...others] = images
    doc.setFillColor("#f9fafb").rect(MARGIN, y, CONTENT_W, 95, "F")
    addImage(main, MARGIN, y, CONTENT_W, 95)
    doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(GRAY).text(main.label, MARGIN + 2, y + 93)
    y += 99

    const w = (CONTENT_W - 4 * (others.length - 1)) / others.length
    others.forEach((image, i) => {
      const x = MARGIN + i * (w + 4)
      doc.setFillColor("#f9fafb").rect(x, y, w, 55, "F")
      addImage(image, x, y, w, 55)
      doc.text(image.label, x + 2, y + 53)
    })
  }

  doc.addPage()
  y = MARGIN
  heading("Print layout and panel colors")

  if (layout) {
    addImage(await toImage(layout, 1200, "#ffffff"), MARGIN, y, 95, 95)
    doc.setDrawColor(LINE).rect(MARGIN, y, 95, 95)

    const scale = 95 / product.canvasSize
    doc.setDrawColor("#4b5563").setLineWidth(0.2).setLineDashPattern([1, 0.8], 0)
    product.parts.forEach((part) => {
      const p = part.points
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length
        doc.line(MARGIN + p[i] * scale, y + p[i + 1] * scale, MARGIN + p[j] * scale, y + p[j + 1] * scale)
      }
    })
    doc.setLineDashPattern([], 0)
  }

  const listX = MARGIN + 103
  let listY = y + 2
  doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(DARK).text("Base color", listX, listY + 3)
  swatch(listX + 50, listY, config.baseColor)
  doc.setFont("helvetica", "normal").text(config.baseColor.toUpperCase(), listX + 56, listY + 3)
  listY += 9
  Object.keys(config.parts).forEach((id) => {
    const color = config.parts[id].color
    doc.setTextColor(DARK).text(partName(id), listX, listY + 3)
    swatch(listX + 50, listY, color)
    doc.setTextColor(color === config.baseColor ? GRAY : DARK).text(color.toUpperCase(), listX + 56, listY + 3)
    listY += 8
  })
  y += 103

  heading("Customization elements")
  if (config.elements.length === 0) {
    doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(GRAY).text("No text or images added.", MARGIN, y)
    y += 8
  } else {
    const widths = [8, 16, 32, 64, 26, 16, 18]
    const contentX = MARGIN + 56

    const row = (cells: string[], height: number, header = false) => {
      let x = MARGIN
      doc.setFont("helvetica", header ? "bold" : "normal").setFontSize(8).setTextColor(header ? GRAY : DARK)
      cells.forEach((cell, i) => {
        if (cell) doc.text(cell, x + 1.5, y + height / 2 + 1.2, { maxWidth: widths[i] - 3 })
        x += widths[i]
      })
      doc.setDrawColor(LINE).line(MARGIN, y + height, PAGE_W - MARGIN, y + height)
    }

    row(["#", "Type", "Part", "Content", "Position (x, y)", "Size", "Rotation"], 7, true)
    y += 7

    const thumbnails: any = {}
    for (const asset of config.assets) {
      thumbnails[asset.id] = await toImage(asset.url, 160)
    }

    config.elements.forEach((element: any, i: number) => {
      const height = element.image ? 14 : 9
      newPageIfNeeded(height)
      row(
        [
          String(i + 1),
          element.type === "text" ? "Text" : "Image",
          partName(element.part),
          "",
          `${Math.round(element.position.x * 100)}%, ${Math.round(element.position.y * 100)}%`,
          Math.round(element.size * 100) + "%",
          Math.round(element.rotation) + " deg",
        ],
        height
      )

      if (element.text) {
        swatch(contentX + 1.5, y + height / 2 - 2, element.text.color)
        doc.setTextColor(DARK).text(`"${element.text.value}" - ${element.text.font}`, contentX + 7, y + height / 2 + 1.2, { maxWidth: 55 })
      } else {
        const thumb = thumbnails[element.image.assetId]
        if (thumb) addImage(thumb, contentX + 1.5, y + 1.5, 16, height - 3)
        doc.setTextColor(GRAY).text(element.image.assetId, contentX + 20, y + height / 2 + 1.2)
      }
      y += height
    })
    y += 6
  }

  if (config.price) {
    heading("Price")
    const priceRow = (label: string, amount: string, bold = false) => {
      newPageIfNeeded(7)
      doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(9).setTextColor(DARK)
      doc.text(label, MARGIN, y + 4)
      doc.text(amount, PAGE_W - MARGIN, y + 4, { align: "right" })
      y += 7
    }
    priceRow(`Base (${config.variantId})`, money(config.price.basePrice))
    config.price.lines.forEach((line: any) => {
      priceRow(`${line.label} x ${line.quantity} @ ${money(line.unitPrice)}`, money(line.amount))
    })
    doc.setDrawColor(LINE).line(MARGIN, y, PAGE_W - MARGIN, y)
    y += 1
    priceRow("Total", money(config.price.total), true)
  }

  const pages = doc.getNumberOfPages()
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page)
    doc.setFont("helvetica", "normal").setFontSize(7).setTextColor(GRAY)
    doc.text(`Configuration ${config.id} - match with Shopify line property _configuration_id`, MARGIN, PAGE_H - 8)
    doc.text(`Page ${page} of ${pages}`, PAGE_W - MARGIN, PAGE_H - 8, { align: "right" })
  }

  doc.setProperties({ title: `${title} - ${config.id}`, subject: "Production summary" })

  return doc.output("blob")
}

export const downloadFile = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
