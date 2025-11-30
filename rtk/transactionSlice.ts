import { Account, Category, Transaction } from "@prisma/client";
import { apiSlice } from "./api";
import { TRANSACTION_TAG } from "./api";

export type TransactionResponse = Transaction & {
  account: Account;
  category: Category | null;
};

export const transactionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTransaction: builder.query<TransactionResponse, string>({
      query: (id) => `transactions/${id}`,
      providesTags: (result, error, id) => [{ type: TRANSACTION_TAG, id }],
    }),
    getTransactions: builder.query<TransactionResponse[], { acc?: string } | void>({
      query: (args) => {
        const params = new URLSearchParams();
        if (args?.acc) params.append("acc", args.acc);
        return {
          url: `transactions?${params.toString()}`,
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: TRANSACTION_TAG, id } as const)),
              { type: TRANSACTION_TAG, id: "LIST" },
            ]
          : [{ type: TRANSACTION_TAG, id: "LIST" }],
    }),
    addTransaction: builder.mutation<void, Partial<TransactionResponse>>({
      query: (body) => ({
        url: "transactions",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: TRANSACTION_TAG, id: "LIST" }],
    }),
    addTransactions: builder.mutation<void, Partial<TransactionResponse>[]>({
      query: (body) => ({
        url: "transactions/bulk",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: TRANSACTION_TAG, id: "LIST" }],
    }),
    updateTransaction: builder.mutation<void, Pick<TransactionResponse, "id"> & Partial<TransactionResponse>>({
      query: ({ id, ...patch }) => ({
        url: `transactions/${id}`,
        method: "PATCH",
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: TRANSACTION_TAG, id }],
    }),
    deleteTransaction: builder.mutation<void, string>({
      query: (id) => ({
        url: `transactions/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [{ type: TRANSACTION_TAG, id }],
    }),
  }),
});

export const {
  useGetTransactionQuery,
  useGetTransactionsQuery,
  useAddTransactionMutation,
  useAddTransactionsMutation,
  useUpdateTransactionMutation,
  useDeleteTransactionMutation,
} = transactionApi;
