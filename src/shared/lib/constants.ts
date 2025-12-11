const DEFAULT_PAGE_LIMIT = 10;

const IMAGE_BASE_URL = "https://d2q5fms49mbdrz.cloudfront.net/";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9_-]+\.)+[a-zA-Z]{2,}$/;

const URL_REGEX = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+([/#?][^\s]*)?$/;

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).+$/;

const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

const COUNTRY_CODE_REGEX = /^\+\d{1,4}$/;

const MAX_PRODUCT_IMAGES = 10;

const recordPerPageOptions = ["10", "25", "50", "100", "200"];
const recordPerPageOptionsCustomer = [
  "10",
  "25",
  "50",
  "100",
  "200",
  "500",
  "1000",
  "2000",
];

const PHONE_REGEX = /^[+\d]?(?:[\d-.()\s]*)$/;

const statusNumberToName = {
  1: "Activate",
  2: "Deactivate",
  3: "Active",
  4: "Inactive",
  5: "Pending",
  6: "Rejected",
} as NumberStringMapType;
const statusNameFormat = {
  Active: "Activated",
  Inactive: "Deactivated",
  Pending: "Pending",
  Approved: "Approved",
  Rejected: "Rejected",
} as StringMapType;

const productSubStatus = {
  isMostSelling: "Most Selling",
  isTrending: "Trending",
  isNewArrival: "New Arrival",
  productMayLike: "Product May Like",
} as StringMapType;
const statusLabelAndValue = [
  { label: "Activated", value: "Active" },
  { label: "Deactivated", value: "Inactive" },
];

const statusLabelAndValueRedeemption = [
  { label: "Pending", value: "Pending" },
  { label: "Paid", value: "Paid" },
];

const productSubStatusLabelAndValue = [
  { label: "Most Selling", value: "isMostSelling" },
  { label: "Trending", value: "isTrending" },
  { label: "New Arrival", value: "isNewArrival" },
  { label: "Product May Like", value: "productMayLike" },
];

const bannerScreenLabelAndValues = [
  { label: "Home", value: "1" },
  { label: "Newsroom", value: "2" },
];
const bannerUserTypesLabelAndValues = [
  { label: "Customers", value: "1" },
  { label: "Dealers", value: "2" },
  { label: "Retailers", value: "3" },
  { label: "Employees", value: "4" },
];
const bannerUserTypesNumberToName = {
  1: "Customers",
  2: "Dealers",
  3: "Retailers",
  4: "Employees",
} as NumberStringMapType;

const employeeTypeNumberToName = {
  1: "Admin",
  2: "Employee",
  3: "Advisor",
} as NumberStringMapType;
const bannerScreenNumberToName = {
  1: "Home",
  2: "Newsroom",
} as NumberStringMapType;

const notificationUserTypesLabelAndValues = [
  { label: "Head Office", value: "5" },
  { label: "Regional Manager", value: "7" },
  { label: "Area Manager", value: "6" },
  { label: "Territory In-Charge Sales", value: "8" },
  { label: "Territory In-Charge Services", value: "9" },
  { label: "Dealers", value: "2" },
  { label: "Retailers", value: "3" },
  { label: "Customers", value: "1" },
];
const notificationUserTypesNumberToName = {
  1: "Customers",
  2: "Dealers",
  3: "Retailers",
  5: "Head Office",
  7: "Regional Manager",
  6: "Area Manager",
  8: "Territory In-Charge Sales",
  9: "Territory In-Charge Services",
} as NumberStringMapType;

const userTypesNumberToName = {
  1: "Customer",
  2: "Dealer",
  3: "Retailer",
  4: "Employee",
} as NumberStringMapType;

const downloadContentTypeLabelAndValues = [
  { label: "Brochures", value: "Brochures" },
  { label: "Catalogs", value: "Catalogs" },
  { label: "Manuals", value: "Manuals" },
];

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const hours = [
  "12:00 AM",
  "12:15 AM",
  "12:30 AM",
  "12:45 AM",
  "01:00 AM",
  "01:15 AM",
  "01:30 AM",
  "01:45 AM",
  "02:00 AM",
  "02:15 AM",
  "02:30 AM",
  "02:45 AM",
  "03:00 AM",
  "03:15 AM",
  "03:30 AM",
  "03:45 AM",
  "04:00 AM",
  "04:15 AM",
  "04:30 AM",
  "04:45 AM",
  "05:00 AM",
  "05:15 AM",
  "05:30 AM",
  "05:45 AM",
  "06:00 AM",
  "06:15 AM",
  "06:30 AM",
  "06:45 AM",
  "07:00 AM",
  "07:15 AM",
  "07:30 AM",
  "07:45 AM",
  "08:00 AM",
  "08:15 AM",
  "08:30 AM",
  "08:45 AM",
  "09:00 AM",
  "09:15 AM",
  "09:30 AM",
  "09:45 AM",
  "10:00 AM",
  "10:15 AM",
  "10:30 AM",
  "10:45 AM",
  "11:00 AM",
  "11:15 AM",
  "11:30 AM",
  "11:45 AM",
  "12:00 PM",
  "12:15 PM",
  "12:30 PM",
  "12:45 PM",
  "01:00 PM",
  "01:15 PM",
  "01:30 PM",
  "01:45 PM",
  "02:00 PM",
  "02:15 PM",
  "02:30 PM",
  "02:45 PM",
  "03:00 PM",
  "03:15 PM",
  "03:30 PM",
  "03:45 PM",
  "04:00 PM",
  "04:15 PM",
  "04:30 PM",
  "04:45 PM",
  "05:00 PM",
  "05:15 PM",
  "05:30 PM",
  "05:45 PM",
  "06:00 PM",
  "06:15 PM",
  "06:30 PM",
  "06:45 PM",
  "07:00 PM",
  "07:15 PM",
  "07:30 PM",
  "07:45 PM",
  "08:00 PM",
  "08:15 PM",
  "08:30 PM",
  "08:45 PM",
  "09:00 PM",
  "09:15 PM",
  "09:30 PM",
  "09:45 PM",
  "10:00 PM",
  "10:15 PM",
  "10:30 PM",
  "10:45 PM",
  "11:00 PM",
  "11:15 PM",
  "11:30 PM",
  "11:45 PM",
];

const cmsType = {
  priceList: 1,
  dealerSlab: 2,
  contactInformation: 3,
} as StringNumberMapType;

const cmsTypeNumberToName = {
  1: "priceList",
  2: "dealerSlab",
  3: "contactInformation",
} as NumberStringMapType;

const notificationUserType = {
  singleUserNotification: 1,
  userTypeNotification: 2,
} as StringNumberMapType;

const notificationUserNumberToName = {
  1: "singleUserNotification",
  2: "userTypeNotification",
} as NumberStringMapType;

const trainingTypeNumberToName = {
  1: "PDF",
  2: "Video",
};

const promotionTypeNumberToName = {
  1: "PDF",
  2: "Video",
  3: "Image",
};

const productUsageTypeNumberToName = {
  1: "Image",
  2: "Video",
};
const trainingCategoryLabelAndValues = [
  { label: "Catalogue", value: "Catalogue" },
  { label: "Videos", value: "Videos" },
  { label: "Owners Manual", value: "Owners Manual" },
  { label: "Parts Catalogue", value: "Parts Catalogue" },
];

const promotionCategoryNumberToName = {
  1: "What's New",
  2: "Events",
  3: "Testimonials",
};
const approvalStatus = {
  1: "Pending",
  2: "Approved",
  3: "Rejected",
};

const prizeType = [
  { label: "T-Shirt", value: "T-Shirt" },
  { label: "Bicycle", value: "Bicycle" },
  { label: "Trip", value: "Trip" },
];


enum REFFERAL_ENUM {
    CUSTOMER_TO_CUSTOMER =  1,
    DEALER_TO_CUSTOMER = 2,
    RETAILER_TO_CUSTOMER = 3,
    EMPLOYEE_TO_CUSTOMER = 4,
    ADD_RETAILER = 5,
    FEEDBACK = 6,
    PRODUCT_SERVICE = 7,
    LOYALTY_PROGRAM = 8,
};

export {
  recordPerPageOptions,
  DEFAULT_PAGE_LIMIT,
  IMAGE_BASE_URL,
  EMAIL_REGEX,
  PASSWORD_REGEX,
  URL_REGEX,
  statusNumberToName,
  statusNameFormat,
  productSubStatus,
  statusLabelAndValue,
  productSubStatusLabelAndValue,
  MAX_PRODUCT_IMAGES,
  bannerScreenLabelAndValues,
  bannerUserTypesLabelAndValues,
  bannerUserTypesNumberToName,
  bannerScreenNumberToName,
  GST_REGEX,
  COUNTRY_CODE_REGEX,
  days,
  hours,
  cmsType,
  cmsTypeNumberToName,
  trainingTypeNumberToName,
  promotionTypeNumberToName,
  trainingCategoryLabelAndValues,
  promotionCategoryNumberToName,
  approvalStatus,
  notificationUserTypesLabelAndValues,
  notificationUserTypesNumberToName,
  downloadContentTypeLabelAndValues,
  employeeTypeNumberToName,
  productUsageTypeNumberToName,
  PHONE_REGEX,
  userTypesNumberToName,
  notificationUserNumberToName,
  notificationUserType,
  prizeType,
  recordPerPageOptionsCustomer,
  REFFERAL_ENUM,
  statusLabelAndValueRedeemption,
};
