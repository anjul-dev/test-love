type NumberStringMapType = {
  [index: number]: string;
};
type StringBooleanMapType = {
  [index: number]: boolean;
};
type StringMapType = {
  [index: string]: string;
};
type StringNumberMapType = {
  [index: string]: number;
};
type WrapperPropsType = {
  children: ReactNode;
};

type ImageValidationOptionsType = {
  file: File;
  maxSizeInMB?: number;
  allowedTypes?: string[];
  width?: number;
  height?: number;
};

type ImageValidationResultType = {
  isValid: boolean;
  error?: string;
};

type PresignedUrlDataType = {
  fileName: string;
  fileType: string;
};
type FileUploadDataType = { url: string; type: string; fileBlob: Blob };

type ListType<T> = {
  limit: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  hasMore: boolean;
  docs: T[];
  totalDocs: number;
  totalPages: number;
  page: number;
  pagingCounter: number;
};

type FilterType = {
  page: number;
  limit: number;
  sortingBy?: string;
  sortingType?: number;
  fromDate?: string;
  toDate?: string;
  search?: string;
  status?: string;
  rewardName?: string;
  prize?: string;
};

type CSVFilterType = {
  sortingBy?: string;
  sortingType?: number;
  fromDate?: string;
  toDate?: string;
  search?: string;
  status?: string;
};

type FilterOptionsType = {
  status?: string;
  fromDate?: Date | undefined;
  toDate?: Date | undefined;
  state?: string;
  region?: string;
};
type RegionalManagerType = {
  _id: string;
  name: string;
};
type AreaManagerType = RegionalManagerType;

type TerritoryInChargeType = {
  territory: string;
  territoryData: RegionalManager[];
};
type SuggestionType = {
  place_id: string;
  description: string;
};

type OnSuggestionsType = (suggestions: Suggestion[]) => void;

// svg.d.ts
declare module "*.svg?react" {
  import * as React from "react";
  const ReactComponent: React.FunctionComponent<React.SVGProps<SVGSVGElement>>;
  export default ReactComponent;
}

type CsvExportOptions<T> = {
  data: T[];
  fileName: string;
};
