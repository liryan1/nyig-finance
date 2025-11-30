"use client";

import { useSearchParams } from "next/navigation";
import { FaPiggyBank } from "react-icons/fa";
import { FaArrowTrendUp, FaArrowTrendDown } from "react-icons/fa6";

import { AccountCard, DataCardLoading } from "@/components/dashboard/AccountCard";
import { formatDateRange } from "@/lib/utils";
import { useGetBalanceSummaryQuery } from "@/rtk/summarySlice";

export const AccountsCardRow = () => {
  const searchParams = useSearchParams();
  const to = searchParams.get("to") || undefined;
  const from = searchParams.get("from") || undefined;
  const acc = searchParams.get("acc") || undefined;

  const { data, isLoading } = useGetBalanceSummaryQuery({ from, to, acc });
  const dateRangeLabel = formatDateRange({ to, from });

  if (isLoading)
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <DataCardLoading />
        <DataCardLoading />
        <DataCardLoading />
      </div>
    );

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
      <AccountCard
        title="Balance"
        value={data?.balance}
        percentageChange={data?.balanceChange}
        icon={FaPiggyBank}
        variant="default"
        dateRange={dateRangeLabel}
      />

      <AccountCard
        title="Income"
        value={data?.incomeAmount}
        percentageChange={data?.incomeChange}
        icon={FaArrowTrendUp}
        variant="success"
        dateRange={dateRangeLabel}
      />

      <AccountCard
        title="Expenses"
        value={data?.expensesAmount}
        percentageChange={data?.expensesChange}
        icon={FaArrowTrendDown}
        variant="danger"
        dateRange={dateRangeLabel}
      />
    </div>
  );
};