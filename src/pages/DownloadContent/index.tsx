import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/shared/components/UI/Button";
import { Input } from "@/shared/components/UI/Input";
import {
  Filter,
  ProductType as ProductTypeImage,
  DateIcon,
  PencilEditIcon,
  Deactivated,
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
import { ProductTypesQueryConfig } from "@/shared/services/queries/product";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  capitalizeWords,
  cn,
  formatDate,
  formatDateToISO,
  sanitizePhoneNumber as sanitizeInput,
  truncateWithEllipsis,
} from "@/shared/lib/helperFunctions";

import { redirect } from "@/shared/lib/navigate";
import Pagination from "@/shared/components/Pagination";
import NoRecordsFound from "@/shared/components/NoRecordFound";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/UI/Tooltip";
import { DateRange } from "react-day-picker";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { showErrorToast } from "@/shared/lib/showToast";
import { DownloadContentListQueryConfig } from "@/shared/services/queries/downloadContent";
import {
  DownloadContentType,
  DownloadContentFilterType,
  DownloadContentFilterOptionsType,
} from "@/types/downloadContent";
import { downloadContentTypeLabelAndValues } from "@/shared/lib/constants";
import checkPermission from "@/shared/lib/auth/permissions";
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
import { DeleteDownloadContentMutationConfig } from "@/shared/services/mutations/downloadContent";
import { toast } from "@/shared/hooks/useToast";
import { ProductsType } from "@/types/product";

const initialSelectedFilters = {
  productType: "",
  contentType: "",
  fromDate: undefined,
  toDate: undefined,
};

