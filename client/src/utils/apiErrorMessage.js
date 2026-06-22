export function getApiErrorMessage(
  error,
  fallbackMessage = "Terjadi kesalahan. Silakan coba lagi.",
) {
  return error?.response?.data?.message || error?.message || fallbackMessage;
}

export function getApiSuccessMessage(response, fallbackMessage = "Berhasil diproses.") {
  return response?.message || fallbackMessage;
}
