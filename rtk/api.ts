import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const BASE_URL: string = "/api";

export const CATEGORY_TAG = "Category";
export const ACCOUNT_TAG = "Account";
export const TRANSACTION_TAG = "Transaction";
export const SUMMARY_TAG = "Summary";
export const SPENDING_SUMMARY_TAG = "SpendingSummary";

const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  credentials: "include",
});

export const apiSlice = createApi({
  baseQuery: baseQuery,
  endpoints: () => ({}), // Endpoints are injected in features
  tagTypes: [
    CATEGORY_TAG,
    ACCOUNT_TAG,
    TRANSACTION_TAG,
    SUMMARY_TAG,
    SPENDING_SUMMARY_TAG,
  ],
});
