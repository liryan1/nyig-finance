"use client"

import { DataTablePagination } from "@/components/datatable/DataTablePagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import useLocalStorage from "@/hooks/use-local-storage";
import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";
import {
  ColumnDef,
  ColumnFiltersState,
  PaginationState,
  Table as ReactTable,
  Row,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../labels/Spinner";
import {
  DataTableToolbar,
  DataTableToolbarFacetedFilter,
  DataTableToolbarSearchFilter,
} from "./DataTableToolbar";

export const pageSizes = [10, 20, 30, 40, 50, 100, 999] as const;
type PageSize = (typeof pageSizes)[number];
const defaultPageSize = 10;
const defaultFilterStorageKey = "admin-throwaway-filter-storage";
const defaultPaginationStorageKey = "admin-throwaway-pagination-storage";

interface DataTableProps<TData, TValue> {
  /**
   * key for table column filters that is persisted in local storage
   * required if hidePagination is false
   */
  filterStorageKey?: string;
  /**
   * paginationStorageKey
   * required if hidePagination is false
   */
  paginationStorageKey?: string;
  /**
   * Columns in the data table
   */
  columns: ColumnDef<TData, TValue>[];
  /**
   * data rows
   */
  data: TData[];
  /**
   * Array of faceted filters, each filtering one column
   */
  facetedFilters?: DataTableToolbarFacetedFilter[];
  /**
   * Search filter for a specific column in the table
   */
  searchFilter?: DataTableToolbarSearchFilter;
  /**
   * Custom initial page size for the table
   * @default 20
   */
  iPageSize?: PageSize;
  /**
   * Custom actions, typically for selecting multiple rows
   */
  CustomActions?: React.ComponentType<{ table: ReactTable<TData> }>;
  /**
   * Enable checkboxes to select rows
   */
  enableRowSelection?: boolean | ((row: Row<TData>) => boolean);
  /**
   * Hide the pagination toolbar at the bottom of the table
   */
  hidePagination?: boolean;
  /**
   * Additional tailwind styles to pass
   */
  className?: string;
  /**
   * Title of the table
   */
  title?: string;
  /**
   * Render loading icon
   */
  loading?: boolean;
}

export function DataTable<TData, TValue>({
  filterStorageKey,
  paginationStorageKey,
  columns,
  data,
  facetedFilters,
  searchFilter,
  iPageSize,
  CustomActions,
  enableRowSelection,
  hidePagination,
  className,
  title,
  loading,
}: DataTableProps<TData, TValue>) {
  const hasMounted = useMounted();

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useLocalStorage<ColumnFiltersState>(
    filterStorageKey ?? defaultFilterStorageKey,
    [],
  );
  const [pagination, setPagination] = useLocalStorage<PaginationState>(
    paginationStorageKey ?? defaultPaginationStorageKey,
    {
      pageSize: iPageSize ?? defaultPageSize,
      pageIndex: 0,
    },
  );
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    enableRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility: columnVisibility,
      rowSelection,
      pagination,
    },
    initialState: {
      pagination,
    },
  });

  let body = undefined;
  if (loading) {
    body = (
      <TableRow>
        <TableCell colSpan={columns.length} className="h-24 relative">
          <Spinner className="w-9 h-9" />
        </TableCell>
      </TableRow>
    );
  } else if (table.getRowModel().rows?.length) {
    body = (
      <>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </>
    );
  } else {
    body = (
      <TableRow>
        <TableCell colSpan={columns.length} className="h-24 text-center">
          No results.
        </TableCell>
      </TableRow>
    );
  }

  // If hiding pagination, set pageSize to max to avoid hidden rows
  // Otherwise the user cannot access hidden rows
  if (hidePagination) {
    try {
      if (pagination.pageSize !== 999 && pagination.pageSize < data.length) {
        setPagination({ ...pagination, pageSize: 999 });
        toast.success("Max row setting on the table was too low. Increased the setting to display hidden rows in the table");
      }
    } catch (error) {
      toast.error("Failed to set maximum pagination. There may be some hidden rows in the table. Please contact support.");
    }
  }

  if (!hasMounted) {
    return null;
  }

  return (
    <div className={cn("flex flex-col gap-2 rounded-md border p-2", className)}>
      {title && <div>{title}</div>}
      <DataTableToolbar
        table={table}
        searchFilter={searchFilter}
        facetedFilters={facetedFilters}
        CustomActions={CustomActions}
        enableRowSelection={!!enableRowSelection}
      />
      <div className={hidePagination ? "" : "min-h-[550px]"}>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>{body}</TableBody>
        </Table>
      </div>

      {!hidePagination && (
        <DataTablePagination table={table} enableRowSelection={!!enableRowSelection} />
      )}
    </div>
  );
}
