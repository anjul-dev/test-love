import { FC, ReactNode } from "react";
import { Navigate } from "react-router-dom";

import { ResourceAndActionType } from "@/types/routeTypes";
import { RESOURCE, RESOURCE_TO_ROUTES } from "@/shared/lib/routesConstants";
import { useCheckAccess } from "@/shared/hooks/useCheckAccess";
import { getUserAuthorities } from "@/shared/lib/auth";

type CheckAccessProps = {
  children: ReactNode;
  resourceAndAction?: ResourceAndActionType;
  redirectIfUnauthorized?: boolean;
};

/**
 * Renders children if the user has the required permissions; optionally redirects if unauthorized.
 * @example
 * renderWithAuthorization(childrenComponent, 'RESOURCE.ACTION')
 * <Component />
 * @param {React.ReactNode} children - The components to be rendered if authorized.
 * @param {string} resourceAndAction - The resource and action identifier for checking permissions.
 * @param {boolean} redirectIfUnauthorized - Flag to determine if redirect should occur when unauthorized.
 * @returns {React.ReactNode | null} Renders children if authorized or returns null or redirect component if unauthorized.
 * @description
 *   - Utilizes a custom hook to check user permissions for specified resource and action.
 *   - Redirects to dashboard if unauthorized and redirect flag is true.
 *   - If redirect flag is false, returns null when unauthorized.
 */
const CheckAccess: FC<CheckAccessProps> = ({
  children,
  resourceAndAction,
  redirectIfUnauthorized = true,
}) => {
  const hasPermission = useCheckAccess(resourceAndAction);
  if (!hasPermission) {
    const userAuthorities = getUserAuthorities();
    const firstViewableTask = userAuthorities?.find(
      ({ viewAccess }) => viewAccess,
    )?.task;
    const fallbackRoute =
      RESOURCE_TO_ROUTES[firstViewableTask || RESOURCE.DASHBOARD];

    return redirectIfUnauthorized ? (
      <Navigate to={fallbackRoute} replace />
    ) : null;
  }

  return <>{children}</>;
};

export default CheckAccess;
