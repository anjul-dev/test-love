import { LucideProps } from "lucide-react";
import { ForwardRefExoticComponent, ReactNode, RefAttributes } from "react";

/**
 * @Route Type
 * - name: name of the module
 * - path: path to the module
 * - id:  to disinguish
 * - isPrivate: for private route
 * - Component: Route Component
 * - Layout: if specifc Layout is required for the compoennt
 * - hideAfterLogin: Hide route after login like signup route
 * - pageProp: Additional infor need to be passed to the page
 */
type Action =
  | "create"
  | "edit"
  | "delete"
  | "list"
  | "details"
  | "view"
  | "export"
  | "*";
type ResourceAndActionType = { resource: string; action: Action };
type RouteType = {
  id?: number;
  resourceAndAction?: ResourceAndAction;
  path: string;
  isPrivate?: boolean;
  title?: string;
  Component: React.FC<unknown>;
  Layout?: React.FC<{ children: ReactNode }>;
  hideAfterLogin?: boolean;
};

type CountryPickerPropsType = {
  selectStyles?: object;
  formControlStyles?: object;
};

type CustomRoutePropsType = {
  children: React.ReactNode;
  hideAfterLogin?: boolean;
  resourceAndAction?: ResourceAndAction;
};

type NavigationType = {
  resourceAndAction?: ResourceAndAction;
  name: string;
  path: string;
  icon: ForwardRefExoticComponent<
    string,
    Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>
  >;
  subNav?: Array<{ name: string; path: Array<string> }>;
};
