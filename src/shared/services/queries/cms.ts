import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { CmsFilterType } from "@/types/cms";

const CmsListQueryConfig = (params: CmsFilterType) => ({
  queryKey: ["cms", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.cms.list, {
      params,
    });
    return response.data;
  },
  enabled: Boolean(params.type),
});

export { CmsListQueryConfig };
