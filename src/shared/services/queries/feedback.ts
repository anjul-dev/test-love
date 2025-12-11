import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { decrypt } from "@/shared/lib/cookieManager";

const FeedbacksListQueryConfig = (params: FilterType) => ({
  queryKey: ["feedbacks", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.feedback.list, {
      params,
    });
    return JSON.parse(decrypt(response.data));
  },
});

export { FeedbacksListQueryConfig };
