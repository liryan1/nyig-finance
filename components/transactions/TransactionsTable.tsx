"use client";

import { cn, formatCurrency, getRelativeDate } from "@/lib/utils";
import { useDeleteTransactionMutation, useGetTransactionsQuery } from "@/rtk/transactionSlice";
import { ColumnDef } from "@tanstack/react-table";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { DataTable } from "../datatable/DataTable";
import { DeleteDialog } from "../forms/DeleteDialog";
import { SheetEmbeddedTableProps } from "../forms/SheetContainer";
import { TTransactionWithId } from "./TransactionForm";
import { TableEmbeddedActions } from "../forms/TableEmbeddedActions";
import { TransactionResponse } from "@/rtk/transactionSlice";

const columns: ColumnDef<TransactionResponse>[] = [
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => getRelativeDate(row.original.date),
  },
  {
    accessorKey: "payee",
    header: "Payee",
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount"));
      return (
        <span
          className={cn(
            amount < 0 ? "text-destructive" : "text-emerald-600"
          )}
        >
          {formatCurrency(amount)}
        </span>
      );
    },
  },
  {
    accessorKey: "account",
    header: "Account",
    cell: ({ row }) => row.original.account.name,
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => row.original.category?.name,
  },
  {
    id: "actions",
    cell: ({ row, table }) => <TableEmbeddedActions row={row} table={table} />,
  },
];

export function TransactionsTable({
  setShowSheet,
  setInitialFormData,
}: Pick<SheetEmbeddedTableProps<TTransactionWithId>, 'setInitialFormData' | 'setShowSheet'>) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const acc = searchParams.get("acc") || undefined;
  const { data: transactions, isLoading: getLoading } = useGetTransactionsQuery({ acc });
  const [deleteTransaction, { isLoading: dLoading }] = useDeleteTransactionMutation();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [toDeleteId, setToDeleteId] = useState<string | undefined>(undefined);

  const handleDeleteConfirm = async () => {
    if (toDeleteId) {
      try {
        await deleteTransaction(toDeleteId).unwrap();
        toast.success("Transaction deleted successfully!");
        setShowDeleteDialog(false);
        setToDeleteId(undefined);
        router.refresh();
      } catch (error) {
        toast.error("Failed to delete transaction.");
        console.error("Failed to delete transaction:", error);
      }
    }
  };

  return (
    <>
      <DataTable
        columns={columns}
        filterStorageKey="finance-transactions-filt"
        paginationStorageKey="finance-transactions-pag"
        data={transactions || []}
        loading={getLoading}
        searchFilter={{ placeholder: "Search payees...", column: "payee" }}
        meta={{ setShowSheet, setInitialFormData, setShowDeleteDialog, setToDeleteId }}
      />

      <DeleteDialog
        showDeleteDialog={showDeleteDialog}
        setShowDeleteDialog={setShowDeleteDialog}
        onDeleteConfirm={handleDeleteConfirm}
        dLoading={dLoading}
      />
    </>
  );
}
