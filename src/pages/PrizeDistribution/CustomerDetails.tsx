import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Avatar as UserAvatar } from "@/shared/lib/images";
import { ROUTES } from "@/shared/lib/routesConstants";
import { Link, useParams } from "react-router-dom";
import { CustomerDetailsQueryConfig } from "@/shared/services/queries/customer";
import { Card, CardContent } from "@/shared/components/UI/Card";
import {
  capitalizeWords,
  formatDate,
  formatStringDate,
  formatToPlainIndianMobile,
} from "@/shared/lib/helperFunctions";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import { showErrorToast } from "@/shared/lib/showToast";

/**
 * Handles the display and management of customer details based on provided customer ID.
 * @example
 * customerDetails()
 * <JSX.Element> containing the customer details page layout and data.
 * @param {Object} - Consists of dynamically retrieved parameters and query data.
 * @returns {JSX.Element} A React component that renders the Customer Details page.
 * @description
 *   - Utilizes the `useParams` hook to extract customer ID from URL.
 *   - Fetches customer data using the `useQuery` hook with the CustomerDetailsQueryConfig.
 *   - Displays an error toast notification if the data fetching results in an error.
 *   - Formats and displays customer data such as name, date of birth, address, etc.
 */
const CustomerDetails = () => {
  const { id, schemeName, areaOffice, schemeId } = useParams<{
    id: string;
    schemeName: string;
    areaOffice: string;
    schemeId: string;
  }>();
  const { error, data } = useQuery<Customer>(CustomerDetailsQueryConfig(id));

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.PRIZE_DISTRIBUTION}${location.search}`}>
                Prize Distribution
              </Link>
            </BreadcrumbLink>
            <BreadcrumbSeparator />
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                to={`${ROUTES.PRIZE_DISTRIBUTION}/${schemeName}/${schemeId}`}
              >
                {schemeName}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                to={`${ROUTES.PRIZE_DISTRIBUTION}/${schemeName}/${schemeId}`}
              >
                {areaOffice}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={-1}>Customer</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              {data?.name}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="bg-white p-6 rounded-md shadow-sm">
        <h2 className="text-lg font-semibold mb-8">Customer Details</h2>

        <Card className="grid grid-cols-[1fr,auto] gap-8 pr-6 py-6">
          <div>
            <CardContent className="p-6 pt-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1">
                <span className="font-medium w-40 block">Name :</span>
                {capitalizeWords(data?.name)}
              </div>

              <div className="col-span-1">
                <span className="font-medium w-40 block">Added On Date :</span>
                <span>{data?.createdAt ? formatDate(data.createdAt) : ""}</span>
              </div>
            </CardContent>
            <CardContent className="grid grid-cols-2 gap-x-8">
              <div className="col-span-1">
                <span className="font-medium w-40 block">Mob No. :</span>
                <span>
                  {data?.mobileNumber
                    ? formatToPlainIndianMobile(data.mobileNumber)
                    : "-"}
                </span>
              </div>

              <div className="col-span-1">
                <span className="font-medium w-40 block">Email :</span>
                <span>{data?.email ? data.email : "N/A"}</span>
              </div>
            </CardContent>
            <CardContent className="grid grid-cols-2 gap-x-8">
              <div className="col-span-1">
                <span className="font-medium w-40 block">Date of Birth :</span>
                <span>{data?.dob ? formatStringDate(data.dob) : "N/A"}</span>
              </div>

              <div className="col-span-1">
                <span className="font-medium w-40 block">Gender :</span>
                <span>
                  {data?.gender ? capitalizeWords(data.gender) : "N/A"}
                </span>
              </div>
            </CardContent>
            <CardContent className="grid grid-cols-2 gap-x-8">
              <div className="col-span-1">
                <span className="font-medium w-40 block">Address :</span>
                <span>
                  {data?.address ? capitalizeWords(data.address) : "N/A"}
                </span>
              </div>
              <div className="col-span-1">
                <span className="font-medium w-40 block">City / Village :</span>
                <span>
                  {data?.city || data?.village
                    ? data?.city || data?.village
                    : "N/A"}
                </span>
              </div>
            </CardContent>
            <CardContent className="grid grid-cols-2 gap-x-8">
              <div className="col-span-1">
                <span className="font-medium w-40 block">State :</span>
                <span>{data?.state ? data.state : "N/A"}</span>
              </div>
            </CardContent>
          </div>
          <div className="rounded-md flex items-center justify-center  shadow-sm size-[241px] object-cover">
            <img
              src={data?.profileImage || UserAvatar}
              alt="User"
              className="size-full"
            />
          </div>
        </Card>
      </div>
    </>
  );
};

export default CustomerDetails;
