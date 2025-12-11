import { Link, useLocation } from "react-router-dom";
import { cn } from "@/shared/lib/helperFunctions";
import { SIDE_NAV } from "@/shared/lib/routesConstants";
import { Hamburger, Logo } from "@/shared/lib/images";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/UI/Tooltip";
import { useSidebarStoreSelector } from "@/store/sidebar-store";
import CheckAccess from "@/shared/components/Authorization";

const SideNavigation = () => {
  const location = useLocation();
  const sidebarOpen = useSidebarStoreSelector.use.sidebarOpen();
  const setSidebarOpen = useSidebarStoreSelector.use.setSidebarOpen();

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={cn(
        "bg-white border-r border-gray-200 fixed inset-y-0 left-0 z-30 transition-all duration-200 ease-in-out md:relative",
        sidebarOpen ? "w-281" : "w-20",
      )}
    >
      <div className="flex gap-4 h-[64.8px] items-center justify-center border-b border-gray-200 relative">
        <img
          src={Hamburger}
          alt="hamburger"
          className="cursor-pointer absolute left-[16px]"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        />

        {sidebarOpen && (
          <Link to="/">
            <img className="max-w-[154px]" src={Logo} alt="honda" />
          </Link>
        )}
      </div>

      <nav className="mt-5 h-[calc(100vh-100px)] overflow-auto">
        <ul className="space-y-1 side-nav-list">
          {SIDE_NAV.map((item, index: number) => (
            <CheckAccess
              resourceAndAction={item.resourceAndAction}
              redirectIfUnauthorized={false}
              key={index}
            >
              <li>
                {sidebarOpen ? (
                  <Link
                    to={item.path}
                    className={cn(
                      "flex items-center  px-4 py-4 text-sm font-mfont-normal transition-colors ",
                      isActive(item.path)
                        ? "bg-admin-primary text-white font-bold"
                        : "text-[#596D7C] hover:bg-gray-100 hover:text-gray-900",
                    )}
                  >
                    <>
                      <item.icon
                        className={cn(
                          "mr-3 size-5",
                          isActive(item.path) && "active-svg",
                        )}
                      />
                      {item.name}
                    </>
                  </Link>
                ) : (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link
                        to={item.path}
                        className={cn(
                          "flex items-center rounded-md px-4 py-4 text-sm font-medium transition-colors",
                          isActive(item.path)
                            ? "bg-admin-primary bg-opacity-10 text-admin-primary"
                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                        )}
                      >
                        <>
                          <item.icon
                            className={cn(
                              "mr-2 w-7 h-7",
                              isActive(item.path) && "text-red-100",
                            )}
                          />
                          <TooltipContent side="right">
                            <p>{item.name}</p>
                          </TooltipContent>
                        </>
                      </Link>
                    </TooltipTrigger>
                  </Tooltip>
                )}
              </li>
            </CheckAccess>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default SideNavigation;
