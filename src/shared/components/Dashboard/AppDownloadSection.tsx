import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import DashboardPie from "./DashboardPie";
import DateRangeFilter from "../UI/DateRangePicker";
import { DashBoardAppDownloadsEnquiryQueryConfig } from "@/shared/services/queries/dashboard";
import { mapRegions } from "@/shared/lib/helperFunctions";

const platformMap: { [key: number | string]: string } = {
  1: "Android",
  2: "iOS",
  all: "All",
};

const AppDownloadsSection = React.memo(function AppDownloadsSection() {
  const [showCalendarDownload, setShowCalendarDownload] = useState(false);
  const [downloadFilters, setDownloadFilters] = useState({
    fromDate: undefined,
    toDate: undefined,
  });

  const { data, isLoading } = useQuery(
    DashBoardAppDownloadsEnquiryQueryConfig(downloadFilters),
  );

  const handleApplyDownload = (
    range: React.SetStateAction<{ fromDate: undefined; toDate: undefined }>,
  ) => setDownloadFilters(range);
  const handleResetDownload = () =>
    setDownloadFilters({ fromDate: undefined, toDate: undefined });

  const handleFileExportDownload = (appDownloads: any[] | undefined) => {
    if (!appDownloads || appDownloads.length === 0) return;

    // CSV header
    const rows = [["Platform", "Region", "Count"]];

    // Flatten data
    appDownloads.forEach((platformData: any) => {
      const platform = platformData.platform;
      platformData.regions.forEach((region: any) => {
        rows.push([platformMap[platform], region.region, region.count]);
      });
    });

    // Convert rows → CSV string
    const csvString = rows.map((row) => row.join(",")).join("\n");

    // Create blob
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });

    // Download
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "Total App Downloads.csv");
    document.body.appendChild(link);
    link.dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
        view: window,
      }),
    );
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-lg shadow p-5 border border-red-500 max-w-full">
      <div className="mb-2 text-md border-b-4 border-red-600 pb-2 flex flex-col md:flex-row justify-between items-start md:items-baseline gap-4">
        <h2 className="font-bold mb-2 text-xl">Total App Downloads</h2>
        <DateRangeFilter
          show={showCalendarDownload}
          setShow={setShowCalendarDownload}
          selectedFilters={downloadFilters}
          onApply={handleApplyDownload}
          onReset={handleResetDownload}
          label="From To Date"
        />
      </div>
      <div className="flex w-full justify-end">
        <button
          className="ml-auto px-3 py-1 text-xs font-bold bg-[#E41D2D] text-white rounded"
          onClick={() => handleFileExportDownload(data)}
        >
          Export CSV
        </button>
      </div>
      {/* Fixed height container for downloads */}
      <div className="min-h-[300px] flex items-center justify-center">
        {isLoading ? (
          <div className="text-gray-500">Loading downloads data...</div>
        ) : (
          <div className="flex gap-6 justify-center w-full">
            <DashboardPie data={mapRegions(data, "2")} title="iOS" totalText="Total Download iOS"/>
            <DashboardPie data={mapRegions(data, "1")} title="Android" totalText="Total Download Android" />
            <DashboardPie data={mapRegions(data, "all")} title="All" totalText="Total Download" />
          </div>
        )}
      </div>
    </div>
  );
});

export default AppDownloadsSection;
