import { AddCategorySheet } from "@/components/categories/add-category-sheet";
import { CategoriesTable } from "@/components/categories/categories-table";
import { PageDiv } from "@/components/layout/PageDiv";

function CategoriesPage() {
  return (
    <PageDiv>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Categories</h1>
        <AddCategorySheet />
      </div>
      <CategoriesTable />
    </PageDiv>
  )
}

export default CategoriesPage;
