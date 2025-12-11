import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/UI/Table";

import { ROUTES } from "@/shared/lib/routesConstants";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/shared/lib/helperFunctions";
import NoRecordsFound from "@/shared/components/NoRecordFound";
import { showErrorToast } from "@/shared/lib/showToast";
import { redirect } from "@/shared/lib/navigate";
import { RoleType } from "@/types/employee";
import { RolesQueryConfig } from "@/shared/services/queries/role";

/**
 * Handles role management display with filtering and error handling.
 * @example
 * roleManagementDisplay()
 * Returns a JSX element displaying roles in a table format with filtering based on permissions.
 * @param {Object} useQueryResult - The result of the useQuery hook containing isFetching, error, and data properties.
 * @param {boolean} useQueryResult.isFetching - Indicates if the data fetching process is ongoing.
 * @param {Error | null} useQueryResult.error - Error object if the query fails.
 * @param {Array<RoleType>} useQueryResult.data - Array of role objects fetched by the useQuery.
 * @returns {JSX.Element} Returns a JSX element comprising role management table and error display.
 * @description
 *   - Filters roles' permissions to only include those where edit or view access is granted.
 *   - Displays an error toast if a query error occurs.
 *   - Utilizes useEffect hooks to update role display and manage errors.
 */
const Roles = () => {
  const { isFetching, error, data } = useQuery<RoleType[]>(RolesQueryConfig);
  const [roles, setRoles] = useState<RoleType[]>([]);

  useEffect(() => {
    if (data?.length) {
      const rolesWithFilteredPermssions = data.map((role) => ({
        ...role,
        permissions: role.permissions?.filter(
          ({ editAccess, viewAccess }) => editAccess || viewAccess,
        ),
      }));
      setRoles(rolesWithFilteredPermssions);
    }
  }, [data]);

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center">
          <h1
            className="text-lg font-semibold flex  hover:text-red-600 cursor-pointer"
            onClick={() => redirect(ROUTES.ROLE_MANAGEMENT)}
          >
            Role Management
          </h1>
        </div>
      </div>
      <div
        className={cn("rounded-md shadow-sm p-4", isFetching ? "" : "bg-white")}
      >
        {roles?.length ? (
          <>
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 rounded-lg  hover:bg-gray-50">
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    Serial No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Role Name
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Permissions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles?.map((role, index) => {
                  return (
                    <TableRow key={role._id} className="hover:bg-gray-50">
                      <TableCell className=" whitespace-nowrap">
                        {String(index + 1).padStart(2, "0")}{" "}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <Link
                          to={`${ROUTES.ROLE_MANAGEMENT}/${role._id}`}
                          className="underline"
                        >
                          {role?.name}
                        </Link>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        {role.permissions[0]?.task}
                        {role?.permissions?.length > 1 ? (
                          <span>&nbsp; +{role.permissions.length - 1}</span>
                        ) : (
                          <></>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </>
        ) : isFetching ? (
          <></>
        ) : (
          <NoRecordsFound titleSubject="Role" />
        )}
      </div>
    </>
  );
};

export default Roles;
