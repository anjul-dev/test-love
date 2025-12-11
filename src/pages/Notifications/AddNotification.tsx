import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/shared/hooks/useToast";
import { NotificationSchema } from "@/shared/lib/formSchemas/notification";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AddNotificationMutationConfig } from "@/shared/services/mutations/notification";
import { ROUTES } from "@/shared/lib/routesConstants";
import InputField from "@/containers/fields/InputField";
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
import { showErrorToast } from "@/shared/lib/showToast";
import { cn } from "@/shared/lib/helperFunctions";
import {
  employeeTypeNumberToName,
  notificationUserTypesLabelAndValues,
  notificationUserTypesNumberToName,
} from "@/shared/lib/constants";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { RegionType } from "@/types/dealer";
import { RegionsQueryConfig } from "@/shared/services/queries/dealer";
import { getUserDesignation, getUserType } from "@/shared/lib/auth";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/UI/Popover";
import { ChevronDown } from "lucide-react";

const allowedNotificationUserTypes = {
  [notificationUserTypesNumberToName[5]]: [
    notificationUserTypesNumberToName[1],
    notificationUserTypesNumberToName[2],
    notificationUserTypesNumberToName[3],
    notificationUserTypesNumberToName[7],
    notificationUserTypesNumberToName[6],
    notificationUserTypesNumberToName[8],
    notificationUserTypesNumberToName[9],
  ],
  [notificationUserTypesNumberToName[6]]: [
    notificationUserTypesNumberToName[3],
    notificationUserTypesNumberToName[2],
    notificationUserTypesNumberToName[8],
    notificationUserTypesNumberToName[9],
  ],
  [notificationUserTypesNumberToName[7]]: [
    notificationUserTypesNumberToName[3],
    notificationUserTypesNumberToName[2],
    notificationUserTypesNumberToName[6],
    notificationUserTypesNumberToName[8],
    notificationUserTypesNumberToName[9],
  ],
  [notificationUserTypesNumberToName[8]]: [
    notificationUserTypesNumberToName[3],
    notificationUserTypesNumberToName[2],
  ],
  [notificationUserTypesNumberToName[9]]: [
    notificationUserTypesNumberToName[3],
    notificationUserTypesNumberToName[2],
  ],
};

