import { bannerUserTypesNumberToName } from "@/shared/lib/constants";

export type RatingData = {
  rating: number;
  count: number;
  percentage: number;
};

export type ChartData = {
  name: string;
  Value: number;
};

export type RegionData = { name: string; value: number };

export type NameValue = { name: string; value: number };

export const userTypeMap: Record<number, string> = {
  1: bannerUserTypesNumberToName["1"],
  2: bannerUserTypesNumberToName["2"],
  3: bannerUserTypesNumberToName["3"],
  4: bannerUserTypesNumberToName["4"],
};

export type PlatformType = "platform1" | "platform2" | "all";
