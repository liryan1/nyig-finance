"use client"

import { Pie, PieChart } from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

export const description = "A pie chart with a legend"

const chartData = [
  { category: "salary", amount: 1275, fill: "var(--color-salary)" },
  { category: "resale", amount: 200, fill: "var(--color-resale)" },
  { category: "investments", amount: 187, fill: "var(--color-investments)" },
  { category: "bonus", amount: 173, fill: "var(--color-bonus)" },
  { category: "other", amount: 90, fill: "var(--color-other)" },
]

const chartConfig = {
  salary: {
    label: "Salary",
    color: "var(--chart-1)",
  },
  resale: {
    label: "Resale",
    color: "var(--chart-2)",
  },
  investments: {
    label: "Investments",
    color: "var(--chart-3)",
  },
  bonus: {
    label: "Bonus",
    color: "var(--chart-4)",
  },
  other: {
    label: "Other",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig

export function ChartPieInteractive() {
  return (
    <ChartContainer
      config={chartConfig}
      className="mx-auto aspect-square max-h-[300px]"
    >
      <PieChart>
        <Pie
          data={chartData}
          dataKey="amount"
          nameKey="category"
        />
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
  )
}
