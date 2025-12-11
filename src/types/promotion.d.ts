import { PromotionSchema } from "@/shared/lib/formSchemas/promotion";

type PromotionFormValuesType = z.infer<typeof PromotionSchema>;

type UpdatePromotionStatusType = {
  promotionId: string;
  status?: string;
};

type PromotionFilterType = FilterType & {
  promotionType?: number | string;
  promotionCategory?: number | string;
  userType?: number | string;
};

type PromotionFilterOptionsType = FilterOptionsType & {
  promotionType?: string;
  promotionCategory?: string;
  userType?: string;
};
type PromotionType = {
  _id: string;
  title: string;
  promotionCategory: string;
  promotionType: string;
  userType: number[];
  status: "Active" | "Inactive"; // assuming status can only be one of these
  createdAt: string; // ISO date string
  sortingDate: string;
  sortingIndex: string;
};
