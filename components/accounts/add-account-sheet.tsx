"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger
} from "@/components/ui/sheet";
import { PlusIcon } from "lucide-react";
import { AddAccountForm } from "./add-account-form";
import { useMounted } from "@/hooks/use-mounted";

export const AddAccountSheet = () => {
  const mounted = useMounted();

  if (!mounted) {
    return null;
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button>
          <PlusIcon className="size-4" />
          Add Account
        </Button>
      </SheetTrigger>
      <AddAccountForm />
    </Sheet>
  );
};