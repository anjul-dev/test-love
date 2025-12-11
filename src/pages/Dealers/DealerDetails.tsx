import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Avatar as UserAvatar } from "@/shared/lib/images";
import { ROUTES } from "@/shared/lib/routesConstants";
import { Link, useParams } from "react-router-dom";
import { DealerDetailsQueryConfig, DealerTransactionListQueryConfig } from "@/shared/services/queries/dealer";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/UI/Tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/UI/Table";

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
  const { id } = useParams<{ id: string }>();
  const { error, data } = useQuery<DealerType>(DealerDetailsQueryConfig(id));
  console.log("dealer details" + data);

  const {data: transactionData } = useQuery<DealerType>(DealerTransactionListQueryConfig({ page: 1, limit: 10}));
  console.log(transactionData)

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.DEALERS_MANAGEMENT}${location.search}`}>
                Dealers Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Dealer Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="bg-white p-6 rounded-md shadow-sm">
        <h2 className="text-lg font-semibold mb-8">Dealer Details</h2>
        <div className="flex gap-4 justify-between">
          <div className="rounded-md flex items-center justify-center  shadow-sm size-[241px] object-cover">
            <img
              src={data?.profileImage || UserAvatar}
              alt="User"
              className="size-full"
            />
          </div>
          <Card className="grid grid-cols-[1fr,auto] pr-6 py-6 p-6 w-full">
            <div>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">Name :</span>

                  <span className=" max-w-full overflow-hidden">
                    {capitalizeWords(data?.name)}
                  </span>
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">
                    Dealership Name :
                  </span>
                  <span className=" max-w-full overflow-hidden">
                    {data?.dealershipName || "N/A"}
                  </span>
                </div>
              </CardContent>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">
                    Dealer Code :
                  </span>
                  <span className=" max-w-full overflow-hidden">
                    {data?.dealerCode || "N/A"}
                  </span>
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">Mob No. :</span>
                  <span>{formatToPlainIndianMobile(data?.mobileNumber)}</span>
                </div>
              </CardContent>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">Email :</span>
                  {data?.email}
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0 ">
                    GST Number :
                  </span>
                  <span className="overflow-hidden  break-words">
                    {data?.gstNumber ? data.gstNumber : "N/A"}
                  </span>
                </div>
              </CardContent>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">
                    Added On Date :
                  </span>
                  <span>
                    {data?.createdAt ? formatDate(data.createdAt) : ""}
                  </span>
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">
                    Service Days : &nbsp;
                  </span>
                  {data?.serviceDays?.length
                    ? data.serviceDays.join(", ")
                    : "N/A"}
                </div>
              </CardContent>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">
                    Service Hours :
                  </span>
                  <span>
                    {data?.serviceHours?.from && data?.serviceHours?.to
                      ? `${data.serviceHours.from} -
                    ${data.serviceHours.to}`
                      : "N/A"}
                  </span>
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">Region :</span>
                  {capitalizeWords(data?.region)}
                </div>
              </CardContent>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">
                    Regional Manager :
                  </span>
                  {capitalizeWords(data?.regionalManager?.name)}
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">
                    Area Office :
                  </span>
                  {capitalizeWords(data?.areaOffice)}
                </div>
              </CardContent>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">
                    Area Manager :
                  </span>
                  {capitalizeWords(data?.areaManager?.name)}
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">
                    Territory In-Charge Sales:
                  </span>
                  {capitalizeWords(data?.territoryInChargeSales?.name)}
                </div>
              </CardContent>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">
                    Territory In-Charge Services:
                  </span>
                  {capitalizeWords(data?.territoryInChargeService?.name)}
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-48 shrink-0">State :</span>
                  <span>{data?.state}</span>
                </div>
              </CardContent>
              {/* <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1 grid grid-cols-2 ">
                <span className="font-medium w-48 shrink-0">
                  City / Village :
                </span>
                <span>{data?.city}</span>
              </div>
              <div className="col-span-1 grid grid-cols-2 ">
                <span className="font-medium w-48 shrink-0">
                  Pincode :
                </span>
                <span className=" max-w-full overflow-hidden">
                  {data?.pincode ? data.pincode : "N/A"}
                </span>
              </div>
            </CardContent>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1 grid grid-cols-2 ">
                <span className="font-medium w-48 shrink-0">
                  Address 1 :
                </span>
                {data?.address1}
              </div>
              <div className="col-span-1 grid grid-cols-2 ">
                <span className="font-medium w-48 shrink-0">
                  Address 2 :
                </span>
                <span>{data?.address2 ? data?.address2 : "N/A"}</span>
              </div>
            </CardContent> */}
            </div>
          </Card>
        </div>

        <Card className="grid grid-cols-[1fr,auto] pr-6 py-6 p-6 mt-6">
          <div>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1 grid grid-cols-2 ">
                <span className="font-medium w-48 shrink-0">Area Office :</span>
                {capitalizeWords(data?.areaOffice)}
              </div>
              <div className="col-span-1 grid grid-cols-2 ">
                <span className="font-medium w-48 shrink-0">Pincode :</span>
                <span className=" max-w-full overflow-hidden">
                  {data?.pincode ? data.pincode : "N/A"}
                </span>
              </div>
            </CardContent>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1 grid grid-cols-2 ">
                <span className="font-medium w-48 shrink-0">
                  Area Manager :
                </span>
                {capitalizeWords(data?.areaManager?.name)}
              </div>
              <div className="col-span-1 grid grid-cols-2 ">
                <span className="font-medium w-48 shrink-0">
                  City / Village :
                </span>
                <span>{data?.city}</span>
              </div>
            </CardContent>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1 grid grid-cols-2 ">
                <span className="font-medium w-48 shrink-0">Address 1 :</span>
                {data?.address1}
              </div>
              <div className="col-span-1 grid grid-cols-2 ">
                <span className="font-medium w-48 shrink-0">State :</span>
                <span>{data?.state}</span>
              </div>
            </CardContent>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1 grid grid-cols-2 ">
                <span className="font-medium w-48 shrink-0">Address 2 :</span>
                <span>{data?.address2 ? data?.address2 : "N/A"}</span>
              </div>
            </CardContent>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8 gap-y-4"></CardContent>
          </div>
        </Card>
        <div className="bg-white rounded-md mt-6">
          <Tabs defaultValue="reports" className="space-y-4">
            <TabsList className="bg-transparent border-b border-border w-full justify-start h-auto p-0 rounded-none">
              {/* <TabsTrigger
                value="dashboard"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3"
              >
                Customer
              </TabsTrigger>
              <TabsTrigger
                value="details"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3"
              >
                Service
              </TabsTrigger> */}
              <TabsTrigger
                value="reports"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3"
              >
                Loyality Points
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard" className="space-y-6">
              <>
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50 rounded-lg  hover:bg-gray-50">
                      <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                        Serial No.
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Name
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Email
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Phone Number
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Loyality Points
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    <TableRow className="hover:bg-gray-50">
                      <TableCell className="whitespace-nowrap">
                        {String(0 + 1).padStart(2, "0")}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">Rohit</TableCell>
                      <TableCell className="whitespace-nowrap">
                        rohit@yopmail.com
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        +919978699345
                      </TableCell>
                      <TableCell className="whitespace-nowrap">100</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </>
            </TabsContent>

            <TabsContent value="details" className="space-y-6">
              <>
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50 rounded-lg  hover:bg-gray-50">
                      <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                        Serial No.
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Service ID
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Customer Name
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Model Number
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Product Category
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Service Raised Date
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Status
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Service Completed date
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    <TableRow className="hover:bg-gray-50">
                      <TableCell className="whitespace-nowrap">
                        {String(0 + 1).padStart(2, "0")}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Link
                          to={{
                            pathname: `/dealers/service-details`,
                          }}
                          className="underline"
                        >
                          12345
                        </Link>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">Rohit</TableCell>
                      <TableCell className="whitespace-nowrap">
                        EU30is
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        Generator
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        21/08/2025
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        Completed
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        22/08/2025
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </>
            </TabsContent>

            <TabsContent value="reports" className="space-y-6">
              <div className="mt-6 border p-6 rounded-md mb-6">
                <h2 className="text-lg font-semibold mb-8">Loyality Points</h2>
                <div className="flex gap-4 justify-start">
                  <div className="bg-red-100 rounded-lg px-4 py-2 w-100 flex flex-col items-center justify-center shadow-sm">
                    <span className="text-gray-700 font-medium">
                      Total Loyality Points
                    </span>
                    <span className="text-3xl font-bold text-gray-900">
                      {data?.points}
                    </span>
                  </div>
                  <div className="bg-red-100 rounded-lg px-4 py-2 w-100 flex flex-col items-center justify-center shadow-sm">
                    <span className="text-gray-700 font-medium">
                      Redeem Loyality Points
                    </span>
                    <span className="text-3xl font-bold text-gray-900">
                      {data?.redeemedPoints || "-"}
                    </span>
                  </div>
                  <div className="bg-red-100 rounded-lg px-4 py-2 w-100 flex flex-col items-center justify-center shadow-sm">
                    <span className="text-gray-700 font-medium">
                      Available Loyality Points
                    </span>
                    <span className="text-3xl font-bold text-gray-900">
                      {data?.availablePoints}
                    </span>
                  </div>
                  <div className="bg-red-100 rounded-lg px-4 py-2 w-100 flex flex-col items-center justify-center shadow-sm">
                    <span className="text-gray-700 font-medium">
                      Pending Loyality Points
                    </span>
                    <span className="text-3xl font-bold text-gray-900">
                      {data?.pendingPoints}
                    </span>
                  </div>
                </div>
              </div>
              {/* <>
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50 rounded-lg  hover:bg-gray-50">
                      <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                        Serial No.
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Transaction ID
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Loyality Points
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Redeemption Date
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    <TableRow className="hover:bg-gray-50">
                      <TableCell className="whitespace-nowrap">
                        {String(0 + 1).padStart(2, "0")}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">12345</TableCell>
                      <TableCell className="whitespace-nowrap">1000</TableCell>
                      <TableCell className="whitespace-nowrap">
                        21/09/2025
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </> */}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
};

export default DealerDetails;
