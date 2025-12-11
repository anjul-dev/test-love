import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/shared/components/UI/Button";
import { Input } from "@/shared/components/UI/Input";
import {
  Filter,
  ProductCategory,
  ProductType,
  StatusIcon,
  DateIcon,
  PencilEditIcon,
  Deactivated,
  Activated,
  UserType,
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
  statusLabelAndValue,
  statusNumberToName,
  statusNameFormat,
  bannerUserTypesNumberToName,
  promotionTypeNumberToName,
  promotionCategoryNumberToName,
  bannerUserTypesLabelAndValues,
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
import { PromotionListQueryConfig } from "@/shared/services/queries/promotion";
import {
  PromotionType,
  PromotionFilterType,
  PromotionFilterOptionsType,
} from "@/types/promotion";
import { UpdatePromotionStatusMutationConfig } from "@/shared/services/mutations/promotion";
import { getStatusClass } from "../Products";
import checkPermission from "@/shared/lib/auth/permissions";

const initialSelectedFilters = {
  status: "",
  fromDate: undefined,
  toDate: undefined,
  promotionType: "",
  promotionCategory: "",
  userType: "",
};

const PromotionList = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<null | string>();
  const [showCalendar, setShowCalendar] = useState(false);
  const [expandedDropdowns, setExpandedDropdowns] = useState({
    status: false,
    promotionCategory: false,
    promotionType: false,
    userType: false,
  });

  const [filters, setFilters] = useState<PromotionFilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "Date",
  });
  const [selectedPromotionFilters, setSelectedPromotionFilters] =
    useState<PromotionFilterOptionsType>(initialSelectedFilters);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showRedDot, setShowRedDot] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { isFetching, error, data } = useQuery<ListType<PromotionType>>(
    PromotionListQueryConfig(queryFilter),
  );

  const { mutateAsync: updatePromotionStatus } = useMutation(
    UpdatePromotionStatusMutationConfig,
  );
  const updateFilter = (key: keyof PromotionFilterType, value: unknown) => {
    setFilters((prev) => ({
      ...prev,
      page: 1, // Reset the page to 1 when a filter is updated
      [key]: value,
    }));
  };
  /**
   * Toggles the status of a given promotion and updates the UI accordingly.
   * @example
   * sync(promotionObj)
   * Undefined (side effects: UI update, notifications)
   * @param {Promotion} promotion - The promotion object which contains its current status and ID.
   * @returns {Promise<void>} Executes updates and notifications based on response.
   * @description
   *   - Status change is toggled between specific numerical values: 3 and 4.
   *   - Handles API response errors specifically within the 400 to 499 range.
   *   - Utilizes query invalidation to refresh related promotion data in UI.
   *   - Shows error notifications using a toast if API call fails.
   */
  const updatePromotion = async (promotion: PromotionType) => {
    try {
      const reqBody = {
        status:
          promotion.status === statusNumberToName[3]
            ? statusNumberToName[4]
            : statusNumberToName[3],
        promotionId: promotion._id,
      };
      const res = await updatePromotionStatus(reqBody);
      if (res.statusCode >= 400 && res.statusCode < 500)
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
      queryClient.invalidateQueries({ queryKey: ["promotions"] });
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
      Object.entries(selectedPromotionFilters).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join(",") : value,
      ]),
    );
  }, [selectedPromotionFilters]);

  const hasActiveFilter = useMemo(
    () => Object.values(normalizedFilters).some(Boolean),
    [normalizedFilters],
  );

  /**
   * Updates promotion filters based on selected date and predefined filter settings.
   * @example
   * updatePromotionFilters()
   * // Example behavior: Updates filters with ISO date format from selected filters.
   * @param {Object} selectedPromotionFilters - Filters including date range selected by user.
   * @returns {void} No return value, but it updates the state of filters and UI elements.
   * @description
   *   - Converts selected dates to ISO format for consistent filter handling.
   *   - Resets page number to 1 to reflect new filter results.
   *   - Adjusts UI elements related to filter status, popover, and calendar visibility.
   */
  const applySelectedFilters = () => {
    const fromDate = formatDateToISO(selectedPromotionFilters.fromDate);
    const toDate = formatDateToISO(selectedPromotionFilters.toDate);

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
    setSelectedPromotionFilters(initialSelectedFilters);
    setFilterPopoverOpen(false);
    setShowRedDot(false);
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    const fromDate = range?.from ?? undefined;
    const toDate = range?.to ?? fromDate ?? undefined;

    setSelectedPromotionFilters((prev) => ({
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
   * Updates the selected promotion filters by toggling the specified value.
   * @example
   * updateSelectedFilters("discount", "category")
   * // Adds or removes "discount" from the selected values under "category".
   * @param {string} value - The value to be toggled in the selected promotion filters.
   * @param {keyof PromotionFilterOptions} key - The key representing the category of promotion filters.
   * @returns {void} Doesn't return anything as it directly updates the state.
   * @description
   *   - Utilizes the functional form of `setSelectedPromotionFilters` to ensure consistent state updates.
   *   - If the value is already present, it removes it; otherwise, it adds the value.
   *   - Handles scenarios where previous selected values are arrays or non-arrays.
   */
  const toggleValue = (
    value: string,
    key: keyof PromotionFilterOptionsType,
  ) => {
    setSelectedPromotionFilters((prev) => {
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
        <h1 className="text-lg font-semibold">Newsroom Management</h1>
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
                  <div className="space-y-4">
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
                              checked={selectedPromotionFilters.status?.includes(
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
                    <div
                      className="flex items-center gap-2 cursor-pointer"
                      onClick={() => toggleDropdown("promotionType")}
                    >
                      <h4 className="font-medium">
                        <img src={ProductType} className="inline mr-2" />
                        Newsroom Type
                      </h4>
                      <span className="ml-auto">
                        {expandedDropdowns.promotionType ? (
                          <ChevronUp className="size-4" />
                        ) : (
                          <ChevronDown className="size-4" />
                        )}
                      </span>
                    </div>
                    {expandedDropdowns.promotionType && (
                      <div className="mt-2 space-y-2">
                        {Object.values(promotionTypeNumberToName)?.map(
                          (name: string) => (
                            <label
                              key={name}
                              className="flex items-center select-none gap-2 cursor-pointer"
                            >
                              <Checkbox
                                checked={selectedPromotionFilters.promotionType?.includes(
                                  name,
                                )}
                                onCheckedChange={() =>
                                  toggleValue(name, "promotionType")
                                }
                              />
                              {name}
                            </label>
                          ),
                        )}
                      </div>
                    )}
                    <div className="space-y-2">
                      <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => toggleDropdown("promotionCategory")}
                      >
                        <h4 className="font-medium">
                          <img
                            src={ProductCategory}
                            className="inline mr-2 w-[18px]"
                          />
                          Newsroom Category
                        </h4>
                        <span className="ml-auto">
                          {expandedDropdowns.promotionCategory ? (
                            <ChevronUp className="size-4" />
                          ) : (
                            <ChevronDown className="size-4" />
                          )}
                        </span>
                      </div>
                      {expandedDropdowns.promotionCategory && (
                        <div className="mt-2 space-y-2">
                          {Object.values(promotionCategoryNumberToName).map(
                            (value) => (
                              <label
                                key={value}
                                className="flex items-center select-none cursor-pointer gap-2"
                              >
                                <Checkbox
                                  checked={selectedPromotionFilters.promotionCategory?.includes(
                                    value,
                                  )}
                                  onCheckedChange={() =>
                                    toggleValue(value, "promotionCategory")
                                  }
                                />
                                {value}
                              </label>
                            ),
                          )}
                        </div>
                      )}
                    </div>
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
                          {bannerUserTypesLabelAndValues.map(
                            ({ label, value }) => (
                              <label
                                key={value}
                                className="flex items-center select-none cursor-pointer gap-2"
                              >
                                <Checkbox
                                  checked={selectedPromotionFilters.userType?.includes(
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
                            {selectedPromotionFilters.fromDate &&
                            selectedPromotionFilters.toDate ? (
                              <strong>
                                {formatDate(
                                  selectedPromotionFilters.fromDate,
                                  false,
                                )}
                                -&nbsp;
                                {formatDate(
                                  selectedPromotionFilters.toDate,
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
                                from: selectedPromotionFilters.fromDate,
                                to: selectedPromotionFilters.toDate,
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
            resource: RESOURCE.NEWSROOM_MANAGEMENT,
            action: "edit",
          }) && (
            <Link
              to={{
                pathname: ROUTES.PROMOTIONS_MANAGEMENT_ADD,
                search: `?page=${queryFilter.page}`,
              }}
            >
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Plus />
                Add New Newsroom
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
                      onClick={() => toggleSorting("Title")}
                    >
                      Title
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Newsroom Category
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Newsroom Type
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    User Type
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Sorting Position
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Sorting Date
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
                    resource: RESOURCE.NEWSROOM_MANAGEMENT,
                    action: "edit",
                  }) && (
                    <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.docs.map((promotion, index) => (
                  <TableRow key={promotion._id} className="hover:bg-gray-50">
                    <TableCell className=" whitespace-nowrap">
                      {String(data.pagingCounter + index).padStart(2, "0")}
                    </TableCell>
                    <TableCell className="r whitespace-nowrap">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            to={{
                              pathname: `${ROUTES.PROMOTIONS_MANAGEMENT}/${promotion._id}`,
                              search: `?page=${queryFilter.page}`,
                            }}
                            className=" underline"
                          >
                            {truncateWithEllipsis(promotion?.title, false, 15)}
                          </Link>
                        </TooltipTrigger>

                        <TooltipContent>{promotion?.title}</TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {promotion.promotionCategory}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {promotion.promotionType}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {bannerUserTypesNumberToName[promotion.userType[0]]}
                      {promotion.userType.length > 1 ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-pointer">
                              &nbsp; +{promotion.userType.length - 1}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>
                              {promotion.userType
                                .map(
                                  (userTypeNumber: number) =>
                                    bannerUserTypesNumberToName[userTypeNumber],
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
                      {promotion.sortingIndex}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {formatDate(promotion.sortingDate)}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {formatDate(promotion.createdAt)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={getStatusClass(promotion.status)}>
                        {statusNameFormat[promotion.status]}
                      </span>
                    </TableCell>
                    {checkPermission({
                      resource: RESOURCE.NEWSROOM_MANAGEMENT,
                      action: "edit",
                    }) && (
                      <TableCell className=" whitespace-nowrap">
                        <DropdownMenu
                          open={openDropdownId === promotion._id}
                          onOpenChange={(isOpen) =>
                            setOpenDropdownId(isOpen ? promotion._id : null)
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
                                  `${ROUTES.PROMOTIONS_MANAGEMENT}/edit/${promotion._id}?page=${queryFilter.page}`,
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
                                        promotion.status ===
                                        statusNumberToName[3]
                                          ? Deactivated
                                          : Activated
                                      }
                                      className="w-[18px]"
                                    />
                                    {promotion.status === statusNumberToName[3]
                                      ? statusNumberToName[2]
                                      : statusNumberToName[1]}
                                  </span>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      {promotion.status ===
                                      statusNumberToName[3]
                                        ? statusNumberToName[2]
                                        : statusNumberToName[1]}
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      {`Are you sure you want to ${
                                        promotion.status ===
                                        statusNumberToName[3]
                                          ? statusNumberToName[2].toLocaleLowerCase()
                                          : statusNumberToName[1].toLocaleLowerCase()
                                      } this newsroom?`}
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogAction
                                      onClick={() => {
                                        setOpenDropdownId(null);
                                        updatePromotion(promotion);
                                      }}
                                    >
                                      {promotion.status ===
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
          <NoRecordsFound titleSubject="Newsroom" />
        )}
      </div>
    </>
  );
};

export default PromotionList;
