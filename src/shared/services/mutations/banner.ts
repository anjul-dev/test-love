import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { BannerFormValues, UpdateBannerStatus } from "@/types/banner";

const AddBannerMutationConfig = {
  mutationKey: ["addBanner"],
  mutationFn: async (data: BannerFormValues) => {
    const response = await axiosInstance.post(endPoints.banner.add, data);
    return response;
  },
};

const UpdateBannerMutationConfig = {
  mutationKey: ["updateBanner"],
  mutationFn: async (data: any) => {
    const response = await axiosInstance.put(endPoints.banner.update, data);
    return response;
  },
};

const UpdateBannerStatusMutationConfig = {
  mutationKey: ["updateProductStatus"],
  mutationFn: async (data: UpdateBannerStatus) => {
    const response = await axiosInstance.put(
      endPoints.banner.updateStatus,
      data,
    );
    return response;
  },
};

export {
  AddBannerMutationConfig,
  UpdateBannerMutationConfig,
  UpdateBannerStatusMutationConfig,
};
