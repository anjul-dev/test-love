import { DownloadContentSchema } from "@/shared/lib/formSchemas/downloadContent";

type DownloadContentFormValuesType = z.infer<typeof DownloadContentSchema>;

type DownloadContentFilterType = FilterType & {
  productType?: number | string;
  productCategory?: number | string;
  contentType?: number | string;
};

type DownloadContentFilterOptionsType = FilterOptionsType & {
  productType?: string;
  productCategory?: string;
  contentType?: string;
};
type DownloadContentType = {
  _id: string;
  productType: string;
  productCategory: string;
  contentType: string;
  media: string;
  createdAt: string; // ISO date string
};

type DeleteDownloadContentType = {
  downloadContentId: string;
};
