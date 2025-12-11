import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import {
  ProductFormValuesType,
  UpdateProductStatusType,
} from "@/types/product";

const AddProductMutationConfig = {
  mutationKey: ["addProduct"],
  mutationFn: async (data: ProductFormValuesType) => {
    const response = await axiosInstance.post(endPoints.product.add, data);
    return response;
  },
};

const UpdateProductMutationConfig = {
  mutationKey: ["updateProduct"],
  mutationFn: async (data: ProductFormValuesType) => {
    const response = await axiosInstance.put(endPoints.product.update, data);
    return response;
  },
};

const UpdateProductStatusMutationConfig = {
  mutationKey: ["updateProductStatus"],
  mutationFn: async (data: UpdateProductStatusType) => {
    const response = await axiosInstance.put(
      endPoints.product.updateStatus,
      data,
    );
    return response;
  },
};

const AddProductToMostSellingMutationConfig = {
  mutationKey: ["mostSellingProduct"],
  mutationFn: async (data: UpdateProductStatusType) => {
    const response = await axiosInstance.put(
      endPoints.product.mostSelling,
      data,
    );
    return response;
  },
};

const AddProductToTrendingMutationConfig = {
  mutationKey: ["trendingProduct"],
  mutationFn: async (data: UpdateProductStatusType) => {
    const response = await axiosInstance.put(endPoints.product.trending, data);
    return response;
  },
};

const AddProductToMayLikeMutationConfig = {
  mutationKey: ["mayLikeProduct"],
  mutationFn: async (data: UpdateProductStatusType) => {
    const response = await axiosInstance.put(
      endPoints.product.mayAlsoLike,
      data,
    );
    return response;
  },
};

const AddProductToNewArrivalMutationConfig = {
  mutationKey: ["newArrivalProduct"],
  mutationFn: async (data: UpdateProductStatusType) => {
    const response = await axiosInstance.put(
      endPoints.product.newArrival,
      data,
    );
    return response;
  },
};

export {
  UpdateProductStatusMutationConfig,
  AddProductToMostSellingMutationConfig,
  AddProductToTrendingMutationConfig,
  AddProductToMayLikeMutationConfig,
  AddProductToNewArrivalMutationConfig,
  AddProductMutationConfig,
  UpdateProductMutationConfig,
};
