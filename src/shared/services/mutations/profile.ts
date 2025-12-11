import {
  ChangePasswordFormValuesType,
  UpdateProfileFormValuesType,
} from "@/types/profile";
import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { encrypt } from "@/shared/lib/cookieManager";

const UpdateProfileMutationConfig = {
  mutationKey: ["updateProfile"],
  mutationFn: async (data: UpdateProfileFormValuesType) => {
    const response = await axiosInstance.put(
      endPoints.auth.updateProfile,
      data,
    );
    return response;
  },
};

const ChangePasswordMutationConfig = {
  mutationKey: ["changePassword"],
  mutationFn: async (data: ChangePasswordFormValuesType) => {
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axiosInstance.put(endPoints.auth.changePassword, {
      data: encryptedData,
    });
    return response;
  },
};

export { UpdateProfileMutationConfig, ChangePasswordMutationConfig };
