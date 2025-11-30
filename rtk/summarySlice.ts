import { apiSlice, SPENDING_SUMMARY_TAG, SUMMARY_TAG } from "./api";

export type SummaryResponse = {
  balance: number;
  balanceChange: number;
  incomeAmount: number;
  incomeChange: number;
  expensesAmount: number;
  expensesChange: number;
};

export type DailySummary = {
  date: string;
  income: number;
  expenses: number;
};

export type CategorySummary = {
  category: string;
  income: number;
  expenses: number;
};

export type SpendingSummaryResponse = {
  dailySummary: DailySummary[];
  categoriesSummary: CategorySummary[];
};

type DateQueryArgs = {
  from?: string;
  to?: string;
  acc?: string;
};

export const summaryApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getBalanceSummary: builder.query<SummaryResponse, DateQueryArgs>({
      query: ({ from, to, acc }) => {
        const params = new URLSearchParams();
        if (from) params.append("from", from);
        if (to) params.append("to", to);
        if (acc) params.append("acc", acc);
        return {
          url: `balance-summary?${params.toString()}`,
        };
      },
      providesTags: [SUMMARY_TAG],
    }),
    getSpendingSummary: builder.query<
      SpendingSummaryResponse,
      DateQueryArgs
    >({
      query: ({ from, to, acc }) => {
        const params = new URLSearchParams();
        if (from) params.append("from", from);
        if (to) params.append("to", to);
        if (acc) params.append("acc", acc);
        return {
          url: `spending-summary?${params.toString()}`,
        };
      },
      providesTags: [SPENDING_SUMMARY_TAG],
    }),
  }),
});

export const { useGetBalanceSummaryQuery, useGetSpendingSummaryQuery } = summaryApi;
