import SingleFieldForm from "./RefferalForm";

export enum ActionRefrral {
  TO = "to",
  BY = "by",
  POINTS = "points",
}

const CustomerReferralForm = ({
  customerFormValues,
  onSubmit,
}: {
  customerFormValues: any;
  onSubmit: (
    name: string,
    value: number,
    data: any,
    action: ActionRefrral,
  ) => void;
}) => {
  console.log("nothing " + customerFormValues)
  return (
    <div className="space-y-6">
      <SingleFieldForm
        label="Refer other Customer (Points)"
        name="referOtherCustomer"
        externalValue={Number(
          customerFormValues?.customerToCustomer?.referralByPoints ?? 0,
        )}
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            customerFormValues?.customerToCustomer,
            ActionRefrral.BY,
          )
        }
      />
      <SingleFieldForm
        label="Referred by other Customer (Points)"
        name="referredByCustomer"
        externalValue={Number(
          customerFormValues?.customerToCustomer?.referralToPoints ?? 0,
        )}
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            customerFormValues?.customerToCustomer,
            ActionRefrral.TO,
          )
        }
      />
      {/* <SingleFieldForm
        label="Referred by Dealer (Points)"
        name="referredByDealer"
        externalValue={Number(
          customerFormValues?.customerToDealer?.referralToPoints ?? 0,
        )}
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            customerFormValues?.customerToDealer,
            ActionRefrral.TO,
          )
        }
      />
      <SingleFieldForm
        label="Referred by Admin (Brand)"
        name="referredByAdmin"
        externalValue={Number(
          customerFormValues?.customerAdmin?.referralToPoints ?? 0,
        )}
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            customerFormValues?.customerAdmin,
            ActionRefrral.TO,
          )
        } 
      />
      <SingleFieldForm
        label="Referred by Retailer (Points)"
        name="referredByRetailer"
        externalValue={
          customerFormValues?.customerToRetailer?.referralToPoints ?? 0
        }
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            customerFormValues?.customerToRetailer,
            ActionRefrral.TO,
          )
        }
      />
      <SingleFieldForm
        label="Product Service (Points)"
        name="productService"
        externalValue={customerFormValues?.customerProductService?.points ?? 0}
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            customerFormValues?.customerProductService,
            ActionRefrral.POINTS,
          )
        }
      />
      <SingleFieldForm
        label="In App Review (Points)"
        name="inAppReview"
        externalValue={customerFormValues?.customerInAppReview?.points ?? 0}
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            customerFormValues?.customerInAppReview,
            ActionRefrral.POINTS,
          )
        }
      /> */}
    </div>
  );
};

export default CustomerReferralForm;
