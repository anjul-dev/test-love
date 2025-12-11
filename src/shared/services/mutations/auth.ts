import {
  ForgotPasswordFormValuesType,
  LoginFormValuesType,
  ResetPasswordFormValuesType,
} from "@/types/auth";
import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { decrypt, encrypt } from "@/shared/lib/cookieManager";

const LoginMutationConfig = {
  mutationKey: ["login"],
  mutationFn: async (data: LoginFormValuesType) => {
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axiosInstance.post(endPoints.auth.login, {
      data: encryptedData,
    });
    const decryptedResponse = decrypt(response.data.encryptedRes);
    return { ...response, data: JSON.parse(decryptedResponse) };
  },
};

const ForgotPasswordMutationConfig = {
  mutationKey: ["forgotPassword"],
  mutationFn: async (data: ForgotPasswordFormValuesType) => {
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axiosInstance.post(endPoints.auth.forgetPassword, {
      data: encryptedData,
    });
    return response;
  },
};

const ResetPasswordMutationConfig = {
  mutationKey: ["resetPassword"],
  mutationFn: async (data: ResetPasswordFormValuesType) => {
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axiosInstance.put(endPoints.auth.resetPassword, {
      data: encryptedData,
    });
    return response;
  },
};

const LogoutMutationConfig = {
  mutationKey: ["logout"],
  mutationFn: async () => {
    const response = await axiosInstance.put(endPoints.auth.logout, null);
    return response;
  },
};

export {
  LoginMutationConfig,
  ForgotPasswordMutationConfig,
  ResetPasswordMutationConfig,
  LogoutMutationConfig,
};
