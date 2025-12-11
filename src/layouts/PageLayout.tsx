import { useEffect, useState } from "react";
import { ChevronDown, LogOut, User } from "lucide-react";
import { capitalizeWords } from "@/shared/lib/helperFunctions";
import { Avatar, AvatarImage } from "@/shared/components/UI/Avatar";
import SideNavigation from "@/layouts/SideNavigation";
import { logout } from "@/shared/lib/auth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { LogoutMutationConfig } from "@/shared/services/mutations/auth";
import { redirect } from "@/shared/lib/navigate";
import { ROUTES } from "@/shared/lib/routesConstants";
import { Avatar as UserAvatar } from "@/shared/lib/images";
import { ProfileQueryConfig } from "@/shared/services/queries/user";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/UI/AlertDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/UI/DropdownMenu";
import { showErrorToast } from "@/shared/lib/showToast";

type PageLayoutProps = {
  children: React.ReactNode;
  title?: string;
};

const PageLayout = ({ children }: PageLayoutProps) => {
  const [showLogoutAlertDialog, setShowLogoutAlertDialog] = useState(false);
  const { mutateAsync } = useMutation(LogoutMutationConfig);
  const { error, data: userProfileData } = useQuery(ProfileQueryConfig);

  const handleLogout = async () => {
    try {
      await mutateAsync();
      logout();
    } catch (error) {
      showErrorToast(error);
    }
  };

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <div className="admin-layout">
      <SideNavigation />
      {/* Main content */}
      <main className="admin-content transition-all duration-200 flex-1 md:ml-0 flex flex-col h-screen">
        <header className="mb-4 flex items-center justify-end bg-white p-3 shadow-sm flex-shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="flex items-center gap-3 cursor-pointer">
                <Avatar>
                  <AvatarImage
                    src={userProfileData?.profileImage || UserAvatar}
                    alt="User"
                    className="rounded-full ring-2 ring-[#E5063E80] ring-offset-1"
                  />
                </Avatar>
                <span className="font-medium text-sm block">
                  {capitalizeWords(userProfileData?.name)}
                </span>
                <ChevronDown className="size-4" />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => redirect(ROUTES.MY_PROFILE)}>
                <User className="mr-2 size-4" />
                <span>My Profile</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setShowLogoutAlertDialog(true)}>
                <LogOut className="mr-2 size-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <AlertDialog
            open={showLogoutAlertDialog}
            onOpenChange={setShowLogoutAlertDialog}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Logout</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to logout from the platform?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogAction onClick={handleLogout}>
                  Logout
                </AlertDialogAction>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </header>
        <div className="px-4 flex-1 overflow-y-auto">{children}</div>
      </main>
    </div>
  );
};

export default PageLayout;
