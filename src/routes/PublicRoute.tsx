import { Navigate } from "react-router-dom";
import { ROUTES } from "@/shared/lib/routesConstants";
import { CustomRoutePropsType } from "@/types/routeTypes";
import { isUserLoggedIn } from "@/shared/lib/auth";

export const PublicRoute = ({
  children,
  hideAfterLogin,
}: CustomRoutePropsType) => {
  const isLoggedIn = isUserLoggedIn();

  if (!!hideAfterLogin && isLoggedIn) {
    return <Navigate to={ROUTES.DASHBOARD} />;
  }
  return <div>{children}</div>;
};
