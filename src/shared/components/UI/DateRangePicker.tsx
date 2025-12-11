import { useRef, useEffect, useState } from "react";
import { Calendar } from "@/shared/components/UI/Calendar";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/shared/components/UI/Button";
import { format } from "date-fns";
import { cn } from "@/shared/lib/helperFunctions";

// Shape of the date range
export interface DateRange {
  fromDate?: Date;
  toDate?: Date;
}

interface DateRangeFilterProps {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  selectedFilters: DateRange;
  label?: string;
  onApply?: (dateRange: { fromDate: any; toDate: any }) => void;
  onReset?: () => void;
}

function DateRangeFilter({
  // show,
  // setShow,
  selectedFilters,
  label,
  onApply,
  onReset,
}: DateRangeFilterProps) {
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const [showCalendarDownload, setShowCalendarDownload] = useState(false);

  const [internalRange, setInternalRange] = useState<DateRange>({
    fromDate: selectedFilters.fromDate,
    toDate: selectedFilters.toDate,
  });

  // Sync with props
  useEffect(() => {
    setInternalRange({
      fromDate: selectedFilters.fromDate,
      toDate: selectedFilters.toDate,
    });
  }, [selectedFilters]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !triggerRef.current?.contains(e.target as Node)
      ) {
        setShowCalendarDownload(false);
      }
    };
    if (showCalendarDownload) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showCalendarDownload, setShowCalendarDownload]);

  const handleApply = () => {
    onApply?.({
      fromDate: internalRange.fromDate,
      toDate: internalRange.toDate,
    });
    setShowCalendarDownload(false);
  };

  const handleReset = () => {
    setInternalRange({ fromDate: undefined, toDate: undefined });
    onReset?.();
    setShowCalendarDownload(false);
  };

  const formatDateDisplay = (date: Date) => {
    return format(date, "MMM dd, yyyy");
  };

  return (
    <div className="relative w-[270px]">
      {/* Trigger */}
      <div
        ref={triggerRef}
        className="flex items-center border border-input rounded-md px-4 py-2 cursor-pointer h-[48px] bg-background hover:bg-accent transition-colors bg-gray-100"
        onClick={() => setShowCalendarDownload((prev) => !prev)}
      >
        <span className="flex-1 text-foreground text-sm truncate">
          {selectedFilters.fromDate && selectedFilters.toDate ? (
            <strong>
              {formatDateDisplay(selectedFilters.fromDate)} -{" "}
              {formatDateDisplay(selectedFilters.toDate)}
            </strong>
          ) : (
            <span className="text-muted-foreground">
              {label || "Select From - To Date"}
            </span>
          )}
        </span>
        <CalendarIcon className="text-muted-foreground h-4 w-4 ml-2 shrink-0 h-[22px] w-[22px]" />
      </div>

      {/* Dropdown */}
      {showCalendarDownload && (
        <div
          ref={dropdownRef}
          className="absolute right-0 mt-2 bg-popover border border-border rounded-md shadow-lg z-50 overflow-hidden w-full"
        >
          {/* Calendar Container - Fixed width with no extra padding */}
          <div className="w-full">
            <Calendar
              mode="range"
              selected={{
                from: internalRange.fromDate,
                to: internalRange.toDate,
              }}
              onSelect={(range: any) => {
                if (range) {
                  setInternalRange({
                    fromDate: range.from,
                    toDate: range.to ?? range.from,
                  });
                }
              }}
              fromDate={new Date(2023, 0, 1)}
              toDate={new Date()}
              captionLayout="buttons"
              className={cn("pointer-events-auto p-0")}
              classNames={{
                months:
                  "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
                month: "space-y-4 p-2",
                caption: "flex justify-center pt-1 relative items-center",
                caption_label: "text-sm font-medium",
                nav: "space-x-1 flex items-center",
                table: "w-full border-collapse space-y-1",
                head_row: "flex",
                head_cell:
                  "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
                row: "flex w-full mt-2",
                cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
              }}
            />
          </div>

          {/* Footer buttons */}
          <div className="flex justify-end space-x-2 border-t border-border px-3 py-2 bg-popover">
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              className="h-8 px-3 text-sm"
            >
              Reset
            </Button>
            <Button
              type="button"
              onClick={handleApply}
              disabled={!internalRange.fromDate || !internalRange.toDate}
              className="h-8 px-3 text-sm"
            >
              Apply
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DateRangeFilter;
