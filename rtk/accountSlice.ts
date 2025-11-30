import { Account } from "@prisma/client";
import { apiSlice } from "./api";
import { ACCOUNT_TAG } from "./api";

export type AccountResponse = Pick<Account, 'id' | 'name' | 'type' | 'startBalance' | 'totalIncome' | 'totalExpense' | 'updatedAt'>;

export const accountApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAccounts: builder.query<AccountResponse[], void>({
      query: () => "accounts",
      providesTags: (result) =>
        result
          ? [
            ...result.map(({ id }) => ({ type: ACCOUNT_TAG, id } as const)),
            { type: ACCOUNT_TAG, id: "LIST" },
          ]
          : [{ type: ACCOUNT_TAG, id: "LIST" }],
    }),
    addAccount: builder.mutation<void, Partial<AccountResponse>>({
      query: (body) => ({
        url: "accounts",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: ACCOUNT_TAG, id: "LIST" }],
    }),
    updateAccount: builder.mutation<void, Pick<AccountResponse, "id"> & Partial<AccountResponse>>({
      query: ({ id, ...patch }) => ({
        url: `accounts/${id}`,
        method: "PATCH",
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: ACCOUNT_TAG, id }],
    }),
    deleteAccount: builder.mutation<void, string>({
      query: (id) => ({
        url: `accounts/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [{ type: ACCOUNT_TAG, id }],
    }),
  }),
});

export const {
  useGetAccountsQuery,
  useAddAccountMutation,
  useUpdateAccountMutation,
  useDeleteAccountMutation,
} = accountApi;
