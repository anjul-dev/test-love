import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { decrypt } from "@/shared/lib/cookieManager";

const CustomerListQueryConfig = (params: FilterType) => ({
  queryKey: ["customers", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.customer.list, {
      params,
    });
    return JSON.parse(decrypt(response.data));
  },
});

const CustomerDetailsQueryConfig = (customerId: string | undefined) => ({
  queryKey: ["customerDetails", customerId],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.customer.details, {
      params: { customerId },
    });
    return JSON.parse(decrypt(response.data));
  },
  enabled: Boolean(customerId),
});

const CustomerListExportQueryConfig = (params?: CSVFilterType) => ({
  queryKey: ["customerListExport", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.customer.export, {
      params
    });
    return response.data;
  },
});

export { CustomerListQueryConfig, CustomerDetailsQueryConfig, CustomerListExportQueryConfig };
