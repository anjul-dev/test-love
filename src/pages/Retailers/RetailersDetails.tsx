import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Avatar as UserAvatar } from "@/shared/lib/images";
import { ROUTES } from "@/shared/lib/routesConstants";
import { Link, useLocation, useParams } from "react-router-dom";
import { RetailerDetailsQueryConfig } from "@/shared/services/queries/retailer";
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
import { showErrorToast } from "@/shared/lib/showToast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/components/UI/AlertDialog";
import { Button } from "@/shared/components/UI/Button";
import { approvalStatus } from "@/shared/lib/constants";
import { redirect } from "@/shared/lib/navigate";
import { UpdateRetailerApprovalStatusMutationConfig } from "@/shared/services/mutations/retailer";
import { toast } from "@/shared/hooks/useToast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/UI/Table";
import { DropdownMenu } from "@/shared/components/UI/DropdownMenu";

/**
 * Function for handling retailer approval status update and displaying retailer details.
 * @example
 * updateRetailerApprovalStatus("approved")
 * Navigates to the Retailers Management Approval page after updating status.
 * @param {string} status - The approval status to update the retailer to. Should be one of the predefined approvalStatus values.
 * @returns {Promise<void>} Redirects to ROUTES.RETAILERS_MANAGEMENT_APPROVAL after successful update.
 * @description
 *   - Utilizes useParams hook to obtain retailer id from URL parameters.
 *   - Employs useQuery and useMutation hooks to fetch retailer data and update approval status.
 *   - Displays different button states based on current retailer approval status, i.e., Approve or Reject.
 */
