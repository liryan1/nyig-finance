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
import { useAddCategoryMutation, useUpdateCategoryMutation } from "@/rtk/categorySlice";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
});

export type TCategoryForm = z.infer<typeof formSchema>;
export type TCategoryWithId = TCategoryForm & { id?: string };

export const CategoryForm = ({
  initialData,
  onSuccess,
}: {
  initialData?: TCategoryWithId;
  onSuccess?: () => void;
}) => {
  const [addCategory, { isLoading: isAdding }] = useAddCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();

  const form = useForm<TCategoryForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialData?.name ?? "",
    },
  });

  const isEditing = Boolean(initialData?.id);
  const actionWord = isEditing ? "edit" : "add";
  const isSubmitting = isAdding || isUpdating;

  const onSubmit = async (values: TCategoryForm) => {
    const callApi = async () => {
      if (isEditing && initialData?.id) {
        return updateCategory({
          id: initialData.id,
          ...values,
        }).unwrap();
      } else {
        return addCategory(values).unwrap();
      }
    }
    toast.promise(callApi, {
      loading: actionWord + "ing category...",
      success: () => {
        onSuccess?.();
        return `${actionWord}ed category`
      },
      error: () => {
        const message = `Failed to ${actionWord} category, please try again later`
        form.setError("root", { message, })
        return message
      },
    })
  };

  return (

    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-8 mt-4 px-4"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Groceries, Rent, etc." {...field} />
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
              : "Create Category"}
        </Button>
      </form>
    </Form>
  );
};
