import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/shared/components/UI/Button";
import { Input } from "@/shared/components/UI/Input";
import {
  Filter,
  ProductCategory as ProductCategoryImage,
  ProductType as ProductTypeImage,
  StatusIcon,
  DateIcon,
  PencilEditIcon,
  ViewDetailsIcon,
  Deactivated,
  TrendingIcon,
  FavouriteIcon,
  NewArrivalsIcon,
  RemoveArrivalsIcon,
  MostSellingIcon,
  RemoveMostSellingIcon,
  Activated,
  UnfavouriteIcon,
  RemoveTrendingIcon,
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
  Minus,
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
import {
  ProductCategoryQueryConfig,
  ProductListQueryConfig,
  ProductTypesQueryConfig,
} from "@/shared/services/queries/product";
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
  AddProductToMayLikeMutationConfig,
  AddProductToMostSellingMutationConfig,
  AddProductToNewArrivalMutationConfig,
  AddProductToTrendingMutationConfig,
  UpdateProductStatusMutationConfig,
} from "@/shared/services/mutations/product";
import {
  statusLabelAndValue,
  productSubStatusLabelAndValue,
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
import {
  ProductType,
  ProductCategoryType,
  ProductFilterType,
  ProductFilterOptionsType,
  ProductsType,
  UpdateProductType,
} from "@/types/product";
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
import checkPermission from "@/shared/lib/auth/permissions";

const productSubStatus = {
  productMayLike: "Product May Like",
  isMostSelling: "Most Selling",
  isTrending: "Trending",
  isNewArrival: "New Arrival",
} as StringMapType;

export const getStatusClass = (status: string) => {
  if (status === statusNumberToName[3])
    return "text-green-600 font-bold px-3 py-1 rounded-full text-xs relative green-status relative green-status after:content-[''] after:absolute after:top-[9px] after:left-[2px] after:w-[5px] after:h-[5px] after:bg-green-500 after:rounded-full";

  if (status === statusNumberToName[5])
    return "text-gray-500 font-bold px-3 py-1 rounded-full text-xs relative green-status relative green-status after:content-[''] after:absolute after:top-[9px] after:left-[2px] after:w-[5px] after:h-[5px] after:bg-gray-500 after:rounded-full";

  if ([statusNumberToName[4], statusNumberToName[6]].includes(status))
    return "text-red-600 px-3 py-1 rounded-full text-xs  relative green-status after:content-[''] after:absolute after:top-[9px] after:left-[2px] after:w-[5px] after:h-[5px] after:bg-red-500 after:rounded-full";
};

const initialSelectedFilters = {
  status: "",
  subStatus: "",
  fromDate: undefined,
  toDate: undefined,
  productType: "",
  productCategory: "",
};
/**
 * Evaluates product statuses and determines active ones.
 * @example
 * analyzeProductStatus(true, false, true, true)
 * // Returns: { activeSubStatus: ['Most Selling', 'New Arrival', 'Product May Like'], trueCount: 2 }
 * @param {boolean} isMostSelling - Indicates if the product is a top seller.
 * @param {boolean} isTrending - Indicates if the product is currently trending.
 * @param {boolean} isNewArrival - Indicates if the product is a new addition.
 * @param {boolean} productMayLike - Indicates if the product might be liked by customers.
 * @returns {{activeSubStatus: Array<string>, trueCount: number}} Object with active product statuses and adjusted true count.
 * @description
 * - Combines status flags into an object for iteration.
 * - Adjusts the `trueCount` by decrementing one if multiple statuses are true.
 * - Returns an object with active statuses and adjusted true count.
 */
const getFirstTrueAndRemainingCount = (
  isMostSelling: boolean,
  isTrending: boolean,
  isNewArrival: boolean,
  productMayLike: boolean,
) => {
  const data = {
    isMostSelling,
    isTrending,
    isNewArrival,
    productMayLike,
  } as StringBooleanMapType;

  const activeSubStatus = [];
  let trueCount = 0;

  // Loop through the properties and count
  for (const key in data) {
    if (data[key]) {
      trueCount += 1;
      activeSubStatus.push(productSubStatus[key]);
    }
  }

  return {
    activeSubStatus,
    trueCount: trueCount > 1 ? trueCount - 1 : 0,
  };
};

const Products = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<null | string>();
  const [showCalendar, setShowCalendar] = useState(false);
  const [productCategories, setProductCategories] = useState<
    ProductCategoryType[]
  >([]);
  const [expandedDropdowns, setExpandedDropdowns] = useState({
    status: false,
    subStatus: false,
    productCategory: false,
    productType: false,
  });

  const [filters, setFilters] = useState<ProductFilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "Date",
  });
  const [selectedProductTypeId, setSelectedProductTypeId] = useState("");
  const [selectedProductFilters, setSelectedProductFilters] =
    useState<ProductFilterOptionsType>(initialSelectedFilters);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showRedDot, setShowRedDot] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { isFetching, error, data } = useQuery<ListType<ProductType>>(
    ProductListQueryConfig(queryFilter),
  );
  const { error: productTypeError, data: productTypes } = useQuery<
    ProductsType[]
  >(ProductTypesQueryConfig);
  const { data: productCategoriesData, error: productCategoriesError } =
    useQuery(ProductCategoryQueryConfig(selectedProductTypeId));

  const { mutateAsync: updateProductStatus } = useMutation(
    UpdateProductStatusMutationConfig,
  );
  const { mutateAsync: addProductToMostSelling } = useMutation(
    AddProductToMostSellingMutationConfig,
  );
  const { mutateAsync: addProductToTrending } = useMutation(
    AddProductToTrendingMutationConfig,
  );
  const { mutateAsync: addProductToMayLike } = useMutation(
    AddProductToMayLikeMutationConfig,
  );
  const { mutateAsync: addProductToNewArrival } = useMutation(
    AddProductToNewArrivalMutationConfig,
  );

  const updateFilter = (key: keyof ProductFilterType, value: unknown) => {
    setFilters((prev) => ({
      ...prev,
      page: 1, // Reset the page to 1 when a filter is updated
      [key]: value,
    }));
  };

  const toggleSorting = () =>
    updateFilter("sortingType", filters.sortingType === 1 ? 2 : 1);

  /**
   * Determines the update data for a given product based on the update type.
   * @example
   * product({id: 1, status: 'active'}, 'status')
   * // { mutationFn: updateProductStatus, dataToUpdate: { status: 'inactive' } }
   * @param {Product} product - The product object containing details like status, isMostSelling, etc.
   * @param {UpdateProduct} type - The type of update to perform on the product; can be one of 'status', 'mostSelling', 'trending', 'newArrivals', or 'youMayLike'.
   * @returns {Object} An object containing a mutation function and the relevant data to update the product.
   * @description
   *   - Uses a switch statement to determine the action based on the type parameter.
   *   - Changes the status between two values if 'status' is specified.
   *   - Toggles boolean values for other types such as 'mostSelling', 'trending', etc.
   */
  const getMutationFnAndReqBody = (
    product: ProductType,
    type: UpdateProductType,
  ) => {
    switch (type) {
      case "status":
        return {
          mutationFn: updateProductStatus,
          dataToUpdate: {
            status:
              product.status === statusNumberToName[3]
                ? statusNumberToName[4]
                : statusNumberToName[3],
          },
        };
      case "mostSelling":
        return {
          mutationFn: addProductToMostSelling,
          dataToUpdate: {
            isMostSelling: !product.isMostSelling,
          },
        };
      case "trending":
        return {
          mutationFn: addProductToTrending,
          dataToUpdate: {
            isTrending: !product.isTrending,
          },
        };
      case "newArrivals":
        return {
          mutationFn: addProductToNewArrival,
          dataToUpdate: {
            isNewArrival: !product.isNewArrival,
          },
        };
      case "youMayLike":
        return {
          mutationFn: addProductToMayLike,
          dataToUpdate: {
            productMayLike: !product.productMayLike,
          },
        };
    }
  };

  /**
   * Syncs product data with the server based on the update type.
   * @example
   * sync(product, type)
   * undefined
   * @param {Product} product - The product object that needs to be updated.
   * @param {UpdateProduct} type - The type of update operation to perform on the product.
   * @returns {void} No return value.
   * @description
   *   - Uses a mutation function to send updated product data to the server.
   *   - Displays a toast notification with the response message upon success.
   *   - Invalidates product queries to ensure data consistency.
   *   - Displays an error toast in case of a failure.
   */
  const updateProduct = async (
    product: ProductType,
    type: UpdateProductType,
  ) => {
    try {
      const { dataToUpdate, mutationFn } = getMutationFnAndReqBody(
        product,
        type,
      );
      const reqBody = {
        ...dataToUpdate,
        productId: product._id,
      };
      const res = await mutationFn(reqBody);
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
      queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (error) {
      showErrorToast(error);
    }
  };

  const normalizedFilters = useMemo(() => {
    return Object.fromEntries(
      Object.entries(selectedProductFilters).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join(",") : value,
      ]),
    );
  }, [selectedProductFilters]);

  const hasActiveFilter = useMemo(
    () => Object.values(normalizedFilters).some(Boolean),
    [normalizedFilters],
  );

  /**
   * Updates filter state with date range and normalized filters, then manages UI states.
   * @example
   * updateFilters()
   * // Updates the filters and UI components depending on the active filter state.
   * @param {object} selectedProductFilters - Contains the fromDate and toDate to be formatted to ISO strings.
   * @returns {void} No return value.
   * @description
   *   - Converts the fromDate and toDate to ISO format before updating the filters.
   *   - Resets the pagination to the first page after updating filters.
   *   - Toggles visibility of UI elements like red dot indicators and calendar popovers based on active filters.
   */
  const applySelectedFilters = () => {
    const fromDate = formatDateToISO(selectedProductFilters.fromDate);
    const toDate = formatDateToISO(selectedProductFilters.toDate);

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
    setSelectedProductFilters(initialSelectedFilters);
    setFilterPopoverOpen(false);
    setShowRedDot(false);
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    const fromDate = range?.from ?? undefined;
    const toDate = range?.to ?? fromDate ?? undefined;

    setSelectedProductFilters((prev) => ({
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
  const handleProductTypeChange = (name: string, id: string) => {
    if (!selectedProductFilters.productType?.includes(name)) {
      setSelectedProductTypeId(id);
    }
    toggleValue(name, "productType");
  };

  // Utility function to toggle checkbox values
  /**
   * Toggles a value within a specific product filter key.
   * @example
   * toggleFilterValue('electronics', 'category')
   * Updated product filters with 'electronics' added or removed from category.
   * @param {string} value - The value to be toggled within the filter options.
   * @param {keyof ProductFilterOptions} key - The filter key where the value will be toggled.
   * @returns {void} The function updates global state directly and does not return anything.
   * @description
   *   - If the value exists within the filter, it will be removed; if not, it will be added.
   *   - It ensures that the product filter options can handle multiple values for a given key.
   */
  const toggleValue = (value: string, key: keyof ProductFilterOptionsType) => {
    setSelectedProductFilters((prev) => {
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
    if (!productCategoriesData) return;

    setProductCategories((prev) => {
      const prevMap = new Map(prev.map((item) => [item._id, item]));

      for (const item of productCategoriesData) {
        if (!prevMap.has(item._id)) {
          prevMap.set(item._id, item);
        }
      }

      return Array.from(prevMap.values());
    });
  }, [productCategoriesData]);

  useEffect(() => {
    [error, productTypeError, productCategoriesError].forEach((err) => {
      if (err) showErrorToast(err);
    });
  }, [error, productTypeError, productCategoriesError]);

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
        <h1 className="text-lg font-semibold">Product Management</h1>
        <div className="flex items-center gap-3">
          <div className="relative w-full max-w-[335px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              placeholder="Search by Model Number"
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
                              checked={selectedProductFilters.status?.includes(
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
                      onClick={() => toggleDropdown("subStatus")}
                    >
                      <h4 className="font-medium">
                        <img src={StatusIcon} className="inline mr-2" /> Sub
                        Status
                      </h4>
                      <span className="ml-auto">
                        {expandedDropdowns.subStatus ? (
                          <ChevronUp className="size-4" />
                        ) : (
                          <ChevronDown className="size-4" />
                        )}
                      </span>
                    </div>
                    {expandedDropdowns.subStatus && (
                      <div className="mt-2 space-y-2">
                        {productSubStatusLabelAndValue.map(
                          ({ label, value }) => (
                            <label
                              key={value}
                              className="flex items-center select-none cursor-pointer gap-2"
                            >
                              <Checkbox
                                checked={selectedProductFilters.subStatus?.includes(
                                  value,
                                )}
                                onCheckedChange={() =>
                                  toggleValue(value, "subStatus")
                                }
                              />
                              {label}
                            </label>
                          ),
                        )}
                      </div>
                    )}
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
                                checked={selectedProductFilters.productType?.includes(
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
                        productCategories.length
                          ? "cursor-pointer"
                          : "text-gray-500",
                      )}
                      onClick={() =>
                        productCategories.length &&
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
                              checked={selectedProductFilters.productCategory?.includes(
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
                            {selectedProductFilters.fromDate &&
                            selectedProductFilters.toDate ? (
                              <strong>
                                {formatDate(
                                  selectedProductFilters.fromDate,
                                  false,
                                )}
                                -&nbsp;
                                {formatDate(
                                  selectedProductFilters.toDate,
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
                                from: selectedProductFilters.fromDate,
                                to: selectedProductFilters.toDate,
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
            resource: RESOURCE.PRODUCTS_MANAGEMENT,
            action: "edit",
          }) && (
            <Link
              to={{
                pathname: ROUTES.PRODUCTS_MANAGEMENT_ADD,
                search: `?page=${queryFilter.page}`,
              }}
            >
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Plus />
                Add New Product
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
                    Model Number
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Product Type
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Product Category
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
                      onClick={toggleSorting}
                    >
                      Added On
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Status
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Sub Status
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.docs.map((product, index) => {
                  const {
                    isMostSelling,
                    isTrending,
                    isNewArrival,
                    productMayLike,
                  } = product;
                  const { activeSubStatus, trueCount } =
                    getFirstTrueAndRemainingCount(
                      isMostSelling,
                      isTrending,
                      isNewArrival,
                      productMayLike,
                    );
                  return (
                    <TableRow key={product._id} className="hover:bg-gray-50">
                      <TableCell className=" whitespace-nowrap">
                        {String(data.pagingCounter + index).padStart(2, "0")}
                      </TableCell>
                      <TableCell className="r whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              to={{
                                pathname: `${ROUTES.PRODUCTS_MANAGEMENT}/${product._id}`,
                                search: `?page=${queryFilter.page}`,
                              }}
                              className=" underline"
                            >
                              {truncateWithEllipsis(
                                product?.modelNumber,
                                false,
                                15,
                              )}
                            </Link>
                          </TooltipTrigger>

                          <TooltipContent>
                            {product?.modelNumber}
                          </TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {product.productType}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {product.productCategory}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {product.sortingIndex}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatDate(product.sortingDate)}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatDate(product.createdAt)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <span className={getStatusClass(product.status)}>
                          {statusNameFormat[product.status]}
                        </span>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {activeSubStatus.length ? (
                          <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs">
                            {activeSubStatus[0]}
                          </span>
                        ) : (
                          <div className="flex items-center j h-full">
                            <Minus className="size-5 text-gray-800" />
                          </div>
                        )}
                        {trueCount ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="cursor-pointer">
                                &nbsp; +{trueCount}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{activeSubStatus.join(", ")}</p>
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          <></>
                        )}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <DropdownMenu
                          open={openDropdownId === product._id}
                          onOpenChange={(isOpen) =>
                            setOpenDropdownId(isOpen ? product._id : null)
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
                                  `${ROUTES.PRODUCTS_MANAGEMENT}/${product._id}`,
                                )
                              }
                            >
                              <span className="cursor-pointer flex items-center gap-2.5">
                                <img
                                  src={ViewDetailsIcon}
                                  className="w-[18px]"
                                />
                                View Details
                              </span>
                            </DropdownMenuItem>
                            {checkPermission({
                              resource: RESOURCE.PRODUCTS_MANAGEMENT,
                              action: "edit",
                            }) && (
                              <>
                                <DropdownMenuItem
                                  onClick={() =>
                                    redirect(
                                      `${ROUTES.PRODUCTS_MANAGEMENT}/edit/${product._id}?page=${queryFilter.page}`,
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
                                            product.status ===
                                            statusNumberToName[3]
                                              ? Deactivated
                                              : Activated
                                          }
                                          className="w-[18px]"
                                        />
                                        {product.status ===
                                        statusNumberToName[3]
                                          ? statusNumberToName[2]
                                          : statusNumberToName[1]}
                                      </span>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>
                                          {product.status ===
                                          statusNumberToName[3]
                                            ? statusNumberToName[2]
                                            : statusNumberToName[1]}
                                        </AlertDialogTitle>
                                        <AlertDialogDescription>
                                          {`Are you sure you want to ${
                                            product.status ===
                                            statusNumberToName[3]
                                              ? statusNumberToName[2].toLocaleLowerCase()
                                              : statusNumberToName[1].toLocaleLowerCase()
                                          } this product?`}
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogAction
                                          onClick={() => {
                                            setOpenDropdownId(null);
                                            updateProduct(product, "status");
                                          }}
                                        >
                                          {product.status ===
                                          statusNumberToName[3]
                                            ? statusNumberToName[2]
                                            : statusNumberToName[1]}
                                        </AlertDialogAction>
                                        <AlertDialogCancel
                                          onClick={() =>
                                            setOpenDropdownId(null)
                                          }
                                        >
                                          Cancel
                                        </AlertDialogCancel>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onSelect={(e) => e.preventDefault()}
                                >
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <span className="cursor-pointer flex items-center gap-2.5">
                                        <img
                                          src={
                                            isMostSelling
                                              ? MostSellingIcon
                                              : RemoveMostSellingIcon
                                          }
                                          className="w-[18px]"
                                        />
                                        {product.isMostSelling
                                          ? "Remove from"
                                          : "Add to"}
                                        &nbsp;most selling
                                      </span>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>
                                          Are you sure you want to&nbsp;
                                          {product.isMostSelling
                                            ? "remove"
                                            : "add"}
                                          &nbsp;product&nbsp;
                                          {product.isMostSelling
                                            ? "from"
                                            : "to"}
                                          &nbsp; most selling ?
                                        </AlertDialogTitle>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogAction
                                          onClick={() => {
                                            setOpenDropdownId(null);
                                            updateProduct(
                                              product,
                                              "mostSelling",
                                            );
                                          }}
                                        >
                                          Yes
                                        </AlertDialogAction>
                                        <AlertDialogCancel
                                          onClick={() =>
                                            setOpenDropdownId(null)
                                          }
                                        >
                                          No
                                        </AlertDialogCancel>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onSelect={(e) => e.preventDefault()}
                                >
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <span className="cursor-pointer flex items-center gap-2.5">
                                        <img
                                          src={
                                            productMayLike
                                              ? UnfavouriteIcon
                                              : FavouriteIcon
                                          }
                                          className="w-[18px]"
                                        />
                                        {product.productMayLike
                                          ? "Remove from"
                                          : "Add to"}
                                        &nbsp;product you may like
                                      </span>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>
                                          Are you sure you want to&nbsp;
                                          {product.productMayLike
                                            ? "remove"
                                            : "add"}
                                          &nbsp;product&nbsp;
                                          {product.productMayLike
                                            ? "from"
                                            : "to"}
                                          &nbsp;you may like ?
                                        </AlertDialogTitle>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogAction
                                          onClick={() => {
                                            setOpenDropdownId(null);
                                            updateProduct(
                                              product,
                                              "youMayLike",
                                            );
                                          }}
                                        >
                                          Yes
                                        </AlertDialogAction>
                                        <AlertDialogCancel
                                          onClick={() =>
                                            setOpenDropdownId(null)
                                          }
                                        >
                                          No
                                        </AlertDialogCancel>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onSelect={(e) => e.preventDefault()}
                                >
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <span className="cursor-pointer flex items-center gap-2.5">
                                        <img
                                          src={
                                            product.isTrending
                                              ? RemoveTrendingIcon
                                              : TrendingIcon
                                          }
                                          className="w-[18px]"
                                        />
                                        {product.isTrending
                                          ? "Remove from"
                                          : "Add to"}
                                        &nbsp;trending
                                      </span>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>
                                          Are you sure you want to&nbsp;
                                          {product.isTrending
                                            ? "remove"
                                            : "add"}
                                          &nbsp;the product&nbsp;
                                          {product.isTrending ? "from" : "to"}
                                          &nbsp;trending ?
                                        </AlertDialogTitle>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogAction
                                          onClick={() => {
                                            setOpenDropdownId(null);
                                            updateProduct(product, "trending");
                                          }}
                                        >
                                          Yes
                                        </AlertDialogAction>
                                        <AlertDialogCancel
                                          onClick={() =>
                                            setOpenDropdownId(null)
                                          }
                                        >
                                          No
                                        </AlertDialogCancel>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onSelect={(e) => e.preventDefault()}
                                >
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <span className="cursor-pointer flex items-center gap-2.5">
                                        <img
                                          src={
                                            isNewArrival
                                              ? RemoveArrivalsIcon
                                              : NewArrivalsIcon
                                          }
                                          className="w-[18px]"
                                        />
                                        {product.isNewArrival
                                          ? "Remove from"
                                          : "Add to"}
                                        &nbsp;new arrival
                                      </span>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>
                                          Are you sure you want to&nbsp;
                                          {product.isNewArrival
                                            ? "remove"
                                            : "add"}
                                          &nbsp;the product&nbsp;
                                          {product.isNewArrival
                                            ? "from"
                                            : "to"}{" "}
                                          new arrival ?
                                        </AlertDialogTitle>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogAction
                                          onClick={() => {
                                            setOpenDropdownId(null);
                                            updateProduct(
                                              product,
                                              "newArrivals",
                                            );
                                          }}
                                        >
                                          Yes
                                        </AlertDialogAction>
                                        <AlertDialogCancel
                                          onClick={() =>
                                            setOpenDropdownId(null)
                                          }
                                        >
                                          No
                                        </AlertDialogCancel>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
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
          <NoRecordsFound titleSubject="Product" />
        )}
      </div>
    </>
  );
};

export default Products;
