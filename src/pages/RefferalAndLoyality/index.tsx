import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/UI/Tabs";
import { Card, CardContent } from "@/shared/components/UI/Card";
import DealerReferralForm from "./RefferalFormDealer";
import ReatilerReferralForm from "./ReferralFormRetailer";
import { useMutation, useQuery } from "@tanstack/react-query";
import { RefferalDataQueryConfig } from "@/shared/services/queries/refferal";
import { REFFERAL_ENUM } from "@/shared/lib/constants";
import CustomerReferralForm, { ActionRefrral } from "./RefferalFormCustomer";
import { UpdateCategoryLoyaltyPointMutationConfig, UpdateLoyaltyPointConversionMutationConfig, UpdateReferralPointsMutationConfig } from "@/shared/services/mutations/referral";
import { toast } from "@/shared/hooks/useToast";
import { showErrorToast } from "@/shared/lib/showToast";
import LoyaltyReferralForm from "./LoyaltyReferralForm";
import ConversionForm from "./ConversionForm";

function filterByType(arr: Array<any>, type: number) {
  return Array.isArray(arr) ? arr?.filter((item) => item.type === type)[0] : undefined;
  // if (!arr) return undefined;
  // const list = Array.isArray(arr) ? arr : Array.isArray(arr.data) ? arr.data : undefined;
  // if (!list) return undefined;
  // return list.find((item: any) => item.type === type);
}

function filterByReferralTypes(
  arr: Array<any>,
  referralByType: number,
  referralToType: number,
) {
  if (!Array.isArray(arr)) return undefined;
  return arr.find(
    (item) =>
      item.referralByType === referralByType &&
      item.referralToType === referralToType,
  );
}

