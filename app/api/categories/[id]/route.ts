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
    const [session, { id }, { name }] = await Promise.all([
      getServerSession(authOptions),
      params,
      req.json(),
    ]);

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    if (!name) {
      return new NextResponse("Name is required", { status: 400 });
    }

    await db.category.update({
      where: {
        id,
        userId: session.user.id,
      },
      data: {
        name,
      },
    });

    return NextResponse.json({ status: 200 });
  } catch (error) {
    console.log("[CATEGORY_PUT]", error);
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

    const category = await db.category.delete({
      where: {
        id,
        userId: session.user.id,
      },
    });

    return NextResponse.json({ status: 200 });
  } catch (error) {
    console.log("[CATEGORY_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
