import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import {
  ProductUsageFormValuesType,
  UpdateProductUsageStatusType,
} from "@/types/productUsage";

const AddProductUsageMutationConfig = {
  mutationKey: ["addProductUsage"],
  mutationFn: async (data: ProductUsageFormValuesType) => {
    const response = await axiosInstance.post(endPoints.productUsage.add, data);
    return response;
  },
};

const UpdateProductUsageMutationConfig = {
  mutationKey: ["updateProductUsage"],
  mutationFn: async (data: any) => {
    const response = await axiosInstance.put(
      endPoints.productUsage.update,
      data,
    );
    return response;
  },
};

const UpdateProductUsageStatusMutationConfig = {
  mutationKey: ["updateProductUsageStatus"],
  mutationFn: async (data: UpdateProductUsageStatusType) => {
    const response = await axiosInstance.put(
      endPoints.productUsage.updateStatus,
      data,
    );
    return response;
  },
};

export {
  AddProductUsageMutationConfig,
  UpdateProductUsageMutationConfig,
  UpdateProductUsageStatusMutationConfig,
};
