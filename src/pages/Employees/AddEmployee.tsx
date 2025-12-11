import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/UI/Select";
import { useToast } from "@/shared/hooks/useToast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ROUTES } from "@/shared/lib/routesConstants";
import InputField from "@/containers/fields/InputField";
import ImageUploader from "@/containers/fields/ImageUploader.tsx";
import { redirect } from "@/shared/lib/navigate";
import { Button } from "@/shared/components/UI/Button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/components/UI/AlertDialog";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import useSingleFileUpload from "@/shared/hooks/useSingleFileUpload";
import { showErrorToast } from "@/shared/lib/showToast";
import { EmployeeSchema } from "@/shared/lib/formSchemas/employee";
import { RegionType } from "@/types/dealer";
import { EmployeeFormValuesType, RoleType } from "@/types/employee";
import { ImageAdd } from "@/shared/lib/images";
import { AddEmployeeMutationConfig } from "@/shared/services/mutations/employee";
import { RegionsQueryConfig } from "@/shared/services/queries/dealer";
import { cn } from "@/shared/lib/helperFunctions";
import { DesignationsQueryConfig } from "@/shared/services/queries/employee";
import { X } from "lucide-react";
import { z } from "zod";
import {
  AreaManagerListQueryConfig,
  RegionalManagerListQueryConfig,
} from "@/shared/services/queries/common";

export const desiredOrder = [
  "region",
  "regionalManager",
  "areaOffice",
  "areaManager",
];

export const fieldLabels = {
  region: "Region",
  regionalManager: "Regional Manager",
  areaOffice: "Area Office",
  areaManager: "Area manager",
} as StringMapType;

export const getManagerObjById = (list: any[] | undefined, id?: string) =>
  id ? { id, name: list?.find((m) => m._id === id)?.name } : {};

