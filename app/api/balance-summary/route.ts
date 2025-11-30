import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/authOptions";
import { subDays, parseISO } from "date-fns";

function calculatePercentageChange(current: number, previous: number) {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return ((current - previous) / previous) * 100;
}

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

    const periodLength = Math.abs(to.getTime() - from.getTime());
    const previousPeriodFrom = subDays(from, periodLength / (1000 * 60 * 60 * 24));
    const previousPeriodTo = subDays(to, periodLength / (1000 * 60 * 60 * 24));

    const accountWhere = {
      userId: session.user.id,
      ...(acc ? { name: acc } : {}),
    }

    const [
      currentIncome,
      currentExpenses,
      previousIncome,
      previousExpenses,
      accountStartBalances,
      transactionsTo,
      transactionsFrom,
    ] = await Promise.all([
      db.transaction.aggregate({
        where: { account: accountWhere, date: { gte: from, lte: to }, amount: { gt: 0 } },
        _sum: { amount: true },
      }),
      db.transaction.aggregate({
        where: { account: accountWhere, date: { gte: from, lte: to }, amount: { lt: 0 } },
        _sum: { amount: true },
      }),
      db.transaction.aggregate({
        where: { account: accountWhere, date: { gte: previousPeriodFrom, lte: previousPeriodTo }, amount: { gt: 0 } },
        _sum: { amount: true },
      }),
      db.transaction.aggregate({
        where: { account: accountWhere, date: { gte: previousPeriodFrom, lte: previousPeriodTo }, amount: { lt: 0 } },
        _sum: { amount: true },
      }),
      db.account.aggregate({
        where: accountWhere,
        _sum: { startBalance: true },
      }),
      db.transaction.aggregate({
        where: { account: accountWhere, date: { lte: to } },
        _sum: { amount: true },
      }),
      db.transaction.aggregate({
        where: { account: accountWhere, date: { lte: from } },
        _sum: { amount: true },
      }),
    ]);

    const incomeAmount = currentIncome._sum.amount || 0;
    const expensesAmount = currentExpenses._sum.amount || 0;
    const previousIncomeAmount = previousIncome._sum.amount || 0;
    const previousExpensesAmount = previousExpenses._sum.amount || 0;

    const incomeChange = calculatePercentageChange(incomeAmount, previousIncomeAmount);
    const expensesChange = calculatePercentageChange(Math.abs(expensesAmount), Math.abs(previousExpensesAmount));

    const totalStartBalance = accountStartBalances._sum.startBalance || 0;
    const balance = totalStartBalance + (transactionsTo._sum.amount || 0);
    const balanceAtFrom = totalStartBalance + (transactionsFrom._sum.amount || 0);
    const balanceChange = calculatePercentageChange(balance, balanceAtFrom);

    return NextResponse.json({
      balance,
      balanceChange,
      incomeAmount,
      incomeChange,
      expensesAmount: Math.abs(expensesAmount),
      expensesChange,
    });
  } catch (error) {
    console.log("[SUMMARY_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
