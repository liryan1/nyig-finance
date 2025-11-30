"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from "@/components/ui/sheet";
import { useMounted } from "@/hooks/use-mounted";
import { type Dispatch, type SetStateAction } from "react";

/**
 * State used to trigger sheet form open and edit
 */
export type SheetEmbeddedTableProps<T> = {
  setShowSheet: Dispatch<SetStateAction<boolean>>;
  setInitialFormData: Dispatch<SetStateAction<T | undefined>>;
  setShowDeleteDialog: Dispatch<SetStateAction<boolean>>;
  setToDeleteId: Dispatch<SetStateAction<string | undefined>>;
}

interface SheetContainerProps {
  title: string;
  description: string;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  children?: React.ReactNode;
}

export function SheetContainer({
  title,
  description,
  isOpen,
  onOpenChange,
  trigger,
  children
}: SheetContainerProps) {
  const mounted = useMounted();

  if (!mounted) {
    return null;
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>
            {description}
          </SheetDescription>
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  );
};
