import { ChartAreaInteractive } from "@/components/chart-area-interactive";
import { PageDiv } from "@/components/layout/PageDiv";
import { DateRangeFilter } from "@/components/DateRangeFilter";
import { DataGrid } from "./data-grid";
import { ChartPieInteractive } from "@/components/chart-pie-interactive";
import { TransactionCharts } from "@/components/TransactionCharts";

export default async function Home() {
  return (
    <PageDiv className="space-y-6">
      <div className="flex items-center justify-between">

        <h1 className="text-2xl font-bold">Dashboard</h1>
        <DateRangeFilter />
      </div>
      <DataGrid />
      <TransactionCharts />
    </PageDiv>
  );
}
