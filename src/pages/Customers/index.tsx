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
  capitalizeWords,
  formatDate,
  formatDateToISO,
  formatToPlainIndianMobile,
  sanitizePhoneNumber as sanitizeInput,
  cn,
  truncateWithEllipsis,
  formatStringDate,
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
import { CustomerListExportQueryConfig, CustomerListQueryConfig } from "@/shared/services/queries/customer";
import { UpdateCustomerStatusMutationConfig } from "@/shared/services/mutations/customer";
import { showErrorToast } from "@/shared/lib/showToast";
import { getStatusClass } from "../Products";
import checkPermission from "@/shared/lib/auth/permissions";

const initialSelectedFilters = {
  status: "",
  fromDate: undefined,
  toDate: undefined,
};

/**
 * Formats and exports customer data to a CSV file.
 * @example
 * sync([{ name: "John Doe", email: "john@example.com", mobileNumber: "9876543210", dob: "1990-01-01", gender: "male", state: "NY", city: "New York", isEmailVerified: true, pushNotification: true, address: "Some address", latitude: "40.7128", longitude: "-74.0060", createdAt: "2010-10-10", status: "active" }])
 * // Exports a CSV file named "customers" with the formatted customer data.
 * @param {Customer[] | undefined} customers - An array of Customer objects to be formatted and exported. Each object includes properties like name, email, mobileNumber, etc.
 * @returns {void} Does not return anything, it handles exporting data as a side effect.
 * @description
 *   - The function checks if the customers array is defined and non-empty before proceeding with formatting and exporting.
 *   - Mobile numbers are formatted to plain Indian mobile format.
 *   - Dates like DOB and 'Added On' are formatted using specific helper functions for consistency.
 *   - Customer gender values are capitalized.
 */
const handleFileExport = async (customers: CustomerType[] | undefined) => {
  if (!customers?.length) return;
  const formattedData = customers.map((item: CustomerType) => ({
    Name: item.name,
    Email: item.email,
    "Mob No.": formatToPlainIndianMobile(item.mobileNumber),
    DOB: item.dob ? formatStringDate(item.dob) : "",
    Gender: capitalizeWords(item.gender),
    State: item.state,
    City: item.city,
    Address: item.address,
    Latitude: item.latitude,
    Longitude: item.longitude,
    "Added On": formatDate(item.createdAt),
    Status: statusNameFormat[item.status],
  }));
  exportToCSV({ data: formattedData, fileName: "customers" });
};

