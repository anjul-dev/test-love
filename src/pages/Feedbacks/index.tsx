import { useEffect, useMemo, useState } from "react";
import { Input } from "@/shared/components/UI/Input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/UI/Table";
import { Search, ArrowUpDown, X, EyeIcon } from "lucide-react";
import useDebounce from "@/shared/hooks/useDebounce";
import { useQuery } from "@tanstack/react-query";
import {
  formatDate,
  formatToPlainIndianMobile,
  sanitizePhoneNumber as sanitizeInput,
  cn,
  truncateWithEllipsis,
} from "@/shared/lib/helperFunctions";
import Pagination from "@/shared/components/Pagination";
import NoRecordsFound from "@/shared/components/NoRecordFound";
import { FeedbacksListQueryConfig } from "@/shared/services/queries/feedback";
import { showErrorToast } from "@/shared/lib/showToast";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/UI/Tooltip";
import { userTypesNumberToName } from "@/shared/lib/constants";
import { Button } from "@/shared/components/UI/Button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/shared/components/UI/Dialog";

/**
 * Feedbacks Management Component
 * @example
 * FeedbacksManagement()
 * Returns a component for managing feedbacks with search, sorting, and pagination.
 * @param {Filter} filters - An object containing filters for pagination, limit, sorting type, and sorting criteria.
 * @returns {JSX.Element} A React component for displaying and managing a list of feedbacks.
 * @description
 *   - Utilizes `useState` to manage local state including filters, search terms, and dialog open status.
 *   - Implements debounced search functionality to optimize performance by reducing unnecessary requests.
 *   - Utilizes `useQuery` to fetch feedback data, and handles errors by displaying toast messages.
 *   - Provides interactive elements for filtering feedbacks based on user input and sorting options.
 */
const Feedbacks = () => {
  const [filters, setFilters] = useState<FilterType>({
    page: 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "Date",
  });
  const [searchTerm, setSearchTerm] = useState<string>("");
  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);
  const [open, setOpen] = useState(false);
  const [activeDescription, setActiveDescription] = useState("");

  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { isFetching, error, data } = useQuery<ListType<FeedbackType>>(
    FeedbacksListQueryConfig(queryFilter),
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

  useEffect(() => {
    if (!filters.search && !debouncedSearchTerm) return;
    const updatedSearchTerm = sanitizeInput(debouncedSearchTerm);
    updateFilter("search", updatedSearchTerm);
  }, [debouncedSearchTerm]);

  return (
    <>
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-lg font-semibold">Feedbacks Management</h1>
        <div className="flex gap-3">
          <div className="relative w-full max-w-[335px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              placeholder="Search by Name, Mob No."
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
        </div>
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
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Name
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    User Type
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Mob No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Email
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div
                      className="flex items-center  hover:cursor-pointer whitespace-nowrap"
                      onClick={() => toggleSorting("Raring")}
                    >
                      Rating (out of 5)
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div
                      className="flex items-center  hover:cursor-pointer whitespace-nowrap"
                      onClick={() => toggleSorting("Date")}
                    >
                      Added On
                      <ArrowUpDown className="ml-2 size-4" />
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.docs.map((feedback, index) => {
                  return (
                    <TableRow key={feedback._id} className="hover:bg-gray-50">
                      <TableCell className=" whitespace-nowrap">
                        {String(data.pagingCounter + index).padStart(2, "0")}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger className="cursor-default">
                            {truncateWithEllipsis(
                              feedback?.userDeatil?.name,
                              false,
                              15,
                            )}
                          </TooltipTrigger>
                          <TooltipContent>
                            {feedback?.userDeatil?.name}
                          </TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {userTypesNumberToName[feedback?.userType]}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatToPlainIndianMobile(
                          feedback.userDeatil?.mobileNumber,
                        )}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span>
                              {truncateWithEllipsis(
                                feedback?.userDeatil?.email,
                                false,
                                15,
                              )}
                            </span>
                          </TooltipTrigger>

                          <TooltipContent>
                            {feedback?.userDeatil?.email}
                          </TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {feedback.rating}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatDate(feedback.createdAt)}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-gray-500 justify-start"
                          onClick={() => {
                            setOpen(true);
                            setActiveDescription(feedback?.description);
                          }}
                        >
                          <EyeIcon className="size-[20px] text-red-500" />
                        </Button>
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
          <NoRecordsFound titleSubject="Feedbacks" />
        )}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="z-50 min-w-[400px] min-h-[230px] flex flex-col gap-6 w-full">
          <DialogClose className="absolute -right-3 -top-2 flex items-center justify-center size-8 rounded-full bg-red-600 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400 shadow-md">
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </DialogClose>
          <DialogTitle className="text-2xl text-center font-semibold">
            Feedback
          </DialogTitle>
          <DialogDescription className="text-base text-center text-muted-foreground">
            {activeDescription}
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Feedbacks;
