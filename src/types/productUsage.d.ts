import { ProductUsageSchema } from "@/shared/lib/formSchemas/productUsage";

type ProductUsageFormValuesType = z.infer<typeof ProductUsageSchema>;

type UpdateProductUsageStatusType = {
  productUsageId: string;
  status?: string;
};

type ProductUsageFilterType = FilterType & {
  productType?: number | string;
  productCategory?: number | string;
  type?: number | string;
};

type ProductUsageFilterOptionsType = FilterOptionsType & {
  productType?: string;
  productCategory?: string;
  type?: string;
};
type ProductUsageType = {
  _id: string;
  title: string;
  productType: string;
  productCategory: string;
  mediaType: string;
  media: string;
  status: "Active" | "Inactive";
  createdAt: string;
};
