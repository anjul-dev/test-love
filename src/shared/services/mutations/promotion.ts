import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import {
  PromotionFormValuesType,
  UpdatePromotionStatusType,
} from "@/types/promotion";

const AddPromotionMutationConfig = {
  mutationKey: ["addPromotion"],
  mutationFn: async (data: PromotionFormValuesType) => {
    const response = await axiosInstance.post(endPoints.promotion.add, data);
    return response;
  },
};

const UpdatePromotionMutationConfig = {
  mutationKey: ["updatePromotion"],
  mutationFn: async (data: any) => {
    const response = await axiosInstance.put(endPoints.promotion.update, data);
    return response;
  },
};

const UpdatePromotionStatusMutationConfig = {
  mutationKey: ["updatePromotionStatus"],
  mutationFn: async (data: UpdatePromotionStatusType) => {
    const response = await axiosInstance.put(
      endPoints.promotion.updateStatus,
      data,
    );
    return response;
  },
};

export {
  AddPromotionMutationConfig,
  UpdatePromotionMutationConfig,
  UpdatePromotionStatusMutationConfig,
};
