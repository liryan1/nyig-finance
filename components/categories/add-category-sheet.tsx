"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger
} from "@/components/ui/sheet";
import { PlusIcon } from "lucide-react";
import { AddCategoryForm } from "./add-category-form";
import { useMounted } from "@/hooks/use-mounted";

export const AddCategorySheet = () => {
  const mounted = useMounted();

  if (!mounted) {
    return null;
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button>
          <PlusIcon className="size-4" />
          Add Category
        </Button>
      </SheetTrigger>
      <AddCategoryForm />
    </Sheet>
  );
};