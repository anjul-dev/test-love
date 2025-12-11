import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Avatar as UserAvatar } from "@/shared/lib/images";
import { ROUTES } from "@/shared/lib/routesConstants";
import { Avatar, AvatarImage } from "@/shared/components/UI/Avatar";
import { Link, useParams } from "react-router-dom";
import { Card, CardContent } from "@/shared/components/UI/Card";
import {
  capitalizeWords,
  formatDate,
  formatToPlainIndianMobile,
  truncateWithEllipsis,
} from "@/shared/lib/helperFunctions";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import { showErrorToast } from "@/shared/lib/showToast";
import {
  EmployeeType,
  RoleBasedEmployeeFilterOptionsType,
} from "@/types/employee";
import {
  EmployeeDetailsQueryConfig,
  EmployeesAssociatedDealerListQueryConfig,
  RoleBasedEmployeesListQueryConfig,
} from "@/shared/services/queries/employee";
import Pagination from "@/shared/components/Pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/UI/Table";
import { notificationUserTypesNumberToName } from "@/shared/lib/constants";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/UI/Tooltip";

/**
 * Render employee details and associated data with filtering capabilities
 * @example
 * // Usage
 * EmployeeDetails()
 * // Renders employee information and role-based employees with pagination
 * @param {Object} {id: string} - Unique employee identifier from URL parameters.
 * @returns {JSX.Element} Displays employee details page including basic information, role-based employees, and associated dealers.
 * @description
 *   - Utilizes 'useQuery' to fetch employee and related data based on parameters.
 *   - Implements 'useEffect' to update state and filters when data changes.
 *   - Provides pagination feature and error handling for data fetching.
 */
const EmployeeDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [filters, setFilters] = useState<RoleBasedEmployeeFilterOptionsType>({
    role: "",
    region: "",
    page: 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "Date",
    isTIRole: false,
  });
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { error, data } = useQuery<EmployeeType>(
    EmployeeDetailsQueryConfig(id),
  );
  const { error: roleBasedEmployeesError, data: roleBasedEmployees } = useQuery<
    ListType<EmployeeType>
  >(RoleBasedEmployeesListQueryConfig(queryFilter));
  const { error: associatedEmployeesError, data: associatedEmployees } =
    useQuery<ListType<EmployeeType & { dealerCode: string | undefined }>>(
      EmployeesAssociatedDealerListQueryConfig({
        ...queryFilter,
        employeeId: data?._id,
        designation: data?.designation,
      }),
    );

  const updateFilter = (
    key: keyof RoleBasedEmployeeFilterOptionsType,
    value: unknown,
  ) => {
    setFilters((prev) => ({
      ...prev,
      page: 1, // Reset the page to 1 when a filter is updated
      [key]: value,
    }));
  };

  useEffect(() => {
    if (data) {
      const isTIRole = [
        notificationUserTypesNumberToName[8],
        notificationUserTypesNumberToName[9],
      ].includes(data?.designation);
      if (!isTIRole) {
        updateFilter("role", data.designation);
        updateFilter("region", data?.region);
      }
      updateFilter("isTIRole", isTIRole);
    }
  }, [data]);

  useEffect(() => {
    [error, roleBasedEmployeesError, associatedEmployeesError].forEach(
      (err) => {
        if (err) showErrorToast(err);
      },
    );
  }, [error, roleBasedEmployeesError, associatedEmployeesError]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.EMPLOYEES_MANAGEMENT}${location.search}`}>
                Employee Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Employee Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="bg-white p-6 rounded-md shadow-sm">
        <h2 className="text-lg font-semibold mb-8">Employee Details</h2>

        <Card className="grid grid-cols-[1fr,auto] gap-8 pr-6 py-6">
          <div>
            <CardContent className="pr-6 pt-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1">
                <span className="font-medium w-48  block">Name :</span>
                {capitalizeWords(data?.name)}
              </div>
              <div className="col-span-1">
                <span className="font-medium w-48 block">Added On Date :</span>
                <span className="line-clamp-2 max-w-full overflow-hidden">
                  {data?.createdAt ? formatDate(data.createdAt) : ""}
                </span>
              </div>
            </CardContent>
            <CardContent className="p-6 pt-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1">
                <span className="font-medium w-48 block">Mob No. :</span>
                <span>{formatToPlainIndianMobile(data?.mobileNumber)}</span>
              </div>
              <div className="col-span-1">
                <span className="font-medium w-48 block">Designation :</span>
                <span>{data?.designation}</span>
              </div>
            </CardContent>
            <CardContent className="p-6 pt-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">Email :</span>
                {data?.email}
              </div>
              {data?.region ? (
                <div className="col-span-1">
                  <span className="font-medium w-48 block">Region :</span>
                  <span>{data.region}</span>
                </div>
              ) : (
                <></>
              )}
            </CardContent>
            {data?.regionalManager || data?.areaOffice ? (
              <CardContent className="p-6 pt-0 grid grid-cols-2 gap-x-8 gap-y-4">
                {data?.regionalManager ? (
                  <div className="col-span-1">
                    <span className="font-medium w-48 block">
                      Regional Manager :
                    </span>
                    <span>{data.regionalManager?.name}</span>
                  </div>
                ) : (
                  <></>
                )}
                {data?.areaOffice ? (
                  <div className="col-span-1">
                    <span className="font-medium w-48 shrink-0 block">
                      Area Office :
                    </span>
                    <span>{data.areaOffice}</span>
                  </div>
                ) : (
                  <></>
                )}
              </CardContent>
            ) : (
              <></>
            )}
            {data?.areaManager ? (
              <CardContent className="p-6 pt-0 grid grid-cols-2 gap-x-8 gap-y-4">
                <div className="col-span-1">
                  <span className="font-medium w-48 block">Area Manager :</span>
                  <span>{data.areaManager?.name}</span>
                </div>
              </CardContent>
            ) : (
              <></>
            )}
          </div>
          <div className="rounded-md flex items-center justify-center shadow-sm size-[240px] object-cover">
            <Avatar className="size-full">
              <AvatarImage src={data?.profileImage || UserAvatar} alt="User" />
            </Avatar>
          </div>
        </Card>

        {!filters.isTIRole && roleBasedEmployees?.docs?.length ? (
          <div className="mt-10">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 hover:bg-gray-50">
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Serial No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Name
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Mob No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Email
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Designation
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roleBasedEmployees?.docs?.map((employee, index) => {
                  return (
                    <TableRow key={employee._id} className="hover:bg-gray-50">
                      <TableCell className=" whitespace-nowrap">
                        {String(
                          roleBasedEmployees.pagingCounter + index,
                        ).padStart(2, "0")}
                      </TableCell>
                      <TableCell className="r whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              to={`${ROUTES.EMPLOYEES_MANAGEMENT}/${employee._id}`}
                              className=" underline"
                            >
                              {truncateWithEllipsis(employee?.name, false, 15)}
                            </Link>
                          </TooltipTrigger>

                          <TooltipContent>{employee?.name}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatToPlainIndianMobile(employee.mobileNumber)}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {employee.email}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {employee.designation}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <Pagination
              currentPage={roleBasedEmployees.page}
              totalPages={roleBasedEmployees.totalPages}
              hasPrevPage={roleBasedEmployees.hasPrevPage}
              hasNextPage={roleBasedEmployees.hasNextPage}
              totalRecords={roleBasedEmployees.totalDocs}
              itemsPerPage={roleBasedEmployees.limit}
              updatePagination={updateFilter}
            />
          </div>
        ) : (
          <></>
        )}
        {filters.isTIRole && associatedEmployees?.docs?.length ? (
          <div className="mt-10">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 hover:bg-gray-50">
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Serial No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Dealer Name
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Dealer Code
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Mob No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Email
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {associatedEmployees?.docs?.map((dealer, index) => {
                  return (
                    <TableRow key={dealer._id} className="hover:bg-gray-50">
                      <TableCell className=" whitespace-nowrap">
                        {String(
                          associatedEmployees.pagingCounter + index,
                        ).padStart(2, "0")}
                      </TableCell>
                      <TableCell className="r whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              to={`${ROUTES.DEALERS_MANAGEMENT}/${dealer._id}`}
                              className=" underline"
                            >
                              {truncateWithEllipsis(dealer?.name, false, 15)}
                            </Link>
                          </TooltipTrigger>

                          <TooltipContent>{dealer?.name}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {dealer?.dealerCode || "N/A"}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {formatToPlainIndianMobile(dealer.mobileNumber)}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {dealer.email}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <Pagination
              currentPage={associatedEmployees.page}
              totalPages={associatedEmployees.totalPages}
              hasPrevPage={associatedEmployees.hasPrevPage}
              hasNextPage={associatedEmployees.hasNextPage}
              totalRecords={associatedEmployees.totalDocs}
              itemsPerPage={associatedEmployees.limit}
              updatePagination={updateFilter}
            />
          </div>
        ) : (
          <></>
        )}
      </div>
    </>
  );
};

export default EmployeeDetails;
