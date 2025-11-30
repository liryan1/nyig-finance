"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency, parseSeparatedText } from "@/lib/utils";
import { useGetAccountsQuery } from "@/rtk/accountSlice";
import { useGetCategoriesQuery } from "@/rtk/categorySlice";
import { useAddTransactionsMutation } from "@/rtk/transactionSlice";
import { Transaction } from "@prisma/client";
import { useState } from "react";
import { toast } from "sonner";
import { TAccountWithId } from "../accounts/AccountForm";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Textarea } from "../ui/textarea";

type BulkUploadDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

enum STEPS {
  UPLOAD = 0,
  CONFIRM = 1,
  COMPLETE = 2,
}

const requiredFields = ["date", "payee", "amount"];

export function BulkUploadDialog({ isOpen, onClose }: BulkUploadDialogProps) {
  const [step, setStep] = useState(STEPS.UPLOAD);
  const [text, setText] = useState("");
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<Partial<Transaction>[]>([]);

  const { data: accounts, isLoading: isLoadingAccounts } = useGetAccountsQuery();
  const { data: categories, isLoading: isLoadingCategories } = useGetCategoriesQuery();
  const [addTransactions, { isLoading: isAddingTransactions }] = useAddTransactionsMutation();

  const handleContinue = () => {
    if (!selectedAccountId) {
      toast.error("Please select an account.");
      return;
    }
    const parsed = parseSeparatedText(text, requiredFields);

    const transactions = parsed.map(row => {
      const category = categories?.find(c => c.name.toLowerCase() === row.category?.toLowerCase());
      return {
        ...row,
        accountId: selectedAccountId,
        categoryId: category?.id,
      }
    })

    setParsedData(transactions);
    setStep(STEPS.CONFIRM);
  };

  const handleConfirm = async () => {
    try {
      await addTransactions(parsedData).unwrap();
      toast.success("Transactions imported successfully!");
      setStep(STEPS.COMPLETE);
    } catch (error) {
      toast.error("Failed to import transactions.");
      console.error(error);
    }
  };

  const handleClose = () => {
    setText("");
    setSelectedAccountId(null);
    setParsedData([]);
    setStep(STEPS.UPLOAD);
    onClose();
  }

  const selectedAccount = accounts?.find(a => a.id === selectedAccountId);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Bulk Import Transactions</DialogTitle>
          <DialogDescription>
            Each line should contain date, payee, and amount, separated by a comma, tab, or space. An optional category name (must exactly match, case insensitive) can be added as the fourth item.
          </DialogDescription>
        </DialogHeader>

        {step === STEPS.UPLOAD && (
          <div className="space-y-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="account" className="text-right">
                Account
              </Label>
              <Select onValueChange={setSelectedAccountId} disabled={isLoadingAccounts}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select an account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts?.map((acc: TAccountWithId) => (
                    <SelectItem key={acc.id} value={acc.id || acc.name}>
                      {acc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Textarea
              className="h-48"
              placeholder="Paste your transactions here..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
        )}

        {step === STEPS.CONFIRM && (
          <div>
            <h3 className="mb-2 text-lg font-semibold">Confirm Transactions for: {selectedAccount?.name}</h3>
            <div className="max-h-96 overflow-y-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Payee</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Category</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedData.map((tx, i) => (
                    <TableRow key={i}>
                      <TableCell>{new Date(tx.date!).toLocaleDateString()}</TableCell>
                      <TableCell>{tx.payee}</TableCell>
                      <TableCell>{formatCurrency(tx.amount as number)}</TableCell>
                      <TableCell>{categories?.find(c => c.id === tx.categoryId)?.name || 'Uncategorized'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {step === STEPS.COMPLETE && (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-emerald-600">Import Complete!</h2>
            <p>{parsedData.length} transactions have been successfully imported.</p>
          </div>
        )}

        <DialogFooter className="justify-between">
          {step === STEPS.UPLOAD && (
            <Button onClick={handleContinue} disabled={!text || !selectedAccountId}>
              Continue
            </Button>
          )}
          {step === STEPS.CONFIRM && (
            <>
              <Button variant="outline" onClick={() => setStep(STEPS.UPLOAD)}>Back</Button>
              <Button onClick={handleConfirm} disabled={isAddingTransactions}>
                {isAddingTransactions ? 'Importing...' : 'Confirm'}
              </Button>
            </>
          )}
          {step === STEPS.COMPLETE && (
            <Button onClick={handleClose}>Done</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

