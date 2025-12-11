// types/axios.d.ts
import "axios";

declare module "axios" {
  export interface AxiosRequestConfig {
    withoutAuth?: boolean;
  }
  export interface AxiosResponse {
    data: Record<string, unknown>;
    message: string;
    statusCode: number;
  }
}
