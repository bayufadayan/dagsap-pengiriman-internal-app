import sequelize from '#config/db.config';
import db from '#database/models/index';
import { uploadImagesService } from '#modules/upload/upload.service';
import { attachImageToSource } from '#modules/image-management/image-management.repository';
import { IMAGE_SOURCE_TYPE } from '#modules/upload/upload.constant';
import { AppError } from '#shared/errors/app.error';

import { recordAdminAction } from '../admin-audit.service.js';
import * as repository from './support.repository.js';

const { ImageManagement, DeliveryProof, AdminDeliveryProofReview, CodeSequence } = db;

export const listAdminImages = (filters) => repository.listImages(filters);

export const getAdminImage = async (id) => {
  const image = await repository.findImage(id);
  if (!image) throw new AppError('Gambar tidak ditemukan', 404);
  const source = await repository.getImageSource(image);
  const isReferenced = await repository.hasImageReferences(image);
  return { ...image.toJSON(), source, can_delete: !image.deleted_at && !isReferenced };
};

export const uploadAdminImages = async (actor, payload, files) => {
  // The remote file server cannot join a MySQL transaction. DB rows and audit
  // are atomic; an upload that fails at commit may leave a remote orphan.
  return sequelize.transaction(async (transaction) => {
    const images = await uploadImagesService({
      files,
      sourceType: payload.source_type,
      uploadedById: actor.id,
      transaction,
    });
    for (const image of Object.values(images)) {
      await recordAdminAction({
        actorUserId: actor.id,
        action: 'admin.image.upload',
        entityType: 'image_management',
        entityId: image.image_management_id,
        afterData: { id: image.image_management_id, file_name: image.file_name, source_type: payload.source_type },
        reason: payload.reason ?? 'Upload gambar melalui panel Super Admin',
        transaction,
      });
    }
    return images;
  });
};

export const deleteAdminImage = async (actor, imageId, reason) => sequelize.transaction(async (transaction) => {
  const image = await repository.findImage(imageId, transaction);
  if (!image) throw new AppError('Gambar tidak ditemukan', 404);
  if (image.deleted_at) throw new AppError('Gambar sudah dinonaktifkan', 409);
  if (await repository.hasImageReferences(image, transaction)) {
    throw new AppError('Gambar sudah terhubung dengan histori operasional dan tidak boleh dihapus', 409);
  }

  const [changed] = await ImageManagement.update({ deleted_at: new Date() }, {
    where: { id: image.id, deleted_at: null, source_row_id: null }, transaction,
  });
  if (changed !== 1) throw new AppError('Gambar tidak lagi tersedia untuk dihapus', 409);

  await recordAdminAction({
    actorUserId: actor.id, action: 'admin.image.soft_delete',
    entityType: 'image_management', entityId: image.id,
    beforeData: { id: image.id, file_name: image.file_name, deleted_at: null },
    afterData: { id: image.id, deleted: true }, reason, transaction,
  });
  // Intentionally retain remote storage. Physical deletion is not reversible.
  return { id: image.id, deleted: true };
});

export const listAdminProofs = (filters) => repository.listProofs(filters);

export const getAdminProof = async (id) => {
  const proof = await repository.findProof(id);
  if (!proof) throw new AppError('Bukti pengiriman tidak ditemukan', 404);
  const reviews = await repository.findProofReviews(id);
  return { ...proof.toJSON(), reviews, latest_review: reviews[0] ?? null };
};

export const reviewAdminProof = async (actor, proofId, payload) => sequelize.transaction(async (transaction) => {
  const proof = await repository.findProof(proofId, transaction);
  if (!proof) throw new AppError('Bukti pengiriman tidak ditemukan', 404);

  const lastReviews = await repository.findProofReviews(proof.id, transaction);
  if (lastReviews.some((review) => review.decision === 'replaced')) {
    throw new AppError('Bukti ini telah diganti; tinjau bukti penggantinya', 409);
  }

  const review = await AdminDeliveryProofReview.create({
    delivery_proof_id: proof.id,
    reviewed_by_id: actor.id,
    decision: payload.decision,
    reason: payload.reason,
    replacement_proof_id: null,
  }, { transaction });

  await recordAdminAction({
    actorUserId: actor.id, action: 'admin.delivery_proof.review',
    entityType: 'delivery_proof', entityId: proof.id,
    beforeData: { latest_decision: lastReviews[0]?.decision ?? null },
    afterData: { review_id: review.id, decision: review.decision },
    reason: payload.reason, transaction,
  });
  return { review_id: review.id, decision: review.decision };
});

