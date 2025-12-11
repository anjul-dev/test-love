import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/shared/components/UI/Button";
import { Input } from "@/shared/components/UI/Input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/UI/Table";
import { Search, MoreHorizontal, X, Bell } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/UI/DropdownMenu";
import { RESOURCE, ROUTES } from "@/shared/lib/routesConstants";
import useDebounce from "@/shared/hooks/useDebounce";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  cn,
  formatToPlainIndianMobile,
  sanitizePhoneNumber as sanitizeInput,
  truncateWithEllipsis,
} from "@/shared/lib/helperFunctions";
import Pagination from "@/shared/components/Pagination";
import NoRecordsFound from "@/shared/components/NoRecordFound";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/UI/Tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/UI/AlertDialog";
import checkPermission from "@/shared/lib/auth/permissions";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/shared/hooks/useToast";
import { NotificationSchemaUser } from "@/shared/lib/formSchemas/notificationuser";
import InputField from "@/containers/fields/InputField";
import { showErrorToast } from "@/shared/lib/showToast";
import {
  bannerUserTypesLabelAndValues,
  statusNameFormat,
} from "@/shared/lib/constants";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { DealerType } from "@/types/dealer";
import { DealerListQueryConfig } from "@/shared/services/queries/dealer";
import { CustomerListQueryConfig } from "@/shared/services/queries/customer";
import { EmployeeListQueryConfig } from "@/shared/services/queries/employee";
import { RetailerListQueryConfig } from "@/shared/services/queries/retailer";
import { EmployeeType } from "@/types/employee";
import {
  NotificationFilterType,
  NotificationFormValuesUserType,
} from "@/types/notifications";
import { SendNotificationUserMutationConfig } from "@/shared/services/mutations/notification";
import { getStatusClass } from "../Products";

const userNavigation = {
  1: ROUTES.CUSTOMERS_MANAGEMENT,
  2: ROUTES.DEALERS_MANAGEMENT,
  3: ROUTES.RETAILERS_MANAGEMENT,
  4: ROUTES.EMPLOYEES_MANAGEMENT,
} 

