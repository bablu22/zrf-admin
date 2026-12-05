import { instance } from "@/axios/axiosInstance";
import { getPublicApiUrl } from "@/config/env";
import { TRegistration } from "@/types/registration";

export const FETCH_ALL_PAGE_SIZE = 200;
export const FETCH_ALL_MAX_PAGES = 50;

export type FetchAllRegistrationsResult = {
  registrations: TRegistration[];
  truncated: boolean;
  total: number | null;
  fetchedPages: number;
  maxExportable: number;
};

export const buildRegistrationQueryParams = ({
  page,
  limit,
  sort,
  searchTerm,
  filters,
}: {
  page: number;
  limit: number;
  sort: string;
  searchTerm: string;
  filters: Record<string, string>;
}) => {
  const params: Record<string, string | number> = {
    page,
    limit,
    sort,
  };

  if (searchTerm) {
    params.searchTerm = searchTerm;
  }

  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params[key] = value;
    }
  });

  return params;
};

export const fetchAllRegistrations = async (
  baseParams: Record<string, string | number>,
): Promise<FetchAllRegistrationsResult> => {
  const allRegistrations: TRegistration[] = [];
  let page = 1;
  let totalPage = 1;
  let total: number | null = null;
  let truncated = false;
  let fetchedPages = 0;

  const baseUrl = getPublicApiUrl();
  const url = baseUrl ? `${baseUrl}/registrations` : "/registrations";

  // Drop empty searchTerm so behavior matches the table query builder
  const cleanParams = { ...baseParams };
  if (!cleanParams.searchTerm) {
    delete cleanParams.searchTerm;
  }

  while (page <= totalPage) {
    if (page > FETCH_ALL_MAX_PAGES) {
      truncated = true;
      break;
    }

    const response: any = await instance.get(url, {
      params: { ...cleanParams, page, limit: FETCH_ALL_PAGE_SIZE },
    });

    const dataObject = response?.data?.data || response?.data;
    const registrations = dataObject?.registrations || [];
    allRegistrations.push(...registrations);
    fetchedPages += 1;

    const meta = dataObject?.meta || response?.meta;
    totalPage =
      meta?.totalPage && Number(meta.totalPage) > 0
        ? Number(meta.totalPage)
        : 1;
    total =
      meta?.total !== undefined && meta?.total !== null
        ? Number(meta.total)
        : total;

    if (registrations.length === 0) {
      break;
    }

    page += 1;
  }

  if (!truncated && total !== null && allRegistrations.length < total) {
    truncated = true;
  }

  return {
    registrations: allRegistrations,
    truncated,
    total,
    fetchedPages,
    maxExportable: FETCH_ALL_MAX_PAGES * FETCH_ALL_PAGE_SIZE,
  };
};
