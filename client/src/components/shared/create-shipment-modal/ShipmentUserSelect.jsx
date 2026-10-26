import { useEffect, useState } from "react";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import { useAuth } from "@/features/auth/context/AuthContext";
import { getUsers } from "@/features/users/api/userApi";
import { MINIMUM_SEARCH_LENGTH } from "@/lib/constants/mappingLabels";

import ShipmentSearchSelectControl from "./ShipmentSearchSelectControl";

export default function ShipmentUserSelect({ value, locationId, onChange }) {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [options, setOptions] = useState([]);
  const [optionsQuery, setOptionsQuery] = useState("");
  const [optionsLocationId, setOptionsLocationId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearchError, setHasSearchError] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    const query = search.trim();

    if (!locationId || query.length < MINIMUM_SEARCH_LENGTH) {
      return undefined;
    }

    const timeout = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        setHasSearchError(false);

        const data = await getUsers({
          query,
          locationId,
          // role: "user",
          hasRole: ["user, pic, driver"],
        });

        if (!isCancelled) {
          setOptions(
            (data.rows ?? []).map((user) => {
              const isCurrentUser =
                currentUser?.id != null && String(user.id) === String(currentUser.id);

              return {
                value: user.id,
                label: user.employee_id ? `${user.name} (${user.employee_id})` : user.name,
                user,
                isDisabled: isCurrentUser,
              };
            }),
          );
          setOptionsQuery(query);
          setOptionsLocationId(locationId);
        }
      } catch (error) {
        console.error("User search error:", error);

        if (!isCancelled) {
          setOptions([]);
          setOptionsQuery(query);
          setOptionsLocationId(locationId);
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
  }, [search, locationId, currentUser?.id]);

  const selectedOption = value
    ? {
        value: value.id,
        label: value.name,
        user: value,
      }
    : null;
  const visibleOptions =
    optionsQuery === search.trim() && optionsLocationId === locationId ? options : [];

  function getNoOptionsMessage() {
    if (!locationId) {
      return "Pilih lokasi tujuan terlebih dahulu.";
    }

    if (hasSearchError) {
      return "Penerima gagal dimuat. Silakan coba lagi.";
    }

    if (search.trim().length < MINIMUM_SEARCH_LENGTH) {
      return "Ketik nama atau NIK untuk mencari.";
    }

    return "Penerima tidak ditemukan.";
  }

  function resetSearch() {
    setSearch("");
    setOptions([]);
    setOptionsQuery("");
    setOptionsLocationId(null);
    setIsLoading(false);
    setHasSearchError(false);
  }

  return (
    <MySearchSelectField
      label="Penerima"
      showLabel={false}
      className="create-shipment-modal__search-select"
      value={selectedOption}
      inputValue={search}
      controlShouldRenderValue={!isMenuOpen}
      options={visibleOptions}
      placeholder={
        value && isMenuOpen ? "Cari penerima pengganti..." : "Cari penerima di lokasi tujuan..."
      }
      noOptionsText={getNoOptionsMessage()}
      isLoading={isLoading}
      isDisabled={!locationId}
      filterOption={null}
      menuPosition="fixed"
      menuPlacement="auto"
      menuShouldScrollIntoView={false}
      maxMenuHeight={192}
      components={{ Control: ShipmentSearchSelectControl, DropdownIndicator: null }}
      loadingMessage={() => "Mencari penerima..."}
      formatOptionLabel={(option, { context }) => {
        if (context === "value") {
          return option.label;
        }

        return (
          <div className="create-shipment-modal__search-option">
            <div className="create-shipment-modal__search-option-heading">
              <strong>{option.user.name}</strong>

              {option.isDisabled && <span>Anda</span>}
            </div>

            <small>
              {[option.user.employee_id, option.user.position, option.user.email]
                .filter(Boolean)
                .join(" · ") || "Detail penerima tidak tersedia"}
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
        onChange(option?.user ?? null);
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
