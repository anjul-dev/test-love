import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/shared/components/UI/Button";
import { Input } from "@/shared/components/UI/Input";
import {
  Filter,
  ProductCategory as ProductCategoryImage,
  ProductType as ProductTypeImage,
  DateIcon,
  PencilEditIcon,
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
  capitalizeWords,
  cn,
  formatDate,
  formatDateToISO,
  sanitizePhoneNumber as sanitizeInput,
  truncateWithEllipsis,
} from "@/shared/lib/helperFunctions";

import {
  statusNumberToName,
  statusNameFormat,
  productUsageTypeNumberToName,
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
import { ProductUsageListQueryConfig } from "@/shared/services/queries/productUsage";
import {
  ProductUsageType,
  ProductUsageFilterType,
  ProductUsageFilterOptionsType,
} from "@/types/productUsage";
import { UpdateProductUsageStatusMutationConfig } from "@/shared/services/mutations/productUsage";
import { getStatusClass } from "../Products";
import checkPermission from "@/shared/lib/auth/permissions";
import {
  ProductCategoryQueryConfig,
  ProductTypesQueryConfig,
} from "@/shared/services/queries/product";
import { ProductCategoryType, ProductsType } from "@/types/product";

const initialSelectedFilters = {
  fromDate: undefined,
  toDate: undefined,
  productType: "",
  productCategory: "",
  type: "",
};

const ProductUsageList = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<null | string>();
  const [showCalendar, setShowCalendar] = useState(false);
  const [expandedDropdowns, setExpandedDropdowns] = useState({
    productType: false,
    productCategory: false,
    type: false,
  });

  const [filters, setFilters] = useState<ProductUsageFilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "Date",
  });
  const [selectedProductUsageFilters, setSelectedProductUsageFilters] =
    useState<ProductUsageFilterOptionsType>(initialSelectedFilters);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showRedDot, setShowRedDot] = useState(false);
  const [selectedProductTypeId, setSelectedProductTypeId] = useState("");

  const calendarRef = useRef<HTMLDivElement>(null);

  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { error: productTypeError, data: productTypes } = useQuery<
    ProductsType[]
  >(ProductTypesQueryConfig);
  const { data: productCategories, error: productCategoriesError } = useQuery<
    ProductCategoryType[]
  >(ProductCategoryQueryConfig(selectedProductTypeId));

  const { isFetching, error, data } = useQuery<ListType<ProductUsageType>>(
    ProductUsageListQueryConfig(queryFilter),
  );

  const { mutateAsync: updateProductUsageStatus } = useMutation(
    UpdateProductUsageStatusMutationConfig,
  );
  const updateFilter = (key: keyof ProductUsageFilterType, value: unknown) => {
    setFilters((prev) => ({
      ...prev,
      page: 1, // Reset the page to 1 when a filter is updated
      [key]: value,
    }));
  };
  /**
   * Syncs the status of a product usage and updates related data.
   * @example
   * sync(productUsage)
   * Function updates the status and refreshes the product usage queries.
   * @param {ProductUsageType} productUsage - The product usage object containing necessary details to update.
   * @returns {void} No return value is produced.
   * @description
   *   - Changes the status based on specific conditions.
   *   - Makes an asynchronous call to update the status and handles possible errors.
   *   - Displays a toast with the response message and invalidates the query cache if successful.
   *   - Shows error toast when an exception occurs during the process.
   */
  const updateProductUsage = async (productUsage: ProductUsageType) => {
    try {
      const reqBody = {
        status:
          productUsage.status === statusNumberToName[3]
            ? statusNumberToName[4]
            : statusNumberToName[3],
        productUsageId: productUsage._id,
      };
      const res = await updateProductUsageStatus(reqBody);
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
      queryClient.invalidateQueries({ queryKey: ["productUsages"] });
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
      Object.entries(selectedProductUsageFilters).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join(",") : value,
      ]),
    );
  }, [selectedProductUsageFilters]);

  const hasActiveFilter = useMemo(
    () => Object.values(normalizedFilters).some(Boolean),
    [normalizedFilters],
  );

  /**
   * Updates and normalizes product usage filters and UI elements.
   * @example
   * (selectedProductUsageFilters, normalizedFilters)
   * updates filters and UI states
   * @param {Object} selectedProductUsageFilters - Contains 'fromDate' and 'toDate' to be formatted.
   * @param {Object} normalizedFilters - Additional filters to be applied.
   * @returns {void} Updates filters, UI elements like filter popover, calendar visibility, and red dot indicator.
   * @description
   *   - Formats 'fromDate' and 'toDate' to ISO string.
   *   - Resets pagination to first page.
   *   - Closes filter popover and calendar.
   */
  const applySelectedFilters = () => {
    const fromDate = formatDateToISO(selectedProductUsageFilters.fromDate);
    const toDate = formatDateToISO(selectedProductUsageFilters.toDate);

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
    setSelectedProductUsageFilters(initialSelectedFilters);
    setFilterPopoverOpen(false);
    setShowRedDot(false);
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    const fromDate = range?.from ?? undefined;
    const toDate = range?.to ?? fromDate ?? undefined;

    setSelectedProductUsageFilters((prev) => ({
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
   * Toggles the presence of a value within a product usage filter option.
   * @example
   * toggleProductUsageFilter('sampleValue', 'optionKey')
   * { optionKey: ['updatedValue', 'sampleValue'] }
   * @param {string} value - The value to toggle in the selected product usage filters.
   * @param {keyof ProductUsageFilterOptions} key - The key of the product usage filter options to be updated.
   * @returns {void} The function updates the state without returning any value.
   * @description
   *   - Utilizes functional state updates to ensure the correct previous state is used.
   *   - Adds the value if it's not present in the current filter, removes it if present.
   *   - Ensures that the selected values are maintained in an array format.
   */
  const toggleValue = (
    value: string,
    key: keyof ProductUsageFilterOptionsType,
  ) => {
    setSelectedProductUsageFilters((prev) => {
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

  const handleProductTypeChange = (name: string, id: string) => {
    if (!selectedProductUsageFilters.productType?.includes(name)) {
      setSelectedProductTypeId(id);
    }
    toggleValue(name, "productType");
  };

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

  useEffect(() => {
    [error, productTypeError, productCategoriesError].forEach((err) => {
      if (err) showErrorToast(err);
    });
  }, [error, productTypeError, productCategoriesError]);

  return (
    <>
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-lg font-semibold">Product Usage Management</h1>
        <div className="flex items-center gap-3">
          <div className="relative w-full max-w-[335px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              placeholder="Search by Product Usage Title"
              className="pl-9 bg-white w-[335px]"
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
                                checked={selectedProductUsageFilters.productType?.includes(
                                  name,
                                )}
                                onCheckedChange={() =>
                                  handleProductTypeChange(name, _id)
                                }
                              />
                              {capitalizeWords(name)}
                            </label>
                          ),
                        )}
                      </div>
                    )}
                    <div
                      className={cn(
                        "flex items-center gap-2",
                        productCategories?.length
                          ? "cursor-pointer"
                          : "text-gray-500",
                      )}
                      onClick={() =>
                        productCategories?.length &&
                        toggleDropdown("productCategory")
                      }
                    >
                      <h4 className="font-medium">
                        <img
                          src={ProductCategoryImage}
                          className="inline mr-2"
                        />
                        Product Category
                      </h4>
                      <span className="ml-auto">
                        {expandedDropdowns.productCategory ? (
                          <ChevronUp className="size-4" />
                        ) : (
                          <ChevronDown className="size-4" />
                        )}
                      </span>
                    </div>
                    {expandedDropdowns.productCategory && (
                      <div className="mt-2 space-y-2">
                        {productCategories?.map(({ name, _id }) => (
                          <label
                            key={_id}
                            className="flex items-center select-none gap-2 cursor-pointer"
                          >
                            <Checkbox
                              checked={selectedProductUsageFilters.productCategory?.includes(
                                name,
                              )}
                              onCheckedChange={() =>
                                toggleValue(name, "productCategory")
                              }
                            />
                            {capitalizeWords(name)}
                          </label>
                        ))}
                      </div>
                    )}
                    <div
                      className="flex items-center gap-2 cursor-pointer"
                      onClick={() => toggleDropdown("type")}
                    >
                      <h4 className="font-medium">
                        <img src={ProductTypeImage} className="inline mr-2" />
                        Product Usage Type
                      </h4>
                      <span className="ml-auto">
                        {expandedDropdowns.type ? (
                          <ChevronUp className="size-4" />
                        ) : (
                          <ChevronDown className="size-4" />
                        )}
                      </span>
                    </div>
                    {expandedDropdowns.type && (
                      <div className="mt-2 space-y-2">
                        {Object.values(productUsageTypeNumberToName)?.map(
                          (name: string) => (
                            <label
                              key={name}
                              className="flex items-center select-none gap-2 cursor-pointer"
                            >
                              <Checkbox
                                checked={selectedProductUsageFilters.type?.includes(
                                  name,
                                )}
                                onCheckedChange={() =>
                                  toggleValue(name, "type")
                                }
                              />
                              {name}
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
                            {selectedProductUsageFilters.fromDate &&
                            selectedProductUsageFilters.toDate ? (
                              <strong>
                                {formatDate(
                                  selectedProductUsageFilters.fromDate,
                                  false,
                                )}
                                -&nbsp;
                                {formatDate(
                                  selectedProductUsageFilters.toDate,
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
                                from: selectedProductUsageFilters.fromDate,
                                to: selectedProductUsageFilters.toDate,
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
            resource: RESOURCE.PRODUCT_USAGE_MANAGEMENT,
            action: "edit",
          }) && (
            <Link
              to={{
                pathname: ROUTES.PRODUCT_USAGE_MANAGEMENT_ADD,
                search: `?page=${queryFilter.page}`,
              }}
            >
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Plus />
                Add New Product Usage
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
                      Product Usage Title
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Product Type
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Product Category
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Product Usage Type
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
                    resource: RESOURCE.PRODUCT_USAGE_MANAGEMENT,
                    action: "edit",
                  }) && (
                    <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.docs.map((productUsage, index) => (
                  <TableRow key={productUsage._id} className="hover:bg-gray-50">
                    <TableCell className=" whitespace-nowrap">
                      {String(data.pagingCounter + index).padStart(2, "0")}
                    </TableCell>
                    <TableCell className="r whitespace-nowrap">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            to={{
                              pathname: `${ROUTES.PRODUCT_USAGE_MANAGEMENT}/${productUsage._id}`,
                              search: `?page=${queryFilter.page}`,
                            }}
                            className=" underline"
                          >
                            {truncateWithEllipsis(
                              productUsage?.title,
                              false,
                              15,
                            )}
                          </Link>
                        </TooltipTrigger>

                        <TooltipContent>{productUsage?.title}</TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {productUsage.productType}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {productUsage.productCategory}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {productUsage.mediaType}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {formatDate(productUsage.createdAt)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={getStatusClass(productUsage.status)}>
                        {statusNameFormat[productUsage.status]}
                      </span>
                    </TableCell>
                    {checkPermission({
                      resource: RESOURCE.PRODUCT_USAGE_MANAGEMENT,
                      action: "edit",
                    }) && (
                      <TableCell className=" whitespace-nowrap">
                        <DropdownMenu
                          open={openDropdownId === productUsage._id}
                          onOpenChange={(isOpen) =>
                            setOpenDropdownId(isOpen ? productUsage._id : null)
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
                                  `${ROUTES.PRODUCT_USAGE_MANAGEMENT}/edit/${productUsage._id}?page=${queryFilter.page}`,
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
                                        productUsage.status ===
                                        statusNumberToName[3]
                                          ? Deactivated
                                          : Activated
                                      }
                                      className="w-[18px]"
                                    />
                                    {productUsage.status ===
                                    statusNumberToName[3]
                                      ? statusNumberToName[2]
                                      : statusNumberToName[1]}
                                  </span>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      {productUsage.status ===
                                      statusNumberToName[3]
                                        ? statusNumberToName[2]
                                        : statusNumberToName[1]}
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      {`Are you sure you want to ${
                                        productUsage.status ===
                                        statusNumberToName[3]
                                          ? statusNumberToName[2].toLocaleLowerCase()
                                          : statusNumberToName[1].toLocaleLowerCase()
                                      } this product usage?`}
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogAction
                                      onClick={() => {
                                        setOpenDropdownId(null);
                                        updateProductUsage(productUsage);
                                      }}
                                    >
                                      {productUsage.status ===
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
          <NoRecordsFound titleSubject="Product Usage" />
        )}
      </div>
    </>
  );
};

export default ProductUsageList;
