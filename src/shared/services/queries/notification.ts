import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";

const NotificationListQueryConfig = (params: Filter) => ({
  queryKey: ["notifications", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.notification.list, {
      params,
    });
    return response.data;
  },
});

/**
 * Fetches notification details based on the notification ID
 * @example
 * notificationDetails('abc123')
 * { id: 'abc123', title: 'Notification Title', ... }
 * @param {string | undefined} notificationId - The ID of the notification to fetch details for.
 * @returns {object} An object containing queryKey, queryFn, and enabled status.
 * @description
 *   - Utilizes Axios to perform a GET request to fetch notification details.
 *   - Query is only enabled if notificationId is provided.
 */
const NotificationDetailsQueryConfig = (
  notificationId: string | undefined,
) => ({
  queryKey: ["notificationDetails", notificationId],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.notification.details, {
      params: { notificationId },
    });
    return response.data;
  },
  enabled: Boolean(notificationId),
});

export { NotificationListQueryConfig, NotificationDetailsQueryConfig };
