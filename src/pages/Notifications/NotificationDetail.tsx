import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ROUTES } from "@/shared/lib/routesConstants";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import { notificationUserTypesNumberToName } from "@/shared/lib/constants";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { showErrorToast } from "@/shared/lib/showToast";
import { NotificationDetailsQueryConfig } from "@/shared/services/queries/notification";

/**
 * Displays detailed information about a specific notification.
 * @example
 * NotificationDetailPage()
 * Renders a page displaying the notification details including subject, region, area, user type, and description.
 * @param {string} {id} - Unique identifier for the Notification used to fetch details.
 * @returns {JSX.Element} A JSX element representing the notification details page.
 * @description
 *   - Utilizes useQuery to fetch notification data based on the ID.
 *   - Displays error messages using a toast in case of query errors.
 *   - Renders breadcrumb navigation to allow navigation back to Notification Management.
 */
const NotificationDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { error, data } = useQuery(NotificationDetailsQueryConfig(id));

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.NOTIFICATIONS_MANAGEMENT}${location.search}`}>
                Notification Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Notification Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="bg-white rounded-md p-6 gap-6">
        <div className=" lg:col-span-2">
          <h2 className="text-lg font-semibold mb-6">Notification Details</h2>
          <div className="grid grid-cols-1 gap-x-8 gap-y-6">
            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="title" className="font-medium ">
                    Subject
                  </label>
                  <h2>{data?.subject}</h2>
                </div>
              </div>
              <div className="space-y-2">
                <label className="block  font-medium">Region</label>
                <div className="flex gap-6">
                  <label className="flex items-center select-none gap-2">
                    {data?.region}
                  </label>
                </div>
              </div>
              <div className="space-y-2">
                <label className="block  font-medium">Area</label>
                <div className="flex gap-6">
                  <label className="flex items-center select-none gap-2">
                    {data?.area}
                  </label>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="userType" className="block  font-medium">
                User Type
              </label>
              <div className="flex gap-6">
                {data?.userType?.map((value: number) => (
                  <label
                    key={`user type ${value}`}
                    className="flex items-center select-none gap-2"
                  >
                    <Checkbox checked disabled />
                    {notificationUserTypesNumberToName[value]}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-base font-medium mb-3">Description</h3>
              <div
                className="bg-gray-100 rounded-md p-4 h-64 overflow-auto whitespace-pre-wrap break-words  font-mono border rendered-html"
                dangerouslySetInnerHTML={{ __html: data?.description || "" }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotificationDetails;
