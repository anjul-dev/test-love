import { BannerSchema } from "@/shared/lib/formSchemas/banner";

type BannerType = {
  _id: string;
  title: string;
  image: string;
  userType: number[];
  screen: number[];
  status: string;
  createdAt: string;
};
type BannerFilterType = FilterType & {
  screen?: number | string;
  userType?: number | string;
};

type BannerFormValuesType = z.infer<typeof BannerSchema>;

type BannerFilterOptionsType = FilterOptionsType & {
  screen?: string;
  userType?: string;
};
type UpdateBannerStatusType = {
  bannerId: string;
  status?: string;
};
