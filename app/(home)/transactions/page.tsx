import { TransactionsTable } from "@/components/transactions/transactions-table";
import { PageDiv } from "@/components/layout/PageDiv";
import { AddTransactionSheet } from "@/components/transactions/add-transaction-sheet";

function TransactionsPage() {
  return (
    <PageDiv>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Transactions</h1>
        <AddTransactionSheet />
      </div>
      <TransactionsTable />
    </PageDiv>
  )
}

export default TransactionsPage;
