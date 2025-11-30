"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AmountInput } from "../forms/AmountInput";
import {
  useAddTransactionMutation,
  useUpdateTransactionMutation,
} from "@/rtk/transactionSlice";
import { toast } from "sonner";
import { useGetAccountsQuery } from "@/rtk/accountSlice";
import { useGetCategoriesQuery } from "@/rtk/categorySlice";
import { Autocomplete } from "../forms/Autocomplete";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "../ui/calendar";
import { cn } from "@/lib/utils";
import { Textarea } from "../ui/textarea";
import { format } from "date-fns";
import { SearchSelect } from "../forms/SearchSelect";

const formSchema = z.object({
  payee: z
    .string()
    .min(2, "Payee must be at least 2 characters")
    .max(50, "Payee cannot exceed 50 characters"),
  amount: z.coerce.number<number>(),
  date: z.date(),
  accountId: z.string().min(1, "Account is required"),
  categoryId: z.string().optional(),
  notes: z.string().optional(),
});

export type TTransactionForm = z.infer<typeof formSchema>;
export type TTransactionWithId = TTransactionForm & { id?: string };

type TransactionFormProps = {
  initialData?: TTransactionWithId;
  onSuccess?: () => void;
};

export const TransactionForm = ({
  initialData,
  onSuccess,
}: TransactionFormProps) => {
  const [addTransaction, { isLoading: isAdding }] =
    useAddTransactionMutation();
  const [updateTransaction, { isLoading: isUpdating }] =
    useUpdateTransactionMutation();

  const { data: accounts, isLoading: accountsLoading } = useGetAccountsQuery();
  const { data: categories, isLoading: categoriesLoading } =
    useGetCategoriesQuery();

  const form = useForm<TTransactionForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      payee: initialData?.payee ?? "",
      amount:
        typeof initialData?.amount === "number" ? initialData.amount : 0,
      date: initialData?.date ? new Date(initialData.date) : new Date(),
      accountId: initialData?.accountId ?? "",
      categoryId: initialData?.categoryId ?? "",
      notes: initialData?.notes ?? "",
    },
  });

  const isEditing = Boolean(initialData?.id);
  const actionWord = isEditing ? "edit" : "add";
  const isSubmitting = isAdding || isUpdating;

  const onSubmit = async (values: TTransactionForm) => {
    const callApi = async () => {
      if (isEditing && initialData?.id) {
        return updateTransaction({
          id: initialData.id,
          ...values,
        }).unwrap();
      } else {
        return addTransaction(values).unwrap();
      }
    };

    toast.promise(callApi, {
      loading: actionWord + "ing transaction...",
      success: () => {
        onSuccess?.();
        return `${actionWord}ed transaction`;
      },
      error: () => {
        const message = `Failed to ${actionWord} transaction, please try again later`;
        form.setError("root", { message });
        return message;
      },
    });
  };

  const accountOptions =
    accounts?.map((acc) => ({
      value: acc.id,
      label: acc.name,
    })) ?? [];

  const categoryOptions =
    categories?.map((cat) => ({
      value: cat.id,
      label: cat.name,
    })) ?? [];

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4 mt-4 px-4"
      >
        <FormField
          control={form.control}
          name="payee"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Payee</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Amazon, Safeway" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount</FormLabel>
              <FormControl>
                <AmountInput
                  {...field}
                  value={
                    typeof field.value === "number"
                      ? field.value.toString()
                      : field.value
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    className="px-0.5 py-1"
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date > new Date() || date < new Date("1900-01-01")
                    }
                    autoFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="accountId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Account</FormLabel>
              <FormControl>
                <SearchSelect
                  options={accountOptions}
                  value={field.value}
                  onValueChange={field.onChange}
                  placeholder="Select an account"
                  isLoading={accountsLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="categoryId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <FormControl>
                <SearchSelect
                  options={categoryOptions}
                  value={field.value}
                  onValueChange={field.onChange}
                  placeholder="Select a category"
                  isLoading={categoriesLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea placeholder="Optional notes" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button className="w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? isEditing
              ? "Saving..."
              : "Creating..."
            : isEditing
              ? "Save Changes"
              : "Create Transaction"}
        </Button>
      </form>
    </Form>
  );
};
