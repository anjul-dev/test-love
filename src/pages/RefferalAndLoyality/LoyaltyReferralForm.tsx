import SingleFieldForm from "./RefferalForm";
import { ActionRefrral } from "./RefferalFormCustomer";

const LoyaltyReferralForm = ({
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
        label="Battery Operated Products"
        name="batteryoperatedproducts"
        externalValue={retailerFormValues?.batteryoperatedproducts?.points ?? 0}
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            retailerFormValues?.batteryoperatedproducts,
            ActionRefrral.BY,
          )
        }
      />
      <SingleFieldForm
        label="Generators"
        name="generators"
        externalValue={retailerFormValues?.generators?.points ?? 0}
        onSubmit={(name, value) =>
          onSubmit(name, value, retailerFormValues?.generators, ActionRefrral.BY)
        }
      />
      <SingleFieldForm
        label="Tillers"
        name="tillers"
        externalValue={retailerFormValues?.tillers?.points ?? 0}
        onSubmit={(name, value) =>
          onSubmit(name, value, retailerFormValues?.tillers, ActionRefrral.BY)
        }
      />
      <SingleFieldForm
        label="Brush Cutters"
        name="brushcutters"
        externalValue={retailerFormValues?.brushcutters?.points ?? 0}
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            retailerFormValues?.brushcutters,
            ActionRefrral.BY,
          )
        }
      />
      <SingleFieldForm
        label="Water Pumps"
        name="waterpumps"
        externalValue={retailerFormValues?.waterpumps?.points ?? 0}
        onSubmit={(name, value) =>
          onSubmit(name, value, retailerFormValues?.waterpumps, ActionRefrral.BY)
        }
      />
      <SingleFieldForm
        label="Lawn Mowers"
        name="lawnmowers"
        externalValue={retailerFormValues?.lawnmowers?.points ?? 0}
        onSubmit={(name, value) =>
          onSubmit(name, value, retailerFormValues?.lawnmowers, ActionRefrral.BY)
        }
      />
      <SingleFieldForm
        label="Engines"
        name="engines"
        externalValue={retailerFormValues?.engines?.points ?? 0}
        onSubmit={(name, value) =>
          onSubmit(name, value, retailerFormValues?.engines, ActionRefrral.BY)
        }
      />
      <SingleFieldForm
        label="Agricultural Machinery"
        name="agriculturalmachinery"
        externalValue={retailerFormValues?.agriculturalmachinery?.points ?? 0}
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            retailerFormValues?.agriculturalmachinery,
            ActionRefrral.BY,
          )
        }
      />
      <SingleFieldForm
        label="Light Construction Machinery"
        name="lightconstructionmachinery"
        externalValue={retailerFormValues?.lightconstructionmachinery?.points ?? 0}
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            retailerFormValues?.lightconstructionmachinery,
            ActionRefrral.BY,
          )
        }
      />
      <SingleFieldForm
        label="Other Category"
        name="othercategory"
        externalValue={retailerFormValues?.othercategory?.points ?? 0}
        onSubmit={(name, value) =>
          onSubmit(
            name,
            value,
            retailerFormValues?.othercategory,
            ActionRefrral.BY,
          )
        }
      />
    </div>
  );
};

export default LoyaltyReferralForm;
