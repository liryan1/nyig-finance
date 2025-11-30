"use client"

import { CategoriesTable } from "@/components/categories/CategoriesTable";
import { CategoryForm, type TCategoryWithId } from "@/components/categories/CategoryForm";
import { PageDiv } from "@/components/layout/PageDiv";
import { SheetContainer } from "@/components/forms/SheetContainer";
import { Button } from "@/components/ui/button";
import { SheetTrigger } from "@/components/ui/sheet";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

function CategoriesPage() {
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [initialFormData, setInitialFormData] = useState<TCategoryWithId | undefined>(undefined);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setInitialFormData(undefined);
    }
    setShowEditSheet(open);
  }

  const isEditing = !!initialFormData
  const trigger = (
    <SheetTrigger asChild>
      <Button>
        <PlusIcon className="size-4" />
        Add Category
      </Button>
    </SheetTrigger>
  )

  const handleFormSubmitSuccess = () => {
    if (isEditing) {
      setShowEditSheet(false);
    }
    setInitialFormData(undefined);
  }

  return (
    <PageDiv>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Categories</h1>
        <SheetContainer
          title={isEditing ? "Edit Category" : "Add a new category"}
          description={isEditing ? "Edit an existing category." : "Create a new category to organize your transactions."}
          isOpen={showEditSheet}
          onOpenChange={handleOpenChange}
          trigger={trigger}
        >
          <CategoryForm initialData={initialFormData} onSuccess={handleFormSubmitSuccess} />
        </SheetContainer>
      </div>
      <CategoriesTable setInitialFormData={setInitialFormData} setShowSheet={setShowEditSheet} />
    </PageDiv>
  )
}

export default CategoriesPage;
