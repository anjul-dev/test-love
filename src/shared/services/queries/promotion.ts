import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { PromotionFilterType } from "@/types/promotion";

const PromotionListQueryConfig = (params: PromotionFilterType) => ({
  queryKey: ["promotions", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.promotion.list, {
      params,
    });
    return response.data;
  },
});

const PromotionDetailsQueryConfig = (promotionId: string | undefined) => ({
  queryKey: ["promotionDetails", promotionId],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.promotion.details, {
      params: { promotionId },
    });
    return response.data;
  },
  enabled: Boolean(promotionId),
  refetchOnMount: true,
});

export { PromotionListQueryConfig, PromotionDetailsQueryConfig };
