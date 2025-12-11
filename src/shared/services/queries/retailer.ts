import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { decrypt } from "@/shared/lib/cookieManager";

const RetailerListQueryConfig = (params: FilterType) => ({
  queryKey: ["retailers", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.retailer.list, {
      params,
    });
    return JSON.parse(decrypt(response.data));
  },
});

/**
 * Generates query configuration for fetching retailer pending approvals.
 * @example
 * generateQueryConfig(filterObject)
 * {
 *   queryKey: ["retailersPendingApprovals", filterObject],
 *   queryFn: () => Promise
 * }
 * @param {Filter} params - Filter object used to refine the API request.
 * @returns {Object} Configuration object for querying pending approvals.
 * @description
 *   - Utilizes axiosInstance for HTTP requests.
 *   - Employs async/await for handling asynchronous API calls.
 *   - Integrates endPoints.retailer.pendingApprovalStatus for endpoint URL.
 *   - Extracts response data directly from the axios response object.
 */
const RetailerPendingApprovalsListQueryConfig = (params: FilterType) => ({
  queryKey: ["retailersPendingApprovals", params],
  queryFn: async () => {
    const response = await axiosInstance.get(
      endPoints.retailer.pendingApprovalStatus,
      {
        params,
      },
    );
    return JSON.parse(decrypt(response.data));
  },
});
const RetailerDetailsQueryConfig = (retailerId: string | undefined) => ({
  queryKey: ["retailerDetails", retailerId],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.retailer.details, {
      params: { retailerId },
    });
    return JSON.parse(decrypt(response.data));
  },
  enabled: Boolean(retailerId),
});

const RetaileListExportQueryConfig = (params?: CSVFilterType) => ({
  queryKey: ["retailerListExport", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.retailer.export, {
      params
    });
    return response.data;
  },
});

export {
  RetailerListQueryConfig,
  RetailerDetailsQueryConfig,
  RetailerPendingApprovalsListQueryConfig,
  RetaileListExportQueryConfig,
};
