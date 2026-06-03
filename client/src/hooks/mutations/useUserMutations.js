import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateMyProfileApi } from "@/api/userService";
import { queryKeys } from "@/lib/constants/queryKeys";
import useAuthStore from "@/stores/authStore";

export function useUpdateMyProfileMutation(options = {}) {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);
  const currentUser = useAuthStore((state) => state.user);

  return useMutation({
    mutationKey: ["users", "me", "update"],
    mutationFn: updateMyProfileApi,
    ...options,
    onSuccess: (response, variables, context) => {
      const updatedProfile = response?.data;

      if (updatedProfile) {
        updateUser({
          ...currentUser,
          ...updatedProfile,
        });

        queryClient.setQueryData(queryKeys.users.me, (oldData) => ({
          ...oldData,
          data: {
            ...oldData?.data,
            ...updatedProfile,
          },
        }));
      }

      queryClient.invalidateQueries({
        queryKey: queryKeys.users.me,
      });

      options.onSuccess?.(response, variables, context);
    },
  });
}
