import { ROUTES } from "@/shared/lib/routesConstants";
import { Link, redirect, useLocation } from "react-router-dom";
import { Card, CardContent } from "@/shared/components/UI/Card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import PayNowForm from "./PayForm";
import { QueryClient, useMutation, useQuery } from "@tanstack/react-query";
import { DealerType } from "@/types/dealer";
import { statusNumberToName } from "@/shared/lib/constants";
import { toast } from "@/shared/hooks/useToast";
import { showErrorToast } from "@/shared/lib/showToast";
import { UpdateDealerStatusMutationConfig } from "@/shared/services/mutations/dealer";
import { DealerDetailsQueryConfig } from "@/shared/services/queries/dealer";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/components/UI/AlertDialog";

const RedeemptionDetails = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const statusParam = (params.get("status") || "").toLowerCase();
  const idParam = (params.get("id") || "").toLowerCase();

  const isPending = statusParam === "pending";
  console.log("Status Param:", statusParam);
  console.log("Is Pending:", isPending);

  const { error, data } = useQuery<DealerType>(
    DealerDetailsQueryConfig(idParam),
  );

  const { mutateAsync: updateDealerStatus } = useMutation(
    UpdateDealerStatusMutationConfig,
  );

  const updateDealer = async (dealer: DealerType) => {
    try {
      const reqBody = {
        status:
          dealer.status === statusNumberToName[3]
            ? statusNumberToName[4]
            : statusNumberToName[3],
        dealerId: dealer._id,
      };
      const res = await updateDealerStatus(reqBody);
      toast({
        title: res.message,
      });
      // if (data) {
      //   const { page, limit, totalDocs } = data;
      //   const maxPage = Math.max(1, Math.ceil((totalDocs - 1) / limit));
      //   const newPage = page > maxPage ? maxPage : page;
      //   if (newPage !== page) {
      //     updateFilter("page", newPage);
      //     return;
      //   }
      // }
      // QueryClient.invalidateQueries({ queryKey: ["dealers"] });
    } catch (error) {
      showErrorToast(error);
    }
  };

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.REDEEMPTION_MANAGEMENT}${location.search}`}>
                Redeemption Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Redeemption Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="bg-white p-6 rounded-md shadow-sm">
        <Card className="grid grid-cols-[1fr,auto] gap-8 pr-6 py-6">
          <div>
            {!isPending ? (
              <CardContent className="p-6 pt-0 grid grid-cols-2 gap-x-8 gap-y-4">
                <div className="col-span-1 grid grid-cols-2">
                  <span className="font-medium w-40">
                    Dealer/Retailer Name:
                  </span>
                  <span>Rohit</span>
                </div>
                <div className="col-span-1 grid grid-cols-2">
                  <span className="font-medium w-40">Loyalty Points :</span>
                  <span>100</span>
                </div>
                <div className="col-span-1 grid grid-cols-2">
                  <span className="font-medium w-40">Status :</span>
                  <span>Pending</span>
                </div>
              </CardContent>
            ) : (
              <>
                <CardContent className="p-6 pt-0 grid grid-cols-2 gap-x-8 gap-y-4">
                  <div className="col-span-1 grid grid-cols-2">
                    <span className="font-medium w-40">
                      Dealer/Retailer Name:
                    </span>
                    <span>Rohit</span>
                  </div>

                  <div className="col-span-1 grid grid-cols-2">
                    <span className="font-medium w-40">Transaction ID :</span>
                    <span>12345</span>
                  </div>
                </CardContent>
                <CardContent className="grid grid-cols-2 gap-x-8">
                  <div className="col-span-1 grid grid-cols-2">
                    <span className="font-medium w-40">Loayality Points :</span>
                    <span>100</span>
                  </div>

                  <div className="col-span-1 grid grid-cols-2">
                    <span className="font-medium w-40">Type :</span>
                    <span>Dealer</span>
                  </div>
                </CardContent>
                <CardContent className="grid grid-cols-2 gap-x-8">
                  <div className="col-span-1 grid grid-cols-2">
                    <span className="font-medium w-40">Paid On Date :</span>
                    <span>23/09/2024</span>
                  </div>

                  <div className="col-span-1 grid grid-cols-2">
                    <span className="font-medium w-40">Redeemption Date :</span>
                    <span>23/09/2024</span>
                  </div>
                </CardContent>
                <CardContent className="grid grid-cols-2 gap-x-8">
                  <div className="col-span-1 grid grid-cols-2">
                    <span className="font-medium w-40">Invoice Document :</span>
                    <div
                      className="border rounded-md w-full max-w-32 h-32 flex items-center justify-center cursor-pointer hover:bg-gray-100 hover:shadow transition"
                      //   onClick={() => window.open(data?.media, "_blank")}
                    >
                      <span className="text-red-600 font-medium pointer-events-none">
                        PDF
                      </span>
                    </div>
                  </div>
                  <div className="col-span-1 grid grid-cols-2">
                    <span className="font-medium w-40">Status :</span>
                    <span>Paid</span>
                  </div>
                </CardContent>
              </>
            )}
          </div>
        </Card>
        {!isPending && (
          <>
            {/* <PayNowForm
              onSuccess={() => {
                // setOpenDropdownId(null);
                // if (data) {
                //   updateDealer(data);
                // } else {
                //   showErrorToast(new Error("Dealer data not available"));
                // }
                console.log("PayNowForm success");
              }}
              // onCancel={() => setOpenDropdownId(null)}
              onCancel={() => console.log("PayNowForm cancel")}
            /> */}
            <div className="w-full flex justify-center mt-4">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button
                    type="button"
                    className="mx-auto bg-red-600 text-sm text-white px-12 py-2 rounded-md hover:bg-red-700 transition-flex inline-flex items-center gap-2.5"
                  >
                    Pay
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-white">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex flex-start border-b-2 border-b-red-500 pb-2">
                      Pay Now
                    </AlertDialogTitle>
                    <AlertDialogDescription className="bg-white">
                      <PayNowForm
                        onSuccess={() => {
                          // setOpenDropdownId(null);
                          // updateDealer(dealer);

                          console.log("PayNowForm success");
                        }}
                        // onCancel={() => setOpenDropdownId(null)}
                        onCancel={() => console.log("PayNowForm cancel")}
                      />
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default RedeemptionDetails;
