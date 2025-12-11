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
import { productUsageTypeNumberToName } from "@/shared/lib/constants";
import { showErrorToast } from "@/shared/lib/showToast";
import { ProductUsageDetailsQueryConfig } from "@/shared/services/queries/productUsage";
import { getYoutubeThumbnail } from "@/shared/lib/helperFunctions";

/**
 * Renders product usage details fetched from a query.
 * @example
 * ProductUsageDetails()
 * <div>Product Usage Details...</div>
 * @param {Object} useQuery - Custom useQuery hook fetching data using ProductUsageDetailsQueryConfig.
 * @returns {JSX.Element} JSX representation of product usage details including title, type, category, etc.
 * @description
 *   - Utilizes the React Router hook `useParams` to extract the product id from the URL.
 *   - Displays error toast when an error is encountered in the data fetching process.
 *   - Provides links and previews for different types of media resources based on product usage type.
 */
const ProductUsageDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { error, data } = useQuery(ProductUsageDetailsQueryConfig(id));

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.PRODUCT_USAGE_MANAGEMENT}${location.search}`}>
                Product Usage Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Product Usage Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="bg-white rounded-md p-6 gap-6">
        <div className=" lg:col-span-2">
          <h2 className="text-lg font-semibold mb-6">Product Usage Details</h2>
          <div className="grid grid-cols-2 gap-x-8 gap-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="title" className="font-medium">
                  Product Usage Title
                </label>
                <h2>{data?.title}</h2>
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Product Type</label>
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
              <label htmlFor="userType" className="block font-medium">
                Product Usage Type
              </label>
              <div className="flex gap-6">
                <label className="flex items-center select-none gap-2">
                  {data?.mediaType}
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <label className="block font-medium">
                Product Usage Resource
              </label>
              {data?.mediaType === productUsageTypeNumberToName[1] ? (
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
              {data?.mediaType === productUsageTypeNumberToName[2] ? (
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

export default ProductUsageDetails;
