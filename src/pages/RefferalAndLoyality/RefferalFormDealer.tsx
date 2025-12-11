import SingleFieldForm from "./RefferalForm";
import { ActionRefrral } from "./RefferalFormCustomer";

const DealerReferralForm = ({
  dealerFormValues,
  onSubmit,
}: {
  dealerFormValues: any;
  onSubmit: (
    name: string,
    value: number,
    data: any,
    action: ActionRefrral,
  ) => void;
}) => {
  return (
    <div className="space-y-6">
      <SingleFieldForm
        label="Refer Customer (Points)"
        name="referOtherCustomer"
        externalValue={dealerFormValues?.dealerToDealer?.referralByPoints ?? 0}
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            dealerFormValues?.dealerToDealer,
            ActionRefrral.BY,
          )
        }
      />
      <SingleFieldForm
        label="Add New Retailer (Points)"
        name="referredByCustomer"
        externalValue={dealerFormValues?.dealerToRetailer?.points ?? 0}
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            dealerFormValues?.dealerToRetailer,
            ActionRefrral.POINTS,
          )
        }
      />
    </div>
  );
};

export default DealerReferralForm;
