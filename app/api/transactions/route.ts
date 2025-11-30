import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { db } from "@/lib/db";
import { authOptions } from "../auth/authOptions";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const acc = req.nextUrl.searchParams.get("acc");

    const transactions = await db.transaction.findMany({
      where: {
        account: {
          userId: session.user.id,
          ...(acc ? { name: acc } : {}),
        },
      },
      include: {
        account: true,
        category: true,
      },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(transactions);
  } catch (error) {
    console.log("[TRANSACTIONS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { amount, payee, date, accountId, categoryId, notes } = body;

    if (!amount || !payee || !date || !accountId) {
      return new NextResponse("Missing one or more required fields amount, payee, date, accountId", { status: 400 });
    }

    const account = await db.account.findFirst({
      where: {
        id: accountId,
        userId: session.user.id
      }
    })

    if (!account) {
      return new NextResponse("Account not found", { status: 404 });
    }

    await db.$transaction(async (prisma) => {
      const newTransaction = await prisma.transaction.create({
        data: {
          amount,
          payee,
          notes,
          date,
          accountId,
          categoryId,
        },
      });

      if (newTransaction.amount > 0) {
        await prisma.account.update({
          where: { id: accountId },
          data: { totalIncome: { increment: newTransaction.amount } },
        });
      } else {
        await prisma.account.update({
          where: { id: accountId },
          data: { totalExpense: { increment: Math.abs(newTransaction.amount) } },
        });
      }

      return newTransaction;
    });

    return NextResponse.json({ status: 200 });
  } catch (error) {
    console.log("[TRANSACTIONS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
