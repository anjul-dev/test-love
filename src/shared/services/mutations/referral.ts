import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";

const UpdateReferralPointsMutationConfig = {
  mutationKey: ["updateEmployee"],
  mutationFn: async (data: any) => {
    const response = await axiosInstance.put(endPoints.refferal.updateReferralPoints, 
    data,
    );
    return response;
  },
};

const UpdateLoyaltyPointConversionMutationConfig = {
  mutationKey: ["updateLoyaltyPointConversion"],
  mutationFn: async (data: any) => {
    const response = await axiosInstance.put(endPoints.refferal.updateLoyaltyPointConversion, data);
    return response;
  },
};

const UpdateCategoryLoyaltyPointMutationConfig = {
  mutationKey: ["updateCategoryLoyaltyPoint"],
  mutationFn: async (data: any) => {
    const response = await axiosInstance.put(endPoints.refferal.updateCategoryLoyaltyPoint, data);
    return response;
  },
};

export  {
    UpdateReferralPointsMutationConfig,
    UpdateLoyaltyPointConversionMutationConfig,
    UpdateCategoryLoyaltyPointMutationConfig,
}