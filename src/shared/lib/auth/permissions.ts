import { ResourceAndActionType } from "@/types/routeTypes";
import { employeeTypeNumberToName } from "../constants";
import { getUserAuthorities, getUserType } from "../auth";

/**
 * Determines if a user has permission for a specific resource and action.
 * @example
 * resourceAndActionCheck({ resource: 'file', action: 'view' });
 * // Returns true or false based on user permissions.
 * @param {ResourceAndActionType} resourceAndAction - An object containing the resource and action to check permissions for.
 * @returns {boolean} Returns true if the user has the required permissions or is an admin; otherwise, false.
 * @description
 *   - Allows full access if the user is an Admin or if no specific resource is provided.
 *   - Retrieves the user's authorities to find permissions related to the specified resource.
 *   - Checks specific actions ('view', 'edit', '*') against the user's access level.
 */
const checkPermission = (
  resourceAndAction?: ResourceAndActionType,
): boolean => {
  const userType = getUserType();

  // Full access if Admin or no resource check required
  if (userType === employeeTypeNumberToName[1] || !resourceAndAction) {
    return true;
  }

  const authorities = getUserAuthorities();
  const permission = authorities?.find(
    ({ task }) => task === resourceAndAction.resource,
  );

  if (!permission) return false;

  const { viewAccess, editAccess } = permission;

  return resourceAndAction.action === "*"
    ? viewAccess && editAccess
    : resourceAndAction.action === "view"
      ? viewAccess
      : resourceAndAction.action === "edit"
        ? editAccess
        : false;
};

export default checkPermission;
