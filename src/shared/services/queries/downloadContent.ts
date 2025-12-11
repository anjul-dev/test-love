import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { DownloadContentFilterType } from "@/types/downloadContent";

const DownloadContentListQueryConfig = (params: DownloadContentFilterType) => ({
  queryKey: ["downloadContents", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.downloadContent.list, {
      params,
    });
    return response.data;
  },
});

/**
 * Retrieves download content details using HTTP GET request.
 * @example
 * const result = functionName('sampleContentId')
 * // returns response data object
 * @param {string | undefined} downloadContentId - ID of the content to be downloaded. If undefined, the query will be disabled.
 * @returns {object} Object containing key, fetch function, enable status, and refetch configuration.
 * @description
 *   - The function utilizes axiosInstance for making HTTP requests.
 *   - It constructs a queryKey which helps in identifying cached responses.
 *   - If downloadContentId is undefined, the query will be disabled by setting enabled to false.
 */
const DownloadContentDetailsQueryConfig = (
  downloadContentId: string | undefined,
) => ({
  queryKey: ["downloadContentDetails", downloadContentId],
  queryFn: async () => {
    const response = await axiosInstance.get(
      endPoints.downloadContent.details,
      {
        params: { downloadContentId },
      },
    );
    return response.data;
  },
  enabled: Boolean(downloadContentId),
  refetchOnMount: true,
});

export { DownloadContentListQueryConfig, DownloadContentDetailsQueryConfig };
