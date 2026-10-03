import { Search } from "lucide-react";

import MyTextField from "./MyTextField";

export default function MySearchField({
  label = "Pencarian",
  placeholder = "Cari...",
  ...props
}) {
  return (
    <MyTextField
      {...props}
      type="search"
      label={label}
      placeholder={placeholder}
      startAdornment={<Search size={18} aria-hidden="true" />}
    />
  );
}
