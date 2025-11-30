import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { db } from "@/lib/db";
import { authOptions } from "../../auth/authOptions";
import { AccountType } from "@prisma/client";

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

    const { name, type } = body;

    if (type && !Object.values(AccountType).includes(type)) {
      return new NextResponse("Valid AccountType is required", { status: 400 });
    }

    await db.account.update({
      where: {
        id,
        userId: session.user.id,
      },
      data: {
        name,
        type,
      },
    });

    return NextResponse.json({ status: 200 });
  } catch (error) {
    console.log("[ACCOUNT_PATCH]", error);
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

    await db.account.delete({
      where: {
        id,
        userId: session.user.id,
      },
    });

    return NextResponse.json({ status: 200 });
  } catch (error) {
    console.log("[ACCOUNT_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