const ReferralManagement = () => {
  const { data } = useQuery(RefferalDataQueryConfig());

  // Extract data from the new structure
  const loyaltyPointsData = data?.loyaltyPointsData || [];
  const loyaltyPointConversionData = data?.loyaltyPointConversionData || [];
  const categoryLoyaltyPoints = data?.categoryLoyaltyPoints || [];

  //Customer Tab - Filter from loyaltyPointsData by referralByType and referralToType
  console.log("Referral data shape:", data);
  const customerToCustomer = filterByReferralTypes(
    loyaltyPointsData,
    REFFERAL_ENUM.CUSTOMER_TO_CUSTOMER,
    REFFERAL_ENUM.CUSTOMER_TO_CUSTOMER,
  );

  const customerToDealer = filterByReferralTypes(
    loyaltyPointsData,
    REFFERAL_ENUM.DEALER_TO_CUSTOMER,
    REFFERAL_ENUM.CUSTOMER_TO_CUSTOMER,
  );
  const customerToRetailer = filterByReferralTypes(
    loyaltyPointsData,
    REFFERAL_ENUM.RETAILER_TO_CUSTOMER,
    REFFERAL_ENUM.CUSTOMER_TO_CUSTOMER,
  );
  const customerProductService = filterByReferralTypes(
    loyaltyPointsData,
    REFFERAL_ENUM.PRODUCT_SERVICE,
    REFFERAL_ENUM.CUSTOMER_TO_CUSTOMER,
  );
  const customerAdmin = filterByReferralTypes(
    loyaltyPointsData,
    REFFERAL_ENUM.EMPLOYEE_TO_CUSTOMER,
    REFFERAL_ENUM.CUSTOMER_TO_CUSTOMER,
  );
  const customerInAppReview = filterByReferralTypes(
    loyaltyPointsData,
    REFFERAL_ENUM.FEEDBACK,
    REFFERAL_ENUM.CUSTOMER_TO_CUSTOMER,
  );
  const customer = {
    customerToCustomer,
    customerToDealer,
    customerToRetailer,
    customerProductService,
    customerAdmin,
    customerInAppReview,
  };

  //Dealer Tab
  const dealerToDealer = filterByReferralTypes(
    loyaltyPointsData,
    REFFERAL_ENUM.DEALER_TO_CUSTOMER,
    REFFERAL_ENUM.DEALER_TO_CUSTOMER,
  );
  const dealerToRetailer = filterByReferralTypes(
    loyaltyPointsData,
    REFFERAL_ENUM.ADD_RETAILER,
    REFFERAL_ENUM.DEALER_TO_CUSTOMER,
  );
  const loyalty = filterByReferralTypes(
    loyaltyPointsData,
    REFFERAL_ENUM.LOYALTY_PROGRAM,
    REFFERAL_ENUM.LOYALTY_PROGRAM,
  );
  const dealer = { dealerToDealer, dealerToRetailer };

  //Retailer Tab
  const retailer = filterByReferralTypes(
    loyaltyPointsData,
    REFFERAL_ENUM.RETAILER_TO_CUSTOMER,
    REFFERAL_ENUM.RETAILER_TO_CUSTOMER,
  );

  // Conversion Tab - Get conversion data
  const conversionData = loyaltyPointConversionData[0] || {};

  // Loyalty Tab - Map category loyalty points
  const categoryMap: { [key: string]: any } = {};
  categoryLoyaltyPoints.forEach((category: any) => {
    const categoryName = category.name?.toLowerCase().trim() || "";
    // Map category names to form field names based on actual data structure
    // Using exact matches from the provided data: _id, points, name, tag, createdAt
    if (categoryName === "ltobm") {
      categoryMap["batteryoperatedproducts"] = category;
    } else if (categoryName === "generators") {
      categoryMap["generators"] = category;
    } else if (categoryName === "tillers") {
      categoryMap["tillers"] = category;
    } else if (categoryName === "brush cutters") {
      categoryMap["brushcutters"] = category;
    } else if (categoryName === "water pumps") {
      categoryMap["waterpumps"] = category;
    } else if (categoryName === "lawn mowers") {
      categoryMap["lawnmowers"] = category;
    } else if (categoryName === "engines") {
      categoryMap["engines"] = category;
    } else if (categoryName === "reaper" || categoryName === "htp sprayers") {
      categoryMap["agriculturalmachinery"] = category;
    } else if (categoryName === "concrete vibrator") {
      categoryMap["lightconstructionmachinery"] = category;
    } else if (categoryName.includes("battery")) {
      categoryMap["batteryoperatedproducts"] = category;
    } else if (categoryName.includes("generator")) {
      categoryMap["generators"] = category;
    } else if (categoryName.includes("tiller")) {
      categoryMap["tillers"] = category;
    } else if (categoryName.includes("brush cutter")) {
      categoryMap["brushcutters"] = category;
    } else if (categoryName.includes("water pump")) {
      categoryMap["waterpumps"] = category;
    } else if (categoryName.includes("lawn mower")) {
      categoryMap["lawnmowers"] = category;
    } else if (categoryName.includes("engine")) {
      categoryMap["engines"] = category;
    } else if (
      categoryName.includes("agricultural") ||
      categoryName.includes("agri")
    ) {
      categoryMap["agriculturalmachinery"] = category;
    } else if (
      categoryName.includes("light construction") ||
      categoryName.includes("construction")
    ) {
      categoryMap["lightconstructionmachinery"] = category;
    } else if (categoryName === "concrete cutter") {
      categoryMap["othercategory"] = category;
    }
  });

  const { mutateAsync: updateReferralPoints } = useMutation({
    ...UpdateReferralPointsMutationConfig,
    onSuccess: (response) => {
      toast({
        title: response?.message,
      });
    },
    onError: (error) => {
      showErrorToast(error);
    },
  });
  const { mutateAsync: updateLoyaltyPointConversion } = useMutation({
    ...UpdateLoyaltyPointConversionMutationConfig,
    onSuccess: (response) => {
      toast({
        title: response?.message,
      });
    },
  });
  const { mutateAsync: updateCategoryLoyaltyPoint } = useMutation({
    ...UpdateCategoryLoyaltyPointMutationConfig,
    onSuccess: (response) => {
      toast({
        title: response?.message,
      });
    },
  });

  const handleReferralSubmit = (
    name: string,
    value: number,
    data: any,
    action: ActionRefrral,
  ) => {
    let newData = {};

    console.log("Submitting:", { name, value, data, action });
    // Handle referral data (has referralByPoints and referralToPoints)
    if (ActionRefrral.TO === action) {
      newData = {
        referralMasterId: data?._id,
        referralByPoints: data.referralByPoints,
        referralToPoints: value,
        points: data.points,
      };
    } else if (ActionRefrral.BY === action) {
      newData = {
        referralMasterId: data?._id,
        referralByPoints: value,
        referralToPoints: data.referralToPoints,
        points: data.points,
      };
    } else {
      newData = {
        referralMasterId: data?._id,
        referralByPoints: data.referralByPoints,
        referralToPoints: data.referralToPoints,
        points: value,
      };
    }
    updateReferralPoints(newData);
  };

  const handleConversionSubmit = (
    name: string,
    value: number,
    data: any,
    action: ActionRefrral,
  ) => {
    let newData = {};

    console.log("Submitting:", { name, value, data, action });
    if (data?.pointConversionAmount !== undefined) {
      newData = {
        loyalyPointConversionId: data?._id,
        pointConversionAmount: value,
      };
    }
    updateLoyaltyPointConversion(newData);

  };

  const handleLoyaltySubmit = (
    name: string,
    value: number,
    data: any,
    action: ActionRefrral,
  ) => {
    let newData = {};

    console.log("Submitting:", { name, value, data, action });

    // Handle category loyalty points (has points field)
    if (data?.points !== undefined && data?.referralByPoints === undefined) {
      newData = {
        categoryLoyaltyPointId: data?._id,
        points: value,
      };
    }
    updateCategoryLoyaltyPoint(newData);

  };

  return (
    <>
      <h1 className="text-xl font-semibold mb-4">
        Referral & Loyalty Program Managment
      </h1>
      <div className="bg-white rounded-md">
        <Tabs defaultValue="dashboard" className="space-y-4">
          <TabsList className="bg-transparent border-b border-border w-full justify-start h-auto p-0 rounded-none">
            <TabsTrigger
              value="dashboard"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3"
            >
              Customer
            </TabsTrigger>
            <TabsTrigger
              value="details"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3"
            >
              Conversion
            </TabsTrigger>
            {/* <TabsTrigger
              value="reports"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3"
            >
              Retailer
            </TabsTrigger> */}
            <TabsTrigger
              value="reports"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3"
            >
              Loyalty
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <Card>
              <CardContent>
                <CustomerReferralForm
                  customerFormValues={customer}
                  onSubmit={handleReferralSubmit}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* <TabsContent value="details" className="space-y-6">
            <Card>
              <CardContent>
                <DealerReferralForm
                  dealerFormValues={dealer}
                  onSubmit={handleReferralSubmit}
                />
              </CardContent>
            </Card>
          </TabsContent> */}

          {/* <TabsContent value="reports" className="space-y-6">
            <Card>
              <CardContent>
                <ReatilerReferralForm
                  retailerFormValues={retailer}
                  onSubmit={handleReferralSubmit}
                />
              </CardContent>
            </Card>
          </TabsContent> */}
          <TabsContent value="reports" className="space-y-6">
            <Card>
              <CardContent>
                <LoyaltyReferralForm
                  retailerFormValues={categoryMap}
                  onSubmit={handleLoyaltySubmit}
                />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="details" className="space-y-6">
            <Card>
              <CardContent>
                <ConversionForm
                  retailerFormValues={conversionData}
                  onSubmit={handleConversionSubmit}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default ReferralManagement;
