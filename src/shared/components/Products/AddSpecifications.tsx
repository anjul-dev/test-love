import { useFieldArray, useFormContext } from "react-hook-form";
import { Plus, Trash2, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/shared/components/UI/AlertDialog";
import {
  ProductFormValuesType,
  SpecificationItemFormValuesType,
} from "@/types/product";
import InputField from "@/containers/fields/InputField";
import { Button } from "@/shared/components/UI/Button";
import ImageUploader from "@/containers/fields/ImageUploader.tsx";
import { Upload } from "@/shared/lib/images";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/shared/lib/helperFunctions";

type Props = {
  editIndex?: number | null;
  onEditDone: () => void;
};

/**
 * Component for adding or editing product specifications.
 *
 * @example
 * AddSpecifications({ editIndex: 1, onEditDone: () => console.log('Edit completed') })
 * Returns a JSX element for displaying and managing product specifications.
 *
 * @param {Object} props - The component receives two props.
 * @param {number|null} props.editIndex - The index of the specification to edit. If null, allows adding a new specification.
 * @param {function} props.onEditDone - Callback executed when editing or adding is completed.
 *
 * @returns {JSX.Element} Returns the JSX structure containing the specification form and controls.
 *
 * @description
 *   - Utilizes React context to manage form state and validation using `useFormContext`.
 *   - The specification form opens in a dialog modal when adding or editing a specification.
 *   - Shows an alert for image upload and handles operations for adding nested specification list items.
 *   - Includes form field validation and error handling to ensure correct data entry.
 */
const ProductSpecificationForm = ({ editIndex = null, onEditDone }: Props) => {
  const {
    control,
    watch,
    resetField,
    setValue,
    trigger,
    getValues,
    formState,
  } = useFormContext<ProductFormValuesType>();
  const { errors } = formState;
  const [showSpecificationForm, setShowSpecificationForm] = useState(false);
  const originalSpecRef = useRef<SpecificationItemFormValuesType | null>(null);

  const { fields, prepend, update } = useFieldArray({
    control,
    name: "specification",
  });

  const index = editIndex ?? 0;

  useEffect(() => {
    if (editIndex !== null && fields[editIndex]) {
      originalSpecRef.current = { ...getValues(`specification.${editIndex}`) };
      const list = [...originalSpecRef.current.list]; // clone the array
      if (list.length < 30) {
        list.unshift({ label: "", value: "" });
      }
      setValue(`specification[${index}]`, { ...originalSpecRef.current, list });
      setShowSpecificationForm(true);
    }
  }, [editIndex]);

  /**
   * Synchronizes form values and validates the specifications form on button click.
   * @example
   * sync(event)
   * No return value, but updates the form state based on validation.
   * @param {React.MouseEvent<HTMLButtonElement>} e - Mouse event triggered by clicking the button.
   * @returns {void} This function does not return a value.
   * @description
   *   - Prevents the default button click behavior to avoid form submission.
   *   - Filters out empty items from the specifications list if there is more than one item.
   *   - Sets the visibility of the specifications form based on validation results.
   *   - Restores the original list if the form validation fails.
   */
  const handleAddSpecification = async (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.preventDefault();
    const key = `specification.${index}.list` as const;
    const existingList: SpecificationItemFormValuesType["list"] =
      getValues(key) || [];

    const filteredList =
      existingList.length > 1
        ? existingList.filter(
            (item: SpecificationItemFormValuesType) => item.label || item.value,
          )
        : existingList;
    setValue(key, filteredList);
    const isValid = await trigger("specification");

    if (isValid) {
      setShowSpecificationForm(false);
      onEditDone?.();
    } else {
      setValue(key, existingList);
    }
  };

  /**
   * Manages the specification form based on edit status and current specifications.
   * @example
   * updateSpecificationForm(editIndex, originalSpecRef)
   * // Updates existing specification if editIndex has a valid value.
   * @param {number|null} editIndex - The index of the specification being edited or null if not in edit mode.
   * @param {Object} originalSpecRef - A reference to the original specification data.
   * @returns {void} This function does not return a value.
   * @description
   *   - If editIndex is not null, it updates the current specification using the provided index and reference.
   *   - Calls `setShowSpecificationForm` to hide the specification form after processing.
   *   - Invokes `onEditDone` callback function after completing the editing or resetting process.
   */
  const handleCancel = () => {
    if (editIndex !== null && originalSpecRef.current) {
      update(editIndex, originalSpecRef.current);
    } else {
      const existingSpecifications = getValues("specification");
      if (existingSpecifications.length > 1)
        setValue("specification", existingSpecifications.slice(1));
      else resetField("specification");
    }
    setShowSpecificationForm(false);
    onEditDone();
  };

  const handleAddNew = () => {
    prepend({ label: "", image: undefined, list: [{ label: "", value: "" }] });
    setShowSpecificationForm(true);
  };

  const handleRemoveImage = (index: number) => {
    setValue(`specification.${index}.image`, undefined, {
      shouldValidate: true,
    });
  };

  return (
    <div>
      <AlertDialog
        open={showSpecificationForm}
        onOpenChange={setShowSpecificationForm}
      >
        <AlertDialogTrigger asChild>
          <Button
            type="button"
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-4"
            onClick={handleAddNew}
            disabled={fields.length >= 8}
          >
            Add
          </Button>
        </AlertDialogTrigger>

        <AlertDialogTitle />
        <AlertDialogContent className="rounded-xl p-6 min-w-[1076px]">
          <div
            className="absolute -top-3 -right-3 flex cursor-pointer items-center justify-center size-20"
            onClick={handleCancel}
          >
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </div>
          <div className="p-6 w-full max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">
              {editIndex !== null ? "Edit Specification" : "Add Specification"}
            </h2>
            {[fields[index]].map((field) => (
              <div
                key={`${field?.id}-${index}`}
                className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10"
              >
                {/* Left section */}
                <div className="md:col-span-2 space-y-4">
                  <div className="space-y-2 pr-[15px]">
                    <label className="font-medium text-sm">
                      Specification Name
                      <span className="text-admin-primary">*</span>
                    </label>
                    <InputField
                      placeholder="Enter Specification Name"
                      name={`specification.${index}.label`}
                      fieldCss={`border border-gray-300 ${
                        errors?.specification?.[index]?.label
                          ? "focus-visible:ring-ring border-red-500"
                          : ""
                      }`}
                    />
                    {errors?.specification?.[index]?.label && (
                      <p className="text-sm text-red-500">
                        {errors.specification[index].label.message}
                      </p>
                    )}
                  </div>
                  <NestedList index={index} trigger={trigger} />
                </div>

                {/* Image Upload */}
                <div className="flex flex-col justify-start ml-auto">
                  <label className="block font-medium mb-1 w-full">
                    Image<span className="text-red-500">*</span>
                  </label>
                  {watch(`specification[${index}].image`) ? (
                    <div
                      key="image"
                      className="border border-gray-300 rounded relative"
                    >
                      <button
                        type="button"
                        className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow"
                        onClick={() => handleRemoveImage(index)}
                      >
                        <X size={16} className="text-red-600" />
                      </button>
                      <div className="size-[200px] object-cover flex items-center justify-center">
                        <img
                          src={
                            (typeof getValues(
                              `specification.${index}.image`,
                            ) === "string"
                              ? getValues(`specification.${index}.image`)
                              : URL.createObjectURL(
                                  getValues(
                                    `specification.${index}.image`,
                                  ) as Blob,
                                )) as string
                          }
                          alt="Preview"
                          className="size-full object-cover"
                        />
                      </div>
                    </div>
                  ) : (
                    <ImageUploader
                      name={`specification[${index}].image`}
                      maxSizeInMB={5}
                    >
                      {(handleAddImage) => (
                        <div
                          className={cn(
                            "border border-black p-4 rounded-xl hover:bg-gray-100 hover:shadow transition cursor-pointer flex items-center justify-center",
                            errors?.specification?.[index]?.image
                              ? "border-red-600"
                              : "",
                          )}
                          style={{ width: "200px", height: "200px" }}
                          onClick={handleAddImage}
                        >
                          <Upload />
                        </div>
                      )}
                    </ImageUploader>
                  )}
                  {errors?.specification?.[index]?.image && (
                    <p className="text-sm text-red-500">
                      {errors.specification[index].image.message}
                    </p>
                  )}
                </div>
              </div>
            ))}
            <AlertDialogFooter>
              <AlertDialogCancel onClick={handleCancel}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleAddSpecification}>
                {editIndex !== null ? "Update" : "Add"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

type NestedListProps = {
  index: number;
  trigger: (
    name?: string,
    options?: Partial<{ shouldFocus: boolean }>,
  ) => Promise<boolean>;
};

/**
 * Displays and manages a nested list within a product form.
 * @example
 * NestedListProps({ index: 1, trigger })
 * <div>...</div>
 * @param {object} index - The index representing the position of the specification within the form.
 * @param {function} trigger - Async function to validate the form fields before adding.
 * @returns {JSX.Element} JSX representing the nested list structure of input fields.
 * @description
 *   - Utilizes `useFieldArray` from react-hook-form to manage dynamic list fields.
 *   - Limits the number of key-value pairs to a maximum of 30.
 *   - Displays error messages next to each field if validation fails.
 *   - Provides controls to add or remove list items dynamically.
 */
const NestedList = ({ index, trigger }: NestedListProps) => {
  const {
    control,
    formState: { errors },
  } = useFormContext<ProductFormValuesType>();

  const { fields, prepend, remove } = useFieldArray({
    control,
    name: `specification.${index}.list`,
  });

  const handleAddKeyValue = async () => {
    if (fields.length < 30) {
      const isKeyValueAdded = await trigger(`specification[${index}].list`);
      if (isKeyValueAdded) prepend({ label: "", value: "" });
    }
  };

  return (
    <div className="max-h-[300px] md:overflow-auto pr-[15px] space-y-4">
      {fields.map((item, itemIndex) => (
        <div
          key={item.id}
          className="flex gap-2 bg-[#F1EDEE] pt-[16px] pb-[8px] px-[16px] rounded-xl"
        >
          <div className="space-y-2 w-[50%]">
            <InputField
              placeholder="Enter Key"
              name={`specification.${index}.list.${itemIndex}.label`}
              fieldCss={`border border-gray-300 ${
                errors?.specification?.[index]?.list?.[itemIndex]?.label
                  ? "focus-visible:ring-ring border-red-500"
                  : ""
              }`}
              disabled={Boolean(itemIndex)}
            />
            <p className="text-sm text-red-500">
              {errors.specification?.[index]?.list?.[itemIndex]?.label?.message}
            </p>
          </div>
          <div className="space-y-2 w-[50%]">
            <InputField
              placeholder="Enter Value"
              name={`specification.${index}.list.${itemIndex}.value`}
              fieldCss={`border border-gray-300 ${
                errors?.specification?.[index]?.list?.[itemIndex]?.value
                  ? "focus-visible:ring-ring border-red-500"
                  : ""
              }`}
              disabled={Boolean(itemIndex)}
            />
            <p className="text-sm text-red-500">
              {errors.specification?.[index]?.list?.[itemIndex]?.value?.message}
            </p>
          </div>

          {itemIndex === 0 ? (
            <Plus
              className="h-12 rounded-md cursor-pointer"
              onClick={handleAddKeyValue}
            />
          ) : (
            <Trash2
              onClick={() => remove(itemIndex)}
              className="cursor-pointer h-12  text-red-500"
            />
          )}
        </div>
      ))}
      {errors?.specification?.[index]?.list?.message && (
        <p className="text-sm text-red-500">
          {errors.specification[index].list.message}
        </p>
      )}
    </div>
  );
};

export default ProductSpecificationForm;
