import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/UI/Table";
import { ArrowUpDown } from "lucide-react";
import { ROUTES } from "@/shared/lib/routesConstants";
import { useQuery } from "@tanstack/react-query";
import {
  formatDate,
  cn,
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
import { SchemeListQueryConfig } from "@/shared/services/queries/prizedistribution";

const PrizeDistribution = () => {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<FilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "startDate",
  });
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { isFetching, error, data } = useQuery<ListType<SchemeListType>>(
    SchemeListQueryConfig(queryFilter),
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

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-lg font-semibold">Prize Distribution</h1>
      </div>
      <div
        className={cn("rounded-md shadow-sm p-4", isFetching ? "" : "bg-white")}
      >
        {data?.docs.length ? (
          <>
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 rounded-lg  hover:bg-gray-50">
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Serial No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    <div
                      className="flex items-center  hover:cursor-pointer whitespace-nowrap"
                      // onClick={() => toggleSorting("Name")}
                    >
                      Scheme Name
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div
                      className="flex items-center  hover:cursor-pointer whitespace-nowrap"
                      onClick={() => toggleSorting("startDate")}
                    >
                      From Date
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div
                      className="flex items-center  hover:cursor-pointer whitespace-nowrap"
                      onClick={() => toggleSorting("endDate")}
                    >
                      To Date
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.docs.map((customer, index) => {
                  return (
                    <TableRow key={customer._id} className="hover:bg-gray-50">
                      <TableCell className=" whitespace-nowrap">
                        {String(data.pagingCounter + index).padStart(2, "0")}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              to={{
                                pathname: `${ROUTES.PRIZE_DISTRIBUTION}/${customer.schemeName}/${customer._id}`,
                                search: `?page=${queryFilter.page}`,
                              }}
                              className="underline"
                            >
                              {truncateWithEllipsis(
                                customer?.schemeName,
                                true,
                                15,
                              )}
                            </Link>
                          </TooltipTrigger>

                          <TooltipContent>
                            {customer?.schemeName}
                          </TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatDate(customer.startDate)}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatDate(customer.endDate)}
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
          <NoRecordsFound titleSubject="Customer" />
        )}
      </div>
    </>
  );
};

export default PrizeDistribution;
