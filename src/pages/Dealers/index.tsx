import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/shared/components/UI/Button";
import { Input } from "@/shared/components/UI/Input";
import {
  Export,
  Filter,
  StatusIcon,
  DateIcon,
  Deactivated,
  PencilEditIcon,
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
  Plus,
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
import { DealerListExportQueryConfig, DealerListQueryConfig } from "@/shared/services/queries/dealer";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/shared/hooks/useToast";
import {
  cn,
  exportToCSV,
  formatDate,
  formatDateToISO,
  formatToPlainIndianMobile,
  sanitizePhoneNumber,
  truncateWithEllipsis,
} from "@/shared/lib/helperFunctions";
import { UpdateDealerStatusMutationConfig } from "@/shared/services/mutations/dealer";
import {
  statusLabelAndValue,
  statusNumberToName,
  statusNameFormat,
} from "@/shared/lib/constants";
import { redirect } from "@/shared/lib/navigate";
import Pagination from "@/shared/components/Pagination";
import NoRecordsFound from "@/shared/components/NoRecordFound";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/UI/Tooltip";
import { DateRange } from "react-day-picker";
import { DealerType } from "@/types/dealer";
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
import { showErrorToast } from "@/shared/lib/showToast";
import { getStatusClass } from "../Products";
import checkPermission from "@/shared/lib/auth/permissions";

const initialSelectedFilters = {
  status: "",
  fromDate: undefined,
  toDate: undefined,
};


const Dealers = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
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
  const [selectedDealerFilters, setSelectedDealerFilters] =
    useState<FilterOptionsType>(initialSelectedFilters);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showRedDot, setShowRedDot] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { isFetching, error, data } = useQuery<ListType<DealerType>>(
    DealerListQueryConfig(queryFilter),
  );

  const excludeKeys = ["page", "limit"];
