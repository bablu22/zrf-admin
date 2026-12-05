import type { BaseQueryFn } from "@reduxjs/toolkit/query";
import type { AxiosError, AxiosRequestConfig } from "axios";
import { IMeta } from "@/types";
import { instance } from "./axiosInstance";

export const axiosBaseQuery =
  (
    { baseUrl }: { baseUrl: string } = { baseUrl: "" }
  ): BaseQueryFn<
    {
      url: string;
      method?: AxiosRequestConfig["method"];
      data?: AxiosRequestConfig["data"];
      params?: AxiosRequestConfig["params"];
      headers?: AxiosRequestConfig["headers"];
      meta?: IMeta;
      contentType?: string;
    },
    unknown,
    unknown
  > =>
  async ({ url, method, data, params, headers, contentType }) => {
    try {
      const result = await instance({
        url: baseUrl + url,
        method,
        data, // This should match what the backend expects
        params,
        headers: {
          "Content-type": contentType || "application/json",
        },
      });
      // The response interceptor resolves failed requests to
      // { statusCode, message } instead of rejecting.
      const maybeError = result as unknown as {
        data?: unknown;
        statusCode?: number;
        message?: string;
        errorMessages?: unknown;
      };
      if (maybeError && maybeError.data === undefined && maybeError.statusCode) {
        return {
          error: {
            status: maybeError.statusCode,
            message: maybeError.message,
            data: {
              message: maybeError.message,
              errorMessages: maybeError.errorMessages,
            },
          },
        };
      }
      return result;
    } catch (axiosError) {
      const err = axiosError as AxiosError;
      return {
        error: {
          status: err.response?.status,
          data: err.response?.data || err.message,
        },
      };
    }
  };
