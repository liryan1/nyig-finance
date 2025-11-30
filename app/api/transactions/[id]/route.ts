import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { db } from "@/lib/db";
import { authOptions } from "../../auth/authOptions";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(
  req: Request,
  { params }: Params
) {
  try {
    const [session, { id }, body] = await Promise.all([
      getServerSession(authOptions),
      params,
      req.json(),
    ]);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const transaction = await db.transaction.findFirst({
      where: {
        id,
        account: {
          userId: session.user.id,
        }
      }
    })

    if (!transaction) {
      return new NextResponse("Transaction not found", { status: 404 });
    }

    const { amount, payee, notes, date, accountId, categoryId } = body;

    await db.transaction.update({
      where: {
        id,
      },
      data: {
        amount,
        payee,
        notes,
        date,
        accountId,
        categoryId
      },
    });

    return NextResponse.json({ status: 200 });
  } catch (error) {
    console.log("[TRANSACTION_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: Params
) {
  try {
    const [session, { id }] = await Promise.all([
      getServerSession(authOptions),
      params,
    ]);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const transaction = await db.transaction.findFirst({
      where: {
        id,
        account: {
          userId: session.user.id,
        }
      }
    })

    if (!transaction) {
      return new NextResponse("Transaction not found", { status: 404 });
    }

    await db.$transaction(async (prisma) => {
      if (transaction.amount > 0) {
        await prisma.account.update({
          where: { id: transaction.accountId },
          data: { totalIncome: { decrement: transaction.amount } },
        });
      } else {
        await prisma.account.update({
          where: { id: transaction.accountId },
          data: { totalExpense: { decrement: Math.abs(transaction.amount) } },
        });
      }

      await prisma.transaction.delete({
        where: {
          id,
        },
      });
    });

    return NextResponse.json({ status: 200 });
  } catch (error) {
    console.log("[TRANSACTION_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
