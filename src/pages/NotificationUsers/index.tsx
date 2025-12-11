import { useState } from "react";
import SingleUserNotification from "./SingleUserNotification";
import UserTypeNotification from "./UserTypeNotification";
import {
  notificationUserType,
  notificationUserNumberToName,
} from "@/shared/lib/constants";
import { Checkbox } from "@/shared/components/UI/Checkbox";

const tabs = [
  // { key: notificationUserNumberToName[2], label: "All user" },
  { key: notificationUserNumberToName[1], label: "Single user" },
];

const NotificationUser = () => {
  const [activeTab, setActiveTab] = useState(tabs[0]);

  return (
    <div>
      <h1 className="text-lg font-bold mb-6 text-gray-800">
        Notification Management
      </h1>
      <label
        htmlFor="description"
        className="block text-sm font-medium w-full bg-white px-6 py-4"
      >
        Send Notification <span className="text-admin-primary">*</span>
      </label>
      <div className="flex gap-6 bg-white px-6 rounded-md">
        {tabs.map(({ key, label }) => (
          <>
            <label
              key={`user type ${key}`}
              className="flex items-center select-none cursor-pointer gap-2"
            >
              <Checkbox
                checked={activeTab.key === key}
                onCheckedChange={() => setActiveTab({ key, label })}
              />
              {label}
            </label>
          </>
        ))}
      </div>
      <div>
        {notificationUserType[activeTab.key] ===
        notificationUserType["singleUserNotification"] ? (
          <SingleUserNotification />
        ) : (
          <UserTypeNotification />
        )}
      </div>
    </div>
  );
};

export default NotificationUser;
