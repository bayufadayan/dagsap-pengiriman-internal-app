import { useEffect, useState } from "react";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import { useAuth } from "@/features/auth/context/AuthContext";
import { getUsers } from "@/features/users/api/userApi";

export default function ShipmentUserSelect({ value, locationId, onChange }) {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [options, setOptions] = useState([]);
  const [optionsLocationId, setOptionsLocationId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    if (!locationId) {
      return undefined;
    }

    const timeout = window.setTimeout(async () => {
      try {
        setIsLoading(true);

        const data = await getUsers({
          query: search,
          locationId,
          role: "user",
        });

        if (!isCancelled) {
          setOptions(
            (data.rows ?? []).map((user) => {
              const isCurrentUser = user.id === currentUser?.id;

              return {
                value: user.id,
                label: user.employee_id
                  ? `${user.name} (${user.employee_id})${isCurrentUser ? " — Anda" : ""}`
                  : `${user.name}${isCurrentUser ? " — Anda" : ""}`,
                user,
                isDisabled: isCurrentUser,
              };
            }),
          );

          setOptionsLocationId(locationId);
        }
      } catch (error) {
        console.error("User search error:", error);

        if (!isCancelled) {
          setOptions([]);
          setOptionsLocationId(locationId);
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
        label: value.employee_id ? `${value.name} (${value.employee_id})` : value.name,
        user: value,
      }
    : null;

  const visibleOptions = optionsLocationId === locationId ? options : [];

  return (
    <MySearchSelectField
      label="Penerima"
      showLabel={false}
      value={selectedOption}
      options={visibleOptions}
      placeholder="Cari penerima di lokasi tujuan..."
      noOptionsText="Penerima tidak ditemukan."
      isLoading={isLoading}
      filterOption={null}
      menuPosition="fixed"
      onInputChange={(inputValue, meta) => {
        if (meta.action === "input-change") {
          setSearch(inputValue);
        }
      }}
      onChange={(option) => {
        onChange(option?.user ?? null);
      }}
      isOptionDisabled={(option) => option.isDisabled}
    />
  );
}
