import InputField from "@/containers/fields/InputField";
import { Button } from "@/shared/components/UI/Button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { FormProvider, useForm, useFormContext } from "react-hook-form";
import { ReferralSchema } from "@/shared/lib/formSchemas/referral";

const RHFInputField = ({ name, ...props }: any) => {
  const {
    // register,
    formState: { errors },
  } = useFormContext();
  return (
    <>
      <div>
        <InputField
        //   {...register(name, {
        //     valueAsNumber: true,
        //     setValueAs: (v) => (v === "" ? undefined : parseFloat(v)),
        //   })}
          name={name}
          {...props}
        />
      </div>
      {errors[name] && (
        <p className="text-red-500 text-sm mt-1">
          {errors[name]?.message?.toString()}
        </p>
      )}
    </>
  );
};

interface SingleFieldFormProps {
  label: string;
  name: string;
  defaultValue?: number | string;
  type?: "number";
  onSubmit: (name: string, value: number, data: any) => void;
  externalValue?: number | string; // for async updates
}

const SingleFieldForm = ({
  label,
  name,
  defaultValue = 0,
  type = "number",
  onSubmit,
  externalValue,
}: SingleFieldFormProps) => {
  const methods = useForm<any>({
    resolver: zodResolver(ReferralSchema(name)),
    defaultValues: { [name]: defaultValue },
    mode: "onChange",
  });

  const {
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    if (externalValue !== undefined) {
      reset({ [name]: Number(externalValue) });
    }
  }, [externalValue, name, reset]);

  const submitHandler = async (data: any) => {
    await onSubmit(name, data[name], data);
    reset(data);
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(submitHandler)}
        className="flex items-start gap-4"
      >
        <div className="flex-1">
          <label htmlFor="image" className="block text-sm font-medium mb-2">
            {label} <span className="text-admin-primary">*</span>
          </label>
          <RHFInputField
            name={name}
            // type={type}
            placeholder="Enter value"
            fieldCss=""
          />
        </div>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="min-w-[80px] mt-7"
        >
          Add
        </Button>
      </form>
    </FormProvider>
  );
};

export default SingleFieldForm;
