# Tent Configurator

Canopy tent configurator made with React and TypeScript. You pick a tent size, change colors of each part, add text or logos, move them on the 2D canvas and see it on the 3D tent at the same time. Price updates as you change things, and you can add to a (mock) Shopify cart or download a PDF of the design.

Live demo: (add link)

## How to start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Libraries

- React + TypeScript + Vite
- react-konva - 2D editor
- three, @react-three/fiber, @react-three/drei - 3D tent
- zustand - state
- MUI and Tailwind - UI
- jsPDF - PDF
- axios - API calls
- sonner - toast messages

## Main files

- `src/product.ts` - all tent data: parts, sizes, 3D models, colors, fonts. To make another product you mostly change this file.
- `src/store.ts` - zustand store with size, colors, text/image items and price.
- `src/components/DesignCanvas.tsx` - 2D canvas where you move items. It is also used as the texture of the 3D model.
- `src/components/ProductViewer.tsx` - 3D tent. Takes the 2D canvas as texture so both always match.
- `src/api/pricing.ts` - gets the price. Mock price table (INR) for now, uses a real API if `VITE_PRICING_API_URL` is set.
- `src/api/configuration.ts` - turns the design into JSON, checks it, saves and loads it (share link `?config=<id>`).
- `src/api/cart.ts` - builds the Shopify cart data and adds to cart (mock, real Shopify or through the parent page).
- `src/api/embed.ts` + `public/embed.js` - iframe embedding, talks with the parent page using postMessage.
- `src/pdf.ts` - makes the PDF with 3D previews, print layout, colors, items and price.

## Env variables

All optional, without them everything runs on mocks.

- `VITE_PRICING_API_URL` - real pricing API
- `VITE_CONFIGURATION_API_URL` - real storage for saved designs
- `VITE_CART_ADAPTER=shopify` - use the real Shopify cart
- `VITE_SHOPIFY_STORE_URL` - store URL
- `VITE_EMBED_ALLOWED_ORIGINS` - sites allowed to embed
