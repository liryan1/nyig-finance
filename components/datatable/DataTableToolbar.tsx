"use client"

import { XIcon } from "lucide-react";
import { Table } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTableFacetedFilter } from "@/components/datatable/DataTableFacetedFilter";
import { DataTableViewOptions } from "@/components/datatable/DataTableViewOptions";
import { DataTableExport } from "./DataTableExport";

export interface DataTableToolbarFacetedFilter {
  column: string;
  title: string;
  options: {
    label: string;
    value: string;
    icon?: React.ComponentType<{ className?: string }>;
  }[];
}

export interface DataTableToolbarSearchFilter {
  /**
   * search filter is not rendered if column is not in the table
   */
  column: string;
  placeholder?: string;
}

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
  searchFilter?: DataTableToolbarSearchFilter;
  facetedFilters?: DataTableToolbarFacetedFilter[];
  CustomActions?: React.ComponentType<{ table: Table<TData> }>;
  showViewOptions?: boolean;
  enableRowSelection?: boolean;
}

export function DataTableToolbar<TData>({
  table,
  facetedFilters,
  searchFilter,
  CustomActions,
  showViewOptions,
  enableRowSelection,
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0;

  if (!CustomActions && !searchFilter && !facetedFilters) {
    return <></>;
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-wrap items-center sm:space-x-2">
        {CustomActions && <CustomActions table={table} />}
        {searchFilter && table.getColumn(searchFilter.column) && (
          <Input
            placeholder={searchFilter.placeholder}
            value={(table.getColumn(searchFilter.column)?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn(searchFilter.column)?.setFilterValue(event.target.value)
            }
            className="h-8 w-[150px] lg:w-[250px]"
          />
        )}
        {facetedFilters?.map((f) =>
          table.getColumn(f.column) ? (
            <DataTableFacetedFilter
              key={f.column}
              column={table.getColumn(f.column)}
              title={f.title}
              options={f.options}
            />
          ) : (
            <></>
          ),
        )}
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-8 px-2 lg:px-3"
          >
            Reset
            <XIcon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="flex gap-2">
        <DataTableExport table={table} enableRowSelection={enableRowSelection} />
        {showViewOptions && <DataTableViewOptions table={table} />}
      </div>
    </div>
  );
}
