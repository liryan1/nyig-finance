"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatDateRange } from "@/lib/utils";
import { useSearchParams } from "next/navigation";
import { ChartAreaInteractive } from "./chart-area-interactive";
import { ChartPieInteractive } from "./chart-pie-interactive";

export function TransactionCharts() {
  const searchParams = useSearchParams();
  const to = searchParams.get("to") || undefined;
  const from = searchParams.get("from") || undefined;
  const dateRangeLabel = formatDateRange({ to, from });

  return (
    <Card className="pt-0">
      <CardHeader className="flex items-center justify-between pt-4">
        <CardTitle>Transactions</CardTitle>
        <CardDescription>
          {dateRangeLabel}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartAreaInteractive />
        <div className="w-full">
          <CardContent className="grid grid-cols-2 gap-6">
            <ChartPieInteractive />
            <ChartPieInteractive />
          </CardContent>
        </div>
      </CardContent>
    </Card>
  )
}
