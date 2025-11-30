"use client";


import { cn, formatCurrency } from "@/lib/utils";
import { useDeleteAccountMutation, useGetAccountsQuery } from "@/rtk/accountSlice";
import { Account } from "@prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { MoreVerticalIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { type Dispatch, type SetStateAction, useState } from "react";
import { toast } from "sonner";
import { DataTable } from "../datatable/DataTable";
import { DeleteDialog } from "../forms/DeleteDialog";
import { SheetEmbeddedTableProps } from "../forms/SheetContainer";
import { Badge } from "../ui/badge";
import { TAccountWithId } from "./AccountForm";
import { TableEmbeddedActions } from "../forms/TableEmbeddedActions";

type AccountRow = Omit<Account, 'userId'> & { balance: number };

const columns: ColumnDef<AccountRow>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => row.original.type.replace(/_/g, " "),
  },
  {
    accessorKey: "startBalance",
    header: "Starting Balance",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("startBalance"));
      return formatCurrency(amount);
    },
  },
  {
    accessorKey: "totalIncome",
    header: "Total Income",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("totalIncome"));
      return formatCurrency(amount);
    },
  },
  {
    accessorKey: "totalExpense",
    header: "Total Expense",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("totalExpense"));
      return formatCurrency(amount);
    },
  },
  {
    accessorKey: "balance",
    header: "Balance",
    cell: ({ row }) => {
      const amount = row.original.balance; // Access directly from the row.original
      return <Badge
        className={cn(
          "px-2 py-1 text-sm font-semibold",
          amount < 0
            ? "bg-destructive/20 text-destructive"
            : "bg-blue-500/20 text-blue-500"
        )}
      >
        {formatCurrency(amount)}
      </Badge>
    },
  },
  {
    id: "actions",
    cell: ({ row, table }) => <TableEmbeddedActions row={row} table={table} />,
  },
];

export function AccountsTable({
  setShowSheet,
  setInitialFormData,
}: Pick<SheetEmbeddedTableProps<TAccountWithId>, 'setInitialFormData' | 'setShowSheet'>) {
  const router = useRouter();
  const { data: accounts, isLoading: getLoading } = useGetAccountsQuery();
  const [deleteAccount, { isLoading: dLoading }] = useDeleteAccountMutation();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [toDeleteId, setToDeleteId] = useState<string | undefined>(undefined);

  const handleDeleteConfirm = async () => {
    if (toDeleteId) {
      try {
        await deleteAccount(toDeleteId).unwrap();
        toast.success("Account deleted successfully!");
        setShowDeleteDialog(false);
        setToDeleteId(undefined);
        router.refresh();
      } catch (error) {
        toast.error("Failed to delete account.");
        console.error("Failed to delete account:", error);
      }
    }
  };

  // Calculate balance for each account
  const accountsWithBalance = accounts?.map(account => ({
    ...account,
    balance: account.startBalance + account.totalIncome - account.totalExpense
  })) || [];

  return (
    <>
      <DataTable
        columns={columns}
        filterStorageKey="finance-accounts-filt"
        paginationStorageKey="finance-accounts-pag"
        data={accountsWithBalance}
        loading={getLoading}
        searchFilter={{ placeholder: "Search account names", column: "name" }}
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
