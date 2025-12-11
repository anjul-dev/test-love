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
  bannerUserTypesNumberToName,
  promotionTypeNumberToName,
} from "@/shared/lib/constants";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { showErrorToast } from "@/shared/lib/showToast";
import { PromotionDetailsQueryConfig } from "@/shared/services/queries/promotion";
import { getYoutubeThumbnail } from "@/shared/lib/helperFunctions";

/**
 * Renders the Promotion Details page, displaying various details of a specific promotion.
 * @example
 * PromotionDetailsPage()
 * Returns a JSX fragment displaying promotion information.
 * @param {void}
 * @returns {JSX.Element} A fragment containing the promotions details, structured with a breadcrumb navigation and a detailed view of the promotion data.
 * @description
 *   - Handles fetching of promotion data using GraphQL query with `useQuery`.
 *   - Displays error messages using a toast notification if fetching data fails.
 *   - Utilizes `useParams` hook to extract the promotion ID from the route for querying the correct data.
 *   - Provides clickable resources and thumbnails that open in a new browser tab.
 */
const PromotionDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { error, data } = useQuery(PromotionDetailsQueryConfig(id));

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.PROMOTIONS_MANAGEMENT}${location.search}`}>
                Newsroom Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Newsroom Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="bg-white rounded-md p-6 gap-6">
        <div className=" lg:col-span-2">
          <h2 className="text-lg font-semibold mb-6">Newsroom Details</h2>
          <div className="grid grid-cols-2 gap-x-8 gap-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="title" className="font-medium text-sm">
                  Title
                </label>
                <h2>{data?.title}</h2>
              </div>
            </div>
            <div className="space-y-2">
              <label className="block font-medium">Newsroom Category</label>
              <div className="flex gap-6">
                <label className="flex items-center select-none gap-2">
                  {data?.promotionCategory}
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="userType" className="block  font-medium">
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
              <label htmlFor="userType" className="block  font-medium">
                Newsroom Type
              </label>
              <div className="flex gap-6">
                <label className="flex items-center select-none gap-2">
                  {data?.promotionType}
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <label className="block font-medium">Newsroom Resource</label>
              {data?.promotionType === promotionTypeNumberToName[1] && (
                <div
                  className="border rounded-md w-full max-w-32 h-32 flex items-center justify-center cursor-pointer hover:bg-gray-100 hover:shadow transition"
                  onClick={() => window.open(data?.media, "_blank")}
                >
                  <span className="text-red-600 font-medium pointer-events-none">
                    PDF
                  </span>
                </div>
              )}
              {data?.promotionType === promotionTypeNumberToName[2] && (
                <div className="flex gap-6">
                  <label className="flex items-center select-none gap-2">
                    <a
                      href={data?.media}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {data?.media}
                    </a>
                  </label>
                </div>
              )}
              {data?.promotionType === promotionTypeNumberToName[3] && (
                <div
                  className="border border-gray-300 rounded relative cursor-pointer hover:bg-gray-100 hover:shadow transition"
                  style={{ width: "100px", height: "100px" }}
                  onClick={() => window.open(data?.media, "_blank")}
                >
                  <div className="size-full flex items-center justify-center">
                    <img
                      src={data?.media}
                      alt="Preview"
                      className="size-full object-cover"
                    />
                  </div>
                </div>
              )}
              {data?.thumbnail && (
                <div className="space-y-2">
                  <label className="block font-medium">
                    Resource Thumbnail
                  </label>
                  <div
                    className="border border-gray-300 rounded relative cursor-pointer hover:bg-gray-100 hover:shadow transition"
                    style={{ width: "100px", height: "100px" }}
                    onClick={() => window.open(data?.thumbnail, "_blank")}
                  >
                    <div className="size-full flex items-center justify-center">
                      <img
                        src={data?.thumbnail}
                        alt="Preview"
                        className="size-full"
                      />
                    </div>
                  </div>
                </div>
              )}
              {data?.promotionType === promotionTypeNumberToName[2] ? (
                <div className="space-y-2">
                  <label htmlFor="media" className="font-medium text-sm">
                    Link Preview : &nbsp;
                  </label>
                  <img
                    src={getYoutubeThumbnail(data?.media)}
                    alt={data?.title}
                    className="size-20 rounded-lg object-cover mb-2 border border-border"
                  />
                </div>
              ) : (
                <></>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PromotionDetails;
