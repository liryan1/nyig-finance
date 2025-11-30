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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { AccountType } from "@prisma/client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AmountInput } from "../forms/AmountInput";
import {
  useAddAccountMutation,
  useUpdateAccountMutation,
} from "@/rtk/accountSlice";
import { toast } from "sonner";

const formSchema = z.object({
  name: z
    .string()
    .min(2, "Account name must be at least 2 characters")
    .max(30, "Account name cannot exceed 30 characters"),
  type: z.enum(AccountType).optional(),
  startBalance: z.coerce.number<number>(),
});

export type TAccountForm = z.infer<typeof formSchema>;
export type TAccountWithId = TAccountForm & { id?: string };

type AccountFormProps = {
  initialData?: TAccountWithId;
  onSuccess?: () => void;
};

export const AccountForm = ({ initialData, onSuccess }: AccountFormProps) => {
  const [addAccount, { isLoading: isAdding }] = useAddAccountMutation();
  const [updateAccount, { isLoading: isUpdating }] = useUpdateAccountMutation();

  const form = useForm<TAccountForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      type: initialData?.type ?? AccountType.CHECKING,
      startBalance:
        typeof initialData?.startBalance === "number"
          ? initialData.startBalance
          : 0,
    },
  });

  const isEditing = Boolean(initialData?.id);
  const actionWord = isEditing ? "edit" : "add";
  const isSubmitting = isAdding || isUpdating;

  const onSubmit = async (values: TAccountForm) => {
    const callApi = async () => {
      if (isEditing && initialData?.id) {
        return updateAccount({
          id: initialData.id,
          ...values,
        }).unwrap();
      } else {
        return addAccount(values).unwrap();
      }
    };

    toast.promise(callApi, {
      loading: actionWord + "ing account...",
      success: () => {
        onSuccess?.();
        return `${actionWord}ed account`;
      },
      error: () => {
        const message = `Failed to ${actionWord} account, please try again later`;
        form.setError("root", { message });
        return message;
      },
    });
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4 mt-4 px-4"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Account Name</FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g. Chase checking, Sofi savings"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Account Type</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value ?? AccountType.CHECKING}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an account type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.values(AccountType).map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {!isEditing && <FormField
          control={form.control}
          name="startBalance"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Starting Balance</FormLabel>
              <FormControl>
                {/* Ensure AmountInput receives a string value if it expects text */}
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
        />}

        <Button className="w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? isEditing
              ? "Saving..."
              : "Creating..."
            : isEditing
              ? "Save Changes"
              : "Create Account"}
        </Button>
      </form>
    </Form>
  );
};
