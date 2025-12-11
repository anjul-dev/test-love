import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { encrypt } from "@/shared/lib/cookieManager";

const UpdateCustomerStatusMutationConfig = {
  mutationKey: ["updateCustomerStatus"],
  mutationFn: async (data: UpdateCustomerStatusType) => {
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axiosInstance.put(endPoints.customer.updateStatus, {
      data: encryptedData,
    });
    return response;
  },
};

export { UpdateCustomerStatusMutationConfig };