const RetailerDetails = () => {
  const { id, schemeName, schemeId, areaOffice } = useParams<{
    id: string;
    schemeId: string;
    areaOffice: string;
    schemeName: string;
  }>();
  const location = useLocation();
  const isPrizeSection = location.pathname.includes("prize-distribution");
  const { error, data } = useQuery<RetailerType>(
    RetailerDetailsQueryConfig(id),
  );
  const { mutateAsync } = useMutation(
    UpdateRetailerApprovalStatusMutationConfig,
  );
  const [submittingForm, setSubmittingForm] = useState(false);

  /**
   * Handles the updating of retailer status and redirects upon success.
   * @example
   * sync("active")
   * Redirects to the management approval page upon success.
   * @param {string} status - The new status to be set for the retailer.
   * @returns {void} Does not return a value.
   * @description
   *   - Throws an error if the retailer ID is missing in the data object.
   *   - Displays a toast message with the response from mutateAsync.
   *   - Redirects the user to the retailers management approval page.
   */
  const updateRetailerApprovalStatus = async (status: string) => {
    try {
      setSubmittingForm(true);
      if (!data?._id) throw new Error("Retailer Id missing");
      const reqBody = {
        status,
        retailerId: data._id,
      };
      const res = await mutateAsync(reqBody);
      toast({ title: res?.message });
      redirect(ROUTES.RETAILERS_MANAGEMENT_APPROVAL);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setSubmittingForm(false);
    }
  };

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      {isPrizeSection ? (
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
                <Link to={-1}>Retailer</Link>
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
      ) : (
        <Breadcrumb className="mb-4">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to={`${ROUTES.RETAILERS_MANAGEMENT}${location.search}`}>
                  Retailers Management
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-gray-700">
                Retailer Details
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      )}

      <div className="bg-white p-6 rounded-md shadow-sm">
        <h2 className="text-lg font-semibold mb-8">Retailer Details</h2>
        <div className="flex gap-4 justify-between">
          <div className="rounded-md flex items-center justify-center border shadow-sm size-[240px] object-cover">
            <img
              src={data?.profileImage || UserAvatar}
              alt="User"
              className="w-[full] h-full"
            />
          </div>
          <Card className="grid grid-cols-[1fr,auto] gap-8 pr-6 py-6 p-6 w-full">
            <div>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-40 shrink-0 ">Name :</span>
                  {data?.name ? capitalizeWords(data.name) : "N/A"}
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-40 shrink-0">
                    Retailer Name (Firm) :
                  </span>
                  {data?.firmName ? capitalizeWords(data.firmName) : "N/A"}
                </div>
              </CardContent>

              <CardContent className="p-0 grid grid-cols-2 gap-x-8">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-40 shrink-0">Email :</span>
                  <span>{data?.email ? data.email : "N/A"}</span>
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-40">Mob No. :</span>
                  <span>
                    {data?.mobileNumber
                      ? formatToPlainIndianMobile(data.mobileNumber)
                      : "N/A"}
                  </span>
                </div>
              </CardContent>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-40">Dealer Name :</span>
                  <span>{data?.dealerId?.name || "N/A"}</span>
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-40">Dealership Name :</span>
                  <span>{data?.dealerId?.dealershipName || "N/A"}</span>
                </div>
              </CardContent>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-40">Dealer's Code :</span>
                  <span>{data?.dealerId?.dealerCode || "N/A"}</span>
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-40">City / Village :</span>
                  <span>{data?.city || "N/A"}</span>
                </div>
              </CardContent>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-40">PinCode :</span>
                  <span>{data?.pincode || "N/A"}</span>
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-40">State :</span>
                  <span>{data?.state || "N/A"}</span>
                </div>
              </CardContent>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-40">Region :</span>
                  <span>{data?.region ? data.region : "N/A"}</span>
                </div>
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-40">Area Office :</span>
                  <span>{data?.areaOffice || "N/A"}</span>
                </div>
              </CardContent>
              <CardContent className="p-0 grid grid-cols-2 gap-x-8">
                <div className="col-span-1 grid grid-cols-2 ">
                  <span className="font-medium w-40">Added On Date :</span>
                  <span>
                    {data?.createdAt ? formatDate(data.createdAt) : ""}
                  </span>
                </div>
              </CardContent>
            </div>
          </Card>
        </div>

        {data?.approvalStatus === approvalStatus[1] ? (
          <div className="flex justify-end gap-3 p-6 bg-white rounded-md shadow-sm my-[20px]">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="border-admin-btnBorder text-[#4A4545] hover:text-red-600"
                  disabled={submittingForm}
                >
                  Reject
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Are you sure you want to reject the request?
                  </AlertDialogTitle>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogAction
                    onClick={() =>
                      updateRetailerApprovalStatus(approvalStatus[3])
                    }
                  >
                    Reject
                  </AlertDialogAction>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button
              type="submit"
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-4"
              onClick={() => updateRetailerApprovalStatus(approvalStatus[2])}
              disabled={submittingForm}
            >
              Approve
            </Button>
          </div>
        ) : (
          <></>
        )}

        <div className="mt-6 border p-6 rounded-md mb-6">
          <h2 className="text-lg font-semibold mb-8">Loyality Points</h2>
          <div className="flex gap-4 justify-start">
            <div className="bg-red-100 rounded-lg px-4 py-2 w-100 flex flex-col items-center justify-center shadow-sm">
              <span className="text-gray-700 font-medium">
                Total Loyality Points
              </span>
              <span className="text-3xl font-bold text-gray-900">165</span>
            </div>
            <div className="bg-red-100 rounded-lg px-4 py-2 w-100 flex flex-col items-center justify-center shadow-sm">
              <span className="text-gray-700 font-medium">
                Redeem Loyality Points
              </span>
              <span className="text-3xl font-bold text-gray-900">165</span>
            </div>
            <div className="bg-red-100 rounded-lg px-4 py-2 w-100 flex flex-col items-center justify-center shadow-sm">
              <span className="text-gray-700 font-medium">
                Available Loyality Points
              </span>
              <span className="text-3xl font-bold text-gray-900">165</span>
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
      </div>
    </>
  );
};

export default RetailerDetails;
