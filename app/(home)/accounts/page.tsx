"use client";

import { PageDiv } from "@/components/layout/PageDiv";
import { Button } from "@/components/ui/button";
import { SheetTrigger } from "@/components/ui/sheet";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { AccountForm, TAccountWithId } from "@/components/accounts/AccountForm";
import { SheetContainer } from "@/components/forms/SheetContainer";
import { AccountsTable } from "@/components/accounts/AccountsTable";

function AccountsPage() {
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [initialFormData, setInitialFormData] = useState<TAccountWithId | undefined>(undefined);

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
        Add Account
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
        <h1 className="text-2xl font-bold">Accounts</h1>
        <SheetContainer
          title={isEditing ? "Edit Account" : "Add a new account"}
          description={isEditing ? "Edit an existing account." : "Create a new account to source transactions."}
          isOpen={showEditSheet}
          onOpenChange={handleOpenChange}
          trigger={trigger}
        >
          <AccountForm initialData={initialFormData} onSuccess={handleFormSubmitSuccess} />
        </SheetContainer>
      </div>
      <AccountsTable setInitialFormData={setInitialFormData} setShowSheet={setShowEditSheet} />
    </PageDiv>
  )
}

export default AccountsPage;