export const correctAdminProof = async (actor, proofId, payload) => sequelize.transaction(async (transaction) => {
  const proof = await repository.findProof(proofId, transaction);
  if (!proof) throw new AppError('Bukti pengiriman tidak ditemukan', 404);

  const reviews = await repository.findProofReviews(proof.id, transaction);
  if (reviews.some((review) => review.decision === 'replaced')) {
    throw new AppError('Bukti ini sudah pernah diganti; lakukan koreksi dari bukti penggantinya', 409);
  }

  const image = await repository.findImage(payload.image_management_id, transaction);
  if (!image || image.deleted_at || image.source_type !== IMAGE_SOURCE_TYPE.DELIVERY_PROOF || image.source_row_id !== null) {
    throw new AppError('Pilih gambar delivery proof baru yang belum digunakan', 409);
  }
  if (image.uploaded_by_id !== actor.id) {
    throw new AppError('Foto koreksi harus diupload oleh admin yang sedang login', 403);
  }
  if (image.image_url.length > 255) {
    throw new AppError('URL gambar terlalu panjang untuk kolom delivery proof existing', 422);
  }

  const replacement = await DeliveryProof.create({
    shipment_id: proof.shipment_id,
    uploaded_by_id: actor.id,
    file_url: image.image_url,
    notes: payload.notes ?? `Koreksi bukti #${proof.id}`,
  }, { transaction });

  const attachedCount = await attachImageToSource({
    imageId: image.id, sourceType: IMAGE_SOURCE_TYPE.DELIVERY_PROOF,
    sourceRowId: replacement.id, userId: actor.id, transaction,
  });
  if (attachedCount !== 1) throw new AppError('Gambar koreksi gagal dihubungkan', 409);

  const review = await AdminDeliveryProofReview.create({
    delivery_proof_id: proof.id,
    reviewed_by_id: actor.id,
    decision: 'replaced',
    reason: payload.reason,
    replacement_proof_id: replacement.id,
  }, { transaction });

  await recordAdminAction({
    actorUserId: actor.id, action: 'admin.delivery_proof.replace',
    entityType: 'delivery_proof', entityId: proof.id,
    beforeData: { original_proof_id: proof.id },
    afterData: { replacement_proof_id: replacement.id, review_id: review.id, image_id: image.id },
    reason: payload.reason, transaction,
  });
  return { original_proof_id: proof.id, replacement_proof_id: replacement.id, review_id: review.id };
});

export const listAdminSequences = (filters) => repository.listSequences(filters);

export const getAdminSequence = async (id) => {
  const sequence = await repository.findSequence(id);
  if (!sequence) throw new AppError('Urutan kode tidak ditemukan', 404);
  const location = await repository.findLocation(sequence.location_id);
  const highestIssuedNumber = location
    ? await repository.findHighestIssuedNumber(sequence)
    : null;
  return { ...sequence.toJSON(), location: location?.toJSON() ?? null, highest_issued_number: highestIssuedNumber };
};

export const correctAdminSequence = async (actor, sequenceId, payload) => sequelize.transaction(async (transaction) => {
  const sequence = await repository.findSequence(sequenceId, transaction);
  if (!sequence) throw new AppError('Urutan kode tidak ditemukan', 404);
  const location = await repository.findLocation(sequence.location_id, transaction);
  if (!location) throw new AppError('Lokasi urutan kode tidak ditemukan', 409);
  if (payload.last_number <= sequence.last_number) {
    throw new AppError('Counter baru harus lebih tinggi dari counter saat ini', 409);
  }

  const highestIssued = await repository.findHighestIssuedNumber(sequence, transaction);
  if (payload.last_number < highestIssued) {
    throw new AppError(`Counter harus minimal ${highestIssued}, karena sudah ada kode dengan nomor lebih tinggi`, 409);
  }

  const previous = sequence.last_number;
  const [changed] = await CodeSequence.update({ last_number: payload.last_number }, {
    where: { id: sequence.id, last_number: previous }, transaction,
  });
  if (changed !== 1) throw new AppError('Counter berubah saat koreksi, muat ulang data', 409);
  await recordAdminAction({
    actorUserId: actor.id, action: 'admin.code_sequence.increase',
    entityType: 'code_sequence', entityId: sequence.id,
    beforeData: { last_number: previous },
    afterData: { last_number: payload.last_number, highest_issued_number: highestIssued },
    reason: payload.reason, transaction,
  });
  return { id: sequence.id, last_number: payload.last_number, previous_last_number: previous, highest_issued_number: highestIssued };
});