const Customers = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const calendarRef = useRef<HTMLDivElement>(null);
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<null | string>();
  const [showCalendar, setShowCalendar] = useState(false);
  const [expandedDropdowns, setExpandedDropdowns] = useState({
    status: true,
  });

  const [filters, setFilters] = useState<FilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "Date",
  });
  const [selectedCustomerFilters, setSelectedCustomerFilters] =
    useState<FilterOptionsType>(initialSelectedFilters);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showRedDot, setShowRedDot] = useState(false);
  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);
  const [downloadClicked, setDownloadCliked] = useState(false);
  const { isFetching, error, data } = useQuery<ListType<CustomerType>>(
    CustomerListQueryConfig(queryFilter),
  );

  const { mutateAsync: updateCustomerStatus } = useMutation(
    UpdateCustomerStatusMutationConfig,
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
   * Updates the status of a customer and refreshes customer data.
   * @example
   * sync(customer)
   * undefined
   * @param {Customer} customer - The customer object whose status needs to be updated.
   * @returns {Promise<void>} Updates customer data and provides user feedback through toast notifications.
   * @description
   *   - If the customer's status matches `statusNumberToName[3]`, it changes to `statusNumberToName[4]` and vice versa.
   *   - Utilizes an external function `updateCustomerStatus` for updating the status in the backend.
   *   - Provides user feedback using a toast with the response message.
   *   - Invalidates cached queries related to customers to ensure data is up to date.
   */
  const updateCustomer = async (customer: CustomerType) => {
    try {
      const reqBody = {
        status:
          customer.status === statusNumberToName[3]
            ? statusNumberToName[4]
            : statusNumberToName[3],
        customerId: customer._id,
      };
      const res = await updateCustomerStatus(reqBody);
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
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    } catch (error: any) {
      showErrorToast(error);
    }
  };
  const normalizedFilters = useMemo(() => {
    return Object.fromEntries(
      Object.entries(selectedCustomerFilters).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join(",") : value,
      ]),
    );
  }, [selectedCustomerFilters]);

  const hasActiveFilter = useMemo(
    () => Object.values(normalizedFilters).some(Boolean),
    [normalizedFilters],
  );

  /**
   * Updates the customer filters and UI state based on selected date range.
   * @example
   * updateFiltersWithDateSelection()
   * Returns nothing but updates the UI components.
   * @param {object} selectedCustomerFilters - An object containing the 'fromDate' and 'toDate' properties.
   * @returns {void} Function does not return anything explicitly.
   * @description
   *   - Converts given dates to ISO format for consistency.
   *   - Sets the pagination page to 1 when filters are updated.
   *   - Controls various UI states, such as the visibility of filter popovers and calendar.
   */
  const applySelectedFilters = () => {
    const fromDate = formatDateToISO(selectedCustomerFilters.fromDate);
    const toDate = formatDateToISO(selectedCustomerFilters.toDate);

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
    setSelectedCustomerFilters(initialSelectedFilters);
    setFilterPopoverOpen(false);
    setShowRedDot(false);
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    const fromDate = range?.from ?? undefined;
    const toDate = range?.to ?? fromDate ?? undefined;

    setSelectedCustomerFilters((prev) => ({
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
   * Updates the selected customer filters by adding or removing a specified value.
   * @example
   * updateCustomerFilters('newValue', 'status')
   * // Updates the 'status' filter with 'newValue'
   * @param {string} value - The value to add or remove from the filter associated with the key.
   * @param {keyof FilterOptions} key - The key of the filter where the value should be modified.
   * @returns {void} The function does not return any value directly.
   * @description
   *   - Handles the operation of adding the value to the filter if it does not exist, or removing it if it does.
   *   - Utilizes array methods like `filter` to modify the array of selected values efficiently.
   */
  const toggleValue = (value: string, key: keyof FilterOptionsType) => {
    setSelectedCustomerFilters((prev) => {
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
      CustomerListExportQueryConfig(filteredDownloadParams),
    );
    const downLoadCSV = async () => {
       try {
          const response = await fetch(`${import.meta.env.VITE_MEDIA_BASE_URl}images/`.concat(dataExport));
          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
  
          const link = document.createElement("a");
          link.href = url;
          link.download = `Customer List.csv`; // 👈 saves as JPG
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
        <h1 className="text-lg font-semibold">Customers Management</h1>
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
                              checked={selectedCustomerFilters.status?.includes(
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
                            {selectedCustomerFilters.fromDate &&
                            selectedCustomerFilters.toDate ? (
                              <strong>
                                {formatDate(
                                  selectedCustomerFilters.fromDate,
                                  false,
                                )}
                                -&nbsp;
                                {formatDate(
                                  selectedCustomerFilters.toDate,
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
                                from: selectedCustomerFilters.fromDate,
                                to: selectedCustomerFilters.toDate,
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
                    resource: RESOURCE.CUSTOMERS_MANAGEMENT,
                    action: "edit",
                  }) && (
                    <TableHead className="text-gray-600 font-medium    whitespace-nowrap">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.docs.map((customer, index) => {
                  return (
                    <TableRow key={customer._id} className="hover:bg-gray-50">
                      <TableCell className=" whitespace-nowrap">
                        {String(data.pagingCounter + index).padStart(2, "0")}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              to={{
                                pathname: `${ROUTES.CUSTOMERS_MANAGEMENT}/${customer._id}`,
                                search: `?page=${queryFilter.page}`,
                              }}
                              className="underline"
                            >
                              {truncateWithEllipsis(customer?.name, true, 15)}
                            </Link>
                          </TooltipTrigger>

                          <TooltipContent>{customer?.name}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatToPlainIndianMobile(customer.mobileNumber)}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span>
                              {truncateWithEllipsis(customer?.email, false, 15)}
                            </span>
                          </TooltipTrigger>

                          <TooltipContent>{customer?.email}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatDate(customer.createdAt)}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <span className={getStatusClass(customer.status)}>
                          {statusNameFormat[customer.status]}
                        </span>
                      </TableCell>
                      {checkPermission({
                        resource: RESOURCE.CUSTOMERS_MANAGEMENT,
                        action: "edit",
                      }) && (
                        <TableCell className=" whitespace-nowrap">
                          <DropdownMenu
                            open={openDropdownId === customer._id}
                            onOpenChange={(isOpen) =>
                              setOpenDropdownId(isOpen ? customer._id : null)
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
                                          customer.status ===
                                          statusNumberToName[3]
                                            ? Deactivated
                                            : Activated
                                        }
                                        className="w-[18px]"
                                      />
                                      {customer.status === statusNumberToName[3]
                                        ? statusNumberToName[2]
                                        : statusNumberToName[1]}
                                    </span>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>
                                        {customer.status ===
                                        statusNumberToName[3]
                                          ? statusNumberToName[2]
                                          : statusNumberToName[1]}
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        {`Are you sure you want to ${
                                          customer.status ===
                                          statusNumberToName[3]
                                            ? statusNumberToName[2].toLocaleLowerCase()
                                            : statusNumberToName[1].toLocaleLowerCase()
                                        } this Customer?`}
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogAction
                                        onClick={() => {
                                          setOpenDropdownId(null);
                                          updateCustomer(customer);
                                        }}
                                      >
                                        {customer.status ===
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
          <NoRecordsFound titleSubject="Customer" />
        )}
      </div>
    </>
  );
};

export default Customers;
