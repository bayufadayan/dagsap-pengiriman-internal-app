export function getApiErrorMessage(error, fallbackMessage = "Terjadi kesalahan. Silakan coba lagi.") {
  const responseData = error?.response?.data;

  if (typeof responseData?.message === "string") return responseData.message;
  if (typeof responseData?.error === "string") return responseData.error;

  const firstIssue = responseData?.errors?.[0]?.message || responseData?.issues?.[0]?.message;
  if (firstIssue) return firstIssue;

  return error?.message || fallbackMessage;
}

export function getApiSuccessMessage(response, fallbackMessage = "Berhasil diproses.") {
  return response?.message || fallbackMessage;
}