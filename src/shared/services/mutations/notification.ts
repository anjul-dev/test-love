import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";

const AddNotificationMutationConfig = {
  mutationKey: ["addNotification"],
  mutationFn: async (data: NotificationFormValuesType) => {
    const response = await axiosInstance.post(endPoints.notification.add, data);
    return response;
  },
};

const DeleteNotificationMutationConfig = {
  mutationKey: ["deleteNotification"],
  mutationFn: async (data: DeleteNotificationType) => {
    const response = await axiosInstance.put(
      endPoints.notification.delete,
      data,
    );
    return response;
  },
};

const SendNotificationUserMutationConfig = {
  mutationKey: ["sendNotificationUser"],
  mutationFn: async (data: SendNotificationUserType) => {
    const response = await axiosInstance.post(
      endPoints.notification.sendNotificationUser,
      data,
    );
    return response;
  },
};

export {
  AddNotificationMutationConfig,
  DeleteNotificationMutationConfig,
  SendNotificationUserMutationConfig,
};
