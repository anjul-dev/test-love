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
import {
  ProductCategoryQueryConfig,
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
  statusLabelAndValue,
  statusNumberToName,
  statusNameFormat,
  bannerUserTypesNumberToName,
  trainingTypeNumberToName,
  trainingCategoryLabelAndValues,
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
import { TrainingListQueryConfig } from "@/shared/services/queries/training";
import {
  TrainingType,
  TrainingFilterType,
  TrainingFilterOptionsType,
} from "@/types/training";
import { UpdateTrainingStatusMutationConfig } from "@/shared/services/mutations/training";
import { getStatusClass } from "../Products";
import { ProductCategoryType, ProductsType } from "@/types/product";
import checkPermission from "@/shared/lib/auth/permissions";

const initialSelectedFilters = {
  status: "",
  fromDate: undefined,
  toDate: undefined,
  productType: "",
  productCategory: "",
  type: "",
  category: "",
  userType: "",
};

const TrainingList = () => {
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
    productCategory: false,
    productType: false,
    type: false,
    category: false,
    userType: false,
  });

  const [filters, setFilters] = useState<TrainingFilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "Date",
  });
  const [selectedProductTypeId, setSelectedProductTypeId] = useState("");
  const [selectedTrainingFilters, setSelectedTrainingFilters] =
    useState<TrainingFilterOptionsType>(initialSelectedFilters);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showRedDot, setShowRedDot] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { isFetching, error, data } = useQuery<ListType<TrainingType>>(
    TrainingListQueryConfig(queryFilter),
  );
  const { error: productTypeError, data: productTypes } = useQuery<
    ProductsType[]
  >(ProductTypesQueryConfig);
  const { data: productCategoriesData, error: productCategoriesError } =
    useQuery(ProductCategoryQueryConfig(selectedProductTypeId));

  const { mutateAsync: updateTrainingStatus } = useMutation(
    UpdateTrainingStatusMutationConfig,
  );
  const updateFilter = (key: keyof TrainingFilterType, value: unknown) => {
    setFilters((prev) => ({
      ...prev,
      page: 1, // Reset the page to 1 when a filter is updated
      [key]: value,
    }));
  };
  /**
   * Updates the training status and handles related operations.
   * @example
   * sync(training)
   * undefined
   * @param {Training} training - The training object containing the current status and ID.
   * @returns {undefined} This function does not return any value.
   * @description
   *   - Uses `statusNumberToName` to determine the next status for the training.
   *   - Calls `updateTrainingStatus` API to update the status.
   *   - Displays a toast notification based on the API response message.
   *   - Invalidates query key "trainings" to refresh training data.
   */
  const updateTraining = async (training: TrainingType) => {
    const reqBody = {
      status:
        training.status === statusNumberToName[3]
          ? statusNumberToName[4]
          : statusNumberToName[3],
      trainingId: training._id,
    };

    try {
      const res = await updateTrainingStatus(reqBody);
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
      queryClient.invalidateQueries({ queryKey: ["trainings"] });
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
      Object.entries(selectedTrainingFilters).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join(",") : value,
      ]),
    );
  }, [selectedTrainingFilters]);

  const hasActiveFilter = useMemo(
    () => Object.values(normalizedFilters).some(Boolean),
    [normalizedFilters],
  );

  /**
   * Updates the filter settings and UI based on the selected date range and other filters.
   * @example
   * updateFiltersAndUI(normalizedFilters, selectedTrainingFilters, true)
   * undefined
   * @param {Object} selectedTrainingFilters - The object containing `fromDate` and `toDate` for filtering.
   * @param {Object} normalizedFilters - Normalized filter values to apply to the existing filter settings.
   * @param {boolean} hasActiveFilter - A boolean indicating if there is any active filter.
   * @returns {void} No return value.
   * @description
   *   - Sets the date range in ISO format using `formatDateToISO`.
   *   - Resets the pagination to the first page.
   *   - Updates UI components like showing a red dot indicator and controlling the filter popover state.
   */
  const applySelectedFilters = () => {
    const fromDate = formatDateToISO(selectedTrainingFilters.fromDate);
    const toDate = formatDateToISO(selectedTrainingFilters.toDate);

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
    setSelectedTrainingFilters(initialSelectedFilters);
    setFilterPopoverOpen(false);
    setShowRedDot(false);
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    const fromDate = range?.from ?? undefined;
    const toDate = range?.to ?? fromDate ?? undefined;

    setSelectedTrainingFilters((prev) => ({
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
    if (!selectedTrainingFilters.productType?.includes(name)) {
      setSelectedProductTypeId(id);
    }
    toggleValue(name, "productType");
  };

  // Utility function to toggle checkbox values
  /**
   * Toggles the presence of a specified value within the array located in the object's specified key.
   * @example
   * toggleValueInTrainingFilters('newValue', 'filterKey')
   * // Returns updated object with toggled values for the specified key
   * @param {string} value - The value to toggle in the array.
   * @param {keyof TrainingFilterOptions} key - The key of the array in the object where the value should be toggled.
   * @returns {Object} Updated object with the specified value toggled in the array at the specified key.
   * @description
   *   - Utilizes `setSelectedTrainingFilters` to update state with the new filter selection.
   *   - Checks if the value already exists in the array and either removes it or adds it accordingly.
   *   - Uses `indexOf` to determine if the value is present, allowing efficient removal or addition.
   */
  const toggleValue = (value: string, key: keyof TrainingFilterOptionsType) => {
    setSelectedTrainingFilters((prev) => {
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
        <h1 className="text-lg font-semibold">Explore Management</h1>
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
                              checked={selectedTrainingFilters.status?.includes(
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
                                checked={selectedTrainingFilters.productType?.includes(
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
                              checked={selectedTrainingFilters.productCategory?.includes(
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
                        Explore Type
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
                        {Object.values(trainingTypeNumberToName)?.map(
                          (name: string) => (
                            <label
                              key={name}
                              className="flex items-center select-none gap-2 cursor-pointer"
                            >
                              <Checkbox
                                checked={selectedTrainingFilters.type?.includes(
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
                      <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => toggleDropdown("category")}
                      >
                        <h4 className="font-medium">
                          <img
                            src={ProductCategoryImage}
                            className="inline mr-2 w-[18px]"
                          />
                          Explore Category
                        </h4>
                        <span className="ml-auto">
                          {expandedDropdowns.category ? (
                            <ChevronUp className="size-4" />
                          ) : (
                            <ChevronDown className="size-4" />
                          )}
                        </span>
                      </div>
                      {expandedDropdowns.category && (
                        <div className="mt-2 space-y-2">
                          {trainingCategoryLabelAndValues.map(
                            ({ label, value }) => (
                              <label
                                key={value}
                                className="flex items-center select-none cursor-pointer gap-2"
                              >
                                <Checkbox
                                  checked={selectedTrainingFilters.category?.includes(
                                    value,
                                  )}
                                  onCheckedChange={() =>
                                    toggleValue(value, "category")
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
                                  checked={selectedTrainingFilters.userType?.includes(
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
                            {selectedTrainingFilters.fromDate &&
                            selectedTrainingFilters.toDate ? (
                              <strong>
                                {formatDate(
                                  selectedTrainingFilters.fromDate,
                                  false,
                                )}
                                -&nbsp;
                                {formatDate(
                                  selectedTrainingFilters.toDate,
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
                                from: selectedTrainingFilters.fromDate,
                                to: selectedTrainingFilters.toDate,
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
            resource: RESOURCE.EXPLORE_MANAGEMENT,
            action: "edit",
          }) && (
            <Link
              to={{
                pathname: ROUTES.TRAINING_MANAGEMENT_ADD,
                search: `?page=${queryFilter.page}`,
              }}
            >
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Plus />
                Add New Explore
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
                    Product Type
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Product Category
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Explore Category
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Explore Type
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
                    resource: RESOURCE.EXPLORE_MANAGEMENT,
                    action: "edit",
                  }) && (
                    <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.docs.map((training, index) => (
                  <TableRow key={training._id} className="hover:bg-gray-50">
                    <TableCell className=" whitespace-nowrap">
                      {String(data.pagingCounter + index).padStart(2, "0")}
                    </TableCell>
                    <TableCell className="r whitespace-nowrap">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            to={{
                              pathname: `${ROUTES.TRAINING_MANAGEMENT}/${training._id}`,
                              search: `?page=${queryFilter.page}`,
                            }}
                            className=" underline"
                          >
                            {truncateWithEllipsis(training?.title, false, 15)}
                          </Link>
                        </TooltipTrigger>

                        <TooltipContent>{training?.title}</TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {training.productType}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {training.productCategory}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {training.category}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {training.type}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {training?.userType?.length
                        ? bannerUserTypesNumberToName[training.userType[0]]
                        : ""}
                      {training?.userType?.length > 1 ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-pointer">
                              &nbsp; +{training.userType.length - 1}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>
                              {training.userType
                                .map(
                                  (userTypeNumber) =>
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
                      {training.sortingIndex}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {formatDate(training.sortingDate)}
                    </TableCell>
                    <TableCell className=" whitespace-nowrap">
                      {formatDate(training.createdAt)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className={getStatusClass(training.status)}>
                        {statusNameFormat[training.status]}
                      </span>
                    </TableCell>
                    {checkPermission({
                      resource: RESOURCE.EXPLORE_MANAGEMENT,
                      action: "edit",
                    }) && (
                      <TableCell className=" whitespace-nowrap">
                        <DropdownMenu
                          open={openDropdownId === training._id}
                          onOpenChange={(isOpen) =>
                            setOpenDropdownId(isOpen ? training._id : null)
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
                                  `${ROUTES.TRAINING_MANAGEMENT}/edit/${training._id}?page=${queryFilter.page}`,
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
                                        training.status ===
                                        statusNumberToName[3]
                                          ? Deactivated
                                          : Activated
                                      }
                                      className="w-[18px]"
                                    />
                                    {training.status === statusNumberToName[3]
                                      ? statusNumberToName[2]
                                      : statusNumberToName[1]}
                                  </span>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      {training.status === statusNumberToName[3]
                                        ? statusNumberToName[2]
                                        : statusNumberToName[1]}
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      {`Are you sure you want to ${
                                        training.status ===
                                        statusNumberToName[3]
                                          ? statusNumberToName[2].toLocaleLowerCase()
                                          : statusNumberToName[1].toLocaleLowerCase()
                                      } this explore?`}
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogAction
                                      onClick={() => {
                                        setOpenDropdownId(null);
                                        updateTraining(training);
                                      }}
                                    >
                                      {training.status === statusNumberToName[3]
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
          <NoRecordsFound titleSubject="Explore" />
        )}
      </div>
    </>
  );
};

export default TrainingList;
