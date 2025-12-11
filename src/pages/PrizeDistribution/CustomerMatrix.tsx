import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/UI/Table";
import { RESOURCE, ROUTES } from "@/shared/lib/routesConstants";
import { Calendar as CalendarComponent } from "@/shared/components/UI/Calendar";
import {
  cn,
  formatDate,
  formatDateToISO,
  formatToPlainIndianMobile,
  truncateWithEllipsis,
} from "@/shared/lib/helperFunctions";
import Pagination from "@/shared/components/Pagination";
import NoRecordsFound from "@/shared/components/NoRecordFound";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/UI/Tooltip";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import { Button } from "@/shared/components/UI/Button";
import checkPermission from "@/shared/lib/auth/permissions";
import {
  Search,
  X,
  ChevronDown,
  ChevronUp,
  Calendar,
  ArrowUpDown,
  Send,
  Download,
  MoreHorizontal,
} from "lucide-react";
import { Input } from "@/shared/components/UI/Input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/UI/Popover";
import { DateIcon, Export, Filter, StatusIcon } from "@/shared/lib/images";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/UI/Select";
import {
  prizeType,
  recordPerPageOptionsCustomer,
} from "@/shared/lib/constants";
import {
  CustomerMatrixxportQueryConfig,
  RewardCountByAreaOfficeQueryConfig,
  RewardListByAreaOfficeQueryConfig,
} from "@/shared/services/queries/prizedistribution";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SendMailSchemeMutationConfig } from "@/shared/services/mutations/prizeDistribution";
import { toast } from "@/shared/hooks/useToast";
import { showErrorToast } from "@/shared/lib/showToast";
import { DateRange } from "react-day-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/UI/DropdownMenu";

