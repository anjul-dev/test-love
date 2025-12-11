import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/shared/components/UI/Button";
import { Input } from "@/shared/components/UI/Input";
import {
  Filter,
  StatusIcon,
  DateIcon,
  ViewDetailsIcon,
  Pay,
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
  // MoreHorizontal,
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
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from "@/shared/components/UI/DropdownMenu";
import { Calendar as CalendarComponent } from "@/shared/components/UI/Calendar";
import { RESOURCE, ROUTES } from "@/shared/lib/routesConstants";
import useDebounce from "@/shared/hooks/useDebounce";
import { DealerListQueryConfig } from "@/shared/services/queries/dealer";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/shared/hooks/useToast";
import {
  cn,
  formatDate,
  formatDateToISO,
  sanitizePhoneNumber,
} from "@/shared/lib/helperFunctions";
import { UpdateDealerStatusMutationConfig } from "@/shared/services/mutations/dealer";
import {
  statusNumberToName,
  statusLabelAndValueRedeemption,
} from "@/shared/lib/constants";
import { redirect } from "@/shared/lib/navigate";
import Pagination from "@/shared/components/Pagination";
import NoRecordsFound from "@/shared/components/NoRecordFound";
import { DateRange } from "react-day-picker";
import { DealerType } from "@/types/dealer";
// import {
//   AlertDialog,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogHeader,
//   AlertDialogTitle,
//   AlertDialogTrigger,
// } from "@/shared/components/UI/AlertDialog";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { showErrorToast } from "@/shared/lib/showToast";
// import { getStatusClass } from "../Products";
import checkPermission from "@/shared/lib/auth/permissions";
// import PayNowForm from "./PayForm";

const initialSelectedFilters = {
  status: "",
  fromDate: undefined,
  toDate: undefined,
};

const RedeemptionManagement = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  // const [openDropdownId, setOpenDropdownId] = useState<null | string>();
  const [showCalendar, setShowCalendar] = useState(false);
  const [expandedDropdowns, setExpandedDropdowns] = useState({
    status: true,
  });

  const initialTab = (searchParams.get("status") || "Pending") as
    | "Pending"
    | "Paid";
  const [activeTab, setActiveTab] = useState<"Pending" | "Paid">(initialTab);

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
  console.log("Redeemption data:", data);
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
    // updateFilter("status", activeTab);
    // also keep query param in URL if you want (optional)
    // history.replace? (not included to keep changes minimal)
  }, [activeTab]);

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
        <h1 className="text-xl font-semibold">Redeemption Management</h1>
      </div>
      <div
        className={cn("rounded-md shadow-sm p-4", isFetching ? "" : "bg-white")}
      >
        <div className="flex gap-3 justify-between">
          <div className="mb-4">
            <div className="inline-flex rounded-md p-1">
              <button
                type="button"
                onClick={() => setActiveTab("Pending")}
                className={cn(
                  "px-4 py-2 pr-8 text-md font-medium border-r-2 border-black",
                  activeTab === "Pending"
                    ? " text-black"
                    : "text-gray-600 hover:text-gray-800",
                )}
              >
                Pending
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("Paid")}
                className={cn(
                  "px-4 py-2 pl-8 text-md font-medium",
                  activeTab === "Paid"
                    ? " text-gray-900"
                    : "text-gray-600 hover:text-gray-800",
                )}
              >
                Redeemed
              </button>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="relative w-full max-w-[335px]">
              <Search className="absolute left-3 top-[38%] -translate-y-1/2 size-4 text-gray-400" />
              <Input
                placeholder="Search by Dealer,Retailer Name."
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
                          <img src={StatusIcon} className="inline mr-2" />{" "}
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
                          {statusLabelAndValueRedeemption.map(
                            ({ label, value }) => (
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
                            ),
                          )}
                        </div>
                      )}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">
                            <img src={DateIcon} className="inline mr-2" />
                            Redeemption Date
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
          </div>
        </div>
        {data?.docs.length ? (
          <>
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 hover:bg-gray-50">
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Serial No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div className="flex items-center hover:cursor-pointer whitespace-nowrap">
                      Dealer Name
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Loyality Points
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div
                      className="flex items-center hover:cursor-pointer whitespace-nowrap"
                      onClick={() => toggleSorting("Date")}
                    >
                      Redeemption Date
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Transaction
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
                      <TableCell className=" whitespace-nowrap">
                        Rohit
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">100</TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatDate(dealer.createdAt)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <input
                            type="text"
                            placeholder="Transaction ID"
                            className="border border-[#C8C8C8] rounded-md px-3 py-1.5 text-sm w-[150px] focus:outline-none focus:ring-1 focus:ring-gray-400"
                          />

                          <button
                            type="button"
                            onClick={ () => {
                              console.log("onclick");
                            }}
                            className="p-2 rounded-md border border-[#C8C8C8] hover:bg-gray-100 transition"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="text-gray-600"
                            >
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="17 8 12 3 7 8" />
                              <line x1="12" x2="12" y1="3" y2="15" />
                            </svg>
                          </button>
                        </div>
                      </TableCell>
                      {checkPermission({
                        resource: RESOURCE.DEALERS_MANAGEMENT,
                        action: "edit",
                      }) && (
                        <TableCell className=" whitespace-nowrap">
                          {/* <DropdownMenu
                            open={openDropdownId === dealer._id}
                            onOpenChange={(isOpen) =>
                              setOpenDropdownId(isOpen ? dealer._id : null)
                            }
                          > */}
                            {/* <DropdownMenuTrigger asChild> */}
                              {/* <Button
                                variant="ghost"
                                size="icon"
                                className="text-gray-500 justify-center"
                              >
                                <MoreHorizontal className="size-4 text-red-500 rotate-90" />
                              </Button> */}
                            {/* </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => {
                                  const statusParam = String(
                                    dealer.status ?? "Pending",
                                  );
                                  redirect(
                                    `${ROUTES.REDEEMPTION_MANAGEMENT_DETAILS}?id=${dealer._id}&status=${encodeURIComponent(
                                      statusParam,
                                    )}`,
                                  );
                                }}
                              > */}
                              <button onClick={ () => {
                                const statusParam = String(
                                    dealer.status ?? "Pending",
                                  );
                                  redirect(
                                    `${ROUTES.REDEEMPTION_MANAGEMENT_DETAILS}?id=${dealer._id}&status=${encodeURIComponent(
                                      statusParam,
                                    )}`,
                                  );
                              }}>
                                <span className="cursor-pointer flex items-center gap-2.5">
                                  <img
                                    src={ViewDetailsIcon}
                                    className="w-[22px]"
                                  />
                                  {/* View */}
                                </span>
                              </button>
                              {/* </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={(e) => e.preventDefault()}
                              >
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <span className="cursor-pointer flex items-center gap-2.5">
                                      <img src={Pay} className="w-[18px]" />
                                      Pay
                                    </span>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent className="bg-white">
                                    <AlertDialogHeader>
                                      <AlertDialogTitle className="flex flex-start border-b-2 border-b-red-500 pb-2">
                                        Pay Now
                                      </AlertDialogTitle>
                                      <AlertDialogDescription className="bg-white">
                                        <PayNowForm
                                          onSuccess={() => {
                                            setOpenDropdownId(null);
                                            updateDealer(dealer);
                                          }}
                                          onCancel={() =>
                                            setOpenDropdownId(null)
                                          }
                                        />
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </DropdownMenuItem>
                            </DropdownMenuContent> */}
                          {/* </DropdownMenu> */}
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

export default RedeemptionManagement;
