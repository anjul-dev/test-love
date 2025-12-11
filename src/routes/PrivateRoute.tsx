import { Navigate } from "react-router-dom";
import { ROUTES } from "@/shared/lib/routesConstants";
import { CustomRoutePropsType } from "@/types/routeTypes";
import { isUserLoggedIn } from "@/shared/lib/auth";
import CheckAccess from "@/shared/components/Authorization";

const PrivateRoute: React.FC<CustomRoutePropsType> = ({
  children,
  resourceAndAction,
}) => {
  return isUserLoggedIn() ? (
    <CheckAccess resourceAndAction={resourceAndAction}>{children}</CheckAccess>
  ) : (
    <Navigate to={ROUTES.LOGIN} />
  );
};
export default PrivateRoute;
