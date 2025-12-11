import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";

const BannerListQueryConfig = (params: Filter) => ({
  queryKey: ["banners", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.banner.list, {
      params,
    });
    return response.data;
  },
});

const BannerDetailsQueryConfig = (bannerId: string | undefined) => ({
  queryKey: ["bannerDetails", bannerId],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.banner.details, {
      params: { bannerId },
    });
    return response.data;
  },
  enabled: Boolean(bannerId),
});

export { BannerListQueryConfig, BannerDetailsQueryConfig };
