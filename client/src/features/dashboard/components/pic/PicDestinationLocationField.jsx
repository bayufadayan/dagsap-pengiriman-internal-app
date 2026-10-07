import "./PicDestinationLocationField.css";

import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import { getLocations } from "@/features/locations/api/locationApi";

export default function PicDestinationLocationField({
  originLocationId,
  value,
  error,
  required = false,
  helperText,
  onChange,
}) {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState([]);
  const [optionsQuery, setOptionsQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const trimmedQuery = query.trim();
  const visibleOptions = optionsQuery === trimmedQuery ? options : [];
  let noOptionsText = "Lokasi tidak ditemukan.";

  if (hasError) {
    noOptionsText = "Lokasi gagal dimuat. Silakan coba lagi.";
  }

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        setHasError(false);

        const data = await getLocations(trimmedQuery, "name", "asc", {
          signal: controller.signal,
          params: { is_active: true },
        });

        if (!controller.signal.aborted) {
          setOptions(
            (data.rows ?? []).map((location) => {
              const isOriginLocation = String(location.id) === String(originLocationId);
              const locationLabel = location.code
                ? `${location.name} (${location.code})`
                : location.name;

              return {
                value: location.id,
                label: isOriginLocation ? `${locationLabel} (Lokasi asal)` : locationLabel,
                location,
                isDisabled: isOriginLocation,
              };
            }),
          );
          setOptionsQuery(trimmedQuery);
        }
      } catch {
        if (!controller.signal.aborted) {
          setOptions([]);
          setOptionsQuery(trimmedQuery);
          setHasError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [originLocationId, trimmedQuery]);

  return (
    <MySearchSelectField
      className="pic-destination-location-field"
      label={
        <>
          Tujuan box {required && <small>(wajib)</small>}
        </>
      }
      options={visibleOptions}
      value={
        value
          ? {
              value: value.id,
              label: value.code ? `${value.name} (${value.code})` : value.name,
              location: value,
            }
          : null
      }
      inputValue={query}
      onChange={(option) => {
        onChange(option?.location ?? null);
        setQuery("");
        setOptions([]);
        setOptionsQuery("");
        setHasError(false);
      }}
      onInputChange={(nextQuery, meta) => {
        if (meta.action === "input-change") {
          setQuery(nextQuery);
          setIsLoading(false);
          setHasError(false);
        }
      }}
      placeholder="Cari lokasi tujuan"
      noOptionsText={noOptionsText}
      isClearable
      isLoading={isLoading}
      loadingMessage={() => "Mencari lokasi..."}
      filterOption={null}
      isOptionDisabled={(option) => option.isDisabled}
      menuPosition="fixed"
      menuPlacement="auto"
      menuShouldScrollIntoView={false}
      maxMenuHeight={192}
      error={error}
      helperText={
        helperText ?? (
          <>
            <MapPin size={15} aria-hidden="true" />
            <span>Pilih lokasi yang menjadi tujuan box.</span>
          </>
        )
      }
    />
  );
}
