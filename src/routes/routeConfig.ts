import { lazy } from "react";
import { RouteType } from "@/types/routeTypes";
import { RESOURCE, ROUTES } from "@/shared/lib/routesConstants";
import AuthLayout from "@/layouts/AuthLayout";
import TermsAndConditions from "@/pages/TermsAndConditions";
import NoLayout from "@/layouts/NoLayout";
import PrivacyAndPolicy from "@/pages/PrivacyAndPolicy";
import DashboardChart from "@/pages/Dashboard/DashboardChart";

const Login = lazy(() => import("@/pages/Auth/Login"));

const ForgotPassword = lazy(() => import("@/pages/Auth/ForgotPassword"));

const ResetPassword = lazy(() => import("@/pages/Auth/ResetPassword"));
// const DashboardChart = lazy(() => import("@/pages/Dashboard/DashboardChart"));
const CustomerManagement = lazy(() => import("@/pages/Customers"));
const CustomerDetails = lazy(() => import("@/pages/Customers/CustomerDetails"));
const CustomerDetailsPrize = lazy(
  () => import("@/pages/PrizeDistribution/CustomerDetails"),
);
const DealersManagement = lazy(() => import("@/pages/Dealers"));
const DealerDetails = lazy(() => import("@/pages/Dealers/DealerDetails"));
const DealerDetailsPrize = lazy(
  () => import("@/pages/PrizeDistribution/DealerDetails"),
);
const AddDealer = lazy(() => import("@/pages/Dealers/AddDealer"));
const EditDealer = lazy(() => import("@/pages/Dealers/UpdateDealer"));

const RetailerManagement = lazy(() => import("@/pages/Retailers"));
const RetailerDetails = lazy(
  () => import("@/pages/Retailers/RetailersDetails"),
);
const RetailerPendingApproval = lazy(
  () => import("@/pages/Retailers/RetailerPendingApprovals"),
);

const EmployeesManagement = lazy(() => import("@/pages/Employees"));
const EmployeeDetails = lazy(() => import("@/pages/Employees/EmployeeDetails"));
const AddEmployee = lazy(() => import("@/pages/Employees/AddEmployee"));
const EditEmployee = lazy(() => import("@/pages/Employees/UpdateEmployee"));

const ProductsManagement = lazy(() => import("@/pages/Products"));
const ProductDetails = lazy(() => import("@/pages/Products/ProductDetail"));
const AddProduct = lazy(() => import("@/pages/Products/AddProduct"));
const EditProduct = lazy(() => import("@/pages/Products/UpdateProduct"));

const NotificationsManagement = lazy(() => import("@/pages/Notifications"));
const NotificationDetails = lazy(
  () => import("@/pages/Notifications/NotificationDetail"),
);
const AddNotification = lazy(
  () => import("@/pages/Notifications/AddNotification"),
);

const PromotionsManagement = lazy(() => import("@/pages/Promotions"));
const PromotionDetails = lazy(
  () => import("@/pages/Promotions/PromotionDetails"),
);
const AddPromotion = lazy(() => import("@/pages/Promotions/AddPromotion"));
const EditPromotion = lazy(() => import("@/pages/Promotions/UpdatePromotion"));

const TrainingManagement = lazy(() => import("@/pages/Training"));
const TrainingDetails = lazy(() => import("@/pages/Training/TrainingDetails"));
const AddTraining = lazy(() => import("@/pages/Training/AddTraining"));
const EditTraining = lazy(() => import("@/pages/Training/UpdateTraining"));

const BannerManagement = lazy(() => import("@/pages/Banners"));
const BannerDetails = lazy(() => import("@/pages/Banners/BannerDetails"));
const AddBanner = lazy(() => import("@/pages/Banners/AddBanner"));
const EditBanner = lazy(() => import("@/pages/Banners/UpdateBanner"));

const DownloadContentManagement = lazy(() => import("@/pages/DownloadContent"));
const DownloadContentDetails = lazy(
  () => import("@/pages/DownloadContent/DownloadContentDetails"),
);
const AddDownloadContent = lazy(
  () => import("@/pages/DownloadContent/AddDownloadContent"),
);
const EditDownloadContent = lazy(
  () => import("@/pages/DownloadContent/UpdateDownloadContent"),
);

const CmsManagement = lazy(() => import("@/pages/Cms"));

