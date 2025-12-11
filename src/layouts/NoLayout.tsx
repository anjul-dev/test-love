import { ReactNode } from "react";
type Props = {
  children: ReactNode | null;
};

export default function NoLayout({ children }: Props): JSX.Element {
  return <>{children}</>;
}
