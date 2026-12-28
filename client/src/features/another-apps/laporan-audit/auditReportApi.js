import api from "@/lib/api/client";

export async function getAuditAccess(options = {}) {
  const response = await api.get("/bar/records/access", options);
  return response.data.data;
}

export async function getAuditTypes(options = {}) {
  const response = await api.get("/bar/records/available-types", options);
  return response.data.data;
}

export async function getAuditRecords(view, locationId, options = {}) {
  const response = await api.get("/bar/records", {
    ...options,
    params: { view, ...(locationId && { location_id: locationId }) },
  });
  return response.data.data;
}

export async function createAuditRecord(typeId) {
  const response = await api.post("/bar/records", { type_id: typeId });
  return response.data.data;
}

export async function getAuditRecord(id, options = {}) {
  const response = await api.get(`/bar/records/${encodeURIComponent(id)}`, options);
  return response.data.data;
}

export async function getAuditRecordEmails(id) {
  const response = await api.get(`/bar/records/${encodeURIComponent(id)}/emails`);
  return response.data.data;
}

export async function getAuditEmailRecipients(id, options = {}) {
  const response = await api.get(`/bar/records/${encodeURIComponent(id)}/email-recipients`, options);
  return response.data.data;
}

export async function sendAuditRecordEmail(id, payload) {
  const response = await api.post(`/bar/records/${encodeURIComponent(id)}/emails`, payload);
  return response.data.data;
}

export async function updateAuditRecord(id, payload) {
  const response = await api.patch(`/bar/records/${encodeURIComponent(id)}`, payload);
  return response.data.data;
}

export async function auditRecordAction(id, action, payload) {
  const response = await api.post(`/bar/records/${encodeURIComponent(id)}/${action}`, payload);
  return response.data.data;
}

export async function saveAuditResponse(id, responseText) {
  const response = await api.put(`/bar/records/${encodeURIComponent(id)}/response`, {
    response: responseText,
  });
  return response.data.data;
}

export async function uploadAuditAttachment(id, sectionId, file) {
  const form = new FormData();
  form.append("file", file);
  const response = await api.post(`/bar/records/${id}/sections/${sectionId}/attachments`, form);
  return response.data.data;
}

export async function deleteAuditAttachment(id, sectionId, attachmentId) {
  await api.delete(`/bar/records/${id}/sections/${sectionId}/attachments/${attachmentId}`);
}

export async function downloadAuditAttachment(id, sectionId, attachmentId, options = {}) {
  const response = await api.get(
    `/bar/records/${id}/sections/${sectionId}/attachments/${attachmentId}`,
    { ...options, responseType: "blob" },
  );
  return response.data;
}
