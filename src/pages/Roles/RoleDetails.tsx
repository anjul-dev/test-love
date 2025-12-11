import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ROUTES } from "@/shared/lib/routesConstants";
import { Link, useParams } from "react-router-dom";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import { showErrorToast } from "@/shared/lib/showToast";
import { RolesQueryConfig } from "@/shared/services/queries/role";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/UI/Table";
import { RoleType } from "@/types/employee";
import { Checkbox } from "@/shared/components/UI/Checkbox";

/**
 * Displays details of a specific role along with its permissions.
 * @example
 * RoleDetails()
 * Returns a JSX component displaying role management breadcrumb and permissions table.
 * @param {Object} useParams - Extracts the role id from the URL parameters.
 * @param {Function} useQuery - Fetches role data from a role query configuration.
 * @param {Function} useEffect - React hook that performs side effects in function components.
 * @returns {JSX.Element} Returns a JSX component rendering role details and permissions table.
 * @description
 *  - Fetches the current role based on the URL ID parameter.
 *  - Displays an error toast if there is any query-related error.
 *  - Renders a breadcrumb navigation and a permissions table for the role.
 */
const RoleDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { error, data } = useQuery<RoleType[]>(RolesQueryConfig);
  const [role, setRole] = useState<RoleType>();

  useEffect(() => {
    if (id && data?.length) {
      const currentRole = data.find((role) => role._id === id);
      setRole(currentRole);
    }
  }, [id, data]);

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={ROUTES.ROLE_MANAGEMENT}>Role Management</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Role Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex flex-col gap-y-6">
        <div className="bg-white p-6 rounded-md shadow-sm">
          <h2 className="text-lg font-semibold">{role?.name} Details</h2>
        </div>
        <div className="bg-white p-6 rounded-md shadow-sm">
          <h3 className="text-lg font-medium">Permissions*</h3>
        </div>
        <div className="bg-white p-6 rounded-md shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="rounded-lg bg-gray-50 hover:bg-gray-50">
                <TableHead className="text-lg font-medium  whitespace-nowrap">
                  Tasks
                </TableHead>
                <TableHead className="text-lg font-medium whitespace-nowrap">
                  View
                </TableHead>
                <TableHead className="text-lg font-medium whitespace-nowrap">
                  Edit
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {role?.permissions.map((permissions) => (
                <TableRow key={permissions._id}>
                  <TableCell className=" whitespace-nowrap">
                    {permissions.task}
                  </TableCell>
                  {permissions.viewAccess ? (
                    <TableCell className=" whitespace-nowrap">
                      <Checkbox checked disabled />
                    </TableCell>
                  ) : (
                    <></>
                  )}
                  {permissions.editAccess ? (
                    <TableCell className=" whitespace-nowrap">
                      <Checkbox checked disabled />
                    </TableCell>
                  ) : (
                    <></>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  );
};

export default RoleDetails;
