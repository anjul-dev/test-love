import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/shared/components/UI/Button";
import { Input } from "@/shared/components/UI/Input";
import { Filter, DateIcon, Deactivated, UserType } from "@/shared/lib/images";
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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/shared/hooks/useToast";
import {
  cn,
  formatDate,
  formatDateToISO,
  sanitizePhoneNumber as sanitizeInput,
  truncateWithEllipsis,
} from "@/shared/lib/helperFunctions";

import {
  notificationUserTypesNumberToName,
  notificationUserTypesLabelAndValues,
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
import { showErrorToast } from "@/shared/lib/showToast";
import { NotificationListQueryConfig } from "@/shared/services/queries/notification";
import { DeleteNotificationMutationConfig } from "@/shared/services/mutations/notification";
import checkPermission from "@/shared/lib/auth/permissions";

const initialSelectedFilters = {
  userType: "",
  fromDate: undefined,
  toDate: undefined,
};

const NotificationList = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<null | string>();
  const [showCalendar, setShowCalendar] = useState(false);
  const [expandedDropdowns, setExpandedDropdowns] = useState({
    userType: false,
    notificationType: false,
  });

  const [filters, setFilters] = useState<NotificationFilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "Date",
  });
  const [selectedNotificationFilters, setSelectedNotificationFilters] =
    useState<NotificationFilterOptionsType>(initialSelectedFilters);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showRedDot, setShowRedDot] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { isFetching, error, data } = useQuery<ListType<NotificationsType>>(
    NotificationListQueryConfig(queryFilter),
  );

  const { mutateAsync: deleteNotificationMutation } = useMutation(
    DeleteNotificationMutationConfig,
  );
  const updateFilter = (key: keyof NotificationFilterType, value: unknown) => {
    setFilters((prev) => ({
      ...prev,
      page: 1, // Reset the page to 1 when a filter is updated
      [key]: value,
    }));
  };
  /**
   * Synchronizes notification deletion with the backend and updates the UI.
   * @example
   * sync(notification)
   * undefined
   * @param {Notifications} notification - The notification object to be deleted, containing its unique ID.
   * @returns {void} Does not return any value.
   * @description
   *   - Throws an error if response status code indicates a client-side error (4xx).
   *   - Displays a toast message with the response message regardless of success or failure.
   *   - Invalidates the 'notifications' query to ensure UI reflects the latest state.
   *   - Captures errors and displays them using a separate error toast mechanism.
   */
  const deleteNotification = async (notification: NotificationsType) => {
    try {
      const reqBody = {
        notificationId: notification._id,
      };
      const res = await deleteNotificationMutation(reqBody);
      if (res?.statusCode >= 400 && res?.statusCode < 500)
        throw new Error(res.message);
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
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    } catch (error) {
      showErrorToast(error);
    }
  };

  const toggleSorting = (name: string, value?: number) => {
    updateFilter("sortingBy", name);
    updateFilter("sortingType", value ?? (filters.sortingType === 1 ? 2 : 1));
  };
  const normalizedFilters = useMemo(() => {
    return Object.fromEntries(
      Object.entries(selectedNotificationFilters).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join(",") : value,
      ]),
    );
  }, [selectedNotificationFilters]);

  const hasActiveFilter = useMemo(
    () => Object.values(normalizedFilters).some(Boolean),
    [normalizedFilters],
  );

  /**
   * Updates notification filters and UI state based on selected notification filter values.
   * @example
   * updateFilters()
   * // Updates filters and UI.
   * @param {Object} selectedNotificationFilters - Contains `fromDate` and `toDate` to refine notifications.
   * @returns {void} No return value.
   * @description
   *   - Converts `fromDate` and `toDate` to ISO format for consistency in filters.
   *   - Resets pagination to page 1 when filters are updated.
   *   - Toggles the red indicator dot for active filters.
   *   - Closes filter popover and calendar UI elements after updating.
   */
  const applySelectedFilters = () => {
    const fromDate = formatDateToISO(selectedNotificationFilters.fromDate);
    const toDate = formatDateToISO(selectedNotificationFilters.toDate);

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
    setSelectedNotificationFilters(initialSelectedFilters);
    setFilterPopoverOpen(false);
    setShowRedDot(false);
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    const fromDate = range?.from ?? undefined;
    const toDate = range?.to ?? fromDate ?? undefined;

    setSelectedNotificationFilters((prev) => ({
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
   * Toggles a notification filter value in the selectedNotificationFilters state.
   * @example
   * toggleNotificationFilter('email', 'selectedFilters');
   * // Adds 'email' to selectedFilters if not present, removes it if present.
   * @param {string} value - The notification filter value to be added or removed.
   * @param {keyof NotificationFilterOptions} key - The key corresponding to the filter category in the state.
   * @returns {void} Updates the selectedNotificationFilters state.
   * @description
   *   - Utilizes the `setSelectedNotificationFilters` function to update the state.
   *   - Handles both adding and removing values using conditional logic based on array presence.
   *   - Preserves other filter categories' values while modifying only the specified category.
   */
  const toggleValue = (
    value: string,
    key: keyof NotificationFilterOptionsType,
  ) => {
    setSelectedNotificationFilters((prev) => {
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
        <h1 className="text-lg font-semibold">Notification Management</h1>
        <div className="flex items-center gap-3">
          <div className="relative w-full max-w-[335px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              placeholder="Search by Subject"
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
                    <div className="space-y-2">
                      <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => toggleDropdown("userType")}
                      >
                        <h4 className="font-medium">
                          <img
                            src={UserType}
                            className="inline mr-2 w-[18px]"
                          />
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
                          {notificationUserTypesLabelAndValues.map(
                            ({ label, value }) => (
                              <label
                                key={value}
                                className="flex items-center select-none cursor-pointer gap-2"
                              >
                                <Checkbox
                                  checked={selectedNotificationFilters.userType?.includes(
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
                          Sent Date
                        </h4>
                      </div>
                      <div>
                        <div
                          className="flex items-center border rounded-md px-4 py-3 bg-gray-100 cursor-pointer"
                          onClick={() => setShowCalendar((prev) => !prev)}
                        >
                          <span className="flex-1 text-gray-700">
                            {selectedNotificationFilters.fromDate &&
                            selectedNotificationFilters.toDate ? (
                              <strong>
                                {formatDate(
                                  selectedNotificationFilters.fromDate,
                                  false,
                                )}
                                -&nbsp;
                                {formatDate(
                                  selectedNotificationFilters.toDate,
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
                            ref={calendarRef}
                            className="border rounded-md p-2"
                          >
                            <CalendarComponent
                              mode="range"
                              selected={{
                                from: selectedNotificationFilters.fromDate,
                                to: selectedNotificationFilters.toDate,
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
          {checkPermission({
            resource: RESOURCE.NOTIFICATIONS_MANAGEMENT,
            action: "edit",
          }) && (
            <Link
              to={{
                pathname: ROUTES.NOTIFICATIONS_MANAGEMENT_ADD,
                search: `?page=${queryFilter.page}`,
              }}
            >
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Plus />
                Add New Notification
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
                      className="flex items-center  hover:cursor-pointer whitespace-nowrap"
                      onClick={() => toggleSorting("Subject")}
                    >
                      Subject
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    User Type
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div
                      className="flex items-center hover:cursor-pointer whitespace-nowrap"
                      onClick={() => toggleSorting("Date")}
                    >
                      Sent On
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  {checkPermission({
                    resource: RESOURCE.NOTIFICATIONS_MANAGEMENT,
                    action: "edit",
                  }) && (
                    <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.docs.map((notification, index) => (
                  <TableRow key={notification._id} className="hover:bg-gray-50">
                    <TableCell className=" whitespace-nowrap">
                      {String(data.pagingCounter + index).padStart(2, "0")}
                    </TableCell>
                    <TableCell className="r whitespace-nowrap">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            to={{
                              pathname: `${ROUTES.NOTIFICATIONS_MANAGEMENT}/${notification._id}`,
                              search: `?page=${queryFilter.page}`,
                            }}
                            className=" underline"
                          >
                            {truncateWithEllipsis(
                              notification?.subject,
                              false,
                              15,
                            )}
                          </Link>
                        </TooltipTrigger>

                        <TooltipContent>{notification?.subject}</TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {
                        notificationUserTypesNumberToName[
                          notification.userType[0]
                        ]
                      }
                      {notification.userType.length > 1 ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-pointer">
                              &nbsp; +{notification.userType.length - 1}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>
                              {notification.userType
                                .map(
                                  (userTypeNumber: number) =>
                                    notificationUserTypesNumberToName[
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
                      {formatDate(notification.createdAt)}
                    </TableCell>
                    {checkPermission({
                      resource: RESOURCE.NOTIFICATIONS_MANAGEMENT,
                      action: "edit",
                    }) && (
                      <TableCell className=" whitespace-nowrap">
                        <DropdownMenu
                          open={openDropdownId === notification._id}
                          onOpenChange={(isOpen) =>
                            setOpenDropdownId(isOpen ? notification._id : null)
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
                                      src={Deactivated}
                                      className="w-[18px]"
                                    />
                                    Delete
                                  </span>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete this
                                      notification?
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogAction
                                      onClick={() => {
                                        setOpenDropdownId(null);
                                        deleteNotification(notification);
                                      }}
                                    >
                                      Delete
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
                ))}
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
          <NoRecordsFound titleSubject="Notification" />
        )}
      </div>
    </>
  );
};

export default NotificationList;