const SingleUserNotification = () => {
  const [searchParams] = useSearchParams();
  const [openDropdownId, setOpenDropdownId] = useState<null | string>();
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [targetCustomerId, setTargetCustomerId] = useState<string | null>(null);

  const [filters, setFilters] = useState<NotificationFilterType>({
    page: Number(searchParams.get("page")) || 1,
    limit: 10,
    sortingType: 2,
    sortingBy: "Date",
  });

  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedUserType, setSelectedUserType] = useState<number | null>(1);
  const debouncedSearchTerm = useDebounce<string>(searchTerm, 500);
  const queryFilter = useMemo(() => {
    return filters;
  }, [filters]);

  const { isFetching, error, data } = useQuery<ListType<CustomerType>>({
    ...CustomerListQueryConfig(queryFilter),
    enabled: selectedUserType === 1,
  });

  const { isFetching: dealerIsfetching, data: dataDealer } = useQuery<
    ListType<DealerType>
  >({
    ...DealerListQueryConfig(queryFilter),
    enabled: selectedUserType === 2,
  });

  const { data: designations, isFetching: isfetchingEmployee } = useQuery<
    ListType<EmployeeType>
  >({
    ...EmployeeListQueryConfig(queryFilter),
    enabled: selectedUserType === 4,
  });

  const { isFetching: isFetchingRetailer, data: dataRetailer } = useQuery<
    ListType<RetailerType>
  >({
    ...RetailerListQueryConfig(queryFilter),
    enabled: selectedUserType === 3,
  });

  let listData: ListType<any> | null = null;
  let isListFetching = false;

  if (selectedUserType === 1) {
    listData = data || null;
    isListFetching = isFetching;
  } else if (selectedUserType === 2) {
    listData = dataDealer || null;
    isListFetching = dealerIsfetching;
  } else if (selectedUserType === 3) {
    listData = dataRetailer || null;
    isListFetching = isFetchingRetailer;
  } else if (selectedUserType === 4) {
    listData = designations || null;
    isListFetching = isfetchingEmployee;
  }

  const { mutateAsync } = useMutation({
    ...SendNotificationUserMutationConfig,
    onSuccess: (response) => {
      toast({
        title: response?.message,
      });
    },
    onError: (error) => {
      showErrorToast(error);
    },
  });

  const updateFilter = (key: keyof NotificationFilterType, value: unknown) => {
    setFilters((prev) => ({
      ...prev,
      page: 1, // Reset the page to 1 when a filter is updated
      [key]: value,
    }));
  };

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  useEffect(() => {
    if (!filters.search && !debouncedSearchTerm) return;
    const updatedSearchTerm = sanitizeInput(debouncedSearchTerm);
    updateFilter("search", updatedSearchTerm);
  }, [debouncedSearchTerm]);

  const { toast } = useToast();

  const methods = useForm<NotificationFormValuesUserType>({
    mode: "onChange",
    resolver: zodResolver(NotificationSchemaUser),
    defaultValues: {
      userType: 1,
    },
  });

  const updateUserTypeSelection = (name: "userType", value: number) => {
    setSelectedUserType(value);
    methods.setValue("userType", value, { shouldValidate: true });
    setSearchTerm("");
    setFilters({
      page: 1,
      limit: 10,
      sortingType: 2,
      sortingBy: "Date",
    });
  };

  return (
    <>
      <div className={cn("rounded-md shadow-sm bg-white")}>
        <FormProvider {...methods}>
          <form>
            <div className="bg-white p-6 rounded-md shadow-sm space-y-8 ">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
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
              </div>
              <div className="space-y-2">
                <label htmlFor="userType" className="block text-sm font-medium">
                  User Type <span className="text-admin-primary">*</span>
                </label>
                <div className="flex gap-6">
                  {bannerUserTypesLabelAndValues.map(({ label, value }) => (
                    <label
                      key={`user type ${value}`}
                      className="flex items-center select-none cursor-pointer gap-2"
                    >
                      <Checkbox
                        checked={selectedUserType === Number(value)}
                        onCheckedChange={() =>
                          updateUserTypeSelection("userType", Number(value))
                        }
                      />
                      {label}
                    </label>
                  ))}
                </div>
                {methods.formState.errors?.userType && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.userType.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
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
                  fieldCss="border border-gray-300 w-[725px]"
                />
                {methods.formState.errors?.description && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.description.message}
                  </p>
                )}
              </div>
            </div>
          </form>
        </FormProvider>
        <div className="flex items-center w-full justify-end my-6 px-4">
          <div className="relative w-full max-w-[335px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              placeholder="Search by Name, Mob No.   "
              className="px-9 bg-white w-[335px]"
              onChange={(e) => {
                setSearchTerm(e.target.value);
              }}
              value={searchTerm}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>
        {listData?.docs.length ? (
          <div className="mx-4">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 hover:bg-gray-50">
                  <TableHead className="text-gray-600 font-medium whitespace-nowrap">
                    Serial No.
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div
                      className="flex items-center  hover:cursor-pointer whitespace-nowrap"
                      // onClick={() => toggleSorting("Subject")}
                    >
                      Name
                      {/* <ArrowUpDown className="ml-2 size-4" /> */}
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div
                      className="flex items-center  hover:cursor-pointer whitespace-nowrap"
                      // onClick={() => toggleSorting("Subject")}
                    >
                      Mob No.
                      {/* <ArrowUpDown className="ml-2 size-4" /> */}
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div
                      className="flex items-center  hover:cursor-pointer whitespace-nowrap"
                      // onClick={() => toggleSorting("Subject")}
                    >
                      Email
                      {/* <ArrowUpDown className="ml-2 size-4" /> */}
                    </div>
                  </TableHead>
                  <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                    <div
                      className="flex items-center  hover:cursor-pointer whitespace-nowrap"
                      // onClick={() => toggleSorting("Subject")}
                    >
                      Status
                      {/* <ArrowUpDown className="ml-2 size-4" /> */}
                    </div>
                  </TableHead>
                  {checkPermission({
                    resource: RESOURCE.NOTIFICATIONS_MANAGEMENT,
                    action: "edit",
                  }) && (
                    <TableHead className="text-gray-600 font-medium  whitespace-nowrap">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {listData?.docs?.map((customer: any, index: number) => {
                  return (
                    <TableRow key={customer._id} className="hover:bg-gray-50">
                      <TableCell className=" whitespace-nowrap">
                        {String(listData?.pagingCounter + index).padStart(
                          2,
                          "0",
                        )}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              to={{
                                pathname: `${userNavigation[selectedUserType]}/${customer._id}`,
                                search: `?page=${queryFilter.page}`,
                              }}
                              className="underline"
                            >
                              {truncateWithEllipsis(customer?.name, true, 15)}
                            </Link>
                          </TooltipTrigger>

                          <TooltipContent>{customer?.name}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell>
                        {formatToPlainIndianMobile(customer.mobileNumber)}
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span>
                              {truncateWithEllipsis(customer?.email, false, 15)}
                            </span>
                          </TooltipTrigger>

                          <TooltipContent>{customer?.email}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className=" whitespace-nowrap">
                        <span className={getStatusClass(customer.status)}>
                          {statusNameFormat[customer.status]}
                        </span>
                      </TableCell>
                      {checkPermission({
                        resource: userNavigation[selectedUserType],
                        action: "edit",
                      }) && (
                        <TableCell className=" whitespace-nowrap">
                          <DropdownMenu
                            open={openDropdownId === customer._id}
                            onOpenChange={(isOpen) =>
                              setOpenDropdownId(isOpen ? customer._id : null)
                            }
                          >
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-gray-500 justify-center"
                              >
                                <MoreHorizontal className="size-4 text-red-500 rotate-90" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={async (e) => {
                                  e.preventDefault();
                                  const isValid = await methods.trigger();
                                  if (!isValid) {
                                    setOpenDropdownId(null);
                                    return;
                                  }
                                  setTargetCustomerId(customer._id);
                                  setOpenDropdownId(null);
                                  setConfirmDialogOpen(true);
                                }}
                              >
                                <Bell className="size-5 mr-2" /> Send
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>

                          <AlertDialog
                            open={
                              confirmDialogOpen &&
                              targetCustomerId === customer._id
                            }
                            onOpenChange={(open) => {
                              setConfirmDialogOpen(open);
                              if (!open) {
                                setTargetCustomerId(null);
                              }
                            }}
                          >
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Confirm Send
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to send this
                                  notification to {customer?.name}?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogAction
                                  onClick={methods.handleSubmit(
                                    async (values) => {
                                      try {
                                        if (targetCustomerId) {
                                          await mutateAsync({
                                            subject: values.subject,
                                            description: values.description,
                                            userType: selectedUserType,
                                            userId: targetCustomerId,
                                          });
                                        }
                                      } catch (error) {
                                        console.error(
                                          "Failed to send notification:",
                                          error,
                                        );
                                      } finally {
                                        // Clean up state
                                        setConfirmDialogOpen(false);
                                        setTargetCustomerId(null);
                                      }
                                    },
                                  )}
                                >
                                  Send
                                </AlertDialogAction>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <Pagination
              currentPage={listData?.page}
              totalPages={listData?.totalPages}
              hasPrevPage={listData?.hasPrevPage}
              hasNextPage={listData?.hasNextPage}
              totalRecords={listData?.totalDocs}
              itemsPerPage={listData?.limit}
              updatePagination={updateFilter}
            />
          </div>
        ) : isListFetching ? (
          <></>
        ) : (
          <NoRecordsFound titleSubject="Notification" />
        )}
      </div>
    </>
  );
};

export default SingleUserNotification;
