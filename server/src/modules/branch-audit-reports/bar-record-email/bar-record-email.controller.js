import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './bar-record-email.service.js';

export const listRecordEmailRecipientsController = asyncHandler(async (req, res) => {
  const data = await service.listRecordEmailRecipients(req.user.id, req.validatedParams.id);
  return res.json({ success: true, data });
});

export const listRecordEmailsController = asyncHandler(async (req, res) => {
  const data = await service.listRecordEmails(req.user.id, req.validatedParams.id);
  return res.json({ success: true, data });
});

export const sendRecordEmailController = asyncHandler(async (req, res) => {
  const data = await service.sendRecordEmail(req.user.id, req.validatedParams.id, req.validatedBody);
  return res.status(201).json({ success: true, data });
});
