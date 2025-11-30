import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/authOptions";
import { subDays, parseISO, format } from "date-fns";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const to = searchParams.get("to")
      ? parseISO(searchParams.get("to")!)
      : new Date();
    const from = searchParams.get("from")
      ? parseISO(searchParams.get("from")!)
      : subDays(to, 29);
    const acc = searchParams.get("acc");

    const transactions = await db.transaction.findMany({
      where: {
        account: { 
          userId: session.user.id,
          ...(acc ? { name: acc } : {}),
        },
        date: { gte: from, lte: to },
      },
      include: { category: true },
      orderBy: { date: "asc" },
    });

    const dailySummaryMap = new Map<string, { income: number; expenses: number }>();
    const categoriesSummaryMap = new Map<string, { income: number; expenses: number }>();

    transactions.forEach((t) => {
      const date = format(t.date, "yyyy-MM-dd");
      const dayData = dailySummaryMap.get(date) || { income: 0, expenses: 0 };
      const categoryName = t.category?.name || "Uncategorized";
      const categoryData = categoriesSummaryMap.get(categoryName) || { income: 0, expenses: 0 };

      if (t.amount > 0) {
        dayData.income += t.amount;
        categoryData.income += t.amount;
      } else {
        dayData.expenses += t.amount;
        categoryData.expenses += t.amount;
      }

      dailySummaryMap.set(date, dayData);
      categoriesSummaryMap.set(categoryName, categoryData);
    });
    
    const dailySummary = Array.from(dailySummaryMap.entries()).map(
        ([date, { income, expenses }]) => ({
          date,
          income,
          expenses: Math.abs(expenses),
        })
      );

    const categoriesSummary = Array.from(categoriesSummaryMap.entries()).map(
        ([category, { income, expenses }]) => ({
            category,
            income,
            expenses: Math.abs(expenses)
        })
    )

    return NextResponse.json({ dailySummary, categoriesSummary });
  } catch (error) {
    console.log("[SPENDING_SUMMARY_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
