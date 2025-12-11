import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/shared/components/UI/Button";
import { Input } from "@/shared/components/UI/Input";
import {
  Filter,
  StatusIcon,
  DateIcon,
  ProductType,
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
import {
  DesignationsQueryConfig,
  EmployeeListQueryConfig,
} from "@/shared/services/queries/employee";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/shared/hooks/useToast";
import {
  capitalizeWords,
  cn,
  formatDate,
  formatDateToISO,
  formatToPlainIndianMobile,
  sanitizePhoneNumber,
  truncateWithEllipsis,
} from "@/shared/lib/helperFunctions";
import { UpdateEmployeeStatusMutationConfig } from "@/shared/services/mutations/employee";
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
import { EmployeeType, EmployeeFilterOptionsType } from "@/types/employee";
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
  role: "",
  fromDate: undefined,
  toDate: undefined,
};

const Employees = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<null | string>();
  const [showCalendar, setShowCalendar] = useState(false);
  const [expandedDropdowns, setExpandedDropdowns] = useState({
    status: true,
    designation: false,
  });

  const [filters, setFilters] = useState<FilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "Date",
  });
  const [selectedEmployeeFilters, setSelectedEmployeeFilters] =
    useState<EmployeeFilterOptionsType>(initialSelectedFilters);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showRedDot, setShowRedDot] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { error: designationsError, data: designations } = useQuery<any>(
    DesignationsQueryConfig,
  );
  const { isFetching, error, data } = useQuery<ListType<EmployeeType>>(
    EmployeeListQueryConfig(queryFilter),
  );
  const { mutateAsync: updateEmployeeStatus } = useMutation(
    UpdateEmployeeStatusMutationConfig,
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
   * Updates an employee's status based on their current status.
   * @example
   * sync(employee)
   * undefined
   * @param {Employee} employee - The employee object containing the current status and employee ID.
   * @returns {void} No return value.
   * @description
   *   - Toggles employee status using statusNumberToName mapping (from 3 to 4, and vice versa).
   *   - Sends update request for employee status and shows toast based on response.
   *   - Invalidates 'employees' query in the queryClient to refresh employee data.
   *   - Catches any errors during the update process and displays an error toast.
   */
  const updateEmployee = async (employee: EmployeeType) => {
    try {
      const reqBody = {
        status:
          employee.status === statusNumberToName[3]
            ? statusNumberToName[4]
            : statusNumberToName[3],
        employeeId: employee._id,
      };
      const res = await updateEmployeeStatus(reqBody);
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
      queryClient.invalidateQueries({ queryKey: ["employees"] });
    } catch (error) {
      showErrorToast(error);
    }
  };

  const normalizedFilters = useMemo(() => {
    return Object.fromEntries(
      Object.entries(selectedEmployeeFilters).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join(",") : value,
      ]),
    );
  }, [selectedEmployeeFilters]);

  const hasActiveFilter = useMemo(
    () => Object.values(normalizedFilters).some(Boolean),
    [normalizedFilters],
  );

  /**
   * Applies date filters and updates state in employee management.
   * @example
   * applyDateFilters()
   * Updates state with ISO formatted dates and resets page and UI elements.
   * @param {Object} selectedEmployeeFilters - Filters containing from and to dates.
   * @returns {void} Function does not return a value.
   * @description
   *   - Formats dates to ISO standard for consistent processing.
   *   - Resets pagination to the first page upon filter application.
   *   - Toggles UI elements like calendar and filter popover visibility.
   *   - Updates visibility of red dot indicating active filters.
   */
  const applySelectedFilters = () => {
    const fromDate = formatDateToISO(selectedEmployeeFilters.fromDate);
    const toDate = formatDateToISO(selectedEmployeeFilters.toDate);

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
    setSelectedEmployeeFilters(initialSelectedFilters);
    setFilterPopoverOpen(false);
    setShowRedDot(false);
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    const fromDate = range?.from ?? undefined;
    const toDate = range?.to ?? fromDate ?? undefined;

    setSelectedEmployeeFilters((prev) => ({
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
   * Toggles the selection of a given value in an employee filter array.
   * @example
   * updateEmployeeFilters("Developer", "jobTitle")
   * // Updates the filter, adding or removing "Developer" from the jobTitle filter.
   * @param {string} value - The value to be added or removed from the filter selection.
   * @param {keyof EmployeeFilterOptions} key - The filter key where the value should be toggled.
   * @returns {void} Updates the filters without returning any value.
   * @description
   *   - Accesses the current state of selected filters and updates it based on the input value and key.
   *   - Finds the position of the value in the filter array to determine whether it should be added or removed.
   */
  const toggleValue = (value: string, key: keyof EmployeeFilterOptionsType) => {
    setSelectedEmployeeFilters((prev) => {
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
    [error, designationsError].forEach((err) => {
      if (err) showErrorToast(err);
    });
  }, [error, designationsError]);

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
        <h1 className="text-xl font-semibold">Employee Management</h1>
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
                              checked={selectedEmployeeFilters.status?.includes(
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
                      onClick={() => toggleDropdown("designation")}
                    >
                      <h4 className="font-medium">
                        <img src={ProductType} className="inline mr-2" />
                        Designation
                      </h4>
                      <span className="ml-auto">
                        {expandedDropdowns.designation ? (
                          <ChevronUp className="size-4" />
                        ) : (
                          <ChevronDown className="size-4" />
                        )}
                      </span>
                    </div>
                    {expandedDropdowns.designation && (
                      <div className="mt-2 space-y-2">
                        {designations?.map(
                          ({ name, _id }: { name: string; _id: string }) => (
                            <label
                              key={_id}
                              className="flex items-center select-none cursor-pointer gap-2"
                            >
                              <Checkbox
                                checked={selectedEmployeeFilters.role?.includes(
                                  name,
                                )}
                                onCheckedChange={() =>
                                  toggleValue(name, "role")
                                }
                              />
                              {capitalizeWords(name)}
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
                            {selectedEmployeeFilters.fromDate &&
                            selectedEmployeeFilters.toDate ? (
                              <strong>
                                {formatDate(
                                  selectedEmployeeFilters.fromDate,
                                  false,
                                )}
                                -&nbsp;
                                {formatDate(
                                  selectedEmployeeFilters.toDate,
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
                                from: selectedEmployeeFilters.fromDate,
                                to: selectedEmployeeFilters.toDate,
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
            resource: RESOURCE.EMPLOYEES_MANAGEMENT,
            action: "edit",
          }) && (
            <Link
              to={{
                pathname: ROUTES.EMPLOYEES_MANAGEMENT_ADD,
                search: `?page=${queryFilter.page}`,
              }}
            >
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Plus />
                Add New Employee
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
                    Role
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
                    resource: RESOURCE.EMPLOYEES_MANAGEMENT,
                    action: "edit",
                  }) && (
                    <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.docs.map((employee, index) => {
                  return (
                    <TableRow key={employee._id} className="hover:bg-gray-50">
                      <TableCell className=" whitespace-nowrap">
                        {String(data.pagingCounter + index).padStart(2, "0")}
                      </TableCell>
                      <TableCell className="r whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              to={{
                                pathname: `${ROUTES.EMPLOYEES_MANAGEMENT}/${employee._id}`,
                                search: `?page=${queryFilter.page}`,
                              }}
                              className=" underline"
                            >
                              {truncateWithEllipsis(employee?.name, false, 15)}
                            </Link>
                          </TooltipTrigger>

                          <TooltipContent>{employee?.name}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatToPlainIndianMobile(employee.mobileNumber)}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {employee.email}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {employee.designation}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatDate(employee.createdAt)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <span className={getStatusClass(employee.status)}>
                          {statusNameFormat[employee.status]}
                        </span>
                      </TableCell>
                      {checkPermission({
                        resource: RESOURCE.EMPLOYEES_MANAGEMENT,
                        action: "edit",
                      }) && (
                        <TableCell className=" whitespace-nowrap">
                          <DropdownMenu
                            open={openDropdownId === employee._id}
                            onOpenChange={(isOpen) =>
                              setOpenDropdownId(isOpen ? employee._id : null)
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
                                    `${ROUTES.EMPLOYEES_MANAGEMENT}/edit/${employee._id}?page=${queryFilter.page}`,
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
                                          employee.status ===
                                          statusNumberToName[3]
                                            ? Deactivated
                                            : Activated
                                        }
                                        className="w-[18px]"
                                      />

                                      {employee.status === statusNumberToName[3]
                                        ? statusNumberToName[2]
                                        : statusNumberToName[1]}
                                    </span>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>
                                        {employee.status ===
                                        statusNumberToName[3]
                                          ? statusNumberToName[2]
                                          : statusNumberToName[1]}
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        {`Are you sure you want to ${
                                          employee.status ===
                                          statusNumberToName[3]
                                            ? statusNumberToName[2].toLocaleLowerCase()
                                            : statusNumberToName[1].toLocaleLowerCase()
                                        } this employee?`}
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogAction
                                        onClick={() => {
                                          setOpenDropdownId(null);
                                          updateEmployee(employee);
                                        }}
                                      >
                                        {employee.status ===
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
          <NoRecordsFound titleSubject="Employee" />
        )}
      </div>
    </>
  );
};

export default Employees;
