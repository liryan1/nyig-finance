"use client";

import { useMounted } from "@/hooks/use-mounted";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger
} from "@/components/ui/sheet";
import { PlusIcon } from "lucide-react";
import { AddTransactionForm } from "./add-transaction-form";

export const AddTransactionSheet = () => {
  const mounted = useMounted();

  if (!mounted) {
    return null;
  }
  
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button>
          <PlusIcon className="size-4" />
          Add Transaction
        </Button>
      </SheetTrigger>
      <AddTransactionForm />
    </Sheet>
  );
};