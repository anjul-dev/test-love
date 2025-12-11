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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/UI/Table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/UI/Tabs";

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
  const { id } = useParams<{ id: string }>();
  const { error, data } = useQuery<Customer>(CustomerDetailsQueryConfig(id));
  console.log(data)

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.CUSTOMERS_MANAGEMENT}${location.search}`}>
                Customer Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Customer Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="bg-white p-6 rounded-md shadow-sm">
        <h2 className="text-lg font-semibold mb-8">Customer Details</h2>
          <div className="flex gap-4 justify-between">
                  <div className="rounded-md flex items-center justify-center  shadow-sm size-[241px] object-cover">
            <img
              src={data?.profileImage || UserAvatar}
              alt="User"
              className="size-full"
            />
          </div>
      <Card className="p-0 grid grid-cols-[1fr,auto] gap-8 pr-6 py- p-6 w-full">
          <div>
            <CardContent className="p-0 pt-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Name :</span>
                {capitalizeWords(data?.name)}
              </div>

              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Added On Date :</span>
                <span>{data?.createdAt ? formatDate(data.createdAt) : ""}</span>
              </div>
            </CardContent>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8">
              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Mob No. :</span>
                <span>
                  {data?.mobileNumber
                    ? formatToPlainIndianMobile(data.mobileNumber)
                    : "-"}
                </span>
              </div>

              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Email :</span>
                <span>{data?.email ? data.email : "N/A"}</span>
              </div>
            </CardContent>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8">
              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Date of Birth :</span>
                <span>{data?.dob ? formatStringDate(data.dob) : "N/A"}</span>
              </div>

              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Gender :</span>
                <span>
                  {data?.gender ? capitalizeWords(data.gender) : "N/A"}
                </span>
              </div>
            </CardContent>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8">
              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Address :</span>
                <span>
                  {data?.address ? capitalizeWords(data.address) : "N/A"}
                </span>
              </div>
              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">City / Village :</span>
                <span>
                  {data?.city || data?.village
                    ? data?.city || data?.village
                    : "N/A"}
                </span>
              </div>
            </CardContent>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8">
              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">State :</span>
                <span>{data?.state ? data.state : "N/A"}</span>
              </div>
            </CardContent>
          </div>
        </Card>
          </div>
         <div className="bg-white rounded-md mt-6">
          <Tabs defaultValue="reports" className="space-y-4">
            <TabsList className="bg-transparent border-b-0 w-full justify-start h-auto p-0 rounded-none">
              {/* <TabsTrigger
                value="dashboard"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3"
              >
                Product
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
                        Model Number
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Product Category
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Dealer Name
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Quantity
                      </TableHead>
                          <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Price
                      </TableHead>
                      <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                        Purchase Date
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    <TableRow className="hover:bg-gray-50">
                      <TableCell className="whitespace-nowrap">
                        {String(0 + 1).padStart(2, "0")}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">EU3ios</TableCell>
                      <TableCell className="whitespace-nowrap">Generator</TableCell>
                      <TableCell className="whitespace-nowrap">
                        Autox
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        2
                      </TableCell>
                       <TableCell className="whitespace-nowrap">
                        1233
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        21/09/2025
                      </TableCell>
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
                        Dealer Name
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
                                pathname: `/customers/service-details`,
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
              <span className="text-3xl font-bold text-gray-900">{data?.points}</span>
            </div>
            <div className="bg-red-100 rounded-lg px-4 py-2 w-100 flex flex-col items-center justify-center shadow-sm">
              <span className="text-gray-700 font-medium">
                Redeem Loyality Points
              </span>
              <span className="text-3xl font-bold text-gray-900">{data?.redeemedPoints}</span>
            </div>
            <div className="bg-red-100 rounded-lg px-4 py-2 w-100 flex flex-col items-center justify-center shadow-sm">
              <span className="text-gray-700 font-medium">
                Available Loyality Points
              </span>
              <span className="text-3xl font-bold text-gray-900">{data?.availablePoints}</span>
            </div>
          </div>
        </div>
        <>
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
                <TableCell className="whitespace-nowrap">21/09/2025</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </>
            </TabsContent>
          </Tabs>
        </div>
  
      </div>
    </>
  );
};

export default CustomerDetails;
