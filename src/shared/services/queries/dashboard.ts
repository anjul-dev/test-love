import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { appDownloads, registrationsData } from "@/shared/lib/data";

const isDevHippo = `${import.meta.env.VITE_API_URL}`.includes("hippdev");
const isQaHippo = `${import.meta.env.VITE_API_URL}`.includes("hippqa");
const isDummyMode = isDevHippo || isQaHippo;

const DashBoardQueryConfig = () => ({
  queryKey: ["getDashboardData"],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.common.getDashBoardData);
    return response.data;
  },
});

const DashBoardRatingQueryConfig = (param: object) => ({
  queryKey: ["getRatingsData", param],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.common.getRatingData, {
      params: param,
    });
    return response.data;
  },
});

const DashBoardSalesEnquiryQueryConfig = (param: FilterOptionsType) => ({
  queryKey: ["getSalesEnquiryData", param?.fromDate, param?.toDate],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.common.getSalesData, {
      params: param,
    });
    return response.data;
  },
});

const DashBoardRegistrationEnquiryQueryConfig = (param: FilterOptionsType) => ({
  queryKey: [
    "getRegistrationEnquiryData",
    param?.fromDate,
    param?.toDate,
    param?.region,
    param?.state,
  ],
  queryFn: async () => {
    const response = await axiosInstance.get(
      endPoints.common.getAppRegistration,
      {
        params: param,
      },
    );
    if (isDummyMode) {
      return registrationsData?.data;
    } else {
      return response.data;
    }
  },
});

const DashBoardAppDownloadsEnquiryQueryConfig = (param: FilterOptionsType) => ({
  queryKey: ["getAppDownloadsEnquiryData", param?.fromDate, param?.toDate],
  queryFn: async () => {
    const response = await axiosInstance.get(
      endPoints.common.getTotalAppDownload,
      {
        params: param,
      },
    );
    if (isDummyMode) {
      return appDownloads?.data;
    } else {
      return response.data;
    }
  },
});

const DashBoardServiceEnquiryQueryConfig = (param: FilterOptionsType) => ({
  queryKey: ["getServiceEnquiryData", param?.fromDate, param?.toDate],
  queryFn: async () => {
    const response = await axiosInstance.get(
      endPoints.common.getServiceInquiryData,
      {
        params: param,
      },
    );
    return response.data;
  },
});

const AppRegistrationExportQueryConfig = ( params:any, userType: number) => ({
  queryKey: ["appRegistrationExport", params , userType],
  queryFn: async () => {
    const response = await axiosInstance.get(`${endPoints.common.export}?userType=${userType}`, {
      params
    });
    return response.data;
  },
});

export {
  DashBoardQueryConfig,
  DashBoardRatingQueryConfig,
  DashBoardSalesEnquiryQueryConfig,
  DashBoardServiceEnquiryQueryConfig,
  DashBoardRegistrationEnquiryQueryConfig,
  DashBoardAppDownloadsEnquiryQueryConfig,
  AppRegistrationExportQueryConfig,
};
