import { product } from "../product"

type Props = {
  value: string
  onChange: (color: string) => void
}

const ColorPicker = ({ value, onChange }: Props) => {
  return (
    <div>
      <div className="grid grid-cols-4 gap-3">
        {product.colors.map((color) => (
          <button
            key={color.value}
            type="button"
            title={color.name}
            onClick={() => onChange(color.value)}
            className={
              color.value === value
                ? "h-9 w-9 cursor-pointer rounded-full border border-gray-300 ring-2 ring-gray-900 ring-offset-2"
                : "h-9 w-9 cursor-pointer rounded-full border border-gray-300"
            }
            style={{ backgroundColor: color.value }}
          />
        ))}
      </div>
      <label className="mt-4 flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600">
        Custom color
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-6 w-8 cursor-pointer"
        />
      </label>
    </div>
  )
}

export default ColorPicker
