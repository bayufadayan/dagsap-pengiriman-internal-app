import { isSystemField } from "./baTypeTemplate";

export function createBaTypeField(field = {}) {
  return {
    key: "",
    label: "",
    type: "string",
    required: false,
    ...field,
    options: field.options ?? [],
    rowId: crypto.randomUUID(),
  };
}

export function prepareBaTypeFields(fields) {
  const cleanFields = fields.map((field) => ({
    key: field.key.trim(),
    label: field.label.trim(),
    type: field.type,
    required: field.required,
    ...(field.type === "select" && { options: (field.options ?? []).map((option) => option.trim()) }),
  }));

  if (cleanFields.some((field) => !field.key || !field.label))
    return { error: "Lengkapi key dan label pada setiap field." };
  if (cleanFields.some((field) => !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(field.key)))
    return { error: "Key field harus diawali huruf atau underscore dan hanya berisi huruf, angka, atau underscore." };
  if (cleanFields.some((field) => isSystemField(field.key)))
    return { error: "Key sistem tidak dapat ditambahkan sebagai field manual." };
  if (
    cleanFields.some(
      (field) =>
        field.type === "select" &&
        (!field.options.length ||
          field.options.some((option) => !option) ||
          new Set(field.options).size !== field.options.length),
    )
  )
    return { error: "Dropdown wajib memiliki opsi yang terisi dan tidak boleh duplikat." };
  if (new Set(cleanFields.map((field) => field.key)).size !== cleanFields.length)
    return { error: "Key field tidak boleh duplikat." };

  return { fields: cleanFields };
}
