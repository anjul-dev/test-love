import SingleFieldForm from "./RefferalForm";
import { ActionRefrral } from "./RefferalFormCustomer";

const ConversionForm = ({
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
        label="1 Point equals to real money"
        name="referOtherCustomer"
        externalValue={retailerFormValues?.pointConversionAmount ?? 0}
        onSubmit={(name, value) =>
          onSubmit(name, value, retailerFormValues, ActionRefrral.BY)
        }
      />
    </div>
  );
};

export default ConversionForm;
