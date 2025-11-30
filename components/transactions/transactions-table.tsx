"use client";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ColumnDef } from "@tanstack/react-table";
import { MoreVerticalIcon } from "lucide-react";
import { DataTable } from "../datatable/DataTable";
import data from "./data.json";
import { formatCurrency, cn } from "@/lib/utils";
import { Badge } from "../ui/badge";

const columns: ColumnDef<any>[] = [
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => {
      const date = new Date(row.getValue("date"));
      const formatted = date.toLocaleDateString("en-US");
      return <span className="text-xs">{formatted}</span>;
    },
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => {
      return row.original.category?.name;
    },
  },
  {
    accessorKey: "payee",
    header: "Payee",
  },
  {
    accessorKey: "notes",
    header: "Notes",
    cell: ({ row }) => {
      const raw = row.original.notes
      return <span className="text-xs text-muted-foreground">{(raw && raw.length > 30) ? raw.slice(0, 27) + "..." : raw}</span>;
    },
  },
  {
    accessorKey: "account",
    header: "Account",
    cell: ({ row }) => {
      return row.original.account?.name;
    },
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount")) / 100;
      return <Badge
        className={cn(
          "px-2 py-1 text-sm font-medium",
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
          <DropdownMenuSeparator />
          <DropdownMenuItem>Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

export function TransactionsTable() {
  // The data from the json file is not a valid date, so we need to convert it
  const transactions = data.map(d => ({ ...d, date: new Date(d.date) }))
  return <DataTable
    columns={columns}
    filterStorageKey="finance-transactions-filt"
    paginationStorageKey="finance-transactions-pag"
    data={transactions}
    searchFilter={{ placeholder: "Search payees", column: "payee" }}
  />;
}
