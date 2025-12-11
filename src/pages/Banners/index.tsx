import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/shared/components/UI/Button";
import { Input } from "@/shared/components/UI/Input";
import {
  Filter,
  ScreenIcon,
  UserType,
  DateIcon,
  PencilEditIcon,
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
import { BannerListQueryConfig } from "@/shared/services/queries/banner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/shared/hooks/useToast";
import {
  cn,
  formatDate,
  formatDateToISO,
  sanitizePhoneNumber as sanitizeInput,
  truncateWithEllipsis,
} from "@/shared/lib/helperFunctions";
import { UpdateBannerStatusMutationConfig } from "@/shared/services/mutations/banner";
import {
  bannerScreenLabelAndValues,
  bannerScreenNumberToName,
  bannerUserTypesLabelAndValues,
  bannerUserTypesNumberToName,
  statusNameFormat,
  statusNumberToName,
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
import {
  BannerType,
  BannerFilterType,
  BannerFilterOptionsType,
} from "@/types/banner";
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
  screen: "",
  fromDate: undefined,
  toDate: undefined,
  userType: "",
};

const Banners = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<null | string>();
  const [showCalendar, setShowCalendar] = useState(false);
  const [expandedDropdowns, setExpandedDropdowns] = useState({
    screen: true,
    userType: false,
  });

  const [filters, setFilters] = useState<BannerFilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
  });
  const [selectedBannerFilters, setSelectedBannerFilters] =
    useState<BannerFilterOptionsType>(initialSelectedFilters);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showRedDot, setShowRedDot] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { isFetching, error, data } = useQuery<ListType<BannerType>>(
    BannerListQueryConfig(queryFilter),
  );
  const { mutateAsync: updateBannerStatus } = useMutation(
    UpdateBannerStatusMutationConfig,
  );

  const updateFilter = (key: keyof BannerFilterType, value: unknown) => {
    setFilters((prev) => ({
      ...prev,
      page: 1, // Reset the page to 1 when a filter is updated
      [key]: value,
    }));
  };

  const toggleSorting = (name: string, value?: number) => {
    updateFilter("sortingBy", name);
    updateFilter("sortingType", value ?? (filters.sortingType === 1 ? 2 : 1));
  };

  /**
   * Toggles the status of a banner and updates it on the server.
   * @example
   * sync(banner)
   * // Success message or error toast depending on the outcome
   * @param {Banner} banner - The banner object whose status needs to be toggled.
   * @returns {void} No return value.
   * @description
   *   - The function switches the status between two predefined status names using `statusNumberToName`.
   *   - It handles server response errors by throwing an error if the status code indicates a client error.
   *   - It displays a toast message with the server response or error.
   *   - Invalidates the "banners" query cache to ensure UI consistency.
   */
  const updateBanner = async (banner: BannerType) => {
    try {
      const reqBody = {
        status:
          banner.status === statusNumberToName[3]
            ? statusNumberToName[4]
            : statusNumberToName[3],
        bannerId: banner._id,
      };
      const res = await updateBannerStatus(reqBody);
      if (res.statusCode >= 400 && res.statusCode < 500)
        throw new Error(res.message);
      toast({
        title: res.message,
      });
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    } catch (error) {
      showErrorToast(error);
    }
  };

  const normalizedFilters = useMemo(() => {
    return Object.fromEntries(
      Object.entries(selectedBannerFilters).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join(",") : value,
      ]),
    );
  }, [selectedBannerFilters]);

  const hasActiveFilter = useMemo(
    () => Object.values(normalizedFilters).some(Boolean),
    [normalizedFilters],
  );

  /**
   * Updates the banner filters state with the provided date range and other filters.
   * @example
   * updateBannerFilters()
   * undefined
   * @param {Object} selectedBannerFilters - Contains the date range for filtering banners.
   * @returns {void} Does not return a value.
   * @description
   *   - Converts selected banner filter dates to ISO format before updating state.
   *   - Resets the pagination to the first page whenever filters are updated.
   *   - Closes filter and calendar UI popovers after updating filters.
   *   - Displays a red dot indicator if any filters are active.
   */
  const applySelectedFilters = () => {
    const fromDate = formatDateToISO(selectedBannerFilters.fromDate);
    const toDate = formatDateToISO(selectedBannerFilters.toDate);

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
    setSelectedBannerFilters(initialSelectedFilters);
    setFilterPopoverOpen(false);
    setShowRedDot(false);
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    const fromDate = range?.from ?? undefined;
    const toDate = range?.to ?? fromDate ?? undefined;

    setSelectedBannerFilters((prev) => ({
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
   * Updates the selected banner filters based on the provided key and value.
   * @example
   * updateBannerFilters("value1", "key1")
   * { key1: ["value2", "value3", "value1"] }
   * @param {string} value - The value to be toggled in the selected filter list.
   * @param {keyof BannerFilterOptions} key - The key corresponding to the filter category being updated.
   * @returns {void} This function does not return a value; it updates the state directly.
   * @description
   *   - Utilizes React state setter function `setSelectedBannerFilters` to update the filter selections.
   *   - Employs a non-mutative approach to update arrays, ensuring previous state consistency.
   *   - Adds the value to the filter if not present, removes it if already contained.
   */
  const toggleValue = (value: string, key: keyof BannerFilterOptionsType) => {
    setSelectedBannerFilters((prev) => {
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

  return (
    <>
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-lg font-semibold">Banner Management</h1>
        <div className="flex items-center gap-3">
          <div className="relative w-full max-w-[335px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              placeholder="Search by Title"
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
                      onClick={() => toggleDropdown("screen")}
                    >
                      <h4 className="font-medium">
                        <img
                          src={ScreenIcon}
                          className="inline mr-2 w-[18px]"
                        />
                        Screen
                      </h4>
                      <span className="ml-auto">
                        {expandedDropdowns.screen ? (
                          <ChevronUp className="size-4" />
                        ) : (
                          <ChevronDown className="size-4" />
                        )}
                      </span>
                    </div>
                    {expandedDropdowns.screen && (
                      <div className="mt-2 space-y-2">
                        {bannerScreenLabelAndValues.map(({ label, value }) => (
                          <label
                            key={value}
                            className="flex items-center select-none cursor-pointer gap-2"
                          >
                            <Checkbox
                              checked={selectedBannerFilters.screen?.includes(
                                value,
                              )}
                              onCheckedChange={() =>
                                toggleValue(value, "screen")
                              }
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <div
                      className="flex items-center gap-2 cursor-pointer"
                      onClick={() => toggleDropdown("userType")}
                    >
                      <h4 className="font-medium">
                        <img src={UserType} className="inline mr-2 w-[18px]" />
                        User Type
                      </h4>
                      <span className="ml-auto">
                        {expandedDropdowns.userType ? (
                          <ChevronUp className="size-4" />
                        ) : (
                          <ChevronDown className="size-4" />
                        )}
                      </span>
                    </div>
                    {expandedDropdowns.userType && (
                      <div className="mt-2 space-y-2">
                        {bannerUserTypesLabelAndValues.map(
                          ({ label, value }) => (
                            <label
                              key={value}
                              className="flex items-center select-none cursor-pointer gap-2"
                            >
                              <Checkbox
                                checked={selectedBannerFilters.userType?.includes(
                                  value,
                                )}
                                onCheckedChange={() =>
                                  toggleValue(value, "userType")
                                }
                              />
                              {label}
                            </label>
                          ),
                        )}
                      </div>
                    )}
                  </div>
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
                          {selectedBannerFilters.fromDate &&
                          selectedBannerFilters.toDate ? (
                            <strong>
                              {formatDate(
                                selectedBannerFilters.fromDate,
                                false,
                              )}
                              -&nbsp;
                              {formatDate(selectedBannerFilters.toDate, false)}
                            </strong>
                          ) : (
                            "Select From - To Date"
                          )}
                        </span>
                        <Calendar className="text-gray-500 text-xl ml-2" />
                      </div>
                      {showCalendar && (
                        <div
                          ref={calendarRef}
                          className="border rounded-md p-2"
                        >
                          <CalendarComponent
                            mode="range"
                            selected={{
                              from: selectedBannerFilters.fromDate,
                              to: selectedBannerFilters.toDate,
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
          {checkPermission({
            resource: RESOURCE.BANNERS_MANAGEMENT,
            action: "edit",
          }) && (
            <Link
              to={{
                pathname: ROUTES.BANNERS_MANAGEMENT_ADD,
                search: `?page=${queryFilter.page}`,
              }}
            >
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Plus /> Add New Banner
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
                  <TableHead />
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Serial No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div
                      className="flex items-center  hover:cursor-pointer whitespace-nowrap"
                      onClick={() => toggleSorting("Title")}
                    >
                      Title
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    User Type
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Screen
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Status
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
                  {checkPermission({
                    resource: RESOURCE.BANNERS_MANAGEMENT,
                    action: "edit",
                  }) && (
                    <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.docs.map((banner, index) => {
                  return (
                    <TableRow key={banner._id} className="hover:bg-gray-50">
                      <TableCell>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <div>
                              <Checkbox
                                checked={
                                  banner.status === statusNumberToName[3]
                                }
                              />
                            </div>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                {banner.status === statusNumberToName[3]
                                  ? statusNumberToName[2]
                                  : statusNumberToName[1]}
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                {`Are you sure you want to ${
                                  banner.status === statusNumberToName[3]
                                    ? statusNumberToName[2].toLocaleLowerCase()
                                    : statusNumberToName[1].toLocaleLowerCase()
                                } this banner?`}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogAction
                                onClick={() => {
                                  setOpenDropdownId(null);
                                  updateBanner(banner);
                                }}
                              >
                                {banner.status === statusNumberToName[3]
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
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {String(data.pagingCounter + index).padStart(2, "0")}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              to={{
                                pathname: `${ROUTES.BANNERS_MANAGEMENT}/${banner._id}`,
                                search: `?page=${queryFilter.page}`,
                              }}
                              className=" underline"
                            >
                              {truncateWithEllipsis(banner?.title, false, 15)}
                            </Link>
                          </TooltipTrigger>

                          <TooltipContent>{banner?.title}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {bannerUserTypesNumberToName[banner.userType[0]]}
                        {banner.userType.length > 1 ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="cursor-pointer">
                                &nbsp; +{banner.userType.length - 1}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>
                                {banner.userType
                                  .map(
                                    (userTypeNumber) =>
                                      bannerUserTypesNumberToName[
                                        userTypeNumber
                                      ],
                                  )
                                  .join(", ")}
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          <></>
                        )}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {bannerScreenNumberToName[banner.screen[0]]}
                        {banner.screen.length > 1 ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="cursor-pointer">
                                &nbsp; +{banner.screen.length - 1}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>
                                {banner.screen
                                  .map(
                                    (screenTypeNumber) =>
                                      bannerScreenNumberToName[
                                        screenTypeNumber
                                      ],
                                  )
                                  .join(", ")}
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          <></>
                        )}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <span className={getStatusClass(banner?.status)}>
                          {statusNameFormat[banner?.status]}
                        </span>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatDate(banner.createdAt)}
                      </TableCell>
                      {checkPermission({
                        resource: RESOURCE.BANNERS_MANAGEMENT,
                        action: "edit",
                      }) && (
                        <TableCell className="whitespace-nowrap">
                          <DropdownMenu
                            open={openDropdownId === banner._id}
                            onOpenChange={(isOpen) =>
                              setOpenDropdownId(isOpen ? banner._id : null)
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
                                    `${ROUTES.BANNERS_MANAGEMENT}/edit/${banner._id}?page=${queryFilter.page}`,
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
          <NoRecordsFound titleSubject="Banner" />
        )}
      </div>
    </>
  );
};

export default Banners;
