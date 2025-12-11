import { useQuery } from "@tanstack/react-query";
import { DashBoardQueryConfig } from "@/shared/services/queries/dashboard";
import { useState } from "react";

const TABS = ["sales", "service"] as const;

/**
 * Renders the Dashboard page with statistics for app downloads, registrations, and inquiries.
 *
 * @example
 * DashboardPage()
 * <JSX.Element />
 *
 * @param {object} props - The properties object.
 * @returns {JSX.Element} React component displaying dashboard metrics.
 */
const Dashboard = () => {
  const { data } = useQuery(DashBoardQueryConfig());
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("sales");

  const registrationData = [
    {
      label: "Customer",
      value: data?.dashboardData?.totalCustomerRegistration,
    },
    { label: "Dealer", value: data?.dashboardData?.totalDealerRegistration },
    {
      label: "Retailer",
      value: data?.dashboardData?.totalRetailerRegistration,
    },
    {
      label: "Employee",
      value: data?.dashboardData?.totalEmployeeRegistration,
    },
  ];

  const engagementMap = {
    sales: [
      {
        label: "Customer",
        value: data?.dashboardData?.totalCustomerSalesInquiries,
      },
      {
        label: "Dealer",
        value: data?.dashboardData?.totalDealerSalesInquiries,
      },
      {
        label: "Retailer",
        value: data?.dashboardData?.totalRetailerSalesInquiries,
      },
      {
        label: "Employee",
        value: data?.dashboardData?.totalEmployeeSalesInquiries,
      },
    ],
    service: [
      {
        label: "Customer",
        value: data?.dashboardData?.totalCustomerServiceInquiries,
      },
      {
        label: "Dealer",
        value: data?.dashboardData?.totalDealerServiceInquiries,
      },
      {
        label: "Retailer",
        value: data?.dashboardData?.totalRetailerServiceInquiries,
      },
      {
        label: "Employee",
        value: data?.dashboardData?.totalEmployeeServiceInquiries,
      },
    ],
  };

  /**
   * Renders a card with a label and a value, with a default placeholder if value is undefined.
   * @example
   * renderCard({ label: "Temperature", value: "25°C" })
   * // Returns a JSX element displaying "Temperature" and "25°C".
   * @param {Object} param0 - Destructured arguments.
   * @param {string} param0.label - The label text to display.
   * @param {number|string|undefined} param0.value - The value to display, can be a number, string, or undefined.
   * @returns {JSX.Element} A styled card component displaying the label and value.
   **/
  const StatTile = ({
    label,
    value,
  }: {
    label: string;
    value: number | string | undefined;
  }) => (
    <div className="bg-white rounded-lg shadow border p-4">
      <h3 className="text-sm text-gray-500 mb-1">{label}</h3>
      <p className="text-xl font-semibold">{value ?? "-"}</p>
    </div>
  );

  return (
    <>
      <h1 className="text-xl font-semibold my-[24px]">Dashboard</h1>
      <div className="space-y-8 p-4 bg-white min-h-screen">
        {/* App Downloads */}
        <section className="bg-white rounded-lg shadow border p-4">
          <h2 className="text-xl font-semibold mb-4">Total App Downloads</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <StatTile label="iOS" value={data?.appSummary?.iOS} />
            <StatTile label="Android" value={data?.appSummary?.Android} />
          </div>
        </section>

        {/* App Registrations */}
        <section className="bg-white rounded-lg shadow border p-4">
          <h2 className="text-xl font-semibold mb-4">
            Total App Registrations
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {registrationData.map(({ label, value }) => (
              <StatTile key={label} label={label} value={value} />
            ))}
          </div>
        </section>

        {/* Total Enquiries */}
        <section>
          <div className="bg-white rounded-lg shadow border p-4">
            <h2 className="text-xl font-semibold mb-4">Total Enquiries</h2>
            <div className="flex gap-2 mb-6">
              {TABS.map((tab) => {
                const total =
                  tab === "sales"
                    ? data?.dashboardData?.totalSalesInquiries
                    : data?.dashboardData?.totalServiceInquiries;

                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                      activeTab === tab
                        ? "bg-red-600 text-white"
                        : "bg-gray-100 text-gray-600 hover:text-red-600"
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)} {total ?? "-"}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {engagementMap[activeTab].map(({ label, value }) => (
                <StatTile key={label} label={label} value={value} />
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default Dashboard;
