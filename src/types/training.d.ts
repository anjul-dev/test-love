import { TrainingSchema } from "@/shared/lib/formSchemas/training";

type TrainingFormValuesType = z.infer<typeof TrainingSchema>;

type UpdateTrainingStatusType = {
  trainingId: string;
  status?: string;
};

type TrainingFilterType = FilterType & {
  productType?: number | string;
  productCategory?: number | string;
  type?: number | string;
  category?: number | string;
  userType?: number | string;
};

type TrainingFilterOptionsType = FilterOptionsType & {
  productType?: string;
  productCategory?: string;
  type?: string;
  category?: string;
  userType?: string;
};
type TrainingType = {
  _id: string;
  title: string;
  productCategory: string;
  productType: string;
  category: string;
  type: "PDF" | "Video"; // assuming only these two types are valid
  userType: number[];
  status: "Active" | "Inactive"; // assuming status can only be one of these
  createdAt: string; // ISO date string
  sortingDate: string;
  sortingIndex: string;
};
