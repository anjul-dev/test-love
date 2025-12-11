import {
  Pagination as PaginationUI,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/shared/components/UI/Pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./UI/Select";
import { recordPerPageOptions } from "../lib/constants";

interface Props {
  itemsPerPage: number;
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  updatePagination: <K extends keyof FilterType>(
    key: K,
    value: FilterType[K],
  ) => void;
  recordPerPage?: Array<string>;
}

/**
 * Renders a pagination component with controls for navigating pages and setting records per page.
 * @example
 * Pagination({
 *   itemsPerPage: 10,
 *   currentPage: 1,
 *   totalPages: 5,
 *   totalRecords: 100,
 *   hasPrevPage: false,
 *   hasNextPage: true,
 *   updatePagination: (key, value) => {...}
 * })
 * Returns a JSX component for pagination UI.
 * @param {number} itemsPerPage - The number of items displayed per page.
 * @param {number} currentPage - The current active page number.
 * @param {number} totalPages - Total number of available pages.
 * @param {number} totalRecords - Total number of records across all pages.
 * @param {boolean} hasPrevPage - Flag indicating if there is a previous page.
 * @param {boolean} hasNextPage - Flag indicating if there is a next page.
 * @param {function} updatePagination - Function to update pagination parameters.
 * @returns {JSX.Element} A React component that renders pagination controls.
 * @description
 *   - Generates page numbers around the current page to navigate quickly.
 *   - Dynamically updates record limit and page number via provided callbacks.
 *   - Implements disabling of next and previous controls based on page boundaries.
 */
const Pagination = ({
  itemsPerPage,
  currentPage,
  totalPages,
  totalRecords,
  hasPrevPage,
  hasNextPage,
  updatePagination,
  recordPerPage,
}: Props) => {
  /**
   * Generates a list of page numbers for pagination.
   * @example
   * generatePageNumbers(currentPage, totalPages)
   * [1, 2, 3, 4, 5]
   * @param {number} currentPage - The current active page number.
   * @param {number} totalPages - The total number of pages available.
   * @returns {number[]} An array of page numbers to be displayed.
   * @description
   *   - Uses a range of page numbers around the current page to display.
   *   - Adjusts the start and end of the range based on proximity to the beginning or end of the pagination.
   *   - Provides a consistent number of page numbers even at the extremes of the pagination.
   */
  const getPageNumbers = () => {
    const pages: number[] = [];
    const range = 2;

    let start = Math.max(1, currentPage - range);
    let end = Math.min(totalPages, currentPage + range);

    if (currentPage <= range) {
      end = Math.min(range * 2 + 1, totalPages);
    } else if (currentPage > totalPages - range) {
      start = Math.max(totalPages - range * 2, 1);
    }

    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }

    return pages;
  };

  const showingFrom = (currentPage - 1) * itemsPerPage + 1;
  const showingTo = Math.min(currentPage * itemsPerPage, totalRecords);

  return (
    <div className="w-full flex items-center justify-between p-4 border-t text-sm">
      <div className="flex items-center gap-2">
        <label htmlFor="resultsPerPage" className="text-gray-600 font-medium">
          Records per page:
        </label>
        <Select
          onValueChange={(value) => updatePagination("limit", Number(value))}
          value={String(itemsPerPage)}
        >
          <SelectTrigger className="w-auto max-w-fit gap-1">
            <SelectValue>{itemsPerPage}</SelectValue>
          </SelectTrigger>
          <SelectContent className="min-w-[1rem]">
            {recordPerPage
              ? recordPerPage.map((size) => (
                  <SelectItem key={`record-per-page-${size}`} value={size}>
                    {size}
                  </SelectItem>
                ))
              : recordPerPageOptions.map((size) => (
                  <SelectItem key={`record-per-page-${size}`} value={size}>
                    {size}
                  </SelectItem>
                ))}
            {/* {recordPerPageOptions.map((size) => (
              <SelectItem key={`record-per-page-${size}`} value={size}>
                {size}
              </SelectItem>
            ))} */}
          </SelectContent>
        </Select>
      </div>
      <div className="text-primary whitespace-nowrap shrink-0">
        Showing {showingFrom} to {showingTo} of {totalRecords} entries
      </div>

      <div className="flex items-center space-x-1">
        <PaginationUI>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (hasPrevPage) updatePagination("page", currentPage - 1);
                }}
                disabled={!hasPrevPage}
              />
            </PaginationItem>

            {getPageNumbers().map((page) => (
              <PaginationItem key={page}>
                <PaginationLink
                  href="#"
                  isActive={page === currentPage}
                  onClick={(e) => {
                    e.preventDefault();
                    updatePagination("page", page);
                  }}
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}

            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (hasNextPage) updatePagination("page", currentPage + 1);
                }}
                disabled={!hasNextPage}
              />
            </PaginationItem>
          </PaginationContent>
        </PaginationUI>
      </div>
    </div>
  );
};

export default Pagination;
