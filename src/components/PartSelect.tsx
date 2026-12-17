import { MenuItem, TextField } from "@mui/material"
import { product } from "../product"

type Props = {
  value: string
  showAll?: boolean
  onChange: (value: string) => void
}

const PartSelect = ({ value, showAll, onChange }: Props) => {
  return (
    <TextField
      select
      label={product.partLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {showAll && <MenuItem value="all">All parts</MenuItem>}
      {product.parts.map((part) => (
        <MenuItem key={part.id} value={part.id}>
          {part.label}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default PartSelect
