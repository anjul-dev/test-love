import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ROUTES } from "@/shared/lib/routesConstants";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import {
  bannerScreenNumberToName,
  bannerUserTypesNumberToName,
} from "@/shared/lib/constants";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { BannerDetailsQueryConfig } from "@/shared/services/queries/banner";
import MobilePreview from "@/shared/components/Banner/MobilePreview";
import { showErrorToast } from "@/shared/lib/showToast";
import { BannerPlaceholder } from "@/shared/lib/images";

/**
 * Displays detailed view of a banner using fetched data and handles potential errors
 * @example
 * BannerDetails()
 * <React.Fragment>...</React.Fragment>
 * @returns {JSX.Element} Returns a JSX element rendering the banner details page.
 * @description
 *   - Utilizes `useParams` to extract the banner ID from URL parameters.
 *   - Executes GraphQL query using `useQuery` to fetch banner details based on the ID.
 *   - Employs `useEffect` to display an error toast if data fetching encounters an error.
 *   - Displays various attributes such as title, image, user type, and screen using fetched data.
 */
const BannerDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { error, data } = useQuery(BannerDetailsQueryConfig(id));

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.BANNERS_MANAGEMENT}${location.search}`}>
                Banner Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Banner Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="bg-white rounded-md   p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className=" lg:col-span-2">
          <h2 className="text-xl font-semibold mb-6">Banner Details</h2>
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="title" className="font-medium">
                  Title
                </label>
                <h2>{data?.title}</h2>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="image" className="block  font-medium">
                Image
              </label>
              <div className="flex gap-3 mt-2 flex-wrap">
                <div className="flex flex-col items-start gap-2">
                  <div
                    key="image"
                    className="border border-gray-300 rounded relative"
                  >
                    <div
                      className="flex items-center justify-center"
                      style={{ width: "320px", height: "160px" }}
                    >
                      <img
                        src={data?.image || BannerPlaceholder}
                        alt="Preview"
                        className="size-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="userType" className="block font-medium">
                User Type
              </label>
              <div className="flex gap-6">
                {data?.userType?.map((value: number) => (
                  <label
                    key={`user type ${value}`}
                    className="flex items-center select-none gap-2"
                  >
                    <Checkbox checked disabled />
                    {bannerUserTypesNumberToName[value]}
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="screen" className="block font-medium">
                Screen
              </label>
              <div className="flex gap-6">
                {data?.screen?.map((value: number) => (
                  <label
                    key={`user type ${value}`}
                    className="flex items-center select-none gap-2"
                  >
                    <Checkbox checked disabled />
                    {bannerScreenNumberToName[value]}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div>
          <MobilePreview previewImage={data?.image} />
        </div>
      </div>
    </>
  );
};

export default BannerDetails;
