import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { decrypt } from "@/shared/lib/cookieManager";

const SchemeListQueryConfig = (params: FilterType) => ({
  queryKey: ["schemeList", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.scheme.getSchemeList, {
      params,
    });
    return response.data;
  },
});

const GetSchemeQueryConfig = (schemeId: string) => ({
  queryKey: ["getScheme", schemeId],
  queryFn: async () => {
    const response = await axiosInstance.get(
      `${endPoints.scheme.getScheme}?schemeId=${schemeId}`,
    );
    return response.data;
  },
});

const AreaOfficeRewardQueryConfig = (search: string, schemeId: string) => ({
  queryKey: ["areaOfficeReward", search, schemeId],
  queryFn: async () => {
    const response = await axiosInstance.get(
      `${endPoints.scheme.getAreaOfficeReward}?schemeId=${schemeId}&search=${search}`,
    );
    return response.data;
  },
});

const RewardListByAreaOfficeQueryConfig = (
  params: FilterType,
  areaOffice: string,
  schemeId: string,
) => ({
  queryKey: ["rewardListByAreaOffice", params, areaOffice, schemeId],
  queryFn: async () => {
    const response = await axiosInstance.get(
      `${endPoints.scheme.getRewardListByAreaOffice}?areaOffice=${areaOffice}&schemeId=${schemeId}`,
      {
        params,
      },
    );
    return JSON.parse(decrypt(response.data));
  },
});

const RewardCountByAreaOfficeQueryConfig = (
  areaOffice: string,
  schemeId: string,
) => ({
  queryKey: ["rewardCountByAreaOffice", areaOffice, schemeId],
  queryFn: async () => {
    const response = await axiosInstance.get(
      `${endPoints.scheme.getRewardCountByAreaOffice}?areaOffice=${areaOffice}&schemeId=${schemeId}`,
    );
    return response.data;
  },
});

const DealerCodeStatsQueryConfig = (
  params: FilterType,
  areaOffice: string,
  schemeId: string,
) => ({
  queryKey: ["dealerCodeStats", params, areaOffice, schemeId],
  queryFn: async () => {
    const response = await axiosInstance.get(
      `${endPoints.scheme.getDealerCodeStats}?areaOffice=${areaOffice}&schemeId=${schemeId}`,
      {
        params,
      },
    );
    return response.data;
  },
});

const CustomerMatrixxportQueryConfig = (params: CSVFilterType, areaOffice: string, schemeId: string) => ({
  queryKey: ["customerMatrixExport", params, areaOffice, schemeId],
  queryFn: async () => {
    const response = await axiosInstance.get(`${endPoints.scheme.export}?areaOffice=${areaOffice}&schemeId=${schemeId}`, {
      params
    });
    return response.data;
  },
});

export {
  SchemeListQueryConfig,
  AreaOfficeRewardQueryConfig,
  RewardListByAreaOfficeQueryConfig,
  RewardCountByAreaOfficeQueryConfig,
  DealerCodeStatsQueryConfig,
  GetSchemeQueryConfig,
  CustomerMatrixxportQueryConfig
};
