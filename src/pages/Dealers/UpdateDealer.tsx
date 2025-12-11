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
import { ChevronDown, Clock, X } from "lucide-react";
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
import { DealerSchema } from "@/shared/lib/formSchemas/dealer";
import {
  DealerFormValuesType,
  RegionType,
  RegionStateOnlyType,
} from "@/types/dealer";
import {
  hours,
  days,
  notificationUserTypesNumberToName,
} from "@/shared/lib/constants";
import { UpdateDealerMutationConfig } from "@/shared/services/mutations/dealer";
import {
  DealerDetailsQueryConfig,
  RegionsQueryConfig,
  StateQueryConfig,
  TerritoryInchargeQueryConfig,
} from "@/shared/services/queries/dealer";
import { cn } from "@/shared/lib/helperFunctions";
import { ImageAdd } from "@/shared/lib/images";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuTrigger,
} from "@/shared/components/UI/DropdownMenu";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import {
  AreaManagerListQueryConfig,
  RegionalManagerListQueryConfig,
} from "@/shared/services/queries/common";
import { getManagerObjById } from "../Employees/AddEmployee";
import { useLoadingStoreSelector } from "@/store/loader-store";
import useGooglePlacesAutocomplete from "@/shared/hooks/useGooglePlaceAutoComplete";

