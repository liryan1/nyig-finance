"use client"

import { RowModel, Table } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import exportFromJSON from "export-from-json";
import { IoMdDownload } from "react-icons/io";
import { PiExport } from "react-icons/pi";

const excludedColumns = ["select", "actions"];

function camelCaseToCapitalizedWords(input: string): string {
  return input
    .replace(/([a-z])(?=[A-Z])/g, "$1 ")
    .replace(/\b\w/g, (char: string) => char.toUpperCase());
}

interface DataTableExportProps<TData> {
  table: Table<TData>;
  enableRowSelection?: boolean;
}

export function DataTableExport<TData>({ table, enableRowSelection }: DataTableExportProps<TData>) {
  const handleExportAll = () => {
    handleExport(table.getCoreRowModel());
  };

  const handleExportSelected = () => {
    handleExport(table.getSelectedRowModel());
  };

  const handleExport = (rowModel: RowModel<TData>) => {
    const fileName = "admin-table";
    const exportType = exportFromJSON.types.csv;
    const fields: Record<string, string> = {};
    table
      .getAllColumns()
      .map((c) => c.id)
      .forEach((f) => {
        if (!excludedColumns.includes(f)) {
          fields[f] = camelCaseToCapitalizedWords(f);
        }
      });

    const data = rowModel.flatRows.map((row) => {
      const renderedRow = {} as Record<string, string>;
      // If the render method returns a string, use it; otherwise fallback to original value
      row.getAllCells().forEach((cell) => {
        const col = cell.column;
        const renderedValue = (col.columnDef as any).cell({ row });
        if (typeof renderedValue === "string") {
          renderedRow[col.id] = renderedValue;
        } else {
          renderedRow[col.id] = (row.original as any)[col.id];
        }
      });
      return renderedRow;
    });
    exportFromJSON({ data, fileName, exportType, fields });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 lg:flex">
          <PiExport className="mr-2 h-4 w-4" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {enableRowSelection && (
          <DropdownMenuItem onClick={handleExportSelected}>
            <IoMdDownload className="mr-2 h-4 w-4" />
            Selected rows
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={handleExportAll}>
          <IoMdDownload className="mr-2 h-4 w-4" />
          Entire table
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
