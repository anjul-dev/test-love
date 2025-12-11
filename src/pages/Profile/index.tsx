import { Button } from "@/shared/components/UI/Button";
import { ProfileQueryConfig } from "@/shared/services/queries/user";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Avatar as UserAvatar } from "@/shared/lib/images";
import { redirect } from "@/shared/lib/navigate";
import { ROUTES } from "@/shared/lib/routesConstants";
import { Avatar, AvatarImage } from "@/shared/components/UI/Avatar";
import { showErrorToast } from "@/shared/lib/showToast";

/**
 * Render user's profile page and associated details
 * @example
 * renderUserProfilePage()
 * <JSX profile elements rendering>
 * @param {Object} useQueryResponse - Object containing response properties from useQuery hook.
 * @returns {JSX.Element} Rendered profile page elements.
 * @description
 *   - Renders various sections of the user's profile, including a profile image, name, and email.
 *   - Displays loading state and handles errors by showing a toast notification.
 *   - Provides options for editing profile and changing password.
 */
const Profile = () => {
  const {
    isLoading,
    isError,
    error,
    data: userProfileData,
  } = useQuery(ProfileQueryConfig);

  useEffect(() => {
    if (isError) showErrorToast(error);
  }, [isError]);

  return (
    <>
      <div className="mb-8">
        <h1 className="text-xl font-semibold">My Profile</h1>
      </div>
      <div className="bg-white p-6 rounded-md shadow-sm">
        <div className="flex justify-between mb-6">
          <h2 className="text-2xl font-semibold">Profile Details</h2>
          <div>{/* Profile information will go here */}</div>
          <div className="space-x-4">
            <Button
              variant="outline"
              onClick={() => redirect(ROUTES.CHANGE_PASSWORD)}
              className="border-admin-primary text-admin-primary hover:text-admin-primary"
            >
              Change Password
            </Button>
            <Button
              variant="outline"
              onClick={() => redirect(ROUTES.UPDATE_PROFILE)}
              className="border-admin-primary text-admin-primary hover:text-admin-primary"
            >
              Edit
            </Button>
          </div>
        </div>

        <div className="flex gap-6">
          <div className="flex items-center justify-center">
            <Avatar className="size-[240px] rounded-lg ">
              {isLoading ? (
                <></>
              ) : (
                <AvatarImage
                  className="rounded-lg "
                  src={userProfileData?.profileImage || UserAvatar}
                  alt="User"
                />
              )}
            </Avatar>
          </div>
          <div className="flex-1 border border-gray-200 rounded-md p-6">
            <div className="grid  max-w-[400px] grid-cols-2 gap-y-6">
              <div className="font-semibold">Name:</div>
              <div>{userProfileData?.name}</div>

              <div className="font-semibold">Email:</div>
              <div>{userProfileData?.email}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
