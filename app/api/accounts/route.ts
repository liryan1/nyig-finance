import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { db } from "@/lib/db";
import { authOptions } from "../auth/authOptions";
import { AccountType } from "@prisma/client";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const accounts = await db.account.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json(accounts);
  } catch (error) {
    console.log("[ACCOUNTS_GET]", error);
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
    const { name, type, startBalance } = body;

    if (!name) {
      return new NextResponse("Name is required", { status: 400 });
    }
    if (!type || !Object.values(AccountType).includes(type)) {
      return new NextResponse("Valid AccountType is required", { status: 400 });
    }

    const account = await db.account.create({
      data: {
        name,
        type,
        startBalance: startBalance || 0, // Default to 0 if not provided
        userId: session.user.id,
      },
    });

    return NextResponse.json(account);
  } catch (error) {
    console.log("[ACCOUNTS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
