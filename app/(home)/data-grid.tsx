"use client";

import { useSearchParams } from "next/navigation";
import { FaPiggyBank } from "react-icons/fa";
import { FaArrowTrendUp, FaArrowTrendDown } from "react-icons/fa6";

import { DataCard, DataCardLoading } from "@/components/data-card";
import { formatDateRange } from "@/lib/utils";

export const DataGrid = () => {
  // Hardcoded data
  const isLoading = false
  const data = {
    balance: 15000.75,
    balanceChange: 5,
    incomeAmount: 5000.00,
    incomeChange: 10,
    expensesAmount: 2500.25,
    expensesChange: -2,
  };
  const searchParams = useSearchParams();
  const to = searchParams.get("to") || undefined;
  const from = searchParams.get("from") || undefined;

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
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <DataCard
        title="Balance"
        value={data?.balance}
        percentageChange={data?.balanceChange}
        icon={FaPiggyBank}
        variant="default"
        dateRange={dateRangeLabel}
      />

      <DataCard
        title="Income"
        value={data?.incomeAmount}
        percentageChange={data?.incomeChange}
        icon={FaArrowTrendUp}
        variant="success"
        dateRange={dateRangeLabel}
      />

      <DataCard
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