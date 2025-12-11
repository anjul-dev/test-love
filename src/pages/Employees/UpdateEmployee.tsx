import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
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
import { UpdateEmployeeMutationConfig } from "@/shared/services/mutations/employee";
import { RegionsQueryConfig } from "@/shared/services/queries/dealer";
import { cn } from "@/shared/lib/helperFunctions";
import {
  DesignationsQueryConfig,
  EmployeeDetailsQueryConfig,
} from "@/shared/services/queries/employee";
import { X } from "lucide-react";
import {
  AreaManagerListQueryConfig,
  RegionalManagerListQueryConfig,
} from "@/shared/services/queries/common";
import { desiredOrder, fieldLabels, getManagerObjById } from "./AddEmployee";
import { z } from "zod";

const UpdateEmployee = () => {
  const uploadSingleFile = useSingleFileUpload();
  const { toast } = useToast();
  const { id } = useParams<{ id: string }>();
  const [selectedDesignationFields, setSelectedDesignationFields] =
    useState<string[]>();
  const [dynamicSchema, setDynamicSchema] = useState(EmployeeSchema);
  const methods = useForm<EmployeeFormValuesType>({
    reValidateMode: "onChange",
    resolver: zodResolver(dynamicSchema),
  });

  const { mutateAsync } = useMutation(UpdateEmployeeMutationConfig);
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
  const { error: employeeDetailsError, data: employeeDetails } = useQuery(
    EmployeeDetailsQueryConfig(id),
  );
  const [submittingForm, setSubmittingForm] = useState(false);

  /**
   * Processes and updates the employee data form, and redirects on success.
   * @example
   * sync(data)
   * Redirects to employee management page after successful update.
   * @param {EmployeeFormValues} data - An object representing the employee's form values, including profile image, mobile number, and various manager attributes.
   * @returns {void} No return value.
   * @description
   *   - Converts email to lowercase and mobile number to string format.
   *   - Uploads the profile image if it's a File instance.
   *   - Retrieves manager objects using provided ids.
   *   - Displays a success message using toast notification.
   */
  const onSubmit = async (data: EmployeeFormValuesType) => {
    try {
      setSubmittingForm(true);
      const updatedData = { ...data };

      if (updatedData.profileImage instanceof File)
        updatedData.profileImage = await uploadSingleFile(
          updatedData.profileImage,
        );
      updatedData.email = updatedData.email.toLowerCase();
      updatedData.mobileNumber = updatedData.mobileNumber?.toString();
      updatedData.region = data.region || "";
      updatedData.areaOffice = data.areaOffice || "";
      updatedData.regionalManager = getManagerObjById(
        regionalManagers,
        data.regionalManager,
      );
      updatedData.areaManager = getManagerObjById(
        areaManagers,
        data.areaManager,
      );
      updatedData.employeeId = id;
      const res = await mutateAsync(updatedData);
      toast({ title: res?.message });
      redirect(`${ROUTES.EMPLOYEES_MANAGEMENT}${location.search}`);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setSubmittingForm(false);
    }
  };

  const handleRemoveImage = () => {
    methods.setValue("profileImage", "", { shouldValidate: true });
  };

  /**
   * Dynamically updates an employee form schema based on selected designation fields.
   * @example
   * updateEmployeeFormSchema(["field1", "field2"])
   * No return value; only side effects (updates form schema and cleans up values).
   * @param {string[]} selectedDesignationFields - An array of field names indicating which dynamic fields to include in the schema.
   * @returns {void} No return value.
   * @description
   *   - The function integrates dynamically created fields into the existing `EmployeeSchema`.
   *   - Cleans up the form values by filtering out fields that do not exist in the updated schema.
   *   - Uses methods provided by form utilities to get current form values and reset them after updating the schema.
   */
  const updateEmployeeFormSchema = () => {
    let updatedEmployeeFormSchema = EmployeeSchema;
    if (!selectedDesignationFields) return;

    if (selectedDesignationFields?.length) {
      // Build additional fields dynamically
      const dynamicFields: Record<string, z.ZodTypeAny> = {};

      selectedDesignationFields.forEach((key: string) => {
        dynamicFields[key] = z.string({
          required_error: `${fieldLabels[key]} is required`,
        });
      });

      // Merge base schema with dynamic fields
      const extendedSchema = EmployeeSchema.extend(dynamicFields);
      updatedEmployeeFormSchema = extendedSchema as typeof EmployeeSchema;
    }
    setDynamicSchema(updatedEmployeeFormSchema);

    // Clean up redundant dynamic fields which are not in current form schema
    const currentValues = methods.getValues();
    const schemaFields = Object.keys(updatedEmployeeFormSchema.shape);

    const cleanedValues = Object.fromEntries(
      Object.entries(currentValues).filter(([key]) =>
        schemaFields.includes(key),
      ),
    );
    methods.reset(cleanedValues);
  };

  const updateDesignationFields = (selectedDesignation: string) => {
    const designationRequiredFields =
      designations?.find(
        (designation) => designation.name === selectedDesignation,
      )?.key || [];
    const sortedFields = designationRequiredFields.sort(
      (a, b) => desiredOrder.indexOf(a) - desiredOrder.indexOf(b),
    );
    setSelectedDesignationFields(sortedFields);
  };

  const handleDesignationChange = (selectedDesignation: string) => {
    if (!selectedDesignation) return;
    methods.setValue("designation", selectedDesignation, {
      shouldValidate: true,
    });
    updateDesignationFields(selectedDesignation);
    desiredOrder.map((key: string) =>
      methods.setValue(key, undefined, { shouldValidate: false }),
    );
  };

  const handleRegionChange = (region: string) => {
    if (!region) return;
    selectedDesignationFields?.map((key: string) =>
      methods.setValue(key, undefined, { shouldValidate: false }),
    );
    methods.setValue("region", region, { shouldValidate: true });
  };

  const handleAreaOfficeChange = (office: string) => {
    if (!office) return;
    const resetAreaManagerField =
      selectedDesignationFields?.includes("areaManager");
    methods.setValue("areaOffice", office, {
      shouldValidate: true,
    });
    if (resetAreaManagerField) methods.setValue("areaManager", undefined);
  };

  /**
   * Renders different form sections based on the key provided.
   * @example
   * renderSection("region")
   * <div>...</div>
   * @param {string} key - The key representing the form section to render.
   * @returns {JSX.Element} The JSX element corresponding to the form section keyed by the argument.
   * @description
   *   - Uses 'methods.watch' to track the state of form fields, providing dynamic updates in the UI.
   *   - Returns different UI components based on the provided key: "region", "regionalManager", "areaOffice", "areaManager".
   *   - Handles form validation errors, displaying error messages in the UI where necessary.
   *   - Disables selection components if dependent fields are not filled, ensuring logical dependency between selections.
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
                if (!value) return;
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
                if (!value) return;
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
    if (employeeDetails && designations) {
      const regionalManager = employeeDetails.regionalManager?.id;
      const areaManager = employeeDetails.areaManager?.id;
      const updatedEmployeeDetails = {
        ...employeeDetails,
        regionalManager,
        areaManager,
      };
      updateDesignationFields(employeeDetails.designation);
      methods.reset(updatedEmployeeDetails);
    }
  }, [employeeDetails, designations, methods]);

  useEffect(() => {
    [
      error,
      employeeDetailsError,
      regionalManagersError,
      areaManagersError,
      designatonError,
    ].forEach((err) => {
      if (err) showErrorToast(err);
    });
  }, [
    error,
    designatonError,
    regionalManagersError,
    areaManagersError,
    employeeDetailsError,
  ]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                to={{
                  pathname: ROUTES.EMPLOYEES_MANAGEMENT,
                  search: location.search,
                }}
              >
                Employee Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Edit Employee
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="bg-white p-6 rounded-md shadow-sm space-y-8 ">
            <h2 className="text-lg font-semibold mb-6">Edit Employee</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label htmlFor="name" className="font-medium text-sm">
                  Name <span className="text-admin-primary">*</span>
                </label>
                <InputField
                  placeholder="Enter Name"
                  name="name"
                  fieldCss="border border-gray-300"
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
                      "h-12 bg-gray-200 rounded-l-md border px-3 py-2 text-gray-600 md:text-sm flex items-center",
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
                    disabled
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
                <Select
                  onValueChange={handleDesignationChange}
                  value={methods.watch("designation") ?? undefined}
                >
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
              Update
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
};

export default UpdateEmployee;