const ProductUsageManagement = lazy(() => import("@/pages/ProductUsage"));
const ProductUsageDetails = lazy(
  () => import("@/pages/ProductUsage/ProductUsageDetails"),
);
const AddProductUsage = lazy(
  () => import("@/pages/ProductUsage/AddProductUsage"),
);
const EditProductUsage = lazy(
  () => import("@/pages/ProductUsage/UpdateProductUsage"),
);

const ProfileDetails = lazy(() => import("@/pages/Profile"));
const UpdateProfile = lazy(() => import("@/pages/Profile/UpdateProfile"));
const UpdatePassword = lazy(() => import("@/pages/Profile/ChangePassword"));

const RoleManagement = lazy(() => import("@/pages/Roles"));
const RoleDetails = lazy(() => import("@/pages/Roles/RoleDetails"));

const FeedBackManagement = lazy(() => import("@/pages/Feedbacks"));

const NotificationUser = lazy(() => import("@/pages/NotificationUsers"));
const Chart = lazy(() => import("@/pages/Dashboard/DashboardChart"));
const PrizeDistributribution = lazy(() => import("@/pages/PrizeDistribution"));
const Scheme = lazy(() => import("@/pages/PrizeDistribution/Scheme"));
const DealerMatrix = lazy(
  () => import("@/pages/PrizeDistribution/DealerMatrix"),
);
const CustomerMatrix = lazy(
  () => import("@/pages/PrizeDistribution/CustomerMatrix"),
);
const Refferal = lazy(() => import("@/pages/RefferalAndLoyality"));
const ServiceDetails = lazy(() => import("@/pages/Service"));
const Redeemption = lazy(() => import("@/pages/Redeemption"));
const RedeemptionDetail = lazy(
  () => import("@/pages/Redeemption/RedeemptionDetails"),
);

