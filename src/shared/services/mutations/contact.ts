import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { UpdateContactInfoType } from "@/types/contact";

const UpdateContactInfoMutationConfig = {
  mutationKey: ["UpdateContactInfo"],
  mutationFn: async (data: UpdateContactInfoType) => {
    const response = await axiosInstance.put(
      endPoints.common.updateContactInfo,
      data,
    );
    return response;
  },
};

export { UpdateContactInfoMutationConfig };
