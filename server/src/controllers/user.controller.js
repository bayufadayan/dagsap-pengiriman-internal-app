import { asyncHandler } from '#utils/asyncHandler';
import { getProfileService, updateProfileService } from '#services/user.service';
import { updateProfileSchema } from '#validations/user.validation';

export const getMyProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const user = await getProfileService(userId);

  return res.status(200).json({
    success: true,
    message: 'Profil berhasil diambil',
    data: user,
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const validatedData = updateProfileSchema.parse(req.body);

  const updatedUser = await updateProfileService(userId, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Profil berhasil diperbarui',
    data: updatedUser,
  });
});
