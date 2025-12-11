import { cmsTypeNumberToName } from "@/shared/lib/constants";
import { CmsSchema } from "@/shared/lib/formSchemas/cms";

type CmsFormValuesType = z.infer<typeof CmsSchema>;

type CmsTabsType = typeof cmsTypeNumberToName;

type UpdateCmsStatusType = {
  cmsId: string;
  status?: string;
};

type CmsType = {
  _id: string;
  title: string;
  media: string;
  type: number;
  status: string;
  createdAt: string;
};

type CmsFilterType = FilterType & {
  type: number;
};
