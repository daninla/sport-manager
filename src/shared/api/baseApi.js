import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { baseUrl } from '../config/apiConfig';
import {
  getAccessToken,
  removeAccessToken,
  setAccessToken,
} from '../lib/accessToken';

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  credentials: 'include',
  prepareHeaders: (headers) => {
    const accessToken = getAccessToken();
    if (accessToken) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }
    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401 && getAccessToken()) {
    const refreshResult = await rawBaseQuery(
      {
        url: '/user/refresh',
        method: 'GET',
      },
      api,
      extraOptions,
    );

    if (refreshResult.data?.accessToken) {
      setAccessToken(refreshResult.data.accessToken);
      return rawBaseQuery(args, api, extraOptions);
    }
    removeAccessToken();
  }
  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  endpoints: () => ({}),
});
