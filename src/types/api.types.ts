import { BaseQueryApi } from "@reduxjs/toolkit/query";

export type TError = {
  data: {
    message: string;
    stack: string;
    success: boolean;
  };
  status: number;
};

export type TMeta = {
  limit: number;
  page: number;
  total: number;
  totalPage: number;
};

export type TResponse<T> = {
  data?: T;
  error?: TError;
  meta?: TMeta;
  success: boolean;
  message: string;
};

export type TResponseRedux<T> = TResponse<T> & BaseQueryApi;

export type TQueryParam = {
  name: string;
  value: boolean | React.Key;
};
export type TEbook = {
  _id: string;
  name: string;
  ebook: string;
  title: string;
  images: string[];
  post_by: string;
  author: string;
  category: string[];
  sub_category: string[];
  tag: string[];
  published_date: string;
  createdAt: string;
  date: string;
};
