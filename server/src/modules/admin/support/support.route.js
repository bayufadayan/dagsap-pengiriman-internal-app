import express from 'express';

import { validateBody, validateParams, validateQuery } from '#shared/middlewares/validation.middleware';
import { uploadImagesMiddleware } from '#modules/upload/upload.middleware';

import * as controller from './support.controller.js';
import {
  imageParams, imagesQuery, imageUploadBody, reasonBody,
  proofParams, proofsQuery, proofReviewBody, proofCorrectionBody,
  sequenceParams, sequencesQuery, sequenceCorrectionBody,
} from './support.validation.js';

const router = express.Router();

router.get('/images', validateQuery(imagesQuery), controller.listImages);
router.post('/images', uploadImagesMiddleware, validateBody(imageUploadBody), controller.uploadImages);
router.get('/images/:id', validateParams(imageParams), controller.getImage);
router.delete('/images/:id', validateParams(imageParams), validateBody(reasonBody), controller.deleteImage);

router.get('/delivery-proofs', validateQuery(proofsQuery), controller.listProofs);
router.get('/delivery-proofs/:id', validateParams(proofParams), controller.getProof);
router.post('/delivery-proofs/:id/reviews', validateParams(proofParams), validateBody(proofReviewBody), controller.reviewProof);
router.post('/delivery-proofs/:id/corrections', validateParams(proofParams), validateBody(proofCorrectionBody), controller.correctProof);

router.get('/code-sequences', validateQuery(sequencesQuery), controller.listSequences);
router.get('/code-sequences/:id', validateParams(sequenceParams), controller.getSequence);
router.post('/code-sequences/:id/corrections', validateParams(sequenceParams), validateBody(sequenceCorrectionBody), controller.correctSequence);

export default router;
