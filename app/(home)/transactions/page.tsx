"use client";

import { PageDiv } from "@/components/layout/PageDiv";
import { TransactionsTable } from "@/components/transactions/TransactionsTable";
import { Button } from "@/components/ui/button";
import { SheetContainer } from "@/components/forms/SheetContainer";
import {
  TTransactionWithId,
  TransactionForm,
} from "@/components/transactions/TransactionForm";
import { useState } from "react";
import { PlusIcon, UploadIcon } from "lucide-react";
import { SheetTrigger } from "@/components/ui/sheet";
import { BulkUploadDialog } from "@/components/transactions/BulkUploadDialog";

function BulkImportButton() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        <UploadIcon className="size-4" />
        Bulk Import
      </Button>
      <BulkUploadDialog isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}

function TransactionsPage() {
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [initialFormData, setInitialFormData] = useState<
    TTransactionWithId | undefined
  >(undefined);

  const isEditing = !!initialFormData?.id;
  const sheetTitle = isEditing ? "Edit Transaction" : "Add New Transaction";
  const sheetDescription = isEditing
    ? "Update the details of your transaction."
    : "Add a new transaction to your account.";

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setInitialFormData(undefined);
    }
    setShowEditSheet(open);
  };

  const trigger = (
    <SheetTrigger asChild>
      <Button>
        <PlusIcon className="size-4" />
        Add Transaction
      </Button>
    </SheetTrigger>
  );

  const handleFormSubmitSuccess = () => {
    if (isEditing) {
      setShowEditSheet(false);
    }
    setInitialFormData(undefined);
  };

  return (
    <PageDiv>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Transactions</h1>
        <div className="flex items-center gap-2">
          <BulkImportButton />
          <SheetContainer
            title={sheetTitle}
            description={sheetDescription}
            isOpen={showEditSheet}
            onOpenChange={handleOpenChange}
            trigger={trigger}
          >
            <TransactionForm
              initialData={initialFormData}
              onSuccess={handleFormSubmitSuccess}
            />
          </SheetContainer>
        </div>
      </div>
      <TransactionsTable
        setInitialFormData={setInitialFormData}
        setShowSheet={setShowEditSheet}
      />
    </PageDiv>
  );
}

export default TransactionsPage;

