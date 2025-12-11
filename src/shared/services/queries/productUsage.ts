import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { ProductUsageFilterType } from "@/types/productUsage";

const ProductUsageListQueryConfig = (params: ProductUsageFilterType) => ({
  queryKey: ["productUsages", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.productUsage.list, {
      params,
    });
    return response.data;
  },
});

/**
 * Generates a query object for fetching product usage details.
 * @example
 * queryProductUsageDetails('12345')
 * {
 *   queryKey: ["productUsageDetails", "12345"],
 *   queryFn: asyncFunction,
 *   enabled: true
 * }
 * @param {string | undefined} productUsageId - The unique identifier of the product usage details to be fetched.
 * @returns {object} An object containing the query key, query function, and enabled status.
 * @description
 *   - Utilizes axiosInstance to make a GET request to fetch data.
 *   - The 'enabled' property is true only if 'productUsageId' is provided.
 */
const ProductUsageDetailsQueryConfig = (
  productUsageId: string | undefined,
) => ({
  queryKey: ["productUsageDetails", productUsageId],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.productUsage.details, {
      params: { productUsageId },
    });
    return response.data;
  },
  enabled: Boolean(productUsageId),
});

export { ProductUsageListQueryConfig, ProductUsageDetailsQueryConfig };
