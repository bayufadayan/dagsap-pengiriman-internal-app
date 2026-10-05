import { useEffect, useState } from "react";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import { getLocations } from "@/features/locations/api/locationApi";

export default function ShipmentLocationSelect({
  value,
  onChange,
  placeholder = "Cari lokasi...",
  disabledLocationId = null,
  disabledLocationLabel = "Lokasi asal",
}) {
  const [search, setSearch] = useState("");
  const [options, setOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    const timeout = window.setTimeout(async () => {
      try {
        setIsLoading(true);

        const data = await getLocations(search);

        if (!isCancelled) {
          setOptions(
            (data.rows ?? []).map((location) => {
              const isDisabled = location.id === disabledLocationId;

              return {
                value: location.id,
                label: location.code
                  ? `${location.name} (${location.code})${isDisabled ? ` — ${disabledLocationLabel}` : ""}`
                  : `${location.name}${isDisabled ? ` — ${disabledLocationLabel}` : ""}`,
                location,
                isDisabled,
              };
            }),
          );
        }
      } catch (error) {
        console.error("Location search error:", error);

        if (!isCancelled) {
          setOptions([]);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      isCancelled = true;
      window.clearTimeout(timeout);
    };
  }, [disabledLocationId, disabledLocationLabel, search]);

  const selectedOption = value
    ? {
        value: value.id,
        label: value.code ? `${value.name} (${value.code})` : value.name,
        location: value,
      }
    : null;

  return (
    <MySearchSelectField
      label="Lokasi"
      showLabel={false}
      value={selectedOption}
      options={options}
      placeholder={placeholder}
      noOptionsText="Lokasi tidak ditemukan."
      isLoading={isLoading}
      filterOption={null}
      menuPosition="fixed"
      onInputChange={(inputValue, meta) => {
        if (meta.action === "input-change") {
          setSearch(inputValue);
        }
      }}
      onChange={(option) => {
        onChange(option?.location ?? null);
      }}
      isOptionDisabled={(option) => option.isDisabled}
    />
  );
}
