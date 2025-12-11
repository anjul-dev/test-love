import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import DashboardPie from "./DashboardPie";
import DateRangeFilter from "../UI/DateRangePicker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/UI/Select";
import {
  RegionsQueryConfig,
  StateQueryConfig,
} from "@/shared/services/queries/dealer";
import { getRegistrationsByPlatform, cn } from "@/shared/lib/helperFunctions";
import { PlatformType } from "@/types/dashboard";
import { RegionStateOnlyType, RegionType } from "@/types/dealer";
import {
  AppRegistrationExportQueryConfig,
  DashBoardRegistrationEnquiryQueryConfig,
} from "@/shared/services/queries/dashboard";
import { bannerUserTypesNumberToName } from "@/shared/lib/constants";
import { useToast } from "@/shared/hooks/useToast";

const platformMapRegistration = {
  platform1: "Android",
  platform2: "iOS",
  all: "All",
};

const AppRegistrationsSection = React.memo(function AppRegistrationsSection() {
  const { toast } = useToast();
  const [showCalendarReg, setShowCalendarReg] = useState(false);
  const [filters, setFilters] = useState({
    fromDate: undefined,
    toDate: undefined,
  });
  const [selectedRegion, setSelectedRegion] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedUserType, setSelectedUserType] = useState(0);
  const { data: regions } = useQuery<RegionType[]>(RegionsQueryConfig);
  const { data: states } = useQuery<RegionStateOnlyType[]>(StateQueryConfig);

  const filteredStates = selectedRegion
    ? regions?.find((region) => region.name === selectedRegion)?.states || []
    : states || [];

  const { data, isLoading } = useQuery(
    DashBoardRegistrationEnquiryQueryConfig({
      ...filters,
      region: selectedRegion || undefined,
      state: selectedState || undefined,
    }),
  );

  const getFilteredRegistrationData = (platform: PlatformType) => {
    return getRegistrationsByPlatform(data, platform);
  };

  const handleApplyRegistration = (range: { fromDate: any; toDate: any }) => {
    setFilters({
      fromDate: range.fromDate,
      toDate: range.toDate,
    });
  };

  const handleResetRegistration = () => {
    setFilters({
      fromDate: undefined,
      toDate: undefined,
    });
  };

  // ✅ useMutation for exporting CSV
  const exportMutation = useMutation({
    mutationFn: async (userType: number) => {
      const params = {
        ...filters,
        region: selectedRegion || undefined,
        state: selectedState || undefined,
      };
      const res = await AppRegistrationExportQueryConfig(params, userType).queryFn();
      return res;
    },
    onSuccess: async (csvData) => {
      if (!csvData) {
        toast({ title: "No data found", variant: "destructive" });
        return;
      }

      try {
        const response = await fetch(
          `${import.meta.env.VITE_MEDIA_BASE_URl}images/`.concat(csvData),
        );
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = `Total_App_Registrations_${bannerUserTypesNumberToName[selectedUserType]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error("Error downloading file:", error);
        toast({
          title: "Error downloading file",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({ title: "Export failed", variant: "destructive" });
    },
  });

  const handleExport = (userType: number) => {
    exportMutation.mutate(userType);
  };

  return (
    <div className="bg-white rounded-lg shadow p-5 border border-red-500 max-w-full">
      {/* Header and Filters */}
      <div className="mb-2 text-md border-b-4 border-red-600 pb-2 flex flex-col md:flex-row justify-between items-start md:items-baseline gap-4">
        <h2 className="font-bold mb-2 text-xl">
          Total App Registrations/Logins
        </h2>
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto justify-start md:justify-end">
          <div className="w-full md:w-[150px] ">
            <Select
              onValueChange={(v) =>
                v === "all"
                  ? (setSelectedRegion(""), setSelectedState(""))
                  : (setSelectedRegion(v), setSelectedState(""))
              }
              value={selectedRegion || "all"}
            >
              <SelectTrigger className="bg-white border border-gray-300 focus:outline-none">
                <SelectValue placeholder="Select Region" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Regions</SelectItem>
                {regions?.map(({ name }) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-full md:w-[150px]">
            <Select
              onValueChange={(v) =>
                v === "all" ? setSelectedState("") : setSelectedState(v)
              }
              value={selectedState || "all"}
            >
              <SelectTrigger className="bg-white border border-gray-300 focus:outline-none">
                <SelectValue placeholder="Select State" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All States</SelectItem>
                {filteredStates?.map(({ name }) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-full md:w-auto">
            <DateRangeFilter
              show={showCalendarReg}
              setShow={setShowCalendarReg}
              selectedFilters={filters}
              onApply={handleApplyRegistration}
              onReset={handleResetRegistration}
              label="From To Date"
            />
          </div>
        </div>
      </div>

      {/* ✅ Export Buttons */}
      <div className="flex flex-wrap justify-end gap-4 mb-6">
        {[1, 2, 3, 4].map((userType) => (
          <button
            key={userType}
            className="px-3 py-1 text-xs font-bold bg-[#E41D2D] text-white rounded flex-shrink-0 disabled:opacity-50"
            disabled={exportMutation.isPending}
            onClick={() => {
              setSelectedUserType(userType)
              handleExport(userType)}}
          >
            {`Export CSV for ${bannerUserTypesNumberToName[userType]}`}
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="min-h-[300px] flex flex-col md:flex-row gap-2 justify-center items-center md:items-stretch w-full">
        {isLoading ? (
          <div className="text-gray-500">Loading registration data...</div>
        ) : (
          <>
            <div className="flex-1 min-w-[200px]  w-full">
              <DashboardPie
                data={getFilteredRegistrationData("platform2")}
                title="iOS"
                totalText="Total Registration/Login iOS"
              />
            </div>
            <div className="flex-1 min-w-[200px]  w-full">
              <DashboardPie
                data={getFilteredRegistrationData("platform1")}
                title="Android"
                totalText="Total Registration/Login Android"
              />
            </div>
            <div className="flex-1 min-w-[200px]  w-full">
              <DashboardPie
                data={getFilteredRegistrationData("all")}
                title="All"
                totalText="Total Registration/Login"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
});

export default AppRegistrationsSection;
