import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Avatar as UserAvatar } from "@/shared/lib/images";
import { ROUTES } from "@/shared/lib/routesConstants";
import { Link, useParams } from "react-router-dom";
import { DealerDetailsQueryConfig } from "@/shared/services/queries/dealer";
import { Card, CardContent } from "@/shared/components/UI/Card";

import {
  capitalizeWords,
  formatDate,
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
import { DealerType } from "@/types/dealer";
import { showErrorToast } from "@/shared/lib/showToast";

/**
 * Renders the dealer details page with information retrieved using the dealer ID.
 * @example
 * DealerDetails()
 * <breadcrumb and card components with dealer information>
 * @param {Object} props - Contains properties passed to the component.
 * @param {Object} props.location - React Router location object which contains URL information.
 * @returns {JSX.Element} Returns the JSX code for rendering dealer details.
 * @description
 *   - Utilizes React Router's `useParams` hook to extract the dealer ID from URL parameters.
 *   - Uses the `useQuery` hook from `react-query` to fetch dealer data based on the ID.
 *   - Displays error toast using `showErrorToast` if there's a query error.
 *   - Provides dealer details such as name, dealer code, contact information, service days, etc.
 */
const DealerDetails = () => {
  const { id, schemeName, areaOffice, schemeId } = useParams<{
    id: string;
    schemeName: string;
    areaOffice: string;
    schemeId: string;
  }>();
  const { error, data } = useQuery<DealerType>(DealerDetailsQueryConfig(id));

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
              <Link to={-1}>Dealers</Link>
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
        <h2 className="text-lg font-semibold mb-8">Dealer Details</h2>

        <Card className="grid grid-cols-[1fr,auto] pr-6 py-6">
          <div>
            <CardContent className="p-6 pt-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">Name :</span>

                <span className="line-clamp-2 max-w-full overflow-hidden">
                  {capitalizeWords(data?.name)}
                </span>
              </div>
              <div className="col-span-1 ">
                <span className="font-medium w-48 shrink-0 block">
                  Dealership Name :
                </span>
                <span className="line-clamp-2 max-w-full overflow-hidden">
                  {data?.dealershipName || "N/A"}
                </span>
              </div>
            </CardContent>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1 ">
                <span className="font-medium w-48 shrink-0 block">
                  Dealer Code :
                </span>
                <span className="line-clamp-2 max-w-full overflow-hidden">
                  {data?.dealerCode || "N/A"}
                </span>
              </div>
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Mob No. :
                </span>
                <span>{formatToPlainIndianMobile(data?.mobileNumber)}</span>
              </div>
            </CardContent>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">Email :</span>
                {data?.email}
              </div>
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0  block">
                  GST Number :
                </span>
                <span className="overflow-hidden  break-words">
                  {data?.gstNumber ? data.gstNumber : "N/A"}
                </span>
              </div>
            </CardContent>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Added On Date :
                </span>
                <span>{data?.createdAt ? formatDate(data.createdAt) : ""}</span>
              </div>
              <div className="col-span-1">
                <span className="font-medium w-48 block shrink-0">
                  Service Days : &nbsp;
                </span>
                {data?.serviceDays?.length
                  ? data.serviceDays.join(", ")
                  : "N/A"}
              </div>
            </CardContent>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Service Hours :
                </span>
                <span>
                  {data?.serviceHours?.from && data?.serviceHours?.to
                    ? `${data.serviceHours.from} -
                    ${data.serviceHours.to}`
                    : "N/A"}
                </span>
              </div>
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Region :
                </span>
                {capitalizeWords(data?.region)}
              </div>
            </CardContent>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Regional Manager :
                </span>
                {capitalizeWords(data?.regionalManager?.name)}
              </div>
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Area Office :
                </span>
                {capitalizeWords(data?.areaOffice)}
              </div>
            </CardContent>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Area Manager :
                </span>
                {capitalizeWords(data?.areaManager?.name)}
              </div>
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Territory In-Charge Sales:
                </span>
                {capitalizeWords(data?.territoryInChargeSales?.name)}
              </div>
            </CardContent>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Territory In-Charge Services:
                </span>
                {capitalizeWords(data?.territoryInChargeService?.name)}
              </div>
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">State :</span>
                <span>{data?.state}</span>
              </div>
            </CardContent>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  City / Village :
                </span>
                <span>{data?.city}</span>
              </div>
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Pincode :
                </span>
                <span className="line-clamp-2 max-w-full overflow-hidden">
                  {data?.pincode ? data.pincode : "N/A"}
                </span>
              </div>
            </CardContent>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Address 1 :
                </span>
                {data?.address1}
              </div>
              <div className="col-span-1 ">
                <span className="font-medium w-48 shrink-0 block">
                  Address 2 :
                </span>
                <span>{data?.address2 ? data?.address2 : "N/A"}</span>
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

export default DealerDetails;
