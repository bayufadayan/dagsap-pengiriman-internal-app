import { useEffect, useState } from "react";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import { getLocations } from "@/features/locations/api/locationApi";

import ShipmentSearchSelectControl from "./ShipmentSearchSelectControl";

const MINIMUM_SEARCH_LENGTH = 2;

export default function ShipmentLocationSelect({
  value,
  onChange,
  placeholder = "Cari lokasi...",
  disabledLocationId = null,
  disabledLocationLabel = "Lokasi asal",
}) {
  const [search, setSearch] = useState("");
  const [options, setOptions] = useState([]);
  const [optionsQuery, setOptionsQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearchError, setHasSearchError] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    const query = search.trim();

    if (query.length < MINIMUM_SEARCH_LENGTH) {
      return undefined;
    }

    const timeout = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        setHasSearchError(false);

        const data = await getLocations(query);

        if (!isCancelled) {
          setOptions(
            (data.rows ?? []).map((location) => {
              return {
                value: location.id,
                label: location.code ? `${location.name} (${location.code})` : location.name,
                location,
              };
            }),
          );
          setOptionsQuery(query);
        }
      } catch (error) {
        console.error("Location search error:", error);

        if (!isCancelled) {
          setOptions([]);
          setOptionsQuery(query);
          setHasSearchError(true);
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
  }, [search]);

  const selectedOption = value
    ? {
        value: value.id,
        label: value.code ? `${value.name} (${value.code})` : value.name,
        location: value,
      }
    : null;
  const visibleOptions =
    optionsQuery === search.trim()
      ? options.map((option) => ({
          ...option,
          isDisabled:
            disabledLocationId != null && String(option.location.id) === String(disabledLocationId),
        }))
      : [];

  function getNoOptionsMessage() {
    if (hasSearchError) {
      return "Lokasi gagal dimuat. Silakan coba lagi.";
    }

    if (search.trim().length < MINIMUM_SEARCH_LENGTH) {
      return "Ketik minimal 2 karakter untuk mencari lokasi.";
    }

    return "Lokasi tidak ditemukan.";
  }

  function getLocationDescription(location) {
    return [location.code, location.address].filter(Boolean).join(" · ");
  }

  function resetSearch() {
    setSearch("");
    setOptions([]);
    setOptionsQuery("");
    setIsLoading(false);
    setHasSearchError(false);
  }

  return (
    <MySearchSelectField
      label="Lokasi"
      showLabel={false}
      className="create-shipment-modal__search-select"
      value={selectedOption}
      inputValue={search}
      controlShouldRenderValue={!isMenuOpen}
      options={visibleOptions}
      placeholder={value && isMenuOpen ? "Cari lokasi pengganti..." : placeholder}
      noOptionsText={getNoOptionsMessage()}
      isLoading={isLoading}
      filterOption={null}
      menuPosition="fixed"
      menuPlacement="auto"
      menuShouldScrollIntoView={false}
      maxMenuHeight={192}
      components={{ Control: ShipmentSearchSelectControl, DropdownIndicator: null }}
      loadingMessage={() => "Mencari lokasi..."}
      formatOptionLabel={(option, { context }) => {
        if (context === "value") {
          return option.label;
        }

        return (
          <div className="create-shipment-modal__search-option">
            <div className="create-shipment-modal__search-option-heading">
              <strong>{option.location.name}</strong>

              {option.isDisabled && <span>{disabledLocationLabel}</span>}
            </div>

            <small>
              {getLocationDescription(option.location) || "Detail lokasi tidak tersedia"}
            </small>
          </div>
        );
      }}
      onInputChange={(inputValue, meta) => {
        if (meta.action === "input-change") {
          setSearch(inputValue);
          setIsLoading(false);
          setHasSearchError(false);
        }
      }}
      onChange={(option) => {
        onChange(option?.location ?? null);
        resetSearch();
      }}
      onMenuOpen={() => {
        setIsMenuOpen(true);
        resetSearch();
      }}
      onMenuClose={() => {
        setIsMenuOpen(false);
        resetSearch();
      }}
      isOptionDisabled={(option) => option.isDisabled}
    />
  );
}
