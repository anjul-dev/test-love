import SideNavigation from "@/layouts/SideNavigation";
import { cn } from "@/shared/lib/helperFunctions";
import { useSidebarStoreSelector } from "@/store/sidebar-store";

/**
 * Renders a sidebar component with dynamic width based on the sidebar's open state.
 * @example
 * renderSidebar()
 * Returns an HTML aside element configured as a sidebar.
 * @returns {JSX.Element} The sidebar JSX element with conditional styling and structure.
 * @description
 *   - Utilizes 'useSidebarStoreSelector' to determine the sidebar's open state.
 *   - Applies CSS class transition effects for smooth opening and closing of the sidebar.
 *   - Includes 'SideNavigation' and main content area within the sidebar layout.
 *   - Implements responsive design adjustments for different screen sizes.
 */
const PageLoader = () => {
  const sidebarOpen = useSidebarStoreSelector.use.sidebarOpen();
  return (
    <aside
      className={cn(
        "bg-white border-r border-gray-200 fixed inset-y-0 left-0 z-30 transition-all duration-200 ease-in-out md:relative",
        sidebarOpen ? "w-281" : "w-20",
      )}
    >
      <div className="admin-layout">
        <SideNavigation />
        <main className="admin-content transition-all duration-200 flex-1 md:ml-0">
          <header className="mb-6 flex items-center justify-end bg-white p-3 shadow-sm"></header>

          <div className="px-4 relative min-h-[300px]"></div>
        </main>
      </div>
    </aside>
  );
};

export default PageLoader;
