import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/shared/components/UI/Button";
import { Input } from "@/shared/components/UI/Input";
import { Deactivated } from "@/shared/lib/images";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/UI/Table";
import {
  Search,
  ArrowUpDown,
  MoreHorizontal,
  X,
  ChevronRight,
  Check,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/UI/DropdownMenu";
import { RESOURCE, ROUTES } from "@/shared/lib/routesConstants";
import useDebounce from "@/shared/hooks/useDebounce";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/shared/hooks/useToast";
import {
  formatDate,
  formatToPlainIndianMobile,
  sanitizePhoneNumber as sanitizeInput,
  cn,
  truncateWithEllipsis,
} from "@/shared/lib/helperFunctions";
import {
  approvalStatus,
  statusNameFormat,
  statusNumberToName,
} from "@/shared/lib/constants";
import Pagination from "@/shared/components/Pagination";
import NoRecordsFound from "@/shared/components/NoRecordFound";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/UI/Tooltip";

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
import { RetailerPendingApprovalsListQueryConfig } from "@/shared/services/queries/retailer";
import { UpdateRetailerApprovalStatusMutationConfig } from "@/shared/services/mutations/retailer";
import { showErrorToast } from "@/shared/lib/showToast";
import { redirect } from "@/shared/lib/navigate";
import checkPermission from "@/shared/lib/auth/permissions";
import { getStatusClass } from "../Products";

/**
 * Component for managing retailer pending approvals.
 * @example
 * RetailerPendingApprovals()
 * JSX.Element
 * @param {void} - No parameters are required.
 * @returns {JSX.Element} Rendered component for managing retailer pending approvals.
 * @description
 *   - Uses debounce to handle the search input efficiently.
 *   - Automatically resets the page filter to 1 when other filters are updated.
 *   - Implements sorting toggles for retailer name and date columns.
 *   - Handles retailer approval status updates with error handling.
 */
const PendingRetailerApprovals = () => {
  const queryClient = useQueryClient();
  const [openDropdownId, setOpenDropdownId] = useState<null | string>();
  const [filters, setFilters] = useState<FilterType>({
    page: 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "Date",
  });
  const [searchTerm, setSearchTerm] = useState<string>("");
  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);

  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { isFetching, error, data } = useQuery<ListType<RetailerType>>(
    RetailerPendingApprovalsListQueryConfig(queryFilter),
  );
  const { mutateAsync } = useMutation(
    UpdateRetailerApprovalStatusMutationConfig,
  );

  const updateFilter = (key: keyof FilterType, value: unknown) => {
    setFilters((prev) => ({
      ...prev,
      page: 1, // Reset the page to 1 when a filter is updated
      [key]: value,
    }));
  };

  /**
   * Synchronize retailer status updates with server and update UI accordingly.
   * @example
   * sync(retailerObject, "approved")
   * // Shows a toast with the response message and updates pending approvals list.
   * @param {Retailer} retailer - The retailer object containing necessary data including `_id`.
   * @param {string} status - The new status to update for the given retailer.
   * @returns {void} Does not return a value.
   * @description
   *   - Throws an error if the retailer object lacks an `_id`.
   *   - Utilizes `mutateAsync` for server mutations and handles responses using toast messaging.
   *   - Invalidates and refetches queries related to pending approvals upon successful mutation.
   */
  const updateRetailerApprovalStatus = async (
    retailer: RetailerType,
    status: string,
  ) => {
    try {
      if (!retailer?._id) throw new Error("Retailer Id missing");
      const reqBody = {
        status,
        retailerId: retailer._id,
      };
      const res = await mutateAsync(reqBody);
      toast({ title: res?.message });
      if (data) {
        const { page, limit, totalDocs } = data;
        const maxPage = Math.max(1, Math.ceil((totalDocs - 1) / limit));
        const newPage = page > maxPage ? maxPage : page;
        if (newPage !== page) {
          updateFilter("page", newPage);
          return;
        }
      }
      queryClient.invalidateQueries({
        queryKey: ["retailersPendingApprovals"],
      });
    } catch (err) {
      showErrorToast(err);
    } finally {
      setOpenDropdownId(null);
    }
  };

  const toggleSorting = (name: string) => {
    updateFilter("sortingBy", name);
    updateFilter("sortingType", filters.sortingType === 1 ? 2 : 1);
  };

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  useEffect(() => {
    if (!filters.search && !debouncedSearchTerm) return;
    const updatedSearchTerm = sanitizeInput(debouncedSearchTerm);
    updateFilter("search", updatedSearchTerm);
  }, [debouncedSearchTerm]);

  return (
    <>
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center">
          <h1
            className="text-lg font-semibold flex  hover:text-red-600 cursor-pointer"
            onClick={() => redirect(ROUTES.RETAILERS_MANAGEMENT)}
          >
            Retailers Management
          </h1>
          <ChevronRight style={{ marginTop: "2px" }} />
          <span
            className="font-normal text-foreground text-gray-700"
            style={{ marginTop: "2px" }}
          >
            Approval Request Pending
          </span>
        </div>
        <div className="flex gap-3">
          <div className="relative w-full max-w-[335px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              placeholder="Search by Name, Mob No."
              className="px-9 bg-white w-[335px]"
              onChange={(e) => {
                setSearchTerm(e.target.value);
              }}
              value={searchTerm}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>
      </div>
      <div
        className={cn("rounded-md shadow-sm p-4", isFetching ? "" : "bg-white")}
      >
        {data?.docs.length ? (
          <>
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 rounded-lg  hover:bg-gray-50">
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Serial No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    <div
                      className="flex items-center  hover:cursor-pointer whitespace-nowrap"
                      onClick={() => toggleSorting("Name")}
                    >
                      Name
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Mob No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Email
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div
                      className="flex items-center  hover:cursor-pointer whitespace-nowrap"
                      onClick={() => toggleSorting("Date")}
                    >
                      Added On
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Status
                  </TableHead>
                  {checkPermission({
                    resource: RESOURCE.RETAILERS_APPROVAL_MANAGEMENT,
                    action: "edit",
                  }) && (
                    <TableHead className="text-gray-600 font-medium    whitespace-nowrap">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.docs.map((retailer, index) => {
                  return (
                    <TableRow key={retailer._id} className="hover:bg-gray-50">
                      <TableCell className=" whitespace-nowrap">
                        {String(data.pagingCounter + index).padStart(2, "0")}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              to={`${ROUTES.RETAILERS_MANAGEMENT}/${retailer._id}`}
                              className="underline"
                            >
                              {truncateWithEllipsis(retailer?.name, true, 15)}
                            </Link>
                          </TooltipTrigger>

                          <TooltipContent>{retailer?.name}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatToPlainIndianMobile(retailer.mobileNumber)}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span>
                              {truncateWithEllipsis(retailer?.email, false, 15)}
                            </span>
                          </TooltipTrigger>

                          <TooltipContent>{retailer?.email}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatDate(retailer.createdAt)}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <span
                          className={getStatusClass(
                            statusNameFormat[retailer.approvalStatus],
                          )}
                        >
                          {statusNameFormat[retailer?.approvalStatus]}
                        </span>
                      </TableCell>
                      {checkPermission({
                        resource: RESOURCE.RETAILERS_APPROVAL_MANAGEMENT,
                        action: "edit",
                      }) && (
                        <TableCell className=" whitespace-nowrap">
                          <DropdownMenu
                            open={openDropdownId === retailer._id}
                            onOpenChange={(isOpen) =>
                              retailer?.approvalStatus !==
                                statusNumberToName[6] &&
                              setOpenDropdownId(isOpen ? retailer._id : null)
                            }
                          >
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-gray-500 justify-center"
                                disabled={
                                  retailer?.approvalStatus ===
                                  statusNumberToName[6]
                                }
                              >
                                <MoreHorizontal className="size-4 text-red-500 rotate-90" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onSelect={() =>
                                  updateRetailerApprovalStatus(
                                    retailer,
                                    approvalStatus[2],
                                  )
                                }
                              >
                                <span className="cursor-pointer flex items-center gap-2.5">
                                  <Check className="w-[18px]" />
                                  Approve
                                </span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={(e) => e.preventDefault()}
                              >
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <span className="cursor-pointer flex items-center gap-2.5">
                                      <img
                                        src={Deactivated}
                                        className="w-[18px]"
                                      />
                                      Reject
                                    </span>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>
                                        Are you sure you want to reject the
                                        request ?
                                      </AlertDialogTitle>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogAction
                                        onClick={() => {
                                          updateRetailerApprovalStatus(
                                            retailer,
                                            approvalStatus[3],
                                          );
                                        }}
                                      >
                                        Reject
                                      </AlertDialogAction>
                                      <AlertDialogCancel
                                        onClick={() => setOpenDropdownId(null)}
                                      >
                                        Cancel
                                      </AlertDialogCancel>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <Pagination
              currentPage={data.page}
              totalPages={data.totalPages}
              hasPrevPage={data.hasPrevPage}
              hasNextPage={data.hasNextPage}
              totalRecords={data.totalDocs}
              itemsPerPage={data.limit}
              updatePagination={updateFilter}
            />
          </>
        ) : isFetching ? (
          <></>
        ) : (
          <NoRecordsFound titleSubject="Retailer" />
        )}
      </div>
    </>
  );
};

export default PendingRetailerApprovals;
