import { NavigateFunction } from "react-router-dom";

let navigate: NavigateFunction;

const setNavigate = (navFn: NavigateFunction) => {
  navigate = navFn;
};

const redirect = (path: string) => {
  if (navigate) navigate(path);
};

export { setNavigate, redirect };