const config: RouteType[] = [
  {
    path: ROUTES.LOGIN,
    Component: Login,
    Layout: AuthLayout,
    isPrivate: false,
    hideAfterLogin: true,
  },
  {
    path: ROUTES.TERMS_AND_CONDITIONS,
    Component: TermsAndConditions,
    Layout: NoLayout,
    isPrivate: false,
    hideAfterLogin: false,
  },
  {
    path: ROUTES.PRIVACY_AND_POLICY,
    Component: PrivacyAndPolicy,
    Layout: NoLayout,
    isPrivate: false,
    hideAfterLogin: false,
  },
  {
    path: ROUTES.FORGOT_PASSWORD,
    Layout: AuthLayout,
    Component: ForgotPassword,
    isPrivate: false,
    hideAfterLogin: true,
  },
  {
    path: ROUTES.RESET_PASSWORD,
    Layout: AuthLayout,
    Component: ResetPassword,
    isPrivate: false,
    hideAfterLogin: true,
  },
  {
    resourceAndAction: { resource: RESOURCE.DASHBOARD, action: "view" },
    Component: DashboardChart,
    path: ROUTES.DASHBOARD,
    isPrivate: true,
  },
  {
    resourceAndAction: { resource: RESOURCE.DASHBOARD, action: "view" },
    Component: DashboardChart,
    path: ROUTES.DASHBOARD_CHART,
    isPrivate: true,
    //  Layout: AuthLayout,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.CUSTOMERS_MANAGEMENT,
      action: "view",
    },
    Component: CustomerManagement,
    path: ROUTES.CUSTOMERS_MANAGEMENT,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.CUSTOMERS_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.CUSTOMERS_MANAGEMENT_DETAILS,
    Component: CustomerDetails,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.DEALERS_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.DEALERS_MANAGEMENT,
    Component: DealersManagement,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.DEALERS_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.DEALERS_MANAGEMENT_DETAILS,
    Component: DealerDetails,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.DEALERS_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.DEALERS_MANAGEMENT_ADD,
    Component: AddDealer,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.DEALERS_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.DEALERS_MANAGEMENT_EDIT,
    Component: EditDealer,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.RETAILERS_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.RETAILERS_MANAGEMENT,
    Component: RetailerManagement,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.RETAILERS_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.RETAILERS_MANAGEMENT_DETAILS,
    Component: RetailerDetails,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.RETAILERS_APPROVAL_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.RETAILERS_MANAGEMENT_APPROVAL,
    Component: RetailerPendingApproval,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.EMPLOYEES_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.EMPLOYEES_MANAGEMENT,
    Component: EmployeesManagement,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.EMPLOYEES_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.EMPLOYEES_MANAGEMENT_DETAILS,
    Component: EmployeeDetails,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.EMPLOYEES_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.EMPLOYEES_MANAGEMENT_ADD,
    Component: AddEmployee,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.EMPLOYEES_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.EMPLOYEES_MANAGEMENT_EDIT,
    Component: EditEmployee,
    isPrivate: true,
  },
  {
    resourceAndAction: { resource: RESOURCE.ROLE_MANAGEMENT, action: "view" },
    path: ROUTES.ROLE_MANAGEMENT,
    Component: RoleManagement,
    isPrivate: true,
  },
  {
    resourceAndAction: { resource: RESOURCE.ROLE_MANAGEMENT, action: "view" },
    path: ROUTES.ROLE_MANAGEMENT_DETAILS,
    Component: RoleDetails,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.PRODUCTS_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.PRODUCTS_MANAGEMENT,
    Component: ProductsManagement,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.PRODUCTS_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.PRODUCTS_MANAGEMENT_DETAILS,
    Component: ProductDetails,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.PRODUCTS_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.PRODUCTS_MANAGEMENT_EDIT,
    Component: EditProduct,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.PRODUCTS_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.PRODUCTS_MANAGEMENT_ADD,
    Component: AddProduct,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.NOTIFICATIONS_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.NOTIFICATIONS_MANAGEMENT,
    Component: NotificationsManagement,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.NOTIFICATIONS_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.NOTIFICATIONS_MANAGEMENT_DETAILS,
    Component: NotificationDetails,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.NOTIFICATIONS_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.NOTIFICATIONS_MANAGEMENT_ADD,
    Component: AddNotification,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.NEWSROOM_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.PROMOTIONS_MANAGEMENT,
    Component: PromotionsManagement,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.NEWSROOM_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.PROMOTIONS_MANAGEMENT_DETAILS,
    Component: PromotionDetails,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.NEWSROOM_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.PROMOTIONS_MANAGEMENT_EDIT,
    Component: EditPromotion,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.NEWSROOM_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.PROMOTIONS_MANAGEMENT_ADD,
    Component: AddPromotion,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.EXPLORE_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.TRAINING_MANAGEMENT,
    Component: TrainingManagement,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.EXPLORE_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.TRAINING_MANAGEMENT_DETAILS,
    Component: TrainingDetails,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.EXPLORE_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.TRAINING_MANAGEMENT_EDIT,
    Component: EditTraining,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.EXPLORE_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.TRAINING_MANAGEMENT_ADD,
    Component: AddTraining,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.BANNERS_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.BANNERS_MANAGEMENT,
    Component: BannerManagement,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.BANNERS_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.BANNERS_MANAGEMENT_DETAILS,
    Component: BannerDetails,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.BANNERS_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.BANNERS_MANAGEMENT_EDIT,
    Component: EditBanner,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.BANNERS_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.BANNERS_MANAGEMENT_ADD,
    Component: AddBanner,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.DOWNLOAD_CONTENT_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.DOWNLOAD_CONTENT_MANAGEMENT,
    Component: DownloadContentManagement,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.DOWNLOAD_CONTENT_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.DOWNLOAD_CONTENT_MANAGEMENT_DETAILS,
    Component: DownloadContentDetails,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.DOWNLOAD_CONTENT_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.DOWNLOAD_CONTENT_MANAGEMENT_EDIT,
    Component: EditDownloadContent,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.DOWNLOAD_CONTENT_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.DOWNLOAD_CONTENT_MANAGEMENT_ADD,
    Component: AddDownloadContent,
    isPrivate: true,
  },
  {
    resourceAndAction: { resource: RESOURCE.CMS_MANAGEMENT, action: "*" },
    path: ROUTES.CMS_MANAGEMENT,
    Component: CmsManagement,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.PRODUCT_USAGE_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.PRODUCT_USAGE_MANAGEMENT,
    Component: ProductUsageManagement,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.PRODUCT_USAGE_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.PRODUCT_USAGE_MANAGEMENT_DETAILS,
    Component: ProductUsageDetails,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.PRODUCT_USAGE_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.PRODUCT_USAGE_MANAGEMENT_ADD,
    Component: AddProductUsage,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.PRODUCT_USAGE_MANAGEMENT,
      action: "edit",
    },
    path: ROUTES.PRODUCT_USAGE_MANAGEMENT_EDIT,
    Component: EditProductUsage,
    isPrivate: true,
  },
  {
    path: ROUTES.MY_PROFILE,
    Component: ProfileDetails,
    isPrivate: true,
  },
  {
    path: ROUTES.UPDATE_PROFILE,
    Component: UpdateProfile,
    isPrivate: true,
  },
  {
    path: ROUTES.CHANGE_PASSWORD,
    Component: UpdatePassword,
    isPrivate: true,
  },
  {
    path: ROUTES.FEEDBACK_MANAGEMENT,
    Component: FeedBackManagement,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.PRIZE_DISTRIBUTION,
      action: "view",
    },
    path: ROUTES.PRIZE_DISTRIBUTION,
    Component: PrizeDistributribution,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.SCHEME_LISTING,
      action: "view",
    },
    path: ROUTES.SCHEME_LISTING,
    Component: Scheme,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.DEALER_MATRIX,
      action: "edit",
    },
    path: ROUTES.DEALER_MATRIX,
    Component: DealerMatrix,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.CUSTOMER_MATRIX,
      action: "edit",
    },
    path: ROUTES.CUSTOMER_MATRIX,
    Component: CustomerMatrix,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.DEALER_DETAIL_PRIZE_DISTRIBUTION,
      action: "view",
    },
    path: ROUTES.DEALER_DETAIL_PRIZE_DISTRIBUTION,
    Component: DealerDetailsPrize,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.CUSTOMER_DETAIL_PRIZE_DISTRIBUTION,
      action: "view",
    },
    path: ROUTES.CUSTOMER_DETAIL_PRIZE_DISTRIBUTION,
    Component: CustomerDetailsPrize,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.RETAILER_DETAIL_PRIZE_DISTRIBUTION,
      action: "view",
    },
    path: ROUTES.RETAILER_DETAIL_PRIZE_DISTRIBUTION,
    Component: RetailerDetails,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.REFFERAL_LOYALITY_MANAGEMENT,
      action: "edit",
    },
    Component: Refferal,
    path: ROUTES.REFFERAL_LOYALITY_MANAGEMENT,
    isPrivate: true,
  },
  {
    resourceAndAction: { resource: RESOURCE.SERVICE_DETAILS, action: "view" },
    Component: ServiceDetails,
    path: ROUTES.SERVICE_DETAILS_CUSTOMERS,
    isPrivate: true,
  },
  {
    resourceAndAction: { resource: RESOURCE.SERVICE_DETAILS, action: "view" },
    Component: ServiceDetails,
    path: ROUTES.SERVICE_DETAILS_DEALERS,
    isPrivate: true,
  },
  {
    resourceAndAction: { resource: RESOURCE.SERVICE_DETAILS, action: "view" },
    Component: ServiceDetails,
    path: ROUTES.SERVICE_DETAILS_RETAILERS,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.REDEEMPTION_MANAGEMENT,
      action: "view",
    },
    path: ROUTES.REDEEMPTION_MANAGEMENT,
    Component: Redeemption,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.REDEEMPTION_MANAGEMENT_DETAILS,
      action: "view",
    },
    path: ROUTES.REDEEMPTION_MANAGEMENT_DETAILS,
    Component: RedeemptionDetail,
    isPrivate: true,
  },
  {
    resourceAndAction: {
      resource: RESOURCE.NOTIFICATIONS_MANAGEMENT_USER,
      action: "view",
    },
    path: ROUTES.NOTIFICATIONS_MANAGEMENT_USER,
    Component: NotificationUser,
    isPrivate: true,
  },
];

// const isDevHippo = `${import.meta.env.VITE_API_URL}`.includes("hippdev");
// const isQaHippo = `${import.meta.env.VITE_API_URL}`.includes("hippqa");

// if (isDevHippo || isQaHippo) {
//   config.push({
//     resourceAndAction: {
//       resource: RESOURCE.NOTIFICATIONS_MANAGEMENT_USER,
//       action: "view",
//     },
//     path: ROUTES.NOTIFICATIONS_MANAGEMENT_USER,
//     Component: NotificationUser,
//     isPrivate: true,
//   });
// }

const PAGE_ROUTES: RouteType[] = config.map((route, index) => ({
  ...route,
  id: index + 1,
}));

export { PAGE_ROUTES };
