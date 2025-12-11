import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/UI/Table";
import { MoreHorizontal, Search, X } from "lucide-react";
import { RESOURCE, ROUTES } from "@/shared/lib/routesConstants";
import { useQuery } from "@tanstack/react-query";
import { cn, exportToCSV } from "@/shared/lib/helperFunctions";
import NoRecordsFound from "@/shared/components/NoRecordFound";
import { showErrorToast } from "@/shared/lib/showToast";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import { Export, ViewDetailsIcon } from "@/shared/lib/images";
import { Button } from "@/shared/components/UI/Button";
import checkPermission from "@/shared/lib/auth/permissions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/UI/DropdownMenu";
import { redirect } from "@/shared/lib/navigate";
import { Input } from "@/shared/components/UI/Input";
import {
  AreaOfficeRewardQueryConfig,
  GetSchemeQueryConfig,
} from "@/shared/services/queries/prizedistribution";

const handleFileExport = async (
  areaOffices: AreaOfficeReward[] | undefined,
  allRewardNames: string[] | undefined,
  schemeName: string,
) => {
  if (!areaOffices?.length || !allRewardNames?.length) return;

  const formattedData = areaOffices.map(
    (areaOffice: AreaOfficeReward, index: number) => {
      const rowData: Record<string, any> = {
        "Serial No.": String(index + 1).padStart(2, "0"),
        "Area Office": areaOffice.areaOffice,
      };
      allRewardNames.forEach((rewardName) => {
        const reward = areaOffice.rewards.find(
          (r) => r.rewardName === rewardName,
        );
        rowData[rewardName] = reward ? reward.count : 0;
      });

      return rowData;
    },
  );
  exportToCSV({
    data: formattedData,
    fileName: `${schemeName}`,
  });
};

const Scheme = () => {
  const { schemeName, schemeId } = useParams<{
    schemeName: string;
    schemeId: string;
  }>();

  const [searchTerm, setSearchTerm] = useState<string>("");
  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(
    null,
  );

  const {
    isFetching,
    error,
    data: areaOffices,
  } = useQuery<AreaOfficeReward[]>({
    ...AreaOfficeRewardQueryConfig(searchTerm, schemeId ?? ""),
  });

  const { data: schemeData } = useQuery<SchemeData>({
    ...GetSchemeQueryConfig(schemeId ?? ""),
    enabled: !!schemeId,
  });

  const allRewardNames = areaOffices?.reduce<string[]>((acc, curr) => {
    curr.rewards.forEach((reward) => {
      if (!acc.includes(reward.rewardName)) {
        acc.push(reward.rewardName);
      }
    });
    return acc;
  }, []);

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
              <BreadcrumbPage className="text-gray-700">
                {schemeName}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex justify-between items-start">
        <div className="flex gap-4 mb-6">
          {schemeData?.rewardData?.map((item, index) => (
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
          onClick={() =>
            handleFileExport(areaOffices, allRewardNames, schemeName || "")
          }
        >
          <img src={Export} className="relative top-[-2px] w-[14px]" />
          Export
        </Button>
      </div>

      <div
        className={cn("rounded-md shadow-sm p-4", isFetching ? "" : "bg-white")}
      >
        <div className="flex gap-3 w-full justify-end">
          <div className="relative w-full max-w-[335px] mb-4 flex">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              placeholder="Search by Area Office Name."
              className="px-9 bg-white w-[335px]"
              onChange={(e) => setSearchTerm(e.target.value)}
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

        {areaOffices && areaOffices.length > 0 ? (
          <>
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 rounded-lg  hover:bg-gray-50">
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Serial No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Area Office
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Region
                  </TableHead>
                  {allRewardNames?.map((rewardName) => (
                    <TableHead
                      key={rewardName}
                      className="text-gray-600 font-medium whitespace-nowrap"
                    >
                      {rewardName}
                    </TableHead>
                  ))}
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
                {areaOffices.map((areaOffice, index) => (
                  <TableRow key={areaOffice._id} className="hover:bg-gray-50">
                    <TableCell className="whitespace-nowrap">
                      {String(index + 1).padStart(2, "0")}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {areaOffice.areaOffice}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {areaOffice.region || "-"}
                    </TableCell>
                    {allRewardNames?.map((rewardName) => {
                      const reward = areaOffice.rewards.find(
                        (r) => r.rewardName === rewardName,
                      );
                      return (
                        <TableCell
                          key={rewardName}
                          className="whitespace-nowrap"
                        >
                          {reward ? reward.count : 0}
                        </TableCell>
                      );
                    })}
                    {checkPermission({
                      resource: RESOURCE.PRIZE_DISTRIBUTION,
                      action: "edit",
                    }) && (
                      <TableCell className="whitespace-nowrap">
                        <DropdownMenu
                          open={openDropdownIndex === index}
                          onOpenChange={(isOpen) =>
                            setOpenDropdownIndex(isOpen ? index : null)
                          }
                        >
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-gray-500 justify-center"
                            >
                              <MoreHorizontal className="size-4 text-red-500 rotate-90" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.preventDefault();
                                redirect(
                                  `${ROUTES.PRIZE_DISTRIBUTION}/${areaOffice.areaOffice}/${schemeId}/${schemeName}/dealer`,
                                );
                              }}
                            >
                              <span className="cursor-pointer flex items-center gap-2.5">
                                <img
                                  src={ViewDetailsIcon}
                                  className="w-[18px]"
                                />
                                View Dealers/Retailers Matrix
                              </span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.preventDefault();
                                redirect(
                                  `${ROUTES.PRIZE_DISTRIBUTION}/${areaOffice.areaOffice}/${schemeId}/${schemeName}/customer`,
                                );
                              }}
                            >
                              <span className="cursor-pointer flex items-center gap-2.5">
                                <img
                                  src={ViewDetailsIcon}
                                  className="w-[18px]"
                                />
                                View Customers Matrix
                              </span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        ) : isFetching ? null : (
          <NoRecordsFound titleSubject="Customer" />
        )}
      </div>
    </>
  );
};

export default Scheme;
