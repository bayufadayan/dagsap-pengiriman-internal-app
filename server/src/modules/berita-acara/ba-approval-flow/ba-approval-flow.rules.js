import { AppError } from '#shared/errors/app.error';

export const validateBaFlowSteps = (steps, { requireVerifier = false } = {}) => {
  const ordered = [...steps].sort((a, b) => a.sequence - b.sequence);
  if (!ordered.length || ordered.some((step, index) => step.sequence !== index + 1)) {
    throw new AppError('Urutan step Flow harus dimulai dari 1 dan berlanjut tanpa jeda', 400);
  }
  if (ordered[0].role !== 'creator' || ordered.slice(1).some((step) => step.role !== 'verificator')) {
    throw new AppError('Step pertama wajib Creator dan step berikutnya wajib Verifikator', 400);
  }
  if (requireVerifier && ordered.length < 2) {
    throw new AppError('Flow Aktif memerlukan minimal satu Verifikator', 400);
  }
};