const DownloadContentList = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<null | string>();
  const [showCalendar, setShowCalendar] = useState(false);
  const [expandedDropdowns, setExpandedDropdowns] = useState({
    productType: false,
    contentType: false,
  });

  const [filters, setFilters] = useState<DownloadContentFilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "Date",
  });
  const [selectedDownloadContentFilters, setSelectedDownloadContentFilters] =
    useState<DownloadContentFilterOptionsType>(initialSelectedFilters);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showRedDot, setShowRedDot] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { isFetching, error, data } = useQuery<ListType<DownloadContentType>>(
    DownloadContentListQueryConfig(queryFilter),
  );
  const { mutateAsync: deleteDownloadContentMutation } = useMutation(
    DeleteDownloadContentMutationConfig,
  );
  const { error: productTypeError, data: productTypes } = useQuery<
    ProductsType[]
  >(ProductTypesQueryConfig);

  const updateFilter = (
    key: keyof DownloadContentFilterType,
    value: unknown,
  ) => {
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
  const normalizedFilters = useMemo(() => {
    return Object.fromEntries(
      Object.entries(selectedDownloadContentFilters).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join(",") : value,
      ]),
    );
  }, [selectedDownloadContentFilters]);

  const hasActiveFilter = useMemo(
    () => Object.values(normalizedFilters).some(Boolean),
    [normalizedFilters],
  );

  /**
   * Synchronizes download content deletion with the backend and updates the UI.
   * @example
   * sync(download content)
   * undefined
   * @param {DownloadContent} downloadContent - The download content object to be deleted, containing its unique ID.
   * @returns {void} Does not return any value.
   * @description
   *   - Throws an error if response status code indicates a client-side error (4xx).
   *   - Displays a toast message with the response message regardless of success or failure.
   *   - Invalidates the 'downloadContents' query to ensure UI reflects the latest state.
   *   - Captures errors and displays them using a separate error toast mechanism.
   */
  const deleteDownloadContent = async (
    downloadContent: DownloadContentType,
  ) => {
    try {
      const reqBody = {
        downloadContentId: downloadContent._id,
      };
      const res = await deleteDownloadContentMutation(reqBody);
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
      queryClient.invalidateQueries({ queryKey: ["downloadContents"] });
    } catch (error) {
      showErrorToast(error);
    }
  };

  /**
   * Updates and normalizes date filters for the download content page.
   * @example
   * updateFilterOptions()
   * // No return value
   * @param {Object} selectedDownloadContentFilters - Contains fromDate and toDate properties to filter content.
   * @returns {void} No value is returned.
   * @description
   *   - Formats date inputs to ISO standard.
   *   - Sets filter page number to 1 on update.
   *   - Closes the calendar and filter popover.
   *   - Shows a red dot indicator if any filter is active.
   */
  const applySelectedFilters = () => {
    const fromDate = formatDateToISO(selectedDownloadContentFilters.fromDate);
    const toDate = formatDateToISO(selectedDownloadContentFilters.toDate);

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
    setSelectedDownloadContentFilters(initialSelectedFilters);
    setFilterPopoverOpen(false);
    setShowRedDot(false);
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    const fromDate = range?.from ?? undefined;
    const toDate = range?.to ?? fromDate ?? undefined;

    setSelectedDownloadContentFilters((prev) => ({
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
   * Updates the selected filters for downloadable content based on the given value and key.
   * @example
   * updateSelectedFilters('newValue', 'existingKey')
   * { 'existingKey': ['newValue'] }
   * @param {string} value - The value to be toggled in the filter options.
   * @param {keyof DownloadContentFilterOptions} key - The key representing the filter category.
   * @returns {void} Updates the state with the new filter selections.
   * @description
   *   - If the value is already present in the selected filters, it will be removed. If absent, it will be added.
   *   - Operates directly on the state using the state setter function.
   *   - Uses a functional update for setSelectedDownloadContentFilters to ensure state consistency.
   */
  const toggleValue = (
    value: string,
    key: keyof DownloadContentFilterOptionsType,
  ) => {
    setSelectedDownloadContentFilters((prev) => {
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
    [error, productTypeError].forEach((err) => {
      if (err) showErrorToast(err);
    });
  }, [error, productTypeError]);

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
        <h1 className="text-lg font-semibold">Download Content Management</h1>
        <div className="flex items-center gap-3">
          <div className="relative w-full max-w-[335px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              placeholder="Search by Product Category"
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
                      onClick={() => toggleDropdown("productType")}
                    >
                      <h4 className="font-medium">
                        <img src={ProductTypeImage} className="inline mr-2" />
                        Product Type
                      </h4>
                      <span className="ml-auto">
                        {expandedDropdowns.productType ? (
                          <ChevronUp className="size-4" />
                        ) : (
                          <ChevronDown className="size-4" />
                        )}
                      </span>
                    </div>
                    {expandedDropdowns.productType && (
                      <div className="mt-2 space-y-2">
                        {productTypes?.map(
                          ({ name, _id }: { name: string; _id: string }) => (
                            <label
                              key={_id}
                              className="flex items-center select-none cursor-pointer gap-2"
                            >
                              <Checkbox
                                checked={selectedDownloadContentFilters.productType?.includes(
                                  name,
                                )}
                                onCheckedChange={() =>
                                  toggleValue(name, "productType")
                                }
                              />
                              {capitalizeWords(name)}
                            </label>
                          ),
                        )}
                      </div>
                    )}
                    <div
                      className="flex items-center gap-2 cursor-pointer"
                      onClick={() => toggleDropdown("contentType")}
                    >
                      <h4 className="font-medium">
                        <img src={ProductTypeImage} className="inline mr-2" />
                        Content Type
                      </h4>
                      <span className="ml-auto">
                        {expandedDropdowns.contentType ? (
                          <ChevronUp className="size-4" />
                        ) : (
                          <ChevronDown className="size-4" />
                        )}
                      </span>
                    </div>
                    {expandedDropdowns.contentType && (
                      <div className="mt-2 space-y-2">
                        {downloadContentTypeLabelAndValues?.map(
                          ({ label, value }) => (
                            <label
                              key={value}
                              className="flex items-center select-none gap-2 cursor-pointer"
                            >
                              <Checkbox
                                checked={selectedDownloadContentFilters.contentType?.includes(
                                  value,
                                )}
                                onCheckedChange={() =>
                                  toggleValue(value, "contentType")
                                }
                              />
                              {label}
                            </label>
                          ),
                        )}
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
                            {selectedDownloadContentFilters.fromDate &&
                            selectedDownloadContentFilters.toDate ? (
                              <strong>
                                {formatDate(
                                  selectedDownloadContentFilters.fromDate,
                                  false,
                                )}
                                -&nbsp;
                                {formatDate(
                                  selectedDownloadContentFilters.toDate,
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
                                from: selectedDownloadContentFilters.fromDate,
                                to: selectedDownloadContentFilters.toDate,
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
            resource: RESOURCE.DOWNLOAD_CONTENT_MANAGEMENT,
            action: "edit",
          }) && (
            <Link
              to={{
                pathname: ROUTES.DOWNLOAD_CONTENT_MANAGEMENT_ADD,
                search: `?page=${queryFilter.page}`,
              }}
            >
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Plus />
                Add New Content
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
                    Product Category
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Product Type
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Content Type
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
                  {checkPermission({
                    resource: RESOURCE.DOWNLOAD_CONTENT_MANAGEMENT,
                    action: "edit",
                  }) && (
                    <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.docs.map((downloadContent, index) => (
                  <TableRow
                    key={downloadContent._id}
                    className="hover:bg-gray-50"
                  >
                    <TableCell className=" whitespace-nowrap">
                      {String(data.pagingCounter + index).padStart(2, "0")}
                    </TableCell>
                    <TableCell className="r whitespace-nowrap">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            to={{
                              pathname: `${ROUTES.DOWNLOAD_CONTENT_MANAGEMENT}/${downloadContent._id}`,
                              search: `?page=${queryFilter.page}`,
                            }}
                            className=" underline"
                          >
                            {truncateWithEllipsis(
                              downloadContent?.productCategory,
                              false,
                              15,
                            )}
                          </Link>
                        </TooltipTrigger>

                        <TooltipContent>
                          {downloadContent?.productCategory}
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {downloadContent.productType}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {downloadContent.contentType}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {formatDate(downloadContent.createdAt)}
                    </TableCell>
                    {checkPermission({
                      resource: RESOURCE.DOWNLOAD_CONTENT_MANAGEMENT,
                      action: "edit",
                    }) && (
                      <TableCell className=" whitespace-nowrap">
                        <DropdownMenu
                          open={openDropdownId === downloadContent._id}
                          onOpenChange={(isOpen) =>
                            setOpenDropdownId(
                              isOpen ? downloadContent._id : null,
                            )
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
                                  `${ROUTES.DOWNLOAD_CONTENT_MANAGEMENT}/edit/${downloadContent._id}?page=${queryFilter.page}`,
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
                                      downlaoad content?
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogAction
                                      onClick={() => {
                                        setOpenDropdownId(null);
                                        deleteDownloadContent(downloadContent);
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
          <NoRecordsFound titleSubject="Download Content" />
        )}
      </div>
    </>
  );
};

export default DownloadContentList;