const AddEmployee = () => {
  const uploadSingleFile = useSingleFileUpload();
  const { toast } = useToast();
  const [selectedDesignationFields, setSelectedDesignationFields] = useState<
    string[]
  >([]);
  const [dynamicSchema, setDynamicSchema] = useState(EmployeeSchema);
  const methods = useForm<EmployeeFormValuesType>({
    reValidateMode: "onChange",
    resolver: zodResolver(dynamicSchema),
  });
  const { mutateAsync } = useMutation(AddEmployeeMutationConfig);
  const { error, data: regions } = useQuery<RegionType[]>(RegionsQueryConfig);
  const { error: designatonError, data: designations } = useQuery<RoleType[]>(
    DesignationsQueryConfig,
  );
  const { error: regionalManagersError, data: regionalManagers } = useQuery<
    RegionalManagerType[]
  >(RegionalManagerListQueryConfig(methods.getValues("region")));
  const { error: areaManagersError, data: areaManagers } = useQuery<
    AreaManagerType[]
  >(AreaManagerListQueryConfig(methods.getValues("areaOffice")));
  const [submittingForm, setSubmittingForm] = useState(false);

  const handleRemoveImage = () => {
    methods.setValue("profileImage", "", { shouldValidate: true });
  };

  /**
   * Updates and submits employee data after processing.
   * @example
   * sync(employeeData)
   * // Submits the employee data and navigates to the employee management page.
   * @param {EmployeeFormValues} data - Employee data containing all necessary fields.
   * @returns {void} Does not return any value.
   * @description
   *   - Converts the 'profileImage' field to a URL if it's a File object.
   *   - Ensures the email is stored in lowercase format.
   *   - Converts the 'mobileNumber' to a string representation.
   *   - Uses default values for 'region' and 'areaOffice' if not provided.
   */
  const onSubmit = async (data: EmployeeFormValuesType) => {
    try {
      setSubmittingForm(true);

      const updatedData = {
        ...data,
        profileImage:
          data.profileImage instanceof File
            ? await uploadSingleFile(data.profileImage)
            : data.profileImage,
        email: data.email.toLowerCase(),
        mobileNumber: data.mobileNumber?.toString(),
        region: data.region || "",
        areaOffice: data.areaOffice || "",
        regionalManager: getManagerObjById(
          regionalManagers,
          data.regionalManager,
        ),
        areaManager: getManagerObjById(areaManagers, data.areaManager),
      };

      const res = await mutateAsync(updatedData);
      toast({ title: res?.message });
      redirect(`${ROUTES.EMPLOYEES_MANAGEMENT}${location.search}`);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setSubmittingForm(false);
    }
  };

  /**
   * Updates the employee schema based on selected designation fields and handles cleanup of dynamic fields.
   * @example
   * updateEmployeeSchema(selectedDesignationFields)
   * { name: 'John', designation: 'Manager' }
   * @param {Array<string>} selectedDesignationFields - Array of strings representing the names of the designation fields selected for inclusion in the schema.
   * @returns {void} Does not return a value.
   * @description
   *   - Dynamically constructs schema fields based on selected designation fields.
   *   - Integrates dynamic fields with the base EmployeeSchema using schema extension.
   *   - Ensures previously existing dynamic fields in the form are reset to base schema values.
   *   - Uses Zod library for schema validation and error management.
   */
  const updateEmployeeFormSchema = () => {
    let updatedEmployeeSchema = EmployeeSchema;
    if (selectedDesignationFields?.length) {
      // Build additional fields dynamically
      const dynamicFields: Record<string, z.ZodTypeAny> = {};

      selectedDesignationFields.forEach((key: string) => {
        dynamicFields[key] = z.string({
          required_error: `${fieldLabels[key]} is required`,
        });
      });

      // Merge base schema with dynamic fields
      updatedEmployeeSchema = EmployeeSchema.extend(
        dynamicFields,
      ) as typeof EmployeeSchema;
    }
    setDynamicSchema(updatedEmployeeSchema);

    // Clean up old dynamic fields
    const currentValues = methods.getValues();
    const schemaFields = Object.keys(EmployeeSchema.shape);

    const cleanedValues = Object.fromEntries(
      Object.entries(currentValues).filter(([key]) =>
        schemaFields.includes(key),
      ),
    );
    methods.reset(cleanedValues);
  };

  /**
   * Updates the selected designation fields and resets fields based on the desired order.
   * @example
   * updateDesignationFields("Manager")
   * // Updates fields for the "Manager" designation and resets the order.
   * @param {string} selectedDesignation - The designation selected by the user.
   * @returns {void} This function does not return a value.
   * @description
   *   - Utilizes the methods object to set form values for the given designation.
   *   - Finds the required fields for the selected designation and orders them according to a preset desired order.
   *   - Resets additional form fields with undefined values as part of the designation change process.
   */
  const handleDesignationChange = (selectedDesignation: string) => {
    methods.setValue("designation", selectedDesignation, {
      shouldValidate: true,
    });
    const designationRequiredFields =
      designations?.find(
        (designation) => designation.name === selectedDesignation,
      )?.key || [];
    const sortedFields = designationRequiredFields.sort(
      (a, b) => desiredOrder.indexOf(a) - desiredOrder.indexOf(b),
    );
    setSelectedDesignationFields(sortedFields);
    desiredOrder.map((key: string) =>
      methods.setValue(key, undefined, { shouldValidate: false }),
    );
  };
  const handleRegionChange = (region: string) => {
    selectedDesignationFields.map((key: string) =>
      methods.setValue(key, undefined, { shouldValidate: false }),
    );
    methods.setValue("region", region, { shouldValidate: true });
  };

  const handleAreaOfficeChange = (office: string) => {
    const resetAreaManagerField =
      selectedDesignationFields?.includes("areaManager");
    methods.setValue("areaOffice", office, {
      shouldValidate: true,
    });
    if (resetAreaManagerField) methods.setValue("areaManager", undefined);
  };

  /**
   * Renders a selection component based on the provided key (region, regionalManager, areaOffice, or areaManager).
   * @example
   * selectComponent('region')
   * // Renders a dropdown for selecting a region.
   * @param {string} key - Key used to determine which selection component to render: "region", "regionalManager", "areaOffice", or "areaManager".
   * @returns {JSX.Element} A JSX element containing the appropriate selection component.
   * @description
   *   - Validates if required fields are filled and highlights errors in red.
   *   - Disables certain dropdowns if dependencies are not fulfilled (e.g., disables area managers dropdown if no area office is selected).
   *   - Uses a context called 'methods' for form state management and validation.
   */
  const getKeyBasedFields = (key: string) => {
    switch (key) {
      case "region":
        return (
          <div className="space-y-2">
            <label htmlFor="region" className="font-medium text-sm">
              Region <span className="text-admin-primary">*</span>
            </label>
            <Select
              onValueChange={handleRegionChange}
              value={methods.watch("region") || ""}
            >
              <SelectTrigger
                className={cn(
                  "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                  methods.formState.errors?.region && "border border-red-500",
                )}
              >
                <SelectValue placeholder="Select Region" />
              </SelectTrigger>
              <SelectContent>
                {regions?.map(({ name }, index) => (
                  <SelectItem key={`${index}-${name}`} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {methods.formState.errors?.region && (
              <p className="text-sm text-red-500">
                {methods.formState.errors.region.message}
              </p>
            )}
          </div>
        );
      case "regionalManager":
        return (
          <div className="space-y-2">
            <label htmlFor="regionalManager" className="font-medium text-sm">
              Regional Manager <span className="text-admin-primary">*</span>
            </label>
            <Select
              onValueChange={(value) => {
                methods.setValue("regionalManager", value, {
                  shouldValidate: true,
                });
              }}
              value={methods.watch("regionalManager") || ""}
              disabled={!methods.watch("region")}
            >
              <SelectTrigger
                className={cn(
                  "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                  methods.formState.errors?.regionalManager &&
                    "border border-red-500",
                )}
              >
                <SelectValue placeholder="Select Regional Manager" />
              </SelectTrigger>
              <SelectContent>
                {regionalManagers?.length ? (
                  regionalManagers.map(({ name, _id }) => (
                    <SelectItem key={_id} value={_id}>
                      {name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem disabled value="no-data">
                    No regional managers available
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
            {methods.formState.errors?.regionalManager && (
              <p className="text-sm text-red-500">
                {methods.formState.errors.regionalManager.message}
              </p>
            )}
          </div>
        );
      case "areaOffice":
        return (
          <div className="space-y-2">
            <label htmlFor="areaOffice" className="font-medium text-sm">
              Area Office <span className="text-admin-primary">*</span>
            </label>
            <Select
              onValueChange={handleAreaOfficeChange}
              value={methods.watch("areaOffice") || ""}
              disabled={!methods.watch("region")}
            >
              <SelectTrigger
                className={cn(
                  "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                  methods.formState.errors?.areaOffice &&
                    "border border-red-500",
                )}
              >
                <SelectValue placeholder="Select Area Office" />
              </SelectTrigger>
              <SelectContent>
                {regions
                  ?.find(({ name }) => name === methods.getValues("region"))
                  ?.areaOffice?.map(({ name }) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            {methods.formState.errors?.areaOffice && (
              <p className="text-sm text-red-500">
                {methods.formState.errors.areaOffice.message}
              </p>
            )}
          </div>
        );
      case "areaManager":
        return (
          <div className="space-y-2">
            <label htmlFor="areaManager" className="font-medium text-sm">
              Area Manager <span className="text-admin-primary">*</span>
            </label>
            <Select
              onValueChange={(value) => {
                methods.setValue("areaManager", value, {
                  shouldValidate: true,
                });
              }}
              value={methods.watch("areaManager") || ""}
              disabled={!methods.watch("areaOffice")}
            >
              <SelectTrigger
                className={cn(
                  "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                  methods.formState.errors?.areaManager &&
                    "border border-red-500",
                )}
              >
                <SelectValue placeholder="Select Area Manager" />
              </SelectTrigger>
              <SelectContent>
                {areaManagers?.length ? (
                  areaManagers.map(({ name, _id }) => (
                    <SelectItem key={_id} value={_id}>
                      {name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem disabled value="no-data">
                    No area managers available
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
            {methods.formState.errors?.areaManager && (
              <p className="text-sm text-red-500">
                {methods.formState.errors.areaManager.message}
              </p>
            )}
          </div>
        );
    }
  };

  useEffect(() => {
    updateEmployeeFormSchema();
  }, [selectedDesignationFields]);

  useEffect(() => {
    [error, designatonError, regionalManagersError, areaManagersError].forEach(
      (err) => {
        if (err) showErrorToast(err);
      },
    );
  }, [error, designatonError, regionalManagersError, areaManagersError]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.EMPLOYEES_MANAGEMENT}${location.search}`}>
                Employee Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Add Employee
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="bg-white p-6 rounded-md shadow-sm space-y-8 ">
            <h2 className="text-lg font-semibold mb-6">Add Employee</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label htmlFor="name" className="font-medium text-sm">
                  Name <span className="text-admin-primary">*</span>
                </label>
                <InputField
                  placeholder="Enter Name"
                  name="name"
                  fieldCss=" border-gray-300"
                />
                {methods.formState.errors?.name && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="mobileNumber" className="font-medium text-sm">
                  Mob No. <span className="text-admin-primary">*</span>
                </label>
                <div className="flex items-center border-gray-300 rounded-md">
                  <span
                    className={cn(
                      "h-12 bg-gray-100 rounded-l-md border px-3 py-2 text-base md:text-sm flex items-center border-r-0",
                      methods.formState.errors.mobileNumber &&
                        "border-red-500 ",
                    )}
                  >
                    +91
                  </span>
                  <InputField
                    placeholder="Enter Mob No."
                    name="mobileNumber"
                    type="number"
                    fieldCss="border-l-0 rounded-l-none"
                    maxLength={10}
                  />
                </div>

                {methods.formState.errors?.mobileNumber && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.mobileNumber.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="font-medium text-sm">
                  Email <span className="text-admin-primary">*</span>
                </label>
                <InputField
                  placeholder="Enter Email"
                  name="email"
                  fieldCss="border border-gray-300"
                />
                {methods.formState.errors?.email && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.email.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="region" className="font-medium text-sm">
                  Designation <span className="text-admin-primary">*</span>
                </label>
                <Select onValueChange={handleDesignationChange}>
                  <SelectTrigger
                    className={cn(
                      "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                      methods.formState.errors?.designation &&
                        "border border-red-500",
                    )}
                  >
                    <SelectValue placeholder="Select Designation" />
                  </SelectTrigger>
                  <SelectContent>
                    {designations?.map(({ name }, index) => (
                      <SelectItem key={`${index}-${name}`} value={name}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {methods.formState.errors?.designation && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.designation.message}
                  </p>
                )}
              </div>
              {selectedDesignationFields?.map((field: string) => (
                <div key={field}>{getKeyBasedFields(field)}</div>
              ))}
            </div>
            <div className="space-y-2">
              <div className="flex gap-3 mt-2 flex-wrap">
                <div className="flex flex-col items-start gap-2">
                  {methods.watch("profileImage") ? (
                    <div
                      key="image"
                      className="border border-gray-300 rounded relative"
                      style={{ width: "100px", height: "100px" }}
                    >
                      <button
                        type="button"
                        className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow"
                        onClick={handleRemoveImage}
                      >
                        <X size={16} className="text-red-600" />
                      </button>
                      <div className="size-full flex items-center justify-center">
                        <img
                          src={
                            (typeof methods.getValues("profileImage") ===
                            "string"
                              ? methods.getValues("profileImage")
                              : URL.createObjectURL(
                                  methods.getValues("profileImage") as Blob,
                                )) as string
                          }
                          alt="Preview"
                          className="size-full object-cover"
                        />
                      </div>
                    </div>
                  ) : (
                    <ImageUploader name="profileImage" maxSizeInMB={5}>
                      {(handleAddImage) => (
                        <label className=" flex items-center justify-center">
                          <img
                            src={ImageAdd}
                            className="cursor-pointer border rounded p-4 text-red-600"
                            onClick={handleAddImage}
                          />
                          <div className="ml-3">
                            <span className="font-medium">Upload Image</span>
                          </div>
                        </label>
                      )}
                    </ImageUploader>
                  )}
                </div>
              </div>
              <div>
                {methods.formState.errors?.profileImage && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.profileImage.message}
                  </p>
                )}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 p-6  bg-white rounded-md my-[20px]">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="border-red-600 text-red-600 hover:text-red-600"
                >
                  Cancel
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Are you sure you want to exit?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Any changes you've made so far will be lost.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogAction
                    onClick={() =>
                      redirect(
                        `${ROUTES.EMPLOYEES_MANAGEMENT}${location.search}`,
                      )
                    }
                  >
                    Yes
                  </AlertDialogAction>
                  <AlertDialogCancel>No</AlertDialogCancel>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Button
              type="submit"
              disabled={submittingForm}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-4"
            >
              Add
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
};

export default AddEmployee;
