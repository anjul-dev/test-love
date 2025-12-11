import { useState, useEffect, useRef } from "react";
import DashboardBar from "../../shared/components/Dashboard/DashboardBar";
import RatingBar from "../../shared/components/Dashboard/RtingBar";
import {
  DashBoardRatingQueryConfig,
  DashBoardSalesEnquiryQueryConfig,
  DashBoardServiceEnquiryQueryConfig,
} from "@/shared/services/queries/dashboard";
import { useQuery } from "@tanstack/react-query";
import { cn, transformRatings } from "@/shared/lib/helperFunctions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/UI/Select";
import { bannerUserTypesLabelAndValues } from "@/shared/lib/constants";
import DateRangeFilter from "../../shared/components/UI/DateRangePicker"; // Adjust the import path as needed
import NoRecordsFound from "@/shared/components/NoRecordFound";
import AppDownloadsSection from "@/shared/components/Dashboard/AppDownloadSection";
import AppRegistrationsSection from "@/shared/components/Dashboard/AppRegistrationSection";

const initialUserType = {
  userType: bannerUserTypesLabelAndValues[0]?.value,
};

const items = [
  { label: "Customers", color: "bg-[#E41D2D]" },
  { label: "Dealers", color: "bg-[#ec5464]" },
  { label: "Retailers", color: "bg-[#f48c9c]" },
  { label: "Admins", color: "bg-[#f9d4d7]" },
];

