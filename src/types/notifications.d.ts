import { NotificationSchemaUser } from "@/shared/lib/formSchemas/notificationuser";

type NotificationsType = {
  _id: string;
  subject: string;
  userType: number[];
  status: string;
  createdAt: string; // ISO date string
};

type NotificationDetailType = {
  id: number;
  subject: string;
  userType: number[];
  createdAt: string;
};

type DeleteNotificationType = {
  notificationId: string;
};
type NotificationFilterType = FilterType & {
  userType?: number | string;
};

type NotificationFormValuesType = z.infer<typeof NotificationSchema>;

type NotificationFormValuesUserType = z.infer<typeof NotificationSchemaUser>;

type NotificationFilterOptionsType = FilterOptionsType & {
  userType?: string;
};

type SendNotificationUserType = {
  subject: string;
  description: string;
  userType: number;
  userId: string;
};
