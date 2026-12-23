import { X } from "lucide-react";
import { useEffect, useState } from "react";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import { getUsers } from "@/features/users/api/userApi";

export default function BarEmailRecipientsField({ id, label, recipients, pending, onPendingChange, onAdd, onRemove, disabled }) {
  const [search, setSearch] = useState("");
  const [options, setOptions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);

  useEffect(() => {
    const query = search.trim();
    if (query.length < 2) return undefined;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      setSearchError(false);
      try {
        const data = await getUsers({ query, options: { signal: controller.signal } });
        if (!controller.signal.aborted) setOptions((data.rows ?? [])
          .filter((user) => user.email)
          .map((user) => ({ value: user.email, label: `${user.name} · ${user.email}` })));
      } catch {
        if (!controller.signal.aborted) {
          setOptions([]);
          setSearchError(true);
        }
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 300);
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [search]);

  return (
    <div className="mb-3">
      <MySearchSelectField
        id={`${id}-search`} label={`Cari user untuk ${label}`} placeholder="Cari nama atau NIK"
        options={search.trim().length >= 2 ? options : []} value={null} inputValue={search}
        isLoading={searching} isDisabled={disabled}
        noOptionsText={searchError ? "Pencarian gagal." : "Ketik minimal 2 karakter."}
        onInputChange={(value, action) => {
          if (action.action === "input-change") {
            setSearch(value); setOptions([]); setSearchError(false);
            if (value.trim().length < 2) setSearching(false);
          }
        }}
        onChange={(option) => {
          if (option) onAdd(option.value);
          setSearch(""); setOptions([]); setSearching(false);
        }}
      />
      <label className="form-label mt-2" htmlFor={`${id}-manual`}>Email {label} manual</label>
      <div className="input-group mb-2">
        <input id={`${id}-manual`} type="email" className="form-control" placeholder="nama@contoh.com"
          value={pending} disabled={disabled} onChange={(event) => onPendingChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              if (onAdd(pending)) onPendingChange("");
            }
          }} />
        <button type="button" className="btn btn-outline-primary" disabled={disabled || !pending.trim()}
          onClick={() => { if (onAdd(pending)) onPendingChange(""); }}>Tambah</button>
      </div>
      <div className="d-flex flex-wrap gap-2" aria-label={`Daftar ${label}`}>
        {recipients.map((email) => (
          <span key={email} className="badge text-bg-light border text-dark d-inline-flex align-items-center gap-2">
            {email}
            <button type="button" className="btn p-0 border-0" disabled={disabled}
              aria-label={`Hapus ${email} dari ${label}`} onClick={() => onRemove(email)}>
              <X size={14} aria-hidden="true" />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