const CustomerMatrix = () => {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { areaOffice, schemeId, schemeName } = useParams<{
    areaOffice: string;
    schemeId: string;
    schemeName: string;
  }>();
  const [openDropdownId, setOpenDropdownId] = useState(null);

  const [filters, setFilters] = useState<FilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
    search: "",
    rewardName: "",
    fromDate: undefined,
    toDate: undefined,
  });

  // Local state for input search term (controlled input)
  const [searchTerm, setSearchTerm] = useState(filters.search || "");

  // Filter popover and dropdowns
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [expandedDropdowns, setExpandedDropdowns] = useState<
    Record<string, boolean>
  >({
    status: true,
  });
  const [downloadClicked, setDownloadCliked] = useState(false);

  const { mutateAsync } = useMutation({
    ...SendMailSchemeMutationConfig,
    onSuccess: (response) => {
      toast({ title: response?.message });
      queryClient.invalidateQueries({
        queryKey: ["rewardListByAreaOffice"],
      });
    },
    onError: (error) => {
      showErrorToast(error);
    },
  });

  // Calendar state
  const [showCalendar, setShowCalendar] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  // Selected (UI-only) filters
  const [selectedCustomerFilters, setSelectedCustomerFilters] = useState<{
    status: string[];
    prize: string;
    fromDate: string | null;
    toDate: string | null;
  }>({
    prize: filters.prize || "",
    fromDate: filters.fromDate || null,
    toDate: filters.toDate || null,
  });

  const showRedDot =
    selectedCustomerFilters.prize !== "" ||
    (selectedCustomerFilters.fromDate !== null &&
      selectedCustomerFilters.toDate !== null);

  const hasActiveFilter =
    filters.prize !== "" ||
    (filters.fromDate !== null && filters.toDate !== null);

  const queryFilter = useMemo(() => filters, [filters]);

  const { data, isLoading } = useQuery<PaginatedResponse<Customer>>(
    RewardListByAreaOfficeQueryConfig(
      queryFilter,
      areaOffice ?? "",
      schemeId ?? "",
    ),
  );

  const { data: dataRewardCount } = useQuery<{
    rewards: RewardCount[];
  }>(RewardCountByAreaOfficeQueryConfig(areaOffice ?? "", schemeId ?? ""));

  const updateFilter = <K extends keyof FilterType>(
    key: K,
    value: FilterType[K],
  ) => {
    setFilters((prev) => ({
      ...prev,
      page: 1,
      [key]: value,
    }));
  };

  const toggleDropdown = (key: keyof typeof expandedDropdowns) => {
    setExpandedDropdowns((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const resetSelectedFilters = () => {
    setSelectedCustomerFilters({
      status: [],
      prize: "",
      fromDate: null,
      toDate: null,
    });
    updateFilter("rewardName", "");
    updateFilter("fromDate", "");
    updateFilter("toDate", "");
    setShowCalendar(false);
    setFilterPopoverOpen(false);
  };

  const applySelectedFilters = () => {
    const fromDate = formatDateToISO(selectedCustomerFilters.fromDate);
    const toDate = formatDateToISO(selectedCustomerFilters.toDate);

    updateFilter("rewardName", selectedCustomerFilters.prize);
    updateFilter("fromDate", fromDate);
    updateFilter("toDate", toDate);
    setFilterPopoverOpen(false);
    setShowCalendar(false);
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    const fromDate = range?.from ?? undefined;
    const toDate = range?.to ?? fromDate ?? undefined;

    setSelectedCustomerFilters((prev) => ({
      ...prev,
      fromDate,
      toDate,
    }));
  };

  // ----------------------
  // Effects
  // ----------------------
  useEffect(() => {
    const timer = setTimeout(() => {
      updateFilter("search", searchTerm.trim());
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(event.target as Node)
      ) {
        setShowCalendar(false);
      }
    };

    if (showCalendar) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [showCalendar]);

  useEffect(() => {
    if (!filterPopoverOpen) {
      setShowCalendar(false);
    }
  }, [filterPopoverOpen]);

  const toggleSorting = (name: string) => {
    updateFilter("sortingBy", name);
    updateFilter("sortingType", filters.sortingType === 1 ? 2 : 1);
  };

  const prizeTdype = dataRewardCount?.rewards?.map((item) => ({
    label: item.rewardName,
    value: item.rewardName,
  }));

  const exportToCSV = () => {
    if (!data?.docs?.length) return;

    const headers = [
      "Serial No.",
      "Customer Name",
      "Customer Number",
      "Prize",
      "Dealer/Retailer Name",
      "User Type",
      "Region",
      "Area Office",
      "Product Category",
      "Model Number/Name",
      "Engine Number",
      "Frame Number",
      "Invoice Number",
      "Invoice Amount",
      "Claimed Date",
    ];

    const rows = data.docs.map((customer, index) => [
      String(data.pagingCounter + index).padStart(2, "0"),
      customer?.customerDetails?.name || "-",
      formatToPlainIndianMobile(customer?.customerDetails?.mobileNumber) || "-",
      customer?.rewardName || "-",
      customer?.dealerDetails?.name || "-",
      customer?.retailerId === null ? "Dealer" : "Retailer",
      customer?.region || "-",
      customer?.areaOffice || "-",
      customer?.category || "-",
      customer?.modelNumber || "-",
      customer?.engineNumber || "-",
      customer?.frameNumber || "-",
      customer?.invoiceNumber || "-",
      customer?.amount || "-",
      formatDate(customer?.createdAt) || "-",
    ]);

    const csvContent = [
      headers.join(","), // header row
      ...rows.map((row) =>
        row
          .map((cell) =>
            typeof cell === "string" && cell.includes(",")
              ? `"${cell}"` // wrap commas in quotes
              : cell,
          )
          .join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Customers_${areaOffice}_${schemeName}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownload = async () => {
    if (customer?.invoice) {
      try {
        const response = await fetch(customer.invoice);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "invoice.jpg"; // 👈 saves as JPG
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url); // cleanup
      } catch (error) {
        console.error("Error downloading file:", error);
      }
    }
  };

    const excludeKeys = ["page", "limit"];
const filteredDownloadParams = Object.fromEntries(
  Object.entries(queryFilter).filter(([key]) => !excludeKeys.includes(key)));

    const { refetch , data: dataExport} = useQuery<ListType<string>>(
    CustomerMatrixxportQueryConfig(filteredDownloadParams, areaOffice, schemeId),
  );
  const downLoadCSV = async () => {
     try {
        const response = await fetch(`${import.meta.env.VITE_MEDIA_BASE_URl}images/`.concat(dataExport));
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = `Customer List ${areaOffice}.csv`; // 👈 saves as JPG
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

  return (
    <>
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Breadcrumb className="mb-4">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to={ROUTES.PRIZE_DISTRIBUTION}>Prize Distribution</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to={-1}>{schemeName}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-gray-700">
                {areaOffice}
              </BreadcrumbPage>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-gray-700">
                Customers
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex gap-4 mb-6 justify-between">
        <div className="flex gap-6">
          {dataRewardCount?.rewards?.map((item, index) => (
            <div
              key={index}
              className="bg-red-100 rounded-lg px-4 py-2 w-40 flex flex-col items-center justify-center shadow-sm"
            >
              <span className="text-gray-700 font-medium">
                {item.rewardName}
              </span>
              <span className="text-3xl font-bold text-gray-900">
                {item.count}
              </span>
            </div>
          ))}
        </div>
        <Button
          className="bg-red-600 hover:bg-red-700 text-white"
               onClick={() => {
              refetch();
              setDownloadCliked(true);
            }}
          disabled={data?.docs.length === 0}
        >
          <img src={Export} className="relative top-[-2px] w-[14px]" />
          Export
        </Button>
      </div>

      <div className={cn("rounded-md shadow-sm p-4 bg-white mb-6")}>
        <div className="flex gap-3 justify-end w-full mb-4">
          <div className="relative w-full max-w-[335px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              placeholder="Search by Customer, Dealer Name."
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
                        <img src={StatusIcon} className="inline mr-2" />
                        Prize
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
                        <Select
                          onValueChange={(value) => {
                            setSelectedCustomerFilters((prev) => ({
                              ...prev,
                              prize: value,
                            }));
                          }}
                          value={selectedCustomerFilters.prize}
                        >
                          <SelectTrigger
                            className={cn(
                              "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                            )}
                          >
                            <SelectValue placeholder="Select Prize" />
                          </SelectTrigger>
                          <SelectContent>
                            {/* <SelectItem value="all">All Prizes</SelectItem> */}
                            {prizeTdype?.map(({ label, value }, index) => (
                              <SelectItem
                                key={`${index}-${label}`}
                                value={value}
                              >
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">
                          <img src={DateIcon} className="inline mr-2" />
                          Claimed Date
                        </h4>
                      </div>
                      <div>
                        <div
                          className="flex items-center border rounded-md px-4 py-3 bg-gray-100 cursor-pointer"
                          onClick={() => setShowCalendar((prev) => !prev)}
                        >
                          <span className="flex-1 text-gray-700">
                            {selectedCustomerFilters.fromDate &&
                            selectedCustomerFilters.toDate ? (
                              <strong>
                                {formatDate(
                                  selectedCustomerFilters.fromDate,
                                  false,
                                )}
                                -&nbsp;
                                {formatDate(
                                  selectedCustomerFilters.toDate,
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
                                from: selectedCustomerFilters.fromDate,
                                to: selectedCustomerFilters.toDate,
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

        {data?.docs.length ? (
          <>
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 rounded-lg hover:bg-gray-50">
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Serial No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    <div
                      className="flex items-center hover:cursor-pointer whitespace-nowrap"
                      onClick={() => toggleSorting("Customer")}
                    >
                      Customer Name
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                   <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Email
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Customer Number
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Prize
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    <div
                      className="flex items-center hover:cursor-pointer whitespace-nowrap"
                      onClick={() => toggleSorting("Dealer")}
                    >
                      Dealer/Retailer Name
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    User Type
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Region
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Area Office
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Product Category
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Model Number/Name
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Engine Number
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Frame Number
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Invoice Number
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Invoice Amount
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    <div
                      className="flex items-center hover:cursor-pointer whitespace-nowrap"
                      onClick={() => toggleSorting("Date")}
                    >
                      Claimed Date
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  {checkPermission({
                    resource: RESOURCE.PRIZE_DISTRIBUTION,
                    action: "edit",
                  }) && (
                    <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.docs.map((customer, index) => {
                  return (
                    <TableRow key={customer._id} className="hover:bg-gray-50">
                      <TableCell className="whitespace-nowrap">
                        {String(data.pagingCounter + index).padStart(2, "0")}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              to={{
                                pathname: `${ROUTES.PRIZE_DISTRIBUTION}/${customer.customerId}/${schemeId}/${schemeName}/${areaOffice}/customer-detail`,
                                search: `?page=${queryFilter.page}`,
                              }}
                              className="underline"
                            >
                              {truncateWithEllipsis(
                                customer?.customerDetails?.name,
                                true,
                                15,
                              ) || "-"}
                            </Link>
                          </TooltipTrigger>
                          <TooltipContent>
                            {customer?.customerDetails?.name || "-"}
                          </TooltipContent>
                        </Tooltip>
                      </TableCell>
                       <TableCell className="whitespace-nowrap">
                         {customer?.customerDetails?.email || "-"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {formatToPlainIndianMobile(
                          customer?.customerDetails?.mobileNumber,
                        ) || "-"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {customer.rewardName || "-"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {customer?.dealerDetails?.name || "-"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {customer?.retailerId === null ? "Dealer" : "Reatiler"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {customer?.region || "-"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {customer?.areaOffice || "-"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {customer?.category || "-"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {customer?.modelNumber || "-"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {customer?.engineNumber || "-"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {customer?.frameNumber || "-"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {customer?.invoiceNumber || "-"}
                        {"     "}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {customer?.amount || "-"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {formatDate(customer?.createdAt) || "-"}
                      </TableCell>
                      {checkPermission({
                        resource: RESOURCE.PRIZE_DISTRIBUTION,
                        action: "edit",
                      }) && (
                       <TableCell className="whitespace-nowrap flex items-center gap-3">
      {/* --- Send Mail --- */}
      <button
        disabled={customer?.isMailSent}
        onClick={async () => {
          if (!customer?.isMailSent) {
            await mutateAsync(customer?._id || "");
          }
        }}
      >
        <Send
          size={20}
          className={`${
            customer?.isMailSent
              ? "text-gray-400 opacity-50 cursor-not-allowed"
              : "text-gray-500 hover:text-gray-900 cursor-pointer"
          }`}
        />
      </button>

      {/* --- Download Invoice --- */}
      {customer?.invoice && (
        <span
          onClick={async () => {
    if (customer?.invoice) {
      try {
        const response = await fetch(customer.invoice);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = `${customer?.customerDetails?.name}-${customer.rewardName}-invoice.jpg`; // 👈 saves as JPG
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url); // cleanup
      } catch (error) {
        console.error("Error downloading file:", error);
      }
    }
  }}
          className="cursor-pointer text-gray-500 hover:text-gray-900"
        >
          <Download size={20} />
        </span>
      )}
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
              recordPerPage={recordPerPageOptionsCustomer}
            />
          </>
        ) : isLoading ? (
          <></>
        ) : (
          <NoRecordsFound titleSubject="Customer" />
        )}
      </div>
    </>
  );
};

export default CustomerMatrix;
