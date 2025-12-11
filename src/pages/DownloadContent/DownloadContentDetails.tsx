import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ROUTES } from "@/shared/lib/routesConstants";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import { showErrorToast } from "@/shared/lib/showToast";
import { DownloadContentDetailsQueryConfig } from "@/shared/services/queries/downloadContent";
import { useQuery } from "@tanstack/react-query";

/**
 * Displays the details of downloadable content including breadcrumbs and content-specific attributes.
 * @example
 * renderContentDetails()
 * Component rendering the details section with breadcrumb navigation.
 * @param {object} useParams - Retrieves the 'id' parameter from the URL for fetching content details.
 * @returns {JSX.Element} A JSX element rendering content details including a PDF link, breadcrumbs, and various content attributes.
 * @description
 *   - Utilizes `useQuery` to fetch content data based on the URL parameter 'id'.
 *   - Automatically displays an error toast upon fetching failure.
 *   - Allows users to open the PDF content in a new tab by clicking the designated area.
 */
const DownloadContentDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { error, data } = useQuery(DownloadContentDetailsQueryConfig(id));

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                to={`${ROUTES.DOWNLOAD_CONTENT_MANAGEMENT}${location.search}`}
              >
                Download Content Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Content Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="bg-white rounded-md shadow-sm p-6">
        <h2 className="text-lg font-semibold mb-6">Content Details</h2>
        <div className="grid lg:grid-cols-2">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="productType" className="font-medium">
                  Product Type
                </label>
                <h2>{data?.productType}</h2>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="productCategory" className="font-medium">
                  Product Category
                </label>
                <h2>{data?.productCategory}</h2>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="productType" className="font-medium">
                  Content Type
                </label>
                <h2>{data?.contentType}</h2>
              </div>
            </div>
          </div>
          <div className="lg:col-span-1 justify-self-end">
            <div className="space-y-2">
              <label htmlFor="image" className="block font-medium">
                PDF
              </label>
              <div
                className="border border-[#000000] rounded-[12px] p-4 relative mt-2 hover:bg-gray-100 hover:shadow transition cursor-pointer"
                style={{ width: "200px", height: "200px" }}
                onClick={() => window.open(data?.media, "_blank")}
              >
                <span className="flex items-center justify-center h-full text-red-600 font-semibold">
                  PDF
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DownloadContentDetails;
