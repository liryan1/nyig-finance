import { TransactionsAreaChart } from "@/components/dashboard/TransactionsAreaChart";
import { CategoriesPieChart } from "@/components/dashboard/CategoriesPieChart";
import { DateRangeFilter } from "@/components/forms/DateRangeFilter";
import { PageDiv } from "@/components/layout/PageDiv";
import { AccountsCardRow } from "../../components/dashboard/AccountsCardRow";
import { AccountFilter } from "@/components/forms/AccountFilter";

export default async function Home() {
  return (
    <PageDiv className="space-y-2 sm:space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-2">
          <AccountFilter />
          <DateRangeFilter />
        </div>
      </div>
      <AccountsCardRow />
      <div className="grid sm:grid-cols-3 sm:gap-6">
        <TransactionsAreaChart className="sm:col-span-2" />
        <CategoriesPieChart />
      </div>
    </PageDiv>
  );
}
