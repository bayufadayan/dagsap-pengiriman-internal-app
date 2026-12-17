export function getBaRecordFormError(fields, values) {
  for (const field of fields) {
    const value = values[field.key] ?? "";
    const hasValue = String(value).trim() !== "";

    if (field.required && !hasValue) return `${field.label} wajib diisi.`;
    if (!hasValue) continue;

    if (field.type === "select" && !field.options?.includes(value)) {
      return `Pilih opsi yang tersedia untuk ${field.label}.`;
    }

    if (field.type === "number" && !Number.isFinite(Number(value))) {
      return `${field.label} harus berupa angka.`;
    }

    if (field.type === "date") {
      const date = new Date(`${value}T00:00:00.000Z`);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
      ) {
        return `${field.label} harus berupa tanggal yang valid.`;
      }
    }
  }

  return "";
}

export function createBaRecordPayload(typeId, fields, values) {
  return {
    ba_type_id: typeId,
    field_values: Object.fromEntries(
      fields.map((field) => {
        const value = values[field.key] ?? "";
        return [
          field.key,
          field.type === "number" && String(value).trim() ? Number(value) : value,
        ];
      }),
    ),
  };
}