const AddNotification = () => {
  const { toast } = useToast();
  const userType = getUserType();
  const userDesignation = getUserDesignation();
  const [isCheckBoxSelected, setIsCheckBoxSelected] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const [areaOpen, setAreaOpen] = useState(false);
  const methods = useForm<NotificationFormValuesType>({
    mode: "onChange",
    resolver: zodResolver(NotificationSchema),
    defaultValues: {
      region: [],
      area: [],
      userType: [],
    },
  });
  const { error, data: regions } = useQuery<RegionType[]>(RegionsQueryConfig);
  const { mutateAsync, isPending } = useMutation(AddNotificationMutationConfig);

const shouldHideRegionArea = useMemo(() => {
  const selected = methods.watch("userType") || [];
  if (selected.length === 0) return false;

  // Assuming Head Office = 1, Customer = 2 (or 5 in your constants — adjust as needed)
  const hasHeadOfficeOrCustomer = selected.some((t: number) => t === 1 || t === 2 || t === 5);
  const onlyHeadOfficeOrCustomer = selected.every((t: number) => t === 1 || t === 5);

  // Hide both if ONLY those are selected
  return onlyHeadOfficeOrCustomer;
}, [methods.watch("userType")]);

// Hide only Area if ONLY Region Manager is selected
const shouldHideArea = useMemo(() => {
  const selected = methods.watch("userType") || [];
  if (selected.length === 0) return false;

  // Assuming Region Manager = 7
  const isOnlyRegionManager =  selected.includes(7);

  return isOnlyRegionManager;
}, [methods.watch("userType")]);

const hasOtherCheckBoxOtherThanHOCustomerRM = useMemo(() => {
  const selected = methods.watch("userType") || [];
  if (selected.length === 0) return false;

  // true if there is ANY value not 1, 5, or 7
  return selected.some((t: number) => t !== 1 && t !== 5 && t !== 7);
}, [methods.watch("userType")]);

  // Get available areas based on selected regions
  const availableAreas = useMemo(() => {
    const selectedRegions = methods.watch("region") || [];
    if (selectedRegions.length === 0) {
      return [];
    }
    // Get all unique areas from selected regions
    return (
      regions
        ?.filter((region) => selectedRegions.includes(region.name))
        .flatMap((region) => region.areaOffice || []) || []
    );
  }, [methods.watch("region"), regions]);

  const onSubmit = async (data: NotificationFormValuesType) => {
    try {
      const submitData = { ...data };
      const showRegion = !shouldHideRegionArea && isCheckBoxSelected;
    const showArea =
      (!shouldHideArea || hasOtherCheckBoxOtherThanHOCustomerRM) &&
      showRegion;

    let hasError = false;

    if (showRegion && (!data.region || data.region.length === 0)) {
      methods.setError("region", {
        type: "manual",
        message: "Region is required",
      });
      hasError = true;
    }

    if (showArea && (!data.area || data.area.length === 0)) {
      methods.setError("area", {
        type: "manual",
        message: "Area is required",
      });
      hasError = true;
    }

    if (hasError) return;
      // If region/area should be hidden, set them to all actual values
      if (shouldHideRegionArea) {
        submitData.region = [];
        submitData.area = [];
      }
      if(shouldHideArea && !hasOtherCheckBoxOtherThanHOCustomerRM) {
        submitData.area = []
      }
      // No need to transform "all" since we're now using actual values

      const res = await mutateAsync(submitData);
      toast({ title: res?.message });
      redirect(`${ROUTES.NOTIFICATIONS_MANAGEMENT}${location.search}`);
    } catch (err) {
      showErrorToast(err);
    }
  };

  const updateUserTypeSelection = (name: "userType", value: number) => {
    setIsCheckBoxSelected(true);
    const currentValues = methods.getValues(name) || [];

    const updatedData = currentValues?.includes(value)
      ? currentValues.filter((type: number) => type !== value)
      : [...currentValues, value];
    methods.setValue(name, updatedData, { shouldValidate: true });
  };

const handleRegionToggle = (regionName: string) => {
  const currentRegions = methods.watch("region") || [];
  const allRegionNames = regions?.map((r) => r.name) || [];
  let updatedRegions: string[] = [];

  if (regionName === "all") {
    const allSelected =
      allRegionNames.length > 0 &&
      currentRegions.length === allRegionNames.length &&
      allRegionNames.every((name) => currentRegions.includes(name));

    // Toggle all on or off
    updatedRegions = allSelected ? [] : allRegionNames;
  } else {
    // Toggle a single region
    if (currentRegions.includes(regionName)) {
      updatedRegions = currentRegions.filter((r) => r !== regionName);
    } else {
      updatedRegions = [...currentRegions, regionName];
    }

    // If all individual regions are now selected, mark as "all"
    const allNowSelected =
      allRegionNames.length > 0 &&
      updatedRegions.length === allRegionNames.length &&
      allRegionNames.every((name) => updatedRegions.includes(name));

    if (allNowSelected) {
      updatedRegions = allRegionNames;
    }
  }

  methods.setValue("region", updatedRegions, { shouldValidate: true });
  // Reset areas when regions change
  methods.setValue("area", [], { shouldValidate: false });
};


  const handleAreaToggle = (areaName: string) => {
    const currentAreas = methods.watch("area") || [];
    let updatedAreas: string[];

    if (areaName === "all") {
      // Toggle all - if "all" is conceptually selected, select all actual areas, otherwise clear
      const allAreaNames = availableAreas.map((a) => a.name);
      const allSelected = allAreaNames.every((name) =>
        currentAreas.includes(name),
      );
      if (allSelected) {
        updatedAreas = [];
      } else {
        // Select all actual area names
        updatedAreas = allAreaNames;
      }
    } else {
      if (currentAreas.includes(areaName)) {
        updatedAreas = currentAreas.filter((a: string) => a !== areaName);
      } else {
        updatedAreas = [...currentAreas, areaName];
        // Check if all areas are now selected
        const allAreaNames = availableAreas.map((a) => a.name);
        if (
          updatedAreas.length === allAreaNames.length &&
          allAreaNames.every((name) => updatedAreas.includes(name))
        ) {
          // All areas selected, keep them all checked
        }
      }
    }

    methods.setValue("area", updatedAreas, { shouldValidate: true });
  };

  const getRegionDisplayValue = () => {
    const selected = methods.watch("region") || [];
    const allRegionNames = regions?.map((r) => r.name) || [];
    if (selected.length === 0) return "Select Region(s)";
    // Check if all regions are selected
    const allSelected =
      allRegionNames.length > 0 &&
      selected.length === allRegionNames.length &&
      allRegionNames.every((name) => selected.includes(name));
    if (allSelected) return "All Regions";
    if (selected.length === 1) return selected[0];
    return `${selected.length} regions selected`;
  };

  const getAreaDisplayValue = () => {
    const selected = methods.watch("area") || [];
    const allAreaNames = availableAreas.map((a) => a.name);
    if (selected.length === 0) return "Select Area(s)";
    // Check if all areas are selected
    const allSelected =
      allAreaNames.length > 0 &&
      selected.length === allAreaNames.length &&
      allAreaNames.every((name) => selected.includes(name));
    if (allSelected) return "All Areas";
    if (selected.length === 1) return selected[0];
    return `${selected.length} areas selected`;
  };

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  // Clear region and area when they should be hidden
  useEffect(() => {
    if (shouldHideRegionArea) {
      // Set all regions and areas when hidden
      const allRegionNames = regions?.map((r) => r.name) || [];
      const allAreaNames =
        regions?.flatMap((r) => r.areaOffice || []).map((a) => a.name) || [];
      methods.setValue("region", allRegionNames, { shouldValidate: false });
      methods.setValue("area", allAreaNames, { shouldValidate: false });
    } else {
      // Reset if previously hidden
      const currentRegion = methods.getValues("region");
      const allRegionNames = regions?.map((r) => r.name) || [];
      const allAreSame =
        currentRegion?.length === allRegionNames.length &&
        allRegionNames.every((name) => currentRegion.includes(name));
      if (allAreSame && allRegionNames.length > 0) {
        methods.setValue("region", [], { shouldValidate: false });
        methods.setValue("area", [], { shouldValidate: false });
      }
    }
  }, [shouldHideRegionArea, regions]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.NOTIFICATIONS_MANAGEMENT}${location.search}`}>
                Notification Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Add Notification
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="bg-white p-6 rounded-md shadow-sm space-y-8">
            <h2 className="text-lg font-semibold mb-6">Add Notification</h2>
            <div className="space-y-2">
              <label htmlFor="userType" className="block text-sm font-medium">
                User Type <span className="text-admin-primary">*</span>
              </label>
              <div className="flex gap-6 flex-wrap">
                {notificationUserTypesLabelAndValues.map(({ label, value }) =>
                  (userType && userType === employeeTypeNumberToName[1]) ||
                  (userDesignation &&
                    allowedNotificationUserTypes[userDesignation]?.includes(
                      label,
                    )) ? (
                    <label
                      key={`user type ${value}`}
                      className="flex items-center select-none cursor-pointer gap-2"
                    >
                      <Checkbox
                        checked={methods
                          .watch("userType")
                          ?.includes(Number(value))}
                        onCheckedChange={() =>
                          updateUserTypeSelection("userType", Number(value))
                        }
                      />
                      {label}
                    </label>
                  ) : null,
                )}
              </div>
              {methods.formState.errors?.userType && (
                <p className="text-sm text-red-500">
                  {methods.formState.errors.userType.message}
                </p>
              )}
            </div>
             <div className="space-y-2 w-[50%]">
                <label htmlFor="title" className="font-medium text-sm">
                  Subject <span className="text-admin-primary">*</span>
                </label>
                <InputField
                  placeholder="Enter Subject"
                  name="subject"
                  fieldCss="border border-gray-300"
                />
                {methods.formState.errors?.subject && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.subject.message}
                  </p>
                )}
              </div>
                          <div className="space-y-2 w-[50%]">
              <label
                htmlFor="description"
                className="block text-sm font-medium"
              >
                Description <span className="text-admin-primary">*</span>
              </label>
              <InputField
                placeholder="Enter Description"
                name="description"
                type="textarea"
                fieldCss="border border-gray-300"
              />
              {methods.formState.errors?.description && (
                <p className="text-sm text-red-500">
                  {methods.formState.errors.description.message}
                </p>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             
              {!shouldHideRegionArea && isCheckBoxSelected && (
                <>
                  <div className="space-y-2">
                    <label htmlFor="region" className="font-medium text-sm">
                      Region <span className="text-admin-primary">*</span>
                    </label>
                    <Popover open={regionOpen} onOpenChange={setRegionOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          role="combobox"
                        className={cn(
    "w-full justify-between bg-white border border-gray-300 hover:bg-white font-normal text-gray-700", // 👈 added
    methods.formState.errors?.area && "border-red-500"
  )}
                        >
                          <span className="truncate">
                            {getRegionDisplayValue()}
                          </span>
                          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" align="start">
                    <div className="max-h-64 overflow-y-auto p-1">
  <div
    className="flex items-center gap-2 px-2 py-2 hover:bg-gray-100 cursor-pointer rounded select-none"
    onClick={(e) => {
      e.stopPropagation();
      handleRegionToggle("all");
    }}
  >
    <Checkbox
      checked={(() => {
        const selected = methods.watch("region") || [];
        const allRegionNames = regions?.map((r) => r.name) || [];
        return (
          allRegionNames.length > 0 &&
          selected.length === allRegionNames.length &&
          allRegionNames.every((name) => selected.includes(name))
        );
      })()}
      onCheckedChange={() => handleRegionToggle("all")}
      onClick={(e) => e.stopPropagation()}
    />
    <span className="text-sm">All Regions</span>
  </div>

  <div className="border-t my-1" />

  {regions?.map(({ name }, index) => {
    const isChecked = methods.watch("region")?.includes(name);

    const handleToggle = (e: React.MouseEvent | React.ChangeEvent) => {
      e.stopPropagation();
      handleRegionToggle(name);
    };

    return (
      <div
        key={`${index}-${name}`}
        className="flex items-center gap-2 px-2 py-2 hover:bg-gray-100 cursor-pointer rounded select-none"
        onClick={handleToggle}
      >
        <Checkbox
          checked={isChecked}
          onCheckedChange={() => handleRegionToggle(name)}
          onClick={(e) => e.stopPropagation()}
        />
        <span className="text-sm">{name}</span>
      </div>
    );
  })}
</div>

                      </PopoverContent>
                    </Popover>
                    {methods.formState.errors?.region && (
                      <p className="text-sm text-red-500">
                        {methods.formState.errors.region.message}
                      </p>
                    )}
                  </div>
                 {(!shouldHideArea || hasOtherCheckBoxOtherThanHOCustomerRM) &&  <div className="space-y-2">
                    <label htmlFor="area" className="font-medium text-sm">
                      Area <span className="text-admin-primary">*</span>
                    </label>
                    <Popover open={areaOpen} onOpenChange={setAreaOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          role="combobox"
                          disabled={
                            !methods.watch("region") ||
                            methods.watch("region")?.length === 0
                          }
                            className={cn(
    "w-full justify-between bg-white border border-gray-300 hover:bg-white font-normal text-gray-700", // 👈 added
    methods.formState.errors?.area && "border-red-500"
  )}
                        >
                          <span className="truncate">
                            {getAreaDisplayValue()}
                          </span>
                          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" align="start">
                      <div className="max-h-64 overflow-y-auto p-1">
  {availableAreas.length > 0 && (
    <>
      <div
        className="flex items-center gap-2 px-2 py-2 hover:bg-gray-100 cursor-pointer rounded select-none"
        onClick={(e) => {
          e.stopPropagation();
          handleAreaToggle("all");
        }}
      >
        <Checkbox
          checked={(() => {
            const selected = methods.watch("area") || [];
            const allAreaNames = availableAreas.map((a) => a.name);
            return (
              allAreaNames.length > 0 &&
              selected.length === allAreaNames.length &&
              allAreaNames.every((name) => selected.includes(name))
            );
          })()}
          onCheckedChange={() => handleAreaToggle("all")}
          onClick={(e) => e.stopPropagation()}
        />
        <span className="text-sm">All Areas</span>
      </div>
      <div className="border-t my-1" />
    </>
  )}

  {availableAreas.map(({ name }) => {
    const isChecked = methods.watch("area")?.includes(name);

    const handleToggle = (e: React.MouseEvent | React.ChangeEvent) => {
      e.stopPropagation();
      handleAreaToggle(name);
    };

    return (
      <div
        key={name}
        className="flex items-center gap-2 px-2 py-2 hover:bg-gray-100 cursor-pointer rounded select-none"
        onClick={handleToggle}
      >
        <Checkbox
          checked={isChecked}
          onCheckedChange={() => handleAreaToggle(name)}
          onClick={(e) => e.stopPropagation()}
        />
        <span className="text-sm">{name}</span>
      </div>
    );
  })}
</div>

                      </PopoverContent>
                    </Popover>
                    {methods.formState.errors?.area && (
                      <p className="text-sm text-red-500">
                        {methods.formState.errors.area.message}
                      </p>
                    )}
                  </div>}
                </>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-3 p-6 bg-white rounded-md shadow-sm my-[20px]">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="border-admin-btnBorder text-[#4A4545] hover:text-red-600"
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
                        `${ROUTES.NOTIFICATIONS_MANAGEMENT}${location.search}`,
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
              disabled={isPending}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-4"
            >
              Send
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
};

export default AddNotification;
