import { Suspense, useEffect } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import { PAGE_ROUTES } from "@/routes/routeConfig";
import PrivateRoute from "@/routes/PrivateRoute";
import { PublicRoute } from "@/routes/PublicRoute";
import NotFound from "@/pages/NotFound";
import PageLayout from "@/layouts/PageLayout";
import { setNavigate } from "@/shared/lib/navigate";
import PageLoader from "@/shared/components/UI/PageLoader";
import { isUserLoggedIn } from "@/shared/lib/auth";
import LoaderSpinner from "@/shared/components/UI/Loader";

function AppRouter() {
  const navigate = useNavigate();

  useEffect(() => {
    setNavigate(navigate);
  }, [navigate]);

  return (
    <Suspense fallback={isUserLoggedIn() ? <PageLoader /> : <LoaderSpinner />}>
      <Routes>
        {PAGE_ROUTES.map((route) => {
          const LayoutWrapper = route.Layout ? route.Layout : PageLayout;
          const RouteWrapper = route.isPrivate ? PrivateRoute : PublicRoute;
          return (
            <Route
              key={route.id}
              path={route.path}
              element={
                <RouteWrapper
                  hideAfterLogin={route.hideAfterLogin}
                  resourceAndAction={route.resourceAndAction}
                >
                  <LayoutWrapper title={route.title}>
                    <route.Component />
                  </LayoutWrapper>
                </RouteWrapper>
              }
            />
          );
        })}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
export default AppRouter;
