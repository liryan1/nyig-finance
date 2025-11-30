"use client";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Account } from "@prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { MoreVerticalIcon } from "lucide-react";
import { DataTable } from "../datatable/DataTable";
import data from "./data.json";
import { Badge } from "../ui/badge";
import { formatCurrency, cn } from "@/lib/utils";

const columns: ColumnDef<Omit<Account, 'userId'>>[] = [
  {
    accessorKey: "name",
    header: "Name",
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
      const amount = parseFloat(row.getValue("balance"));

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
    cell: () => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="flex size-8 text-muted-foreground data-[state=open]:bg-muted"
            size="icon"
          >
            <MoreVerticalIcon />
            <span className="sr-only">Open menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-32">
          <DropdownMenuItem>Edit</DropdownMenuItem>
          <DropdownMenuItem>View Transactions</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

export function AccountsTable() {
  return <DataTable
    columns={columns}
    filterStorageKey="finance-accounts-filt"
    paginationStorageKey="finance-accounts-pag"
    data={data}
    searchFilter={{ placeholder: "Search account names", column: "name" }}
  />;
}