function DashboardChart() {
  const [showCalendarSales, setShowCalendarSales] = useState(false);
  const [showCalendarService, setShowCalendarService] = useState(false);
  const [salesFilters, setSalesFilters] = useState({
    fromDate: undefined,
    toDate: undefined,
  });
  const [serviceFilters, setServiceFilters] = useState({
    fromDate: undefined,
    toDate: undefined,
  });
  const [ratingUserRole, setRatingUserRole] = useState(initialUserType);
  // Ref to maintain scroll position
  const scrollPositionRef = useRef(0);

  const { data, isLoading: isLoadingRating } = useQuery(
    DashBoardRatingQueryConfig({
      userType: ratingUserRole?.userType,
    }),
  );

  const { data: dataSales, isLoading: isLoadingSales } = useQuery(
    DashBoardSalesEnquiryQueryConfig({
      fromDate: salesFilters.fromDate,
      toDate: salesFilters.toDate,
    }),
  );

  const { data: dataService, isLoading: isLoadingService } = useQuery(
    DashBoardServiceEnquiryQueryConfig({
      fromDate: serviceFilters.fromDate,
      toDate: serviceFilters.toDate,
    }),
  );

  // Effect to maintain scroll position during layout changes
  useEffect(() => {
    const handleScroll = () => {
      scrollPositionRef.current = window.scrollY;
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleUserChangeRating = async (value: string) => {
    // Store current scroll position
    const currentScrollY = window.scrollY;
    setRatingUserRole({ userType: value });
    // Maintain scroll position after state change
    requestAnimationFrame(() => {
      window.scrollTo(0, currentScrollY);
    });
  };

  const handleApplySales = (range: { fromDate: any; toDate: any }) => {
    setSalesFilters({
      fromDate: range.fromDate,
      toDate: range.toDate,
    });
  };

  const handleResetSales = () => {
    setSalesFilters({
      fromDate: undefined,
      toDate: undefined,
    });
  };

  const handleApplyService = (range: { fromDate: any; toDate: any }) => {
    setServiceFilters({
      fromDate: range.fromDate,
      toDate: range.toDate,
    });
  };

  const handleResetService = () => {
    setServiceFilters({
      fromDate: undefined,
      toDate: undefined,
    });
  };

  return (
    <>
      <h1 className="text-xl font-semibold mb-4">Dashboard</h1>
      <div className="min-h-screen w-full bg-white p-6 rounded-md space-y-7">
        {/* Downloads */}
        <AppDownloadsSection />

        {/* Registrations */}
        <AppRegistrationsSection />

        {/* Sales Enquiries */}
        <div className="bg-white rounded-lg shadow p-5 border border-red-500 w-full">
          <div className="mb-6 text-md border-b border-b-[3px] border-red-600 pb-2 flex justify-between items-baseline">
            <h2 className="font-bold mb-2 text-md text-xl">
              Sales Enquiries{" "}
              <span className="text-sm text-gray-500 font-normal">
                (Last 10 days data)
              </span>
            </h2>
            <DateRangeFilter
              show={showCalendarSales}
              setShow={setShowCalendarSales}
              selectedFilters={salesFilters}
              onApply={handleApplySales}
              onReset={handleResetSales}
              label="From To Date"
            />
          </div>
          <div className="flex items-center justify-end space-x-6">
            {items.map((item) => (
              <div key={item.label} className="flex items-center space-x-2">
                <span className={`w-3 h-3 rounded-full ${item.color}`} />
                <span className="text-sm text-gray-700">{item.label}</span>
              </div>
            ))}
          </div>
          {/* Fixed height container for sales - Modified for full width NoRecordsFound */}
          <div className="min-h-[300px]">
            {isLoadingSales ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                Loading sales enquiry data...
              </div>
            ) : dataSales?.length > 0 ? (
              <div className="flex items-center justify-center h-full">
                <DashboardBar data={dataSales} title={""} />
              </div>
            ) : (
              <div className="w-full h-full">
                <NoRecordsFound titleSubject="Sales Enquiry" />
              </div>
            )}
          </div>
        </div>

        {/* Services Enquiries */}
        <div className="bg-white rounded-lg shadow p-5 border border-red-500">
          <div className="mb-6 text-md border-b border-b-[3px] border-red-600 pb-2 flex justify-between items-baseline">
            <h2 className="font-bold mb-2 text-xl">
              Services Enquiries{" "}
              <span className="text-sm text-gray-500 font-normal">
                (Last 10 days data)
              </span>
            </h2>
            <DateRangeFilter
              show={showCalendarService}
              setShow={setShowCalendarService}
              selectedFilters={serviceFilters}
              onApply={handleApplyService}
              onReset={handleResetService}
              label="From To Date"
            />
          </div>
          <div className="flex items-center justify-end space-x-6">
            {items.map((item) => (
              <div key={item.label} className="flex items-center space-x-2">
                <span className={`w-3 h-3 rounded-full ${item.color}`} />
                <span className="text-sm text-gray-700">{item.label}</span>
              </div>
            ))}
          </div>
          {/* Fixed height container for services - Modified for full width NoRecordsFound */}
          <div className="min-h-[300px]">
            {isLoadingService ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                Loading service enquiry data...
              </div>
            ) : dataService?.length > 0 ? (
              <div className="flex items-center justify-center h-full">
                <DashboardBar data={dataService} title={""} />
              </div>
            ) : (
              <div className="w-full h-full">
                <NoRecordsFound titleSubject="Service Enquiry" />
              </div>
            )}
          </div>
        </div>

        {/* Ratings - Modified for full width NoRecordsFound */}
        <div className="bg-white rounded-lg shadow p-5 border border-red-500 w-full transform-gpu">
          <div className="mb-6 text-md border-b border-b-[3px] border-red-600 pb-2 flex justify-between items-baseline">
            <h2 className="font-bold mb-2 text-xl">Ratings</h2>
            <div className="space-y-2 w-[250px]">
              <Select
                onValueChange={handleUserChangeRating}
                value={ratingUserRole.userType}
              >
                <SelectTrigger
                  className={cn(
                    "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                  )}
                >
                  <SelectValue placeholder="Select User Type" />
                </SelectTrigger>
                <SelectContent>
                  {bannerUserTypesLabelAndValues?.map(
                    ({ label, value }, index) => (
                      <SelectItem key={`${index}-${label}`} value={value}>
                        {label}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          {/* Fixed height container for ratings - Modified for full width NoRecordsFound */}
          <div className="min-h-[300px]">
            {isLoadingRating ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                Loading rating data...
              </div>
            ) : data?.length > 0 ? (
              <div className="w-full h-full">
                <RatingBar data={transformRatings(data || [])} />
              </div>
            ) : (
              <div className="w-full h-full">
                <NoRecordsFound titleSubject="Rating" />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default DashboardChart;
