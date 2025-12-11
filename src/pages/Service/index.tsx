import { ROUTES } from "@/shared/lib/routesConstants";
import { Link, useLocation, useParams } from "react-router-dom";
import { Card, CardContent } from "@/shared/components/UI/Card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";

const ServiceDetails = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const isCustomersPage = location.pathname.toLowerCase().includes("customers");
  const isDealersPage = location.pathname.toLowerCase().includes("dealers");
  const baseRoute = isCustomersPage ? ROUTES.CUSTOMERS_MANAGEMENT : isDealersPage ? ROUTES.DEALERS_MANAGEMENT : ROUTES.RETAILERS_MANAGEMENT;
  const breadScrumTitle = isCustomersPage ? 'Customer' : isDealersPage ? 'Dealers' : 'Retailers';

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${baseRoute}${location.search}`}>
                {`${breadScrumTitle} Management`}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Service Details
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="bg-white p-6 rounded-md shadow-sm">
        <h2 className="text-lg font-semibold mb-8">Service Information</h2>
        <Card className="p-0 grid grid-cols-[1fr,auto] gap-8 pr-6 py- p-6 w-full">
          <div>
            <CardContent className="p-0 pt-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Service ID :</span>
                #SRV-32-33
              </div>

              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Service Type :</span>
                <span>Normal</span>
              </div>
            </CardContent>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8">
              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Service Raised Date :</span>
                <span>20/09/2024</span>
              </div>

              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Completed Date :</span>
                <span>21/09/2024</span>
              </div>
            </CardContent>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8">
              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Status :</span>
                <span>Complete</span>
              </div>
            </CardContent>
          </div>
        </Card>
      </div>

      <div className="bg-white p-6 rounded-md shadow-sm">
        <h2 className="text-lg font-semibold mb-8">Product Details</h2>
        <Card className="p-0 grid grid-cols-[1fr,auto] gap-8 pr-6 py- p-6 w-full">
          <div>
            <CardContent className="p-0 pt-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Model Number :</span>
                EU30is
              </div>

              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Category :</span>
                <span>Generators</span>
              </div>
            </CardContent>
          </div>
        </Card>
      </div>

      <div className="bg-white p-6 rounded-md shadow-sm">
        <h2 className="text-lg font-semibold mb-8">Customer Details</h2>
        <Card className="p-0 grid grid-cols-[1fr,auto] gap-8 pr-6 py- p-6 w-full">
          <div>
            <CardContent className="p-0 pt-0 grid grid-cols-2 gap-x-8 gap-y-4">
              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Name :</span>
                Rohit
              </div>

              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Email :</span>
                <span>rohit@gmail.com</span>
              </div>
            </CardContent>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8">
              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Phone Number :</span>
                <span>20/09/2024</span>
              </div>

              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Address :</span>
                <span>Sectore 64, Noida, 122345</span>
              </div>
            </CardContent>
            <CardContent className="p-0 grid grid-cols-2 gap-x-8">
              <div className="col-span-1 grid grid-cols-2">
                <span className="font-medium w-40">Status :</span>
                <span>Complete</span>
              </div>
            </CardContent>
          </div>
        </Card>
      </div>
    </>
  );
};

export default ServiceDetails;
