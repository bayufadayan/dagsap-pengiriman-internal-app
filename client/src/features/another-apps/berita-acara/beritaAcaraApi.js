import api from "@/lib/api/client";

import { createBaRecordRequestBody } from "./baAttachments";

export async function getAvailableBaTypes(options = {}) {
  const response = await api.get("/berita-acara/records/available-types", options);
  return response.data.data;
}

export async function getAvailableBaType(id, options = {}) {
  const response = await api.get(
    `/berita-acara/records/available-types/${encodeURIComponent(id)}`,
    options,
  );
  return response.data.data;
}

export async function createBeritaAcaraRecord(payload, pages = []) {
  const response = await api.post("/berita-acara/records", createBaRecordRequestBody(payload, pages));
  return response.data.data;
}

export async function getBeritaAcaraRecord(id, options = {}) {
  const response = await api.get(`/berita-acara/records/${encodeURIComponent(id)}`, options);
  return response.data.data;
}

export async function approveBeritaAcara(approvalId) {
  const response = await api.post(
    `/berita-acara/approvals/${encodeURIComponent(approvalId)}/approve`,
  );
  return response.data.data;
}

export async function rejectBeritaAcara(approvalId) {
  const response = await api.post(
    `/berita-acara/approvals/${encodeURIComponent(approvalId)}/reject`,
  );
  return response.data.data;
}

export async function requestBeritaAcaraRevision(approvalId, note) {
  const response = await api.post(
    `/berita-acara/approvals/${encodeURIComponent(approvalId)}/request-revision`, { note },
  );
  return response.data.data;
}

export async function submitBeritaAcaraRevision(recordId, payload, pages = []) {
  const response = await api.post(
    `/berita-acara/records/${encodeURIComponent(recordId)}/submit-revision`,
    createBaRecordRequestBody(payload, pages),
  );
  return response.data.data;
}

export async function getBeritaAcaraRecords(view, options = {}) {
  const response = await api.get("/berita-acara/records", { ...options, params: { view } });
  return response.data.data;
}
