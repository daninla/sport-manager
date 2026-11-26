import { groupApi } from '@/entities/group';

const adminAccessApi = groupApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminAccess: builder.query({
      query: () => ({ url: '/admin/access', cache: 'no-store' }),
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useGetAdminAccessQuery } = adminAccessApi;
