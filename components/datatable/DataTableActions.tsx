"use client"

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MdContentPasteGo, MdEdit, MdMoreHoriz } from "react-icons/md";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface DataTableActionsProps {
  id: string;
  children?: React.ReactNode;
  editPath?: string;
  hideCopyId?: boolean;
}

export function DataTableActions({ id, children, editPath, hideCopyId }: DataTableActionsProps) {
  const router = useRouter();
  return (
    <div className="flex">
      <Button
        className="h-8 w-8 p-0 m-0"
        variant="ghost"
        size="icon"
        onClick={() => router.push(`${editPath ?? "edit"}/${id}`)}
      >
        <MdEdit className="h-5 w-5" />
      </Button>
      {(children || !hideCopyId) && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0 m-0">
              <span className="sr-only">Open menu</span>
              <MdMoreHoriz className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {children}
            {!hideCopyId && (
              <TableMenuItem
                Icon={MdContentPasteGo}
                text="Copy ID"
                onClick={() => navigator.clipboard.writeText(id)}
              />
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

interface TableMenuItemProps {
  Icon: React.ComponentType<{ className: string }>;
  text?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement> | undefined;
  className?: string;
  iconSize?: number;
  preventDefault?: boolean;
}

export function TableMenuItem(props: TableMenuItemProps) {
  const iconSize = props.iconSize ?? 5;
  return (
    <DropdownMenuItem
      onClick={(e) => {
        props.preventDefault && e.preventDefault();
        props.onClick && props.onClick(e);
      }}
      className={cn("flex items-center gap-2", props.className)}
    >
      <props.Icon className={`h-${iconSize} w-${iconSize}`} />
      {props.text}
    </DropdownMenuItem>
  );
}
