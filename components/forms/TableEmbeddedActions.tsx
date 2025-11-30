import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Row, Table } from "@tanstack/react-table";
import { MoreVerticalIcon } from "lucide-react";
import { SheetEmbeddedTableProps } from "./SheetContainer";

export function TableEmbeddedActions<TRow, TForm>({ row, table }: { row: Row<TRow>, table: Table<TRow> }) {
  const { setShowSheet, setInitialFormData, setShowDeleteDialog, setToDeleteId } = table.options.meta as SheetEmbeddedTableProps<TForm>;
  return (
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
        <DropdownMenuItem
          onSelect={() => {
            setShowSheet(true);
            setInitialFormData(row.original as any);
          }}
        >
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            setToDeleteId((row.original as any).id);
            setShowDeleteDialog(true);
          }}
          className="text-destructive"
        >
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
