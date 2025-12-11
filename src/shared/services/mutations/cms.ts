import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { CmsFormValuesType } from "@/types/cms";

const AddOrUpdateCmsMutationConfig = {
  mutationKey: ["addOrUpdateCms"],
  mutationFn: async (data: CmsFormValuesType) => {
    const response = await (data.cmsId
      ? axiosInstance.put(endPoints.cms.update, data)
      : axiosInstance.post(endPoints.cms.add, data));
    return response;
  },
};

export { AddOrUpdateCmsMutationConfig };
