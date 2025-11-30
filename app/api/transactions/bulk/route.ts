import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { authOptions } from "../../auth/authOptions";
import { Transaction } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const transactions = body as Partial<Transaction>[];

    if (!transactions || !Array.isArray(transactions) || transactions.length === 0) {
      return new NextResponse("Missing transactions", { status: 400 });
    }

    const createdTransactions = await db.$transaction(async (prisma) => {
      const results = [];
      for (const tx of transactions) {
        if (!tx.amount || !tx.payee || !tx.date || !tx.accountId) {
          throw new Error("Missing one or more required fields amount, payee, date, accountId");
        }

        const newTransaction = await prisma.transaction.create({
          data: {
            amount: tx.amount,
            payee: tx.payee,
            notes: tx.notes,
            date: new Date(tx.date),
            accountId: tx.accountId,
            categoryId: tx.categoryId,
          },
        });

        if (newTransaction.amount > 0) {
          await prisma.account.update({
            where: { id: tx.accountId },
            data: { totalIncome: { increment: newTransaction.amount } },
          });
        } else {
          await prisma.account.update({
            where: { id: tx.accountId },
            data: { totalExpense: { increment: Math.abs(newTransaction.amount) } },
          });
        }
        results.push(newTransaction);
      }
      return results;
    });

    return NextResponse.json({ count: createdTransactions.length });
  } catch (error) {
    console.log("[TRANSACTIONS_BULK_POST]", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Error";
    return new NextResponse(errorMessage, { status: 500 });
  }
}
