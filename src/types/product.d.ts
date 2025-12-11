import { ProductSchema } from "@/shared/lib/formSchemas/product";
import { ProductUsage } from "./productUsage";

type ProductType = {
  _id: string;
  modelNumber: string;
  productCategory: string;
  price: number;
  images: string[];
  popularApplications: ProductUsage[];
  description: string;
  specification: SpecificationItemFormValues[];
  technology: string;
  salientFeatures: string;
  specialFeatures: string;
  extendWarrantyImage?: string;
  extendWarrantyFeatures: string;
  brochures: string;
  catalogs: string;
  manuals: string;
  productType: string;
  productSubCategory: string;
  keyFeautures: { index: number; title: string; value: string }[];
  promotionText: string;
  websiteLink: string;
  status: "Active" | "Inactive";
  productTypeId?: string;
  productCategoryId?: string;
  productSubCategoryId?: string;
  isMostSelling: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  productMayLike: boolean;
  createdAt: string;
};

type ProductsType = {
  _id: string;
  name: string;
};
type ProductImageType = {
  id: string;
  url: string;
};

type ProductDocumentType = {
  id: string;
  name: string;
  type: string;
  url: string;
};

type ProductFilterType = FilterType & {
  subStatus?: string;
  productType?: number | string;
  productCategory?: number | string;
};

type ProductFilterOptionsType = FilterOptionsType & {
  subStatus?: string;
  productType?: string;
  productCategory?: string;
};

type productApplicationListQueryParamsType = {
  productType: string;
  productCategory: string;
};
type UpdateProductStatusType = {
  productId: string;
  status?: string;
  isMostSelling?: boolean;
  isTrending?: boolean;
  isNewArrival?: boolean;
  productMayLike?: boolean;
};

type UpdateProductType =
  | "status"
  | "mostSelling"
  | "trending"
  | "youMayLike"
  | "newArrivals";

type ProductFormValuesType = z.infer<typeof ProductSchema>;
type SpecificationItemFormValuesType = z.infer<typeof SpecificationItemSchema>;

type ProductCategoryKeyType = {
  index: number;
  title: string;
  isMandatory: boolean;
};
type ProductCategoryType = {
  _id: string;
  name: string;
  image: string;
  status: string;
  index: number;
  createdAt: string; // or Date if you parse it
  updatedAt: string; // or Date if you parse it
  productTypeId: string;
  key: ProductCategoryKey[];
  subNames: string[]; // or possibly a more complex type if needed
  isSubCategoryAvailable: boolean;
  sortingDate: string;
  sortingIndex: string;
};
