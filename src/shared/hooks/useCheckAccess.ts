// hooks/useCanAccess.ts

import { useMemo } from "react";
import { ResourceAndActionType } from "@/types/routeTypes";
import checkPermission from "../lib/auth/permissions";

export function useCheckAccess(
  resourceAndAction?: ResourceAndActionType,
): boolean {
  return useMemo(() => checkPermission(resourceAndAction), [resourceAndAction]);
}
