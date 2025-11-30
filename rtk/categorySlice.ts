
import { Category } from "@prisma/client";
import { apiSlice } from "./api";
import { CATEGORY_TAG } from "./api";

export type CategoryResponse = Pick<Category, 'id' | 'name' | 'updatedAt'>;

export const categoryApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<CategoryResponse[], void>({
      query: () => "categories",
      providesTags: (result) =>
        result
          ? [
            ...result.map(({ id }) => ({ type: CATEGORY_TAG, id } as const)),
            { type: CATEGORY_TAG, id: "LIST" },
          ]
          : [{ type: CATEGORY_TAG, id: "LIST" }],
    }),
    addCategory: builder.mutation<void, Partial<CategoryResponse>>({
      query: (body) => ({
        url: "categories",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: CATEGORY_TAG, id: "LIST" }],
    }),
    updateCategory: builder.mutation<void, Pick<CategoryResponse, "id"> & Partial<CategoryResponse>>({
      query: ({ id, ...patch }) => ({
        url: `categories/${id}`,
        method: "PATCH",
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: CATEGORY_TAG, id }],
    }),
    deleteCategory: builder.mutation<void, string>({
      query: (id) => ({
        url: `categories/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [{ type: CATEGORY_TAG, id }],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useAddCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoryApi;
