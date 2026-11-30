import { baseApi } from '@/shared/api/baseApi';

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    registration: builder.mutation({
      query: (data) => ({
        url: '/user/registration',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),
    login: builder.mutation({
      query: (data) => ({
        url: '/user/login',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),
    me: builder.query({
      query: () => `/user/me`,
      providesTags: ['User'],
    }),
    logout: builder.mutation({
      query: (data) => ({
        url: '/user/logout',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const {
  useRegistrationMutation,
  useLoginMutation,
  useMeQuery,
  useLogoutMutation,
  useGetUsersByClubQuery,
  useGetUserWithoutClubQuery,
  useUpdateUserMutation,
  useLazyGetUsersByClubQuery
} = userApi;