const filteredDownloadParams = Object.fromEntries(
  Object.entries(queryFilter).filter(([key]) => !excludeKeys.includes(key))
);

    const { refetch , data: dataExport} = useQuery<ListType<string>>(
    DealerListExportQueryConfig(filteredDownloadParams),
  );
  const downLoadCSV = async () => {
     try {
        const response = await fetch(`${import.meta.env.VITE_MEDIA_BASE_URl}images/`.concat(dataExport));
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = `Dealer List.csv`; // 👈 saves as JPG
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
  },[dataExport, downloadClicked])

  
  const { mutateAsync: updateDealerStatus } = useMutation(
    UpdateDealerStatusMutationConfig,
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
   * Toggles the dealer's status and updates it in the database.
   * @example
   * sync(dealer)
   * // Example output: Updates dealer's status and shows a success toast.
   * @param {Dealer} dealer - The dealer object containing the current status and ID.
   * @returns {void} No return value, operation is performed asynchronously.
   * @description
   *   - If the dealer's current status is equal to the name representation of status number 3, it toggles to status number 4 and vice versa.
   *   - Invalidates the queries associated with "dealers" to refresh the related data.
   *   - Displays a toast with the response message indicating success.
   *   - Catches errors and displays an error toast.
   */
  const updateDealer = async (dealer: DealerType) => {
    try {
      const reqBody = {
        status:
          dealer.status === statusNumberToName[3]
            ? statusNumberToName[4]
            : statusNumberToName[3],
        dealerId: dealer._id,
      };
      const res = await updateDealerStatus(reqBody);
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
      queryClient.invalidateQueries({ queryKey: ["dealers"] });
    } catch (error) {
      showErrorToast(error);
    }
  };

  const normalizedFilters = useMemo(() => {
    return Object.fromEntries(
      Object.entries(selectedDealerFilters).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join(",") : value,
      ]),
    );
  }, [selectedDealerFilters]);

  const hasActiveFilter = useMemo(
    () => Object.values(normalizedFilters).some(Boolean),
    [normalizedFilters],
  );

  /**
   * @description Updates filter states based on selected dealer filters and resets pagination.
   * @example
   * updateFilterState(selectedDealerFilters, normalizedFilters, hasActiveFilter)
   * No return value, updates state.
   * @param {object} selectedDealerFilters - Contains the 'fromDate' and 'toDate' to be formatted.
   * @param {object} normalizedFilters - The filters to be merged with the current filter state.
   * @param {boolean} hasActiveFilter - Flag indicating whether filters are active.
   * @returns {void} No return value. Function updates states.
   * @description
   *   - Converts 'fromDate' and 'toDate' to ISO format.
   *   - Merges 'normalizedFilters' with previous filter state.
   *   - Resets current page to 1 upon filter state update.
   *   - Closes filter popover and calendar when invoked.
   */
  const applySelectedFilters = () => {
    const fromDate = formatDateToISO(selectedDealerFilters.fromDate);
    const toDate = formatDateToISO(selectedDealerFilters.toDate);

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
    setSelectedDealerFilters(initialSelectedFilters);
    setFilterPopoverOpen(false);
    setShowRedDot(false);
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    const fromDate = range?.from ?? undefined;
    const toDate = range?.to ?? fromDate ?? undefined;

    setSelectedDealerFilters((prev) => ({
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
   * Updates the selected dealer filters by toggling the presence of a value in the filter array.
   * @example
   * updateFilter('new value', 'someKey')
   * // Updates the filter corresponding to 'someKey' by adding 'new value' if it's not present, or removing it if it is.
   * @param {string} value - The value to toggle in the filter.
   * @param {keyof FilterOptions} key - The key representing the filter to update.
   * @returns {void} This function does not return a value.
   * @description
   *   - This function uses the previous state to ensure immutability when updating filters.
   *   - It checks whether the value exists in the filter array and removes or adds it accordingly.
   *   - The function handles both cases where previous filter values are already arrays or not.
   */
  const toggleValue = (value: string, key: keyof FilterOptionsType) => {
    setSelectedDealerFilters((prev) => {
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
    const updatedSearchTerm = sanitizePhoneNumber(debouncedSearchTerm);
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

  return (
    <>
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-xl font-semibold">Dealers Management</h1>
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
                  <div className="space-y-2">
                    <div
                      className="flex items-center gap-2 cursor-pointer"
                      onClick={() => toggleDropdown("status")}
                    >
                      <h4 className="font-medium">
                        <img src={StatusIcon} className="inline mr-2" /> Status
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
                              checked={selectedDealerFilters.status?.includes(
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
                            {selectedDealerFilters.fromDate &&
                            selectedDealerFilters.toDate ? (
                              <strong>
                                {formatDate(
                                  selectedDealerFilters.fromDate,
                                  false,
                                )}
                                -&nbsp;
                                {formatDate(
                                  selectedDealerFilters.toDate,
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
                                from: selectedDealerFilters.fromDate,
                                to: selectedDealerFilters.toDate,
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
            resource: RESOURCE.DEALERS_MANAGEMENT,
            action: "edit",
          }) && (
            <Link
              to={{
                pathname: ROUTES.DEALERS_MANAGEMENT_ADD,
                search: `?page=${queryFilter.page}`,
              }}
            >
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Plus />
                Add New Dealer
              </Button>
            </Link>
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
                <TableRow className="bg-gray-50 hover:bg-gray-50">
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Serial No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div
                      className="flex items-center hover:cursor-pointer whitespace-nowrap"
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
                      className="flex items-center hover:cursor-pointer whitespace-nowrap"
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
                    resource: RESOURCE.DEALERS_MANAGEMENT,
                    action: "edit",
                  }) && (
                    <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.docs.map((dealer, index) => {
                  return (
                    <TableRow key={dealer._id} className="hover:bg-gray-50">
                      <TableCell className=" whitespace-nowrap">
                        {String(data.pagingCounter + index).padStart(2, "0")}
                      </TableCell>
                      <TableCell className="r whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              to={{
                                pathname: `${ROUTES.DEALERS_MANAGEMENT}/${dealer._id}`,
                                search: `?page=${queryFilter.page}`,
                              }}
                              className=" underline"
                            >
                              {truncateWithEllipsis(dealer?.name, false, 15)}
                            </Link>
                          </TooltipTrigger>

                          <TooltipContent>{dealer?.name}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatToPlainIndianMobile(dealer.mobileNumber)}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {dealer.email}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatDate(dealer.createdAt)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <span className={getStatusClass(dealer.status)}>
                          {statusNameFormat[dealer.status]}
                        </span>
                      </TableCell>
                      {checkPermission({
                        resource: RESOURCE.DEALERS_MANAGEMENT,
                        action: "edit",
                      }) && (
                        <TableCell className=" whitespace-nowrap">
                          <DropdownMenu
                            open={openDropdownId === dealer._id}
                            onOpenChange={(isOpen) =>
                              setOpenDropdownId(isOpen ? dealer._id : null)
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
                                onClick={() =>
                                  redirect(
                                    `${ROUTES.DEALERS_MANAGEMENT}/edit/${dealer._id}?page=${queryFilter.page}`,
                                  )
                                }
                              >
                                <span className="cursor-pointer flex items-center gap-2.5">
                                  <img
                                    src={PencilEditIcon}
                                    className="w-[18px]"
                                  />
                                  Edit
                                </span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={(e) => e.preventDefault()}
                              >
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <span className="cursor-pointer flex items-center gap-2.5">
                                      <img
                                        src={
                                          dealer.status ===
                                          statusNumberToName[3]
                                            ? Deactivated
                                            : Activated
                                        }
                                        className="w-[18px]"
                                      />
                                      {dealer.status === statusNumberToName[3]
                                        ? statusNumberToName[2]
                                        : statusNumberToName[1]}
                                    </span>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>
                                        {dealer.status === statusNumberToName[3]
                                          ? statusNumberToName[2]
                                          : statusNumberToName[1]}
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        {`Are you sure you want to ${
                                          dealer.status ===
                                          statusNumberToName[3]
                                            ? statusNumberToName[2].toLocaleLowerCase()
                                            : statusNumberToName[1].toLocaleLowerCase()
                                        } this dealer?`}
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogAction
                                        onClick={() => {
                                          setOpenDropdownId(null);
                                          updateDealer(dealer);
                                        }}
                                      >
                                        {dealer.status === statusNumberToName[3]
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
          <NoRecordsFound titleSubject="Dealer" />
        )}
      </div>
    </>
  );
};

export default Dealers;
