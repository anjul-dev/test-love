import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";

/**
 * Creates a query configuration object for fetching regional managers data.
 * @example
 * createRegionalManagerQuery("North")
 * Returns an object with queryKey and queryFn to fetch managers for the North region.
 * @param {string} region - The region for which to fetch the managers.
 * @returns {object} A query configuration object containing `queryKey`, `queryFn`, and `enabled`.
 * @description
 *   - The `queryKey` uses the `region` to uniquely identify the query.
 *   - `queryFn` makes an async API call to fetch data for the specified region.
 *   - The query is enabled based on the truthiness of the `region`.
 */
const RegionalManagerListQueryConfig = (region: string) => ({
  queryKey: ["regionalManagers", region],
  queryFn: async () => {
    const response = await axiosInstance.get(
      endPoints.common.regionalManagers,
      {
        params: { region },
      },
    );
    return response.data;
  },
  enabled: Boolean(region),
});

const AreaManagerListQueryConfig = (areaOffice: string) => ({
  queryKey: ["areaManagers", areaOffice],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.common.areaManagers, {
      params: { areaOffice },
    });
    return response.data;
  },
  enabled: Boolean(areaOffice),
});
export { RegionalManagerListQueryConfig, AreaManagerListQueryConfig };
