import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { encrypt } from "@/shared/lib/cookieManager";
import { DealerFormValuesType, UpdateDealerStatusType } from "@/types/dealer";

const AddDealerMutationConfig = {
  mutationKey: ["addDealer"],
  mutationFn: async (data: DealerFormValuesType) => {
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axiosInstance.post(endPoints.dealer.add, {
      data: encryptedData,
    });
    return response;
  },
};

const UpdateDealerMutationConfig = {
  mutationKey: ["updateDealer"],
  mutationFn: async (data: any) => {
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axiosInstance.put(endPoints.dealer.update, {
      data: encryptedData,
    });
    return response;
  },
};

const UpdateDealerStatusMutationConfig = {
  mutationKey: ["updateDealerStatus"],
  mutationFn: async (data: UpdateDealerStatusType) => {
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axiosInstance.put(endPoints.dealer.updateStatus, {
      data: encryptedData,
    });
    return response;
  },
};

export {
  AddDealerMutationConfig,
  UpdateDealerMutationConfig,
  UpdateDealerStatusMutationConfig,
};
