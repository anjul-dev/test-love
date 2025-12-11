import { Card, CardContent } from "@/shared/components/UI/Card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/shared/components/UI/Dialog";
import {
  capitalizeWords,
  formatDate,
  formatPrice,
} from "@/shared/lib/helperFunctions";
import { ROUTES } from "@/shared/lib/routesConstants";
import { ProductDetailsQueryConfig } from "@/shared/services/queries/product";
import { ProductType, SpecificationItemFormValuesType } from "@/types/product";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import { showErrorToast } from "@/shared/lib/showToast";
import SpecificationsCard from "@/shared/components/Products/SpecificationCard";
import { productUsageTypeNumberToName } from "@/shared/lib/constants";
import { getApplicationThumbnailUrl } from "./AddProduct";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/UI/Tooltip";

/**
 * Displays detailed information and images of a specific product.
 * @example
 * ProductDetail()
 * // Renders the Product Detail page with specified product contents.
 * @param {void} - This function does not take any arguments.
 * @returns {JSX.Element} Return the JSX elements to render the product details page.
 * @description
 *   - Utilizes useParams to fetch the 'id' parameter for querying specific product details.
 *   - Manages UI state for image dialog using useState for open and activeImage toggle.
 *   - Applies a useEffect hook to display an error toast if product data query fails.
 */
