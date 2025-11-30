"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useGetSpendingSummaryQuery } from "@/rtk/summarySlice";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Pie, PieChart } from "recharts";

const generateChartConfig = (data: { category: string }[]): ChartConfig => {
  const config: ChartConfig = {};
  data.forEach((item, index) => {
    config[item.category] = {
      label: item.category,
      color: `var(--chart-${index + 1})`,
    };
  });
  return config;
};

const generateFill = (category: string, config: ChartConfig) => {
  return config[category]?.color || "var(--color-other)";
};

export function CategoriesPieChart({ className }: { className?: string }) {
  const searchParams = useSearchParams();
  const to = searchParams.get("to") || undefined;
  const from = searchParams.get("from") || undefined;
  const acc = searchParams.get("acc") || undefined;
  const { data: summary, isLoading } = useGetSpendingSummaryQuery({ from, to, acc });
  const [pieChartType, setPieChartType] = useState<"income" | "expenses">("expenses");

  const chartData = useMemo(() => {
    if (!summary?.categoriesSummary) return [];
    return summary.categoriesSummary
      .map(({ category, income, expenses }) => ({
        category,
        amount: pieChartType === "income" ? income : expenses,
      }))
      .filter((item) => item.amount > 0);
  }, [summary, pieChartType]);

  const chartConfig = useMemo(() => generateChartConfig(chartData), [chartData]);

  const filledChartData = useMemo(() => {
    return chartData.map(d => ({
      ...d,
      fill: generateFill(d.category, chartConfig)
    }))
  }, [chartData, chartConfig])

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <Card className={cn("pt-0", className)}>
      <CardHeader className="flex flex-row items-center justify-between pt-4">
        <CardTitle>Categories</CardTitle>
        <Select
          defaultValue={pieChartType}
          onValueChange={(value: "income" | "expenses") => setPieChartType(value)}
        >
          <SelectTrigger className="w-32" size="sm">
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="income">Income</SelectItem>
            <SelectItem value="expenses">Expenses</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[300px]"
        >
          <PieChart>
            <Pie data={filledChartData} dataKey="amount" nameKey="category" />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent nameKey="category" />}
            />
            <ChartLegend
              content={<ChartLegendContent nameKey="category" />}
              className="-translate-y-2 flex-wrap gap-2 *:basis-1/4 *:justify-center"
            />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

