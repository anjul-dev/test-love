import SingleFieldForm from "./RefferalForm";
import { ActionRefrral } from "./RefferalFormCustomer";

const ReatilerReferralForm = ({
  retailerFormValues,
  onSubmit,
}: {
  retailerFormValues: any;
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
        externalValue={retailerFormValues?.referralByPoints ?? 0}
        onSubmit={(name, value) =>
          onSubmit(name, value, retailerFormValues, ActionRefrral.BY)
        }
      />
    </div>
  );
};

export default ReatilerReferralForm;
