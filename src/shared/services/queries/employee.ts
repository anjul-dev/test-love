import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { decrypt } from "@/shared/lib/cookieManager";
import { RoleBasedEmployeeFilterOptionsType } from "@/types/employee";

const EmployeeListQueryConfig = (params: FilterType) => ({
  queryKey: ["employees", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.employee.list, {
      params,
    });
    return JSON.parse(decrypt(response.data));
  },
});

const EmployeeDetailsQueryConfig = (employeeId: string | undefined) => ({
  queryKey: ["employeeDetails", employeeId],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.employee.details, {
      params: { employeeId },
    });
    return JSON.parse(decrypt(response.data));
  },
  enabled: Boolean(employeeId),
});

/**
 * Generates query configurations for fetching role-based employees.
 * @example
 * roleBasedEmployeeFilter({ isTIRole: false, params: { role: 'manager' } })
 * { queryKey: ["RoleBasedEmployees", { role: 'manager' }], queryFn: async () => {...}, enabled: true }
 * @param {Object} filterOptions - An object containing filtering options.
 * @param {boolean} filterOptions.isTIRole - Boolean indicating if the role is to be excluded.
 * @param {Object} filterOptions.params - Parameters to be included in the query.
 * @returns {Object} Query configurations including query key, function, and enable status.
 * @description
 *   - The query is only enabled if params.role is defined and isTIRole is false.
 *   - Uses axiosInstance to make GET requests to fetch data.
 *   - Returns data extracted from the API response.
 */
const RoleBasedEmployeesListQueryConfig = ({
  isTIRole,
  ...params
}: RoleBasedEmployeeFilterOptionsType) => ({
  queryKey: ["RoleBasedEmployees", params],
  queryFn: async () => {
    const response = await axiosInstance.get(
      endPoints.employee.roleBasedEmployees,
      {
        params,
      },
    );
    return JSON.parse(decrypt(response.data));
  },
  enabled: Boolean(params.role) && !isTIRole,
});

/**
 * Generates a query configuration for fetching employees associated with dealers.
 * @example
 * generateEmployeeQueryConfig({ isTIRole: true, limit: 10, page: 1 })
 * { queryKey: ["EmployeesAssociatedDealers", 10, 1], queryFn: [AsyncFunction], enabled: true }
 * @param {Object} RoleBasedEmployeeFilterOptionsType - Object containing parameters to filter the employee list.
 * @param {boolean} RoleBasedEmployeeFilterOptionsType.isTIRole - Indicates if the role has TI access.
 * @param {number} RoleBasedEmployeeFilterOptionsType.limit - The number of employees to retrieve.
 * @param {number} RoleBasedEmployeeFilterOptionsType.page - The page number for pagination.
 * @returns {Object} Query configuration for use with a data fetching library like React Query. It contains query key, querying function, and enabled status based on role.
 * @description
 *   - The querying function uses axios to fetch data from the 'associatedDealerList' endpoint.
 *   - The 'enabled' status allows conditional fetching based on the 'isTIRole' flag.
 */
const EmployeesAssociatedDealerListQueryConfig = ({
  isTIRole,
  limit,
  page,
  employeeId,
  designation,
}: RoleBasedEmployeeFilterOptionsType) => ({
  queryKey: ["EmployeesAssociatedDealers", limit, page],
  queryFn: async () => {
    const response = await axiosInstance.get(
      endPoints.employee.associatedDealerList,
      {
        params: { limit, page, employeeId, designation },
      },
    );
    return JSON.parse(decrypt(response.data));
  },
  enabled: Boolean(isTIRole),
});

const DesignationsQueryConfig = {
  queryKey: ["designations"],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.role.list);
    return response.data;
  },
};

export {
  EmployeeListQueryConfig,
  EmployeeDetailsQueryConfig,
  RoleBasedEmployeesListQueryConfig,
  DesignationsQueryConfig,
  EmployeesAssociatedDealerListQueryConfig,
};
