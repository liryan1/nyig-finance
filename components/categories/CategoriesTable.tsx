"use client";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getRelativeDate } from "@/lib/utils";
import { CategoryResponse, useDeleteCategoryMutation, useGetCategoriesQuery } from "@/rtk/categorySlice";
import { ColumnDef } from "@tanstack/react-table";
import { MoreVerticalIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DataTable } from "../datatable/DataTable";
import { DeleteDialog } from "../forms/DeleteDialog";
import { SheetEmbeddedTableProps } from "../forms/SheetContainer";
import { TCategoryWithId } from "./CategoryForm";
import { TableEmbeddedActions } from "../forms/TableEmbeddedActions";

const columns: ColumnDef<CategoryResponse>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "updatedAt",
    header: "Updated",
    cell: ({ row }) => getRelativeDate(row.original.updatedAt)
  },
  {
    id: "actions",
    cell: ({ row, table }) => <TableEmbeddedActions row={row} table={table} />,
  },
];

export function CategoriesTable({
  setShowSheet,
  setInitialFormData,
}: Pick<SheetEmbeddedTableProps<TCategoryWithId>, 'setInitialFormData' | 'setShowSheet'>) {
  const { data, isLoading: getLoading } = useGetCategoriesQuery();
  const [deleteCategory, { isLoading: dLoading }] = useDeleteCategoryMutation();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [toDeleteId, setToDeleteId] = useState<string | undefined>(undefined);

  const handleDeleteConfirm = async () => {
    if (toDeleteId) {
      try {
        await deleteCategory(toDeleteId).unwrap();
        toast.success("Category deleted successfully.");
        setShowDeleteDialog(false);
        setToDeleteId(undefined);
      } catch (error) {
        toast.error("Failed to delete category.");
        console.error("Failed to delete category:", error);
      }
    }
  };

  return (
    <>
      <DataTable
        columns={columns}
        filterStorageKey="finance-categories-filt"
        paginationStorageKey="finance-categories-pag"
        data={data}
        loading={getLoading}
        searchFilter={{ placeholder: "Search category names", column: "name" }}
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
