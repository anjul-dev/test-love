import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/UI/Table";
import { ROUTES } from "@/shared/lib/routesConstants";
import { useQuery } from "@tanstack/react-query";
import {
  cn,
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
import { showErrorToast } from "@/shared/lib/showToast";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import { ArrowUpDown } from "lucide-react";
import { DealerCodeStatsQueryConfig } from "@/shared/services/queries/prizedistribution";
import { bannerUserTypesNumberToName } from "@/shared/lib/constants";

type FilterType = {
  page: number;
  limit: number;
  sortingType: number;
  sortingBy?: string;
};

type Dealer = {
  _id: string;
  name: string;
  mobileNumber: string;
  issuedCodes: number;
  claimedCodes: number;
  userType: string | number;
};

type PaginatedResponse<T> = {
  data: T[];
  page: number;
  limit: number;
  total: number;
};

const DealerMatrix = () => {
  const [searchParams] = useSearchParams();
  const { areaOffice, schemeName, schemeId } = useParams<{
    areaOffice: string;
    schemeId: string;
    schemeName: string;
  }>();

  const [filters, setFilters] = useState<FilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
    sortingType: 2,
    // sortingBy: "Date",
  });

  const queryFilter = useMemo(() => filters, [filters]);

  const { isFetching, error, data } = useQuery<PaginatedResponse<Dealer>>({
    ...DealerCodeStatsQueryConfig(
      queryFilter,
      areaOffice ?? "",
      schemeId ?? "",
    ),
    enabled: !!schemeId,
  });

  const updateFilter = <K extends keyof FilterType>(
    key: K,
    value: FilterType[K],
  ) => {
    setFilters((prev) => ({
      ...prev,
      page: key === "page" ? (value as number) : 1, // Reset to page 1 for all filters except page change
      [key]: value,
    }));
  };

  const toggleSorting = (name: string) => {
    updateFilter("sortingBy", name);
    updateFilter("sortingType", filters.sortingType === 1 ? 2 : 1);
  };

  const paginationData = useMemo(() => {
    if (!data) return null;

    const currentPage = data.metadata[0].page || 1;
    const limit = data.metadata[0].limit || filters.limit;
    const totalRecords = data.metadata[0].total;
    const totalPages = totalRecords > 0 ? Math.ceil(totalRecords / limit) : 1;
    const hasPrevPage = currentPage > 1;
    const hasNextPage = currentPage < totalPages;
    const pagingCounter = (currentPage - 1) * limit;

    return {
      page: currentPage,
      totalPages,
      hasPrevPage,
      hasNextPage,
      totalDocs: totalRecords,
      limit,
      pagingCounter,
    };
  }, [data, filters.limit]);

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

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
                Dealers/Retailers
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div
        className={cn("rounded-md shadow-sm p-4", isFetching ? "" : "bg-white")}
      >
        {data?.data && data.data.length > 0 ? (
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
                      onClick={() => toggleSorting("dealer")}
                    >
                      Dealer/Retailer Name
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    User Type
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Phone Number
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Coupon Codes Issued
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Coupon Codes Claimed
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((dealer, index) => {
                  // Calculate the correct serial number based on current page and limit
                  const serialNumber = paginationData
                    ? (paginationData.page - 1) * paginationData.limit +
                      index +
                      1
                    : index + 1;

                  return (
                    <TableRow key={dealer._id} className="hover:bg-gray-50">
                      <TableCell className="whitespace-nowrap">
                        {String(serialNumber).padStart(2, "0")}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              to={{
                                pathname: `${ROUTES.PRIZE_DISTRIBUTION}/${dealer._id}/${schemeId}/${schemeName}/${areaOffice}/${dealer.userType === 2 ? "dealer-detail" : "retailer-detail"}`,
                                search: `?page=${queryFilter.page}`,
                              }}
                              className="underline"
                            >
                              {truncateWithEllipsis(dealer.name, true, 15)}
                            </Link>
                          </TooltipTrigger>
                          <TooltipContent>{dealer.name}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {dealer.userType === 2 ? "Dealer" : "Retailer"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {formatToPlainIndianMobile(dealer.mobileNumber)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {dealer.issuedCodes}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {dealer.claimedCodes}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {paginationData && paginationData.totalDocs > 0 && (
              <Pagination
                currentPage={paginationData.page}
                totalPages={paginationData.totalPages}
                hasPrevPage={paginationData.hasPrevPage}
                hasNextPage={paginationData.hasNextPage}
                totalRecords={paginationData.totalDocs}
                itemsPerPage={paginationData.limit}
                updatePagination={updateFilter}
              />
            )}
          </>
        ) : isFetching ? null : (
          <NoRecordsFound titleSubject="Dealer" />
        )}
      </div>
    </>
  );
};

export default DealerMatrix;