const UpdateDealer = () => {
  const uploadSingleFile = useSingleFileUpload();
  const { toast } = useToast();
  const { id } = useParams<{ id: string }>();
  const [suggestions, setSuggestions] = useState<SuggestionType[]>([]);
  const [isAddressPreloaded, setIsAddressPreloaded] = useState(true);
  const [isFocused, setIsFocused] = useState(false);

  const { fetchSuggestions, getPlaceDetails } =
    useGooglePlacesAutocomplete(setSuggestions);
  const methods = useForm<DealerFormValuesType>({
    resolver: zodResolver(DealerSchema),
  });
  const { error: dealerDetailsError, data: dealerDetails } = useQuery(
    DealerDetailsQueryConfig(id),
  );
  const { error, data: regions } = useQuery<RegionType[]>(RegionsQueryConfig);
  const { error: regionalManagersError, data: regionalManagers } = useQuery<
    RegionalManagerType[]
  >(RegionalManagerListQueryConfig(methods.getValues("region")));
  const { error: areaManagersError, data: areaManagers } = useQuery<
    AreaManagerType[]
  >(AreaManagerListQueryConfig(methods.getValues("areaOffice")));
  const { error: stateError, data: states } =
    useQuery<RegionStateOnlyType[]>(StateQueryConfig);
  const { error: territoryInchargesError, data: territoryIncharges } = useQuery<
    TerritoryInChargeType[]
  >(TerritoryInchargeQueryConfig(methods.getValues("areaOffice")));

  const { mutateAsync } = useMutation(UpdateDealerMutationConfig);
  const setLoading = useLoadingStoreSelector.use.setLoading();
  const isSubmitting = useLoadingStoreSelector.use.loading();

  /**
   * Synchronize dealer form data with server and update related entities
   * @example
   * sync(dealerFormValues)
   * undefined
   * @param {DealerFormValuesType} data - The dealer form values to be updated.
   * @returns {Promise<void>} Nothing is returned as the function performs actions such as uploading files and updating data.
   * @description
   *   - Converts certain fields to string format for consistency, including email, mobile number, dealer code, and pincode.
   *   - Uploads the profile image file separately if provided as a File instance.
   *   - Maps manager fields to actual manager objects using IDs.
   *   - Displays messages to the user upon success or error via toast notifications.
   */
  const onSubmit = async (data: DealerFormValuesType) => {
    try {
      setLoading(true);
      const updatedData = { ...data };
      if (updatedData.profileImage instanceof File)
        updatedData.profileImage = await uploadSingleFile(
          updatedData.profileImage,
        );
      updatedData.address2 = updatedData.address2 || "";
      updatedData.email = updatedData.email.toLowerCase();
      updatedData.mobileNumber = updatedData.mobileNumber?.toString();
      updatedData.dealerCode = updatedData.dealerCode?.toString() || "";
      updatedData.pincode = updatedData.pincode?.toString();
      updatedData.regionalManager = getManagerObjById(
        regionalManagers,
        data.regionalManager,
      );
      updatedData.areaManager = getManagerObjById(
        areaManagers,
        data.areaManager,
      );
      updatedData.territoryInChargeSales = getManagerObjById(
        getTerritoryInChargeBasedOnType(8),
        data.territoryInChargeSales,
      );
      updatedData.territoryInChargeService = getManagerObjById(
        getTerritoryInChargeBasedOnType(9),
        data.territoryInChargeService,
      );
      updatedData.dealerId = id;
      const res = await mutateAsync(updatedData);
      toast({ title: res?.message });
      redirect(`${ROUTES.DEALERS_MANAGEMENT}${location.search}`);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleServiceDays = (value: string) => {
    const selectedServiceDays = [...(methods.getValues("serviceDays") ?? [])];
    const index = selectedServiceDays.indexOf(value);
    const updatedValues =
      index > -1
        ? selectedServiceDays.filter((v) => v !== value)
        : [...selectedServiceDays, value];
    methods.setValue("serviceDays", updatedValues, { shouldValidate: true });
  };

  const handleRemoveImage = () => {
    methods.setValue("profileImage", "", { shouldValidate: true });
  };

  const allDaysSelected = days.every((day) =>
    methods.getValues("serviceDays")?.includes(day),
  );

  const handleRegionChange = (region: string) => {
    if (!region) return;
    methods.setValue("region", region, { shouldValidate: true });
    methods.setValue("areaOffice", undefined, { shouldValidate: false });
    methods.setValue("regionalManager", undefined);
    methods.setValue("areaManager", undefined);
    methods.setValue("territoryInChargeSales", undefined);
    methods.setValue("territoryInChargeService", undefined);
    methods.setValue("state", undefined, { shouldValidate: false });
  };

  const handleAreaOfficeChange = (office: string) => {
    if (!office) return;
    methods.setValue("areaOffice", office, {
      shouldValidate: true,
    });
    methods.setValue("areaManager", undefined);
    methods.setValue("territoryInChargeSales", undefined);
    methods.setValue("territoryInChargeService", undefined);
  };

  /**
   * Synchronizes formatted address and place details into the corresponding fields
   * @example
   * sync("123 Main St, Springfield", "ChIJd8BlQ2BZwokRAFUEcm_qrcA")
   * No return value
   * @param {string} formattedAddress - The formatted address to set in the `address1` field.
   * @param {string} place_id - The unique identifier for getting place details like city, pincode, latitude and longitude.
   * @returns {void} No return value.
   * @description
   *   - Utilizes `getPlaceDetails` to fetch detailed location information using `place_id`.
   *   - Ensures values are set with validation in methods when applicable.
   *   - Converts latitude and longitude to strings before setting them.
   */
  const handleAddressSelection = async (
    formattedAddress: string,
    place_id: string,
  ) => {
    methods.setValue("address1", formattedAddress);
    const placeDetails = await getPlaceDetails(place_id);
    if (placeDetails) {
      const { city, pincode, latitude, longitude } = placeDetails;
      methods.setValue("city", city, { shouldValidate: true });
      methods.setValue("pincode", pincode, { shouldValidate: true });
      methods.setValue("latitude", latitude.toString(), {
        shouldValidate: true,
      });
      methods.setValue("longitude", longitude.toString(), {
        shouldValidate: true,
      });
    }
  };

  const getTerritoryInChargeBasedOnType = (type: number) =>
    territoryIncharges?.find(
      ({ territory }) => territory === notificationUserTypesNumberToName[type],
    )?.territoryData;

  useEffect(() => {
    if (!isAddressPreloaded) {
      const hasSuggestions = fetchSuggestions(methods.getValues("address1"));
      if (!hasSuggestions && methods.getValues("address1")?.length >= 3) {
        methods.setValue("latitude", undefined, { shouldValidate: true });
        methods.setValue("longitude", undefined, { shouldValidate: true });
      }
    }
    setIsAddressPreloaded(false);
  }, [methods.watch("address1")]);

  useEffect(() => {
    if (dealerDetails) {
      const regionalManager = dealerDetails.regionalManager?.id;
      const areaManager = dealerDetails.areaManager?.id;
      const territoryInChargeSales = dealerDetails.territoryInChargeSales?.id;
      const territoryInChargeService =
        dealerDetails.territoryInChargeService?.id;
      const updatedDealerDetails = {
        ...dealerDetails,
        regionalManager,
        areaManager,
        territoryInChargeSales,
        territoryInChargeService,
      };
      methods.reset(updatedDealerDetails);
      setIsAddressPreloaded(true);
    }
  }, [dealerDetails, methods]);

  useEffect(() => {
    [
      error,
      stateError,
      dealerDetailsError,
      regionalManagersError,
      areaManagersError,
      territoryInchargesError,
    ].forEach((err) => {
      if (err) showErrorToast(err);
    });
  }, [
    error,
    stateError,
    dealerDetailsError,
    regionalManagersError,
    areaManagersError,
    territoryInchargesError,
  ]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.DEALERS_MANAGEMENT}${location.search}`}>
                Dealers Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Edit Dealer
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="bg-white p-6 rounded-md shadow-sm space-y-8 ">
            <h2 className="text-lg font-semibold mb-6">Edit Dealer</h2>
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
                <label htmlFor="dealershipName" className="font-medium text-sm">
                  Dealership Name <span className="text-admin-primary">*</span>
                </label>
                <InputField
                  placeholder="Enter Dealership Name"
                  name="dealershipName"
                  fieldCss="border border-gray-300"
                />
                {methods.formState.errors?.dealershipName && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.dealershipName.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="dealerCode" className="font-medium text-sm">
                  Dealer Code
                </label>
                <InputField
                  placeholder="Enter Dealer Code"
                  name="dealerCode"
                  fieldCss="border border-gray-300"
                  type="number"
                  maxLength={6}
                />
                {methods.formState.errors?.dealerCode && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.dealerCode.message}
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
                  Region <span className="text-admin-primary">*</span>
                </label>
                <Select
                  onValueChange={handleRegionChange}
                  value={methods.watch("region") ?? undefined}
                >
                  <SelectTrigger
                    className={cn(
                      "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                      methods.formState.errors?.region &&
                        "border border-red-500",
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
              <div className="space-y-2">
                <label
                  htmlFor="regionalManager"
                  className="font-medium text-sm"
                >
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
              <div className="space-y-2">
                <label htmlFor="areaOffice" className="font-medium text-sm">
                  Area Office <span className="text-admin-primary">*</span>
                </label>
                <Select
                  onValueChange={handleAreaOfficeChange}
                  value={methods.watch("areaOffice") ?? undefined}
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
              <div className="space-y-2">
                <label
                  htmlFor="territoryInChargeSales"
                  className="font-medium text-sm"
                >
                  Territory In-Charge Sales{" "}
                  <span className="text-admin-primary">*</span>
                </label>
                <Select
                  onValueChange={(value) => {
                    if (!value) return;
                    methods.setValue("territoryInChargeSales", value, {
                      shouldValidate: true,
                    });
                  }}
                  value={methods.watch("territoryInChargeSales") || ""}
                  disabled={!methods.watch("areaOffice")}
                >
                  <SelectTrigger
                    className={cn(
                      "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                      methods.formState.errors?.territoryInChargeSales &&
                        "border border-red-500",
                    )}
                  >
                    <SelectValue placeholder="Select Territory In-Charge Sales" />
                  </SelectTrigger>
                  <SelectContent>
                    {getTerritoryInChargeBasedOnType(8)?.length ? (
                      getTerritoryInChargeBasedOnType(8)?.map(
                        ({ name, _id }) => (
                          <SelectItem key={_id} value={_id}>
                            {name}
                          </SelectItem>
                        ),
                      )
                    ) : (
                      <SelectItem disabled value="no-data">
                        No territory in-charge sales available
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                {methods.formState.errors?.territoryInChargeSales && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.territoryInChargeSales.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="territoryInChargeService"
                  className="font-medium text-sm"
                >
                  Territory In-Charge Services{" "}
                  <span className="text-admin-primary">*</span>
                </label>
                <Select
                  onValueChange={(value) => {
                    if (!value) return;
                    methods.setValue("territoryInChargeService", value, {
                      shouldValidate: true,
                    });
                  }}
                  value={methods.watch("territoryInChargeService") || ""}
                  disabled={!methods.watch("areaOffice")}
                >
                  <SelectTrigger
                    className={cn(
                      "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                      methods.formState.errors?.territoryInChargeService &&
                        "border border-red-500",
                    )}
                  >
                    <SelectValue placeholder="Select Territory In-Charge Services" />
                  </SelectTrigger>
                  <SelectContent>
                    {getTerritoryInChargeBasedOnType(9)?.length ? (
                      getTerritoryInChargeBasedOnType(9)?.map(
                        ({ name, _id }) => (
                          <SelectItem key={_id} value={_id}>
                            {name}
                          </SelectItem>
                        ),
                      )
                    ) : (
                      <SelectItem disabled value="no-data">
                        No territory in-charge services available
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                {methods.formState.errors?.territoryInChargeService && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.territoryInChargeService.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="gstNumber" className="font-medium text-sm">
                  GST Number
                </label>
                <InputField
                  placeholder="Enter GST number"
                  name="gstNumber"
                  fieldCss="border border-gray-300"
                />
                {methods.formState.errors?.gstNumber && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.gstNumber.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="state" className="font-medium text-sm">
                  State <span className="text-admin-primary">*</span>
                </label>
                <Select
                  onValueChange={(value) => {
                    if (!value) return;
                    methods.setValue("state", value, {
                      shouldValidate: true,
                    });
                  }}
                  value={methods.watch("state") ?? undefined}
                >
                  <SelectTrigger
                    className={cn(
                      "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                      methods.formState.errors?.state &&
                        "border border-red-500",
                    )}
                  >
                    <SelectValue placeholder="Select State" />
                  </SelectTrigger>
                  <SelectContent>
                    {(methods.watch("region")
                      ? regions?.find(
                          ({ name }) => name === methods.getValues("region"),
                        )?.states
                      : states
                    )?.map(({ name }: RegionStateOnlyType, index: number) => (
                      <SelectItem key={`${index}-${name}`} value={name}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {methods.formState.errors?.state && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.state.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="address1" className="font-medium text-sm">
                  Address 1 <span className="text-admin-primary">*</span>
                </label>
                <div className="relative">
                  <InputField
                    placeholder="Enter Address 1"
                    name="address1"
                    fieldCss={cn(
                      "border border-gray-300 pr-3",
                      methods.formState.errors.latitude &&
                        "focus-visible:ring-ring border-red-500",
                    )}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                  />
                  {isFocused && methods.getValues("address1")?.length >= 3 && (
                    <ul className="absolute z-10 w-full bg-white border border-gray-300 shadow-md rounded-md mt-1 max-h-60 overflow-auto">
                      {suggestions.length ? (
                        suggestions.map(({ place_id, description }) => (
                          <li
                            key={place_id}
                            className="px-3 py-2 cursor-pointer hover:bg-gray-100 border-b last:border-b-0"
                            onMouseDown={() =>
                              handleAddressSelection(description, place_id)
                            }
                          >
                            {description}
                          </li>
                        ))
                      ) : (
                        <li className="px-3 py-2 text-gray-500">
                          No matching address
                        </li>
                      )}
                    </ul>
                  )}
                </div>
                {(methods.formState.errors?.address1 ||
                  methods.formState.errors?.latitude) && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.address1?.message ||
                      methods.formState.errors.latitude?.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="address2" className="font-medium text-sm">
                  Address 2
                </label>
                <InputField
                  placeholder="Enter Address 2"
                  name="address2"
                  fieldCss="border border-gray-300"
                />
                {methods.formState.errors?.address2 && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.address2.message}
                  </p>
                )}
              </div>{" "}
              <div className="space-y-2">
                <label htmlFor="city" className="font-medium text-sm">
                  City / Village <span className="text-admin-primary">*</span>
                </label>
                <InputField
                  placeholder="Enter City / Village"
                  name="city"
                  fieldCss="border border-gray-300"
                />
                {methods.formState.errors?.city && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.city.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="pincode" className="font-medium text-sm">
                  Pincode <span className="text-admin-primary">*</span>
                </label>
                <InputField
                  placeholder="Enter Pincode"
                  name="pincode"
                  fieldCss="border border-gray-300"
                  type="number"
                  maxLength={6}
                />
                {methods.formState.errors?.pincode && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.pincode.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="serviceHours.from"
                  className="font-medium text-sm"
                >
                  Service Hours
                </label>
                <div className="flex gap-4">
                  <div className="relative w-full">
                    <Select
                      onValueChange={(value) => {
                        if (!value) return;
                        methods.setValue("serviceHours.from", value, {
                          shouldValidate: true,
                        });
                      }}
                      value={methods.watch("serviceHours.from") ?? undefined}
                    >
                      <SelectTrigger
                        className={cn(
                          "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                          methods.formState.errors?.serviceHours?.from &&
                            "border border-red-500",
                        )}
                        iconClassName="hidden"
                      >
                        <SelectValue placeholder="Select From" />
                        <Clock className="absolute right-3 top-1/2 -translate-y-1/2" />
                      </SelectTrigger>
                      <SelectContent>
                        {hours.map((value, index) => (
                          <SelectItem key={`${index}-${value}`} value={value}>
                            {value}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="relative w-full">
                    <Select
                      onValueChange={(value) => {
                        if (!value) return;
                        methods.setValue("serviceHours.to", value, {
                          shouldValidate: true,
                        });
                      }}
                      value={methods.watch("serviceHours.to") ?? undefined}
                    >
                      <SelectTrigger
                        className={cn(
                          "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                          methods.formState.errors?.serviceHours?.to &&
                            "border border-red-500",
                        )}
                        iconClassName="hidden"
                      >
                        <SelectValue placeholder="Select To" />
                        <Clock className="absolute right-3 top-1/2 -translate-y-1/2" />
                      </SelectTrigger>
                      <SelectContent>
                        {hours.map((value, index) => (
                          <SelectItem key={`${index}-${value}`} value={value}>
                            {value}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {methods.formState.errors?.serviceHours?.to && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.serviceHours?.to.message}
                  </p>
                )}
              </div>
              <div className="space-y-2 flex flex-col">
                <label htmlFor="serviceDays" className="font-medium text-sm">
                  Service Days
                </label>

                <div className="relative w-full">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className={cn(
                          "w-full h-12 text-left px-3 py-2 border border-gray-300 rounded bg-white flex items-center justify-between",
                          methods.formState.errors?.serviceDays &&
                            "border border-red-500",
                        )}
                        id="serviceDays"
                      >
                        <span className="text-sm">
                          {methods.getValues("serviceDays")?.length
                            ? methods.getValues("serviceDays")!.join(", ")
                            : "Select Days"}
                        </span>
                        <ChevronDown className="size-4 text-gray-500" />
                      </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuPortal>
                      <DropdownMenuContent
                        className="p-2 rounded-md shadow-lg border border-gray-200 bg-white"
                        style={{
                          width: "var(--radix-dropdown-menu-trigger-width)",
                        }}
                      >
                        <DropdownMenuItem
                          key="All Days"
                          asChild
                          onClick={() => {
                            methods.setValue(
                              "serviceDays",
                              allDaysSelected ? [] : days,
                              { shouldValidate: true },
                            );
                          }}
                        >
                          <div className="flex items-center gap-2 px-2 py-1 cursor-pointer">
                            <Checkbox checked={allDaysSelected} />
                            <span className="text-sm">All Days</span>
                          </div>
                        </DropdownMenuItem>
                        {days.map((day) => (
                          <DropdownMenuItem
                            key={day}
                            asChild
                            onClick={() => toggleServiceDays(day)}
                          >
                            <div className="flex items-center gap-2 px-2 py-1 cursor-pointer">
                              <Checkbox
                                checked={methods
                                  .getValues("serviceDays")
                                  ?.includes(day)}
                              />
                              <span className="text-sm">{day}</span>
                            </div>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenuPortal>
                  </DropdownMenu>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {methods.watch("serviceDays")?.map((day: string) => (
                      <div
                        key={day}
                        className="bg-gray-100 px-2 py-1 rounded-md flex items-center"
                      >
                        <span className="text-sm">{day}</span>
                        <button
                          type="button"
                          onClick={() => toggleServiceDays(day)}
                          className="ml-1 text-gray-500 hover:text-gray-700"
                        >
                          <X size={14} color="#E41D2D" />
                        </button>
                      </div>
                    ))}
                    {methods.formState.errors?.serviceDays && (
                      <p className="text-sm text-red-500">
                        {methods.formState.errors.serviceDays.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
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
                      redirect(`${ROUTES.DEALERS_MANAGEMENT}${location.search}`)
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
              disabled={isSubmitting}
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

export default UpdateDealer;
