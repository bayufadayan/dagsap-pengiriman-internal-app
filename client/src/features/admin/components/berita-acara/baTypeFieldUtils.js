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
    ...(field.default_source && { default_source: field.default_source }),
    ...(field.type === "select" && { options: (field.options ?? []).map((option) => option.trim()) }),
  }));

  const target = (index, control) => ({ rowId: fields[index].rowId, control });
  let invalidIndex = cleanFields.findIndex((field) => !field.key || !field.label);
  if (invalidIndex !== -1)
    return {
      error: "Lengkapi key dan label pada setiap field.",
      target: target(invalidIndex, cleanFields[invalidIndex].label ? "key" : "label"),
    };
  invalidIndex = cleanFields.findIndex((field) => !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(field.key));
  if (invalidIndex !== -1)
    return {
      error: "Key field harus diawali huruf atau underscore dan hanya berisi huruf, angka, atau underscore.",
      target: target(invalidIndex, "key"),
    };
  invalidIndex = cleanFields.findIndex((field) => isSystemField(field.key));
  if (invalidIndex !== -1)
    return { error: "Key sistem tidak dapat ditambahkan sebagai field manual.", target: target(invalidIndex, "key") };
  invalidIndex = cleanFields.findIndex(
      (field) =>
        field.type === "select" &&
        (!field.options.length ||
          field.options.some((option) => !option) ||
          new Set(field.options).size !== field.options.length),
  );
  if (invalidIndex !== -1)
    return {
      error: "Dropdown wajib memiliki opsi yang terisi dan tidak boleh duplikat.",
      target: target(invalidIndex, "options"),
    };
  const seen = new Set();
  invalidIndex = cleanFields.findIndex((field) => {
    if (seen.has(field.key)) return true;
    seen.add(field.key);
    return false;
  });
  if (invalidIndex !== -1)
    return { error: "Key field tidak boleh duplikat.", target: target(invalidIndex, "key") };

  return { fields: cleanFields };
}
