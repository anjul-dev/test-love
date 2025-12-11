import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/shared/components/UI/Button";
import { Input } from "@/shared/components/UI/Input";
import {
  Filter,
  Export,
  StatusIcon,
  DateIcon,
  Deactivated,
  Activated,
  Approval,
} from "@/shared/lib/images";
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
  Calendar,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/UI/Popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/UI/DropdownMenu";
import { Calendar as CalendarComponent } from "@/shared/components/UI/Calendar";
import { RESOURCE, ROUTES } from "@/shared/lib/routesConstants";
import useDebounce from "@/shared/hooks/useDebounce";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/shared/hooks/useToast";
import {
  formatDate,
  formatDateToISO,
  formatToPlainIndianMobile,
  sanitizePhoneNumber as sanitizeInput,
  cn,
  truncateWithEllipsis,
  exportToCSV,
} from "@/shared/lib/helperFunctions";
import {
  statusLabelAndValue,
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
import { DateRange } from "react-day-picker";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/components/UI/AlertDialog";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { RetaileListExportQueryConfig, RetailerListQueryConfig } from "@/shared/services/queries/retailer";
import { UpdateRetailerStatusMutationConfig } from "@/shared/services/mutations/retailer";
import { showErrorToast } from "@/shared/lib/showToast";
import { getStatusClass } from "../Products";
import { redirect } from "@/shared/lib/navigate";
import checkPermission from "@/shared/lib/auth/permissions";

const initialSelectedFilters = {
  status: "",
  fromDate: undefined,
  toDate: undefined,
};


const Retailers = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const calendarRef = useRef<HTMLDivElement>(null);
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<null | string>();
  const [showCalendar, setShowCalendar] = useState(false);
  const [expandedDropdowns, setExpandedDropdowns] = useState({
    status: true,
  });
 const [downloadClicked, setDownloadCliked] = useState(false);
  const [filters, setFilters] = useState<FilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "Date",
  });
  const [selectedRetailerFilters, setSelectedRetailerFilters] =
    useState<FilterOptionsType>(initialSelectedFilters);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showRedDot, setShowRedDot] = useState(false);
  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { isFetching, error, data } = useQuery<ListType<RetailerType>>(
    RetailerListQueryConfig(queryFilter),
  );

  const { mutateAsync: updateRetailerStatus } = useMutation(
    UpdateRetailerStatusMutationConfig,
  );

  const updateFilter = (key: keyof FilterType, value: unknown) => {
    setFilters((prev) => ({
      ...prev,
      page: 1, // Reset the page to 1 when a filter is updated
      [key]: value,
    }));
  };

  const toggleSorting = (name: string) => {
    updateFilter("sortingBy", name);
    updateFilter("sortingType", filters.sortingType === 1 ? 2 : 1);
  };
  /**
   * Updates the status of a retailer and refreshes the retailer query.
   * @example
   * sync(retailerInstance)
   * undefined
   * @param {Retailer} retailer - An instance of the Retailer class containing retailer details.
   * @returns {void} No return value; side effects include updating the retailer status and showing notifications.
   * @description
   *   - Handles retailer status toggling between two predefined states.
   *   - Displays success or error message as a toast based on the update result.
   *   - Invalidates the cache for retailer query to ensure updated information is fetched.
   */
  const updateRetailer = async (retailer: RetailerType) => {
    try {
      const reqBody = {
        status:
          retailer.status === statusNumberToName[3]
            ? statusNumberToName[4]
            : statusNumberToName[3],
        retailerId: retailer._id,
      };
      const res = await updateRetailerStatus(reqBody);
      toast({
        title: res.message,
      });
      if (data) {
        const { page, limit, totalDocs } = data;
        const maxPage = Math.max(1, Math.ceil((totalDocs - 1) / limit));
        const newPage = page > maxPage ? maxPage : page;
        if (newPage !== page) {
          updateFilter("page", newPage);
          return;
        }
      }
      queryClient.invalidateQueries({ queryKey: ["retailers"] });
    } catch (error) {
      showErrorToast(error);
    }
  };

  const normalizedFilters = useMemo(() => {
    return Object.fromEntries(
      Object.entries(selectedRetailerFilters).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join(",") : value,
      ]),
    );
  }, [selectedRetailerFilters]);

  const hasActiveFilter = useMemo(
    () => Object.values(normalizedFilters).some(Boolean),
    [normalizedFilters],
  );

  /**
   * Applies selected retailer filters by normalizing date and updating state.
   * @example
   * applyRetailerFilters()
   * undefined
   * @param {Object} selectedRetailerFilters - Contains 'fromDate' and 'toDate' properties to be formatted.
   * @param {Function} setFilters - Updates the filters state with normalized dates and other filter options.
   * @param {Boolean} hasActiveFilter - Indicates if there are active filters to set visibility controls.
   * @returns {void} No return value.
   * @description
   *   - Formats 'fromDate' and 'toDate' to ISO format and updates filter state.
   *   - Changes page state back to the first page.
   *   - Closes the filter popover and calendar display.
   */
  const applySelectedFilters = () => {
    const fromDate = formatDateToISO(selectedRetailerFilters.fromDate);
    const toDate = formatDateToISO(selectedRetailerFilters.toDate);

    setFilters((prev) => ({
      ...prev,
      ...normalizedFilters,
      fromDate,
      toDate,
      page: 1,
    }));
    setShowRedDot(hasActiveFilter);
    setFilterPopoverOpen(false);
    setShowCalendar(false);
  };

  const resetSelectedFilters = () => {
    setShowCalendar(false);
    setFilters((prev) => ({ ...prev, ...initialSelectedFilters }));
    setSelectedRetailerFilters(initialSelectedFilters);
    setFilterPopoverOpen(false);
    setShowRedDot(false);
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    const fromDate = range?.from ?? undefined;
    const toDate = range?.to ?? fromDate ?? undefined;

    setSelectedRetailerFilters((prev) => ({
      ...prev,
      fromDate,
      toDate,
    }));
  };

  // Toggle dropdown visibility
  const toggleDropdown = (key: keyof typeof expandedDropdowns) => {
    setExpandedDropdowns((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Utility function to toggle checkbox values
  /**
   * Toggles a value in the selected retailer's filter options.
   * @example
   * toggleFilterValue('option1', 'category')
   * // Toggles 'option1' in the 'category' filter option.
   * @param {string} value - The value to be added or removed from the filter.
   * @param {keyof FilterOptionsType} key - The specific filter option key to update.
   * @returns {void} This function does not directly return a value.
   * @description
   *   - Updates the state for selected retailer filters by adding or removing the specified value.
   *   - Utilizes a previous state callback to ensure consistency during concurrent state updates.
   *   - If the value already exists in the array, it removes it; otherwise, it adds it.
   *   - Supports dynamic keys as defined in the FilterOptionsType type.
   */
  const toggleValue = (value: string, key: keyof FilterOptionsType) => {
    setSelectedRetailerFilters((prev) => {
      const selectedValues = Array.isArray(prev[key])
        ? (prev[key] as string[])
        : [];
      const index = selectedValues.indexOf(value);
      const updatedValues =
        index > -1
          ? selectedValues.filter((v) => v !== value)
          : [...selectedValues, value];
      return {
        ...prev,
        [key]: updatedValues,
      };
    });
  };

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  useEffect(() => {
    if (!filters.search && !debouncedSearchTerm) return;
    const updatedSearchTerm = sanitizeInput(debouncedSearchTerm);
    updateFilter("search", updatedSearchTerm);
  }, [debouncedSearchTerm]);

  useEffect(() => {
    if (showCalendar && calendarRef.current) {
      calendarRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [showCalendar]);

  const excludeKeys = ["page", "limit"];
    const filteredDownloadParams = Object.fromEntries(
      Object.entries(queryFilter).filter(([key]) => !excludeKeys.includes(key))
    );
    
        const { refetch , data: dataExport} = useQuery<ListType<string>>(
        RetaileListExportQueryConfig(filteredDownloadParams),
      );
      const downLoadCSV = async () => {
         try {
            const response = await fetch(`${import.meta.env.VITE_MEDIA_BASE_URl}images/`.concat(dataExport));
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
    
            const link = document.createElement("a");
            link.href = url;
            link.download = `Retailer List.csv`; // 👈 saves as JPG
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
    
            URL.revokeObjectURL(url); // cleanup
            setDownloadCliked(false);
          } catch (error) {
            console.error("Error downloading file:", error);
          }
      }
    
      useEffect(() => {
        if(dataExport && downloadClicked){
          downLoadCSV();
        }
      },[dataExport])
    

  return (
    <>
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-lg font-semibold">Retailers Management</h1>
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
          <div className="flex gap-3">
            <Popover
              open={filterPopoverOpen}
              onOpenChange={setFilterPopoverOpen}
            >
              <PopoverTrigger asChild>
                <div className="relative">
                  <img
                    src={Filter}
                    alt="filter"
                    className="cursor-pointer max-w-[48px]"
                  />
                  {showRedDot && (
                    <span className="absolute top-0 right-0 size-2 rounded-full bg-red-500" />
                  )}
                </div>
              </PopoverTrigger>
              <PopoverContent
                className="w-80 p-0 max-h-96 overflow-hidden flex flex-col"
                align="end"
              >
                <div className="p-4 border-b flex items-center justify-between">
                  <h3 className="text-lg font-medium">Filter</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-800"
                    onClick={resetSelectedFilters}
                    disabled={!showRedDot}
                  >
                    Reset
                  </Button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  <div className="space-y-4">
                    <div
                      className="flex items-center gap-2 cursor-pointer"
                      onClick={() => toggleDropdown("status")}
                    >
                      <h4 className="font-medium">
                        <img src={StatusIcon} className="inline mr-2" />
                        Status
                      </h4>
                      <span className="ml-auto">
                        {expandedDropdowns.status ? (
                          <ChevronUp className="size-4" />
                        ) : (
                          <ChevronDown className="size-4" />
                        )}
                      </span>
                    </div>
                    {expandedDropdowns.status && (
                      <div className="mt-2 space-y-2">
                        {statusLabelAndValue.map(({ label, value }) => (
                          <label
                            key={value}
                            className="flex items-center select-none cursor-pointer gap-2"
                          >
                            <Checkbox
                              checked={selectedRetailerFilters.status?.includes(
                                value,
                              )}
                              onCheckedChange={() =>
                                toggleValue(value, "status")
                              }
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                    )}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">
                          <img src={DateIcon} className="inline mr-2" />
                          Added On Date
                        </h4>
                      </div>
                      <div>
                        <div
                          className="flex items-center border rounded-md px-4 py-3 bg-gray-100 cursor-pointer"
                          onClick={() => setShowCalendar((prev) => !prev)}
                        >
                          <span className="flex-1 text-gray-700">
                            {selectedRetailerFilters.fromDate &&
                            selectedRetailerFilters.toDate ? (
                              <strong>
                                {formatDate(
                                  selectedRetailerFilters.fromDate,
                                  false,
                                )}
                                -&nbsp;
                                {formatDate(
                                  selectedRetailerFilters.toDate,
                                  false,
                                )}
                              </strong>
                            ) : (
                              "Select From - To Date"
                            )}
                          </span>
                          <Calendar className="text-gray-500 text-xl ml-2" />
                        </div>
                        {showCalendar && (
                          <div
                            className="border rounded-md p-2"
                            ref={calendarRef}
                          >
                            <CalendarComponent
                              mode="range"
                              selected={{
                                from: selectedRetailerFilters.fromDate,
                                to: selectedRetailerFilters.toDate,
                              }}
                              onSelect={handleDateRangeSelect}
                              fromDate={new Date(2023, 0, 1)}
                              toDate={new Date()}
                              captionLayout="buttons"
                              className="bg-white shadow-sm pointer-events-auto"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-4 border-t">
                  <Button
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                    onClick={applySelectedFilters}
                    disabled={!(hasActiveFilter || showRedDot)}
                  >
                    Apply
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
          <Button
            className="bg-red-600 hover:bg-red-700 text-white"
               onClick={() => {
              refetch();
              setDownloadCliked(true);
            }}
            disabled={!data?.totalDocs}
          >
            <img src={Export} className="relative top-[-2px] w-[14px]" />
            Export
          </Button>
          {checkPermission({
            resource: RESOURCE.RETAILERS_APPROVAL_MANAGEMENT,
            action: "view",
          }) && (
            <Button
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => redirect(ROUTES.RETAILERS_MANAGEMENT_APPROVAL)}
            >
              <img src={Approval} className="relative w-[19px]" />
              Approval Request Pending
            </Button>
          )}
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
                    resource: RESOURCE.RETAILERS_MANAGEMENT,
                    action: "edit",
                  }) && (
                    <TableHead className="text-gray-600 font-medium whitespace-nowrap">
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
                              to={{
                                pathname: `${ROUTES.RETAILERS_MANAGEMENT}/${retailer._id}`,
                                search: `?page=${queryFilter.page}`,
                              }}
                              className="underline"
                            >
                              {truncateWithEllipsis(retailer?.name, false, 15)}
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
                        <span className={getStatusClass(retailer.status)}>
                          {statusNameFormat[retailer.status]}
                        </span>
                      </TableCell>
                      {checkPermission({
                        resource: RESOURCE.RETAILERS_MANAGEMENT,
                        action: "edit",
                      }) && (
                        <TableCell className=" whitespace-nowrap">
                          <DropdownMenu
                            open={openDropdownId === retailer._id}
                            onOpenChange={(isOpen) =>
                              setOpenDropdownId(isOpen ? retailer._id : null)
                            }
                          >
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-gray-500 justify-center"
                              >
                                <MoreHorizontal className="size-4 text-red-500 rotate-90" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onSelect={(e) => e.preventDefault()}
                              >
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <span className="cursor-pointer flex items-center gap-2.5">
                                      <img
                                        src={
                                          retailer.status ===
                                          statusNumberToName[3]
                                            ? Deactivated
                                            : Activated
                                        }
                                        className="w-[18px]"
                                      />
                                      {retailer.status === statusNumberToName[3]
                                        ? statusNumberToName[2]
                                        : statusNumberToName[1]}
                                    </span>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>
                                        {retailer.status ===
                                        statusNumberToName[3]
                                          ? statusNumberToName[2]
                                          : statusNumberToName[1]}
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        {`Are you sure you want to ${
                                          retailer.status ===
                                          statusNumberToName[3]
                                            ? statusNumberToName[2].toLocaleLowerCase()
                                            : statusNumberToName[1].toLocaleLowerCase()
                                        } this Retailer?`}
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogAction
                                        onClick={() => {
                                          setOpenDropdownId(null);
                                          updateRetailer(retailer);
                                        }}
                                      >
                                        {retailer.status ===
                                        statusNumberToName[3]
                                          ? statusNumberToName[2]
                                          : statusNumberToName[1]}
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
export default Retailers;