const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [open, setOpen] = useState(false);
  const [activeImage, setActiveImage] = useState("");

  const { error, data } = useQuery<ProductType>(ProductDetailsQueryConfig(id));

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.PRODUCTS_MANAGEMENT}${location.search}`}>
                Product Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Product Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="bg-white p-6 rounded-md shadow-sm">
        <h2 className="text-lg font-semibold mb-6">Product Details</h2>
        <Card className="mb-6">
          <CardContent className="p-6 grid grid-cols-2 gap-x-8 gap-y-4">
            <div className="col-span-1">
              <span className="font-medium w-48 shrink-0 block">
                Model Number :
              </span>
              {data?.modelNumber}
            </div>
            <div className="col-span-1">
              <span className="font-medium w-48 block">Added On Date :</span>
              <span>{data?.createdAt ? formatDate(data.createdAt) : ""}</span>
            </div>
            <div className="col-span-1">
              <span className="font-medium w-48 block">Product Type :</span>
              <span className=" max-w-full " title={data?.productType}>
                {capitalizeWords(data?.productType)}
              </span>
            </div>
            {data?.price && (
              <div className="col-span-1">
                <span className="font-medium w-48 block">Price (In INR) :</span>
                <span title={formatPrice(data.price)}>
                  ₹ {formatPrice(data.price)}
                </span>
              </div>
            )}
            <div className="col-span-1">
              <span className="font-medium w-48 block">Product Category :</span>
              <span className="max-w-full" title={data?.productCategory}>
                {capitalizeWords(data?.productCategory)}
              </span>
            </div>
            {data?.promotionText && (
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Promotional Text :
                </span>
                <span
                  className="break-words overflow-hidden  max-w-full"
                  title={data.promotionText}
                >
                  {capitalizeWords(data.promotionText)}
                </span>
              </div>
            )}
            {data?.productSubCategory && (
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Product Sub Category :
                </span>
                <span title={data.productSubCategory}>
                  {capitalizeWords(data.productSubCategory)}
                </span>
              </div>
            )}
            {data?.websiteLink && (
              <div className="col-span-1">
                <span className="font-medium w-48 shrink-0 block">
                  Website Link :
                </span>
                <a
                  href={data.websiteLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline break-all block"
                >
                  {data.websiteLink}
                </a>
              </div>
            )}
          </CardContent>
        </Card>
        {data?.popularApplications?.length ? (
          <div className="mb-6">
            <h3 className="text-base font-medium mb-3">Popular Applications</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {data.popularApplications.map(
                ({ _id, media, mediaType, title }) => {
                  const thumbnailUrl = getApplicationThumbnailUrl(
                    media,
                    mediaType,
                    productUsageTypeNumberToName[1],
                  );
                  return (
                    <div
                      key={_id}
                      className="flex flex-col items-center text-center p-2 rounded-lg bg-muted border border-border shadow-sm hover:shadow-md hover:bg-accent/10 transition"
                    >
                      <img
                        src={thumbnailUrl}
                        alt={title}
                        className="size-20 rounded-lg object-cover mb-2 border border-border"
                      />
                      <Tooltip>
                        <TooltipTrigger>
                          <span className="text-sm font-medium line-clamp-2">
                            {title}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          {title}
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  );
                },
              )}
            </div>
          </div>
        ) : null}
        {/* Images Section */}
        <div className="mb-6">
          <h3 className="text-base font-medium mb-3">Images</h3>
          <div className="flex flex-wrap gap-4">
            {data?.images.map((image, index) => (
              <div
                key={`product-image-${index}`}
                className="size-24 border rounded-md overflow-hidden flex items-center justify-center"
              >
                <div
                  className="bg-gray-100 size-full flex items-center justify-center cursor-pointer group rounded-md transition-shadow duration-200 hover:shadow-lg hover:scale-[1.01]"
                  onClick={() => {
                    setActiveImage(image);
                    setOpen(true);
                  }}
                >
                  <img
                    src={image}
                    alt={`Product image ${index}`}
                    className="object-contain max-h-full max-w-full transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        {data?.extendWarrantyImage && (
          <div className="space-y-2 mb-6">
            <label className="block font-medium">Extended Warranty Image</label>
            <div
              className="border border-gray-300 rounded relative cursor-pointer hover:bg-gray-100 hover:shadow transition"
              style={{ width: "100px", height: "100px" }}
              onClick={() => window.open(data?.extendWarrantyImage, "_blank")}
            >
              <div className="size-full flex items-center justify-center">
                <img
                  src={data?.extendWarrantyImage}
                  alt="Preview"
                  className="size-full"
                />
              </div>
            </div>
          </div>
        )}
        {/* Description and Specifications */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="text-base font-medium mb-3">Description</h3>
            <div
              className="bg-gray-100 rounded-md p-4 h-64 overflow-auto whitespace-pre-wrap break-words text-sm font-mono border rendered-html"
              dangerouslySetInnerHTML={{ __html: data?.description || "" }}
            ></div>
          </div>
        </div>
        <div className="space-y-6 mb-6">
          <h3 className="text-base font-medium mb-3">Specifications</h3>
          {data?.specification?.map(
            (specification: SpecificationItemFormValuesType, index: number) => (
              <SpecificationsCard
                key={`${specification.label}-${index}`}
                content={specification}
                viewOnly
              />
            ),
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {data?.keyFeautures?.map((feature, index) =>
            feature.value?.length ? (
              <div key={feature.index || `${feature.title}-${index}`}>
                <h3 className="text-base font-medium mb-3">{feature.title}</h3>
                <div
                  className="bg-gray-100 rounded-md p-4 h-64 overflow-auto whitespace-pre-wrap break-words text-sm font-mono border rendered-html"
                  dangerouslySetInnerHTML={{ __html: feature.value || "" }}
                ></div>
              </div>
            ) : (
              <></>
            ),
          )}
        </div>

        {/* Documents Section */}
        <div className="grid grid-cols-1 md:grid-cols-8 gap-6">
          {data?.brochures ? (
            <div>
              <h3 className="text-base font-medium mb-3">Brochures</h3>
              <div
                className="border rounded-md flex items-center justify-center cursor-pointer hover:bg-gray-100 hover:shadow transition"
                style={{ width: "100px", height: "100px" }}
                onClick={() => window.open(data?.brochures, "_blank")}
              >
                <span className="text-red-600 font-medium pointer-events-none">
                  PDF
                </span>
              </div>
            </div>
          ) : (
            <></>
          )}
          {data?.catalogs ? (
            <div>
              <h3 className="text-base font-medium mb-3">Catalogs</h3>
              <div
                className="border rounded-md flex items-center justify-center cursor-pointer hover:bg-gray-100 hover:shadow transition"
                style={{ width: "100px", height: "100px" }}
                onClick={() => window.open(data?.catalogs, "_blank")}
              >
                <span className="text-red-600 font-medium pointer-events-none">
                  PDF
                </span>
              </div>
            </div>
          ) : (
            <></>
          )}
          {data?.manuals ? (
            <div>
              <h3 className="text-base font-medium mb-3">Manuals</h3>
              <div
                className="border rounded-md flex items-center justify-center cursor-pointer hover:bg-gray-100 hover:shadow transition"
                style={{ width: "100px", height: "100px" }}
                onClick={() => window.open(data?.manuals, "_blank")}
              >
                <span className="text-red-600 font-medium pointer-events-none">
                  PDF
                </span>
              </div>
            </div>
          ) : (
            <></>
          )}
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-0 border-none bg-transparent">
          <DialogClose className="absolute -right-3 flex items-center justify-center size-8 rounded-full bg-red-600 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400 shadow-md">
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </DialogClose>
          <DialogTitle></DialogTitle>
          <img
            src={activeImage}
            alt="Full screen preview"
            className="rounded transition-all duration-300"
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ProductDetail;
