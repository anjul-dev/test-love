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
  productUsageTypeNumberToName,
  trainingTypeNumberToName,
} from "@/shared/lib/constants";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { showErrorToast } from "@/shared/lib/showToast";
import { TrainingDetailsQueryConfig } from "@/shared/services/queries/training";
import { getYoutubeThumbnail } from "@/shared/lib/helperFunctions";

/**
 * Renders a detailed view of Training within the Training Management section.
 * @example
 * TrainingDetailsComponent()
 * // Returns JSX content displaying details for a specific training item.
 * @param {object} params - The parameters including the training ID.
 * @param {string} params.id - The ID used to query training details.
 * @returns {JSX.Element} JSX content including breadcrumbs and detailed training information.
 * @description
 *   - Utilizes the 'useParams' hook to extract a unique training identifier.
 *   - Employs 'useQuery' to retrieve training details and handles errors.
 *   - Displays a series of interrelated data using a grid layout.
 *   - Interactively opens resources or media links in a new browser window.
 */
const TrainingDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { error, data } = useQuery(TrainingDetailsQueryConfig(id));

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.TRAINING_MANAGEMENT}${location.search}`}>
                Explore Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Explore Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="bg-white rounded-md p-6 gap-6">
        <div className=" lg:col-span-2">
          <h2 className="text-lg font-semibold mb-6">Explore Details</h2>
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
              <label htmlFor="userType" className="block  font-medium">
                Product Type
              </label>
              <div className="flex gap-6">
                <label className="flex items-center select-none gap-2">
                  {data?.productType}
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <label className="block font-medium">Product Category</label>
              <div className="flex gap-6">
                <label className="flex items-center select-none gap-2">
                  {data?.productCategory}
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <label className="block font-medium">Explore Category</label>
              <div className="flex gap-6">
                <label className="flex items-center select-none gap-2">
                  {data?.category}
                </label>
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
              <label className="block font-medium">Explore Type</label>
              <div className="flex gap-6">
                <label className="flex items-center select-none gap-2">
                  {data?.type}
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <label className="block font-medium">Explore Resource</label>
              {data?.type === trainingTypeNumberToName[1] ? (
                <div
                  className="border rounded-md w-full  flex items-center justify-center cursor-pointer hover:bg-gray-100 hover:shadow transition"
                  style={{ width: "100px", height: "100px" }}
                  onClick={() => window.open(data?.media, "_blank")}
                >
                  <span className="text-red-600 font-medium pointer-events-none">
                    PDF
                  </span>
                </div>
              ) : (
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
              {data?.type === productUsageTypeNumberToName[2] ? (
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

export default TrainingDetails;
