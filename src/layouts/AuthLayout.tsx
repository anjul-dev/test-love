import { Banner } from "@/shared/lib/images";
import { ReactNode } from "react";
type Props = {
  children: ReactNode | null;
};

export default function AuthLayout({ children }: Props): JSX.Element {
  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left side - Image */}
      <div
        className="w-full md:w-1/2 bg-cover bg-center hidden md:block"
        style={{
          backgroundImage: `url(${Banner})`,
        }}
      ></div>
      {children}
    </div>
  );
}
