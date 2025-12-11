import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { decrypt } from "@/shared/lib/cookieManager";

const DealerListQueryConfig = (params: FilterType) => ({
  queryKey: ["dealers", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.dealer.list, {
      params,
    });
    return JSON.parse(decrypt(response.data));
  },
});

const DealerDetailsQueryConfig = (dealerId: string | undefined) => ({
  queryKey: ["dealerDetails", dealerId],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.dealer.details, {
      params: { dealerId },
    });
    console.log("response data" + decrypt(response.data));
    return JSON.parse(decrypt(response.data));
  },
  enabled: Boolean(dealerId),
});

const RegionsQueryConfig = {
  queryKey: ["regions"],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.dealer.region);
    return response.data;
  },
};

const StateQueryConfig = {
  queryKey: ["states"],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.dealer.state);
    return response.data;
  },
};

const TerritoryInchargeQueryConfig = (areaOffice: string) => ({
  queryKey: ["territoryInCharge", areaOffice],
  queryFn: async () => {
    const response = await axiosInstance.get(
      endPoints.common.territoryIncharge,
      { params: { areaOffice } },
    );
    return response.data;
  },
  enabled: Boolean(areaOffice),
});

const DealerListExportQueryConfig = (params?: CSVFilterType) => ({
  queryKey: ["dealerListExport", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.dealer.export, {
      params
    });
    return response.data;
  },
});

const DealerTransactionListQueryConfig = (params: FilterType) => ({
  queryKey: ["dealerTransactionList", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.dealer.transactionList, {
      params
    });
    return response.data;
  },
});

export {
  DealerListQueryConfig,
  DealerDetailsQueryConfig,
  RegionsQueryConfig,
  StateQueryConfig,
  TerritoryInchargeQueryConfig,
  DealerListExportQueryConfig,
  DealerTransactionListQueryConfig
};
