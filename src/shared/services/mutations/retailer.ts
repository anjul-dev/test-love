import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { encrypt } from "@/shared/lib/cookieManager";

const UpdateRetailerStatusMutationConfig = {
  mutationKey: ["updateRetailerStatus"],
  mutationFn: async (data: UpdateRetailerStatusType) => {
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axiosInstance.put(endPoints.retailer.updateStatus, {
      data: encryptedData,
    });
    return response;
  },
};

const UpdateRetailerApprovalStatusMutationConfig = {
  mutationKey: ["updateRetailerApprovalStatus"],
  mutationFn: async (data: UpdateRetailerStatusType) => {
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axiosInstance.put(
      endPoints.retailer.updateApprovalStatus,
      { data: encryptedData },
    );
    return response;
  },
};
export {
  UpdateRetailerApprovalStatusMutationConfig,
  UpdateRetailerStatusMutationConfig,
};
